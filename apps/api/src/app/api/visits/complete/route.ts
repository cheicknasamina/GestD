import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthUser } from '@/lib/auth-middleware';
import { withCors, handleCorsPreflight } from '@/lib/cors';

export async function OPTIONS() {
  return handleCorsPreflight();
}

export async function POST(request: Request) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return withCors(NextResponse.json({ message: 'Non autorisé' }, { status: 401 }));
    }

    const body = await request.json();
    const { 
      visitId, 
      notes, 
      feedback, 
      commentaires, 
      signatureImage, 
      imageSignature, 
      products, 
      produits, 
      checkOutLatitude, 
      latitudeDepart, 
      checkOutLongitude, 
      longitudeDepart 
    } = body;

    if (!visitId) {
      return withCors(NextResponse.json({ message: 'Identifiant de visite manquant' }, { status: 400 }));
    }

    const effectiveCommentaires = commentaires || feedback;
    const effectiveSignature = imageSignature || signatureImage;
    const effectiveProducts = produits || products;
    const effectiveLatitude = latitudeDepart !== undefined ? latitudeDepart : checkOutLatitude;
    const effectiveLongitude = longitudeDepart !== undefined ? longitudeDepart : checkOutLongitude;

    // Retrieve visit matching the representative User ID
    const visit = await db.visite.findFirst({
      where: {
        id: visitId,
        delegueId: user.id,
      },
    });

    if (!visit) {
      return withCors(NextResponse.json({ message: 'Visite non trouvée ou accès refusé' }, { status: 404 }));
    }

    if (visit.statut !== 'ENREGISTREE') {
      return withCors(NextResponse.json({ message: 'L\'arrivée pour cette visite n\'a pas encore été enregistrée' }, { status: 400 }));
    }

    // Run in a transaction to guarantee data integrity across updates
    const completedVisit = await db.$transaction(async (tx) => {
      // 1. Update the visit details (including checkout geolocation if provided)
      const v = await tx.visite.update({
        where: { id: visitId },
        data: {
          statut: 'TERMINEE',
          heureDepart: new Date(),
          notes,
          commentaires: effectiveCommentaires,
          imageSignature: effectiveSignature,
          ...(effectiveLatitude !== undefined && effectiveLongitude !== undefined
            ? { latitudeDepart: effectiveLatitude, longitudeDepart: effectiveLongitude }
            : {}),
        },
        include: {
          medecin: {
            include: { hopital: true },
          },
          pharmacie: true,
          hopital: true,
        },
      });

      // 2. Insert detailed products if provided
      const finalProducts: Array<{ produitId: string; retour: string; quantiteEchantillon: number; quantiteBrochure: number }> = [];
      if (Array.isArray(effectiveProducts)) {
        for (const item of effectiveProducts) {
          const itemProduitId = item.produitId || item.productId;
          if (itemProduitId) {
            finalProducts.push({
              produitId: itemProduitId,
              retour: item.retour || item.feedback || 'NEUTRE',
              quantiteEchantillon: item.quantiteEchantillon !== undefined ? item.quantiteEchantillon : (item.sampleQuantity || 0),
              quantiteBrochure: item.quantiteBrochure !== undefined ? item.quantiteBrochure : (item.brochureQuantity || 0),
            });
          }
        }
      } else if (Array.isArray(body.contacts)) {
        for (const contact of body.contacts) {
          if (Array.isArray(contact.productsShown)) {
            for (const pName of contact.productsShown) {
              const dbProd = await tx.produit.findFirst({
                where: { nom: { contains: pName } },
              }) || await tx.produit.findFirst();

              if (dbProd) {
                finalProducts.push({
                  produitId: dbProd.id,
                  retour: contact.feedback || 'NEUTRE',
                  quantiteEchantillon: contact.samplesGiven || 0,
                  quantiteBrochure: 1,
                });
              }
            }
          }
        }
      }

      for (const item of finalProducts) {
        await tx.visiteProduit.create({
          data: {
            visiteId: visitId,
            produitId: item.produitId,
            retour: item.retour as any,
            quantiteEchantillon: item.quantiteEchantillon,
            quantiteBrochure: item.quantiteBrochure,
          },
        });

        // Decrement sample inventory count if samples were distributed
        if (item.quantiteEchantillon > 0) {
          const sample = await tx.echantillon.findFirst({
            where: { produitId: item.produitId },
          });

          if (sample && sample.quantiteInventaire >= item.quantiteEchantillon) {
            await tx.echantillon.update({
              where: { id: sample.id },
              data: {
                quantiteInventaire: {
                  decrement: item.quantiteEchantillon,
                },
              },
            });
          }
        }
      }

      // 3. Create GPS history entry for checkout geolocation (field verification)
      if (effectiveLatitude !== undefined && effectiveLongitude !== undefined) {
        await tx.historiqueGPS.create({
          data: {
            utilisateurId: user.id,
            latitude: effectiveLatitude,
            longitude: effectiveLongitude,
            horodatage: new Date(),
          },
        });
      }

      // 4. Create activity logs
      const geoInfo = effectiveLatitude !== undefined && effectiveLongitude !== undefined
        ? ` (GPS: ${effectiveLatitude.toFixed(5)}, ${effectiveLongitude.toFixed(5)})`
        : ' (GPS non disponible)';
      await tx.journalActivite.create({
        data: {
          utilisateurId: user.id,
          action: 'VISIT_COMPLETE',
          details: `Visite complétée avec le médecin ${v.medecin?.nom || 'N/A'}${geoInfo}.`,
        },
      });

      return v;
    });

    return withCors(NextResponse.json(completedVisit));
  } catch (error) {
    console.error('Complete visit error:', error);
    return withCors(NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 }));
  }
}
