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

    const dbReps = await db.utilisateur.findMany({
      where: {
        role: {
          nom: 'REPRESENTATIVE',
        },
      },
      include: {
        role: true,
      },
    });

    const reps = dbReps.map((u) => {
      return {
        id: u.id,
        name: u.nom,
        repId: `#REP-${u.id.substring(0, 4).toUpperCase()}`,
        phone: '+33 6 12 34 56 78',
        email: u.email,
        region: 'Île-de-France (IDF)',
        regionCode: 'IDF',
        performance: 85,
        status: 'En déplacement',
        lastVisit: "Aujourd'hui, 10:30",
        hireDate: u.dateCreation.toISOString().split('T')[0],
        avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop',
      };
    });

    return withCors(NextResponse.json(reps));
  } catch (error: any) {
    console.error('Fetch reps error:', error);
    return withCors(NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 }));
  }
}
