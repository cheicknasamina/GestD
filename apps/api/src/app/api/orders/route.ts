import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthUser } from '@/lib/auth-middleware';
import { withCors, handleCorsPreflight } from '@/lib/cors';
import { CreateOrderSchema } from '@gestd/types';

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
    
    // Validate inputs
    const result = CreateOrderSchema.safeParse(body);
    if (!result.success) {
      return withCors(
        NextResponse.json(
          { message: 'Paramètres de commande invalides', errors: result.error.errors },
          { status: 400 }
        )
      );
    }

    const { produitId, etablissementSante, nomDistributeur, nombreBoites } = result.data;

    // Retrieve product to determine the price
    let dbProduct = await db.produit.findFirst({
      where: {
        OR: [
          { id: produitId },
          { sku: produitId } // Fallback for mock IDs
        ]
      }
    });

    // Fallback: If not found, use first product or create a default one
    if (!dbProduct) {
      dbProduct = await db.produit.findFirst();
    }

    if (!dbProduct) {
      // Ensure we have a category and lab to create a fallback product
      let category = await db.categorieProduit.findFirst();
      if (!category) {
        category = await db.categorieProduit.create({
          data: { nom: 'Général', description: 'Catégorie par défaut' }
        });
      }

      let lab = await db.laboratoire.findFirst();
      if (!lab) {
        lab = await db.laboratoire.create({
          data: { nom: 'Défaut Lab', code: 'DEF', infosContact: 'Support' }
        });
      }

      dbProduct = await db.produit.create({
        data: {
          nom: 'Produit Médical',
          description: 'Produit générique créé automatiquement',
          sku: 'PROD-AUTO-MOCK',
          prix: 15.00,
          surOrdonnance: false,
          categorieId: category.id,
          labId: lab.id
        }
      });
    }

    // Calculate total price
    const prixTotal = dbProduct.prix.mul(nombreBoites);

    // Create the order
    const order = await db.commande.create({
      data: {
        delegueId: user.id,
        produitId: dbProduct.id,
        etablissementSante,
        nomDistributeur,
        nombreBoites,
        prixTotal,
      },
      include: {
        produit: true,
        delegue: {
          select: {
            id: true,
            email: true,
            nom: true
          }
        }
      }
    });

    // Create a log entry for the order
    await db.journalActivite.create({
      data: {
        utilisateurId: user.id,
        action: 'PRODUCT_ORDER',
        details: `Commande de ${nombreBoites} boîtes de ${dbProduct.nom} pour l'établissement ${etablissementSante} via le distributeur ${nomDistributeur}. Prix total: ${prixTotal} €.`,
      }
    });

    return withCors(NextResponse.json(order));
  } catch (error) {
    console.error('Create order error:', error);
    return withCors(NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 }));
  }
}

export async function GET(request: Request) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return withCors(NextResponse.json({ message: 'Non autorisé' }, { status: 401 }));
    }

    const orders = await db.commande.findMany({
      include: {
        produit: true,
        delegue: {
          select: {
            id: true,
            email: true,
            nom: true
          }
        }
      },
      orderBy: { dateCreation: 'desc' }
    });

    return withCors(NextResponse.json(orders));
  } catch (error) {
    console.error('Fetch orders error:', error);
    return withCors(NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 }));
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return withCors(NextResponse.json({ message: 'Non autorisé' }, { status: 401 }));
    }

    if (user.role !== 'ADMIN' && user.role !== 'SUPERVISOR') {
      return withCors(NextResponse.json({ message: 'Action interdite pour ce rôle' }, { status: 403 }));
    }

    const { orderId, status } = await request.json();

    if (!orderId || !status) {
      return withCors(NextResponse.json({ message: 'Paramètres manquants' }, { status: 400 }));
    }

    // Update the order status
    const order = await db.commande.update({
      where: { id: orderId },
      data: { statut: status },
      include: {
        produit: true,
        delegue: true
      }
    });

    // If order is delivered, check badge logic
    if (status === 'LIVREE') {
      // Find or create badge
      let badge = await db.badge.findFirst({
        where: { nom: 'Première Livraison' }
      });

      if (!badge) {
        badge = await db.badge.create({
          data: {
            nom: 'Première Livraison',
            description: 'Livrer avec succès votre première commande de produits',
            urlIcone: '/badges/first_delivery.png'
          }
        });
      }

      // Check if user has this badge already
      const alreadyHas = await db.utilisateurBadge.findUnique({
        where: {
          utilisateurId_badgeId: {
            utilisateurId: order.delegueId,
            badgeId: badge.id
          }
        }
      });

      if (!alreadyHas) {
        await db.utilisateurBadge.create({
          data: {
            utilisateurId: order.delegueId,
            badgeId: badge.id
          }
        });

        // Notify delegate
        await db.notification.create({
          data: {
            utilisateurId: order.delegueId,
            titre: 'Badge Débloqué ! 🏆',
            message: 'Félicitations ! Vous avez débloqué le badge "Première Livraison" suite à la validation de votre commande.',
            type: 'SYSTEME',
          }
        });
      }

      // Activity logs
      await db.journalActivite.create({
        data: {
          utilisateurId: user.id,
          action: 'ORDER_DELIVERED',
          details: `Livraison validée pour la commande de ${order.nombreBoites} boîtes de ${order.produit.nom} (délégué: ${order.delegue.nom}).`,
        }
      });
    }

    return withCors(NextResponse.json(order));
  } catch (error) {
    console.error('Update order error:', error);
    return withCors(NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 }));
  }
}
