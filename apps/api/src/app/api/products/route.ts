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

    const dbProducts = await db.produit.findMany({
      include: {
        categorie: true,
        laboratoire: true,
      },
    });

    const products = dbProducts.map((p) => {
      // Map to frontend-friendly fields
      return {
        id: p.id,
        name: p.nom,
        sku: p.sku,
        category: p.categorie.nom,
        price: Number(p.prix),
        description: p.description || '',
        lab: p.laboratoire.nom,
        composition: p.sku === 'CARD-AP-092' ? 'Irbésartan 150mg' : 'Métoprolol Succinate 50mg',
        image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=400',
        images: [
          'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&h=300&fit=crop',
        ],
        samples: 150,
        maxSamples: 300,
        inStock: true,
        stock: 1200,
        stockType: 'Units',
        dosage: '1 comprimé par jour.',
        indications: 'Traitement de l\'hypertension.',
        reps: ['Sarah Jenkins'],
      };
    });

    return withCors(NextResponse.json(products));
  } catch (error: any) {
    console.error('Fetch products error:', error);
    return withCors(NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 }));
  }
}
