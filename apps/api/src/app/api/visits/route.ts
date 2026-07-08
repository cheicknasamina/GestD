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

    // Fetch visits conducted by this representative (User ID maps directly to delegueId)
    let visits = await db.visite.findMany({
      where: { delegueId: user.id },
      include: {
        medecin: {
          include: { hopital: true },
        },
        pharmacie: true,
        hopital: true,
      },
      orderBy: { datePlanifiee: 'asc' },
    });

    // If there are no visits, let's create a planned visit for testing
    if (visits.length === 0) {
      const doctor = await db.medecin.findFirst({
        include: { hopital: true }
      });
      
      if (doctor) {
        const mockVisit = await db.visite.create({
          data: {
            delegueId: user.id,
            medecinId: doctor.id,
            datePlanifiee: new Date(),
            statut: 'PLANIFIEE',
            notes: 'Product detailing visit regarding Aprovel 150mg.',
          },
          include: {
            medecin: {
              include: { hopital: true },
            },
            pharmacie: true,
            hopital: true,
          },
        });
        visits = [mockVisit];
      }
    }

    return withCors(NextResponse.json(visits));
  } catch (error) {
    console.error('Fetch visits error:', error);
    return withCors(NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 }));
  }
}
