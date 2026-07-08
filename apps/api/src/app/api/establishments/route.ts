import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthUser } from '@/lib/auth-middleware';
import { withCors, handleCorsPreflight } from '@/lib/cors';

export async function OPTIONS() {
  return handleCorsPreflight();
}

export async function GET(request: Request) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return withCors(NextResponse.json({ message: 'Non autorisé' }, { status: 401 }));
    }

    const hopitaux = await db.hopital.findMany({
      select: {
        nom: true,
        adresse: true,
      }
    });

    const pharmacies = await db.pharmacie.findMany({
      select: {
        nom: true,
        adresse: true,
      }
    });

    const results = [
      ...hopitaux.map(h => ({ nom: h.nom, type: 'Hôpital', adresse: h.adresse })),
      ...pharmacies.map(p => ({ nom: p.nom, type: 'Pharmacie', adresse: p.adresse })),
    ];

    // Fallbacks if database is empty
    if (results.length === 0) {
      results.push(
        { nom: 'Hôpital Necker - Enfants Malades', type: 'Hôpital', adresse: '149 Rue de Sèvres, 75015 Paris' },
        { nom: 'Pharmacie de la Place', type: 'Pharmacie', adresse: '10 Place de la République, 75011 Paris' },
        { nom: 'Pharmacie des Écoles', type: 'Pharmacie', adresse: '5 Rue des Écoles, 75005 Paris' }
      );
    }

    return withCors(NextResponse.json(results));
  } catch (error) {
    console.error('Fetch establishments error:', error);
    return withCors(NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 }));
  }
}
