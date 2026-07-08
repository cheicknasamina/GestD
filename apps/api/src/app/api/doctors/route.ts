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

    const dbDoctors = await db.medecin.findMany({
      include: {
        zone: true,
        hopital: true,
      },
    });

    const doctors = dbDoctors.map((m) => {
      return {
        id: m.id,
        name: m.nom,
        specialty: m.specialite,
        email: m.email || '',
        status: 'Disponible',
        assignedProducts: ['Aprovel 150mg'],
        avatarUrl: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?w=80&h=80&fit=crop',
      };
    });

    return withCors(NextResponse.json(doctors));
  } catch (error: any) {
    console.error('Fetch doctors error:', error);
    return withCors(NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 }));
  }
}
