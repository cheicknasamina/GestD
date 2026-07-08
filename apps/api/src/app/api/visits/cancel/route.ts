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

    const { visitId } = await request.json();

    if (!visitId) {
      return withCors(NextResponse.json({ message: 'Identifiant de visite manquant' }, { status: 400 }));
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

    // Perform cancel update
    const updatedVisit = await db.visite.update({
      where: { id: visitId },
      data: {
        statut: 'ANNULEE',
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
        action: 'VISIT_CANCEL',
        details: `Visite annulée avec le médecin ${updatedVisit.medecin?.nom || 'N/A'}.`,
      },
    });

    return withCors(NextResponse.json(updatedVisit));
  } catch (error) {
    console.error('Cancel visit error:', error);
    return withCors(NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 }));
  }
}
