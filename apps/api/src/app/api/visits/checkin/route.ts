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

    const { visitId, latitude, longitude } = await request.json();

    if (!visitId || latitude === undefined || longitude === undefined) {
      return withCors(NextResponse.json({ message: 'Paramètres d\'enregistrement d\'arrivée manquants' }, { status: 400 }));
    }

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

    if (visit.statut !== 'PLANIFIEE') {
      return withCors(NextResponse.json({ message: 'L\'arrivée pour cette visite est déjà enregistrée ou complétée' }, { status: 400 }));
    }

    // Perform check-in update
    const updatedVisit = await db.visite.update({
      where: { id: visitId },
      data: {
        statut: 'ENREGISTREE',
        heureArrivee: new Date(),
        latitudeArrivee: latitude,
        longitudeArrivee: longitude,
      },
      include: {
        medecin: {
          include: { hopital: true },
        },
        pharmacie: true,
        hopital: true,
      },
    });

    // Create an ActivityLog entry
    await db.journalActivite.create({
      data: {
        utilisateurId: user.id,
        action: 'VISIT_CHECKIN',
        details: `Arrivée enregistrée pour la visite avec le médecin ${updatedVisit.medecin?.nom || 'N/A'} aux coordonnées (${latitude}, ${longitude})`,
      },
    });

    // Create GPSHistory entry
    await db.historiqueGPS.create({
      data: {
        utilisateurId: user.id,
        latitude,
        longitude,
        horodatage: new Date(),
      },
    });

    return withCors(NextResponse.json(updatedVisit));
  } catch (error) {
    console.error('Checkin error:', error);
    return withCors(NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 }));
  }
}
