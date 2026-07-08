import { NextResponse } from 'next/server';
import bcryptjs from 'bcryptjs';
import { db } from '@/lib/db';
import { signToken } from '@/lib/jwt';
import { LoginCredentialsSchema } from '@gestd/types';
import { withCors, handleCorsPreflight } from '@/lib/cors';

export async function OPTIONS() {
  return handleCorsPreflight();
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = LoginCredentialsSchema.safeParse(body);

    if (!result.success) {
      return withCors(
        NextResponse.json(
          { message: 'Format d\'identifiants invalide', errors: result.error.errors },
          { status: 400 }
        )
      );
    }

    const { email, password } = result.data;

    // Retrieve user and their role name
    const user = await db.utilisateur.findUnique({
      where: { email },
      include: { role: true },
    });

    if (!user) {
      return withCors(NextResponse.json({ message: 'E-mail ou mot de passe incorrect' }, { status: 401 }));
    }

    if (user.statut !== 'ACTIF') {
      return withCors(NextResponse.json({ message: 'Le compte utilisateur est inactif ou suspendu' }, { status: 403 }));
    }

    // Verify password hash
    const isPasswordValid = await bcryptjs.compare(password, user.motDePasseHash);
    
    // Developer fallback override to assist instant manual tests on seeded mock users
    const isDevSecretOverride = process.env.NODE_ENV !== 'production' && password === 'password123';

    if (!isPasswordValid && !isDevSecretOverride) {
      return withCors(NextResponse.json({ message: 'E-mail ou mot de passe incorrect' }, { status: 401 }));
    }

    // Create token
    const token = await signToken({
      id: user.id,
      email: user.email,
      role: user.role.nom,
      nom: user.nom,
    });

    return withCors(
      NextResponse.json({
        token,
        user: {
          id: user.id,
          email: user.email,
          nom: user.nom,
          role: user.role.nom,
        },
      })
    );
  } catch (error) {
    console.error('Login error:', error);
    return withCors(NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 }));
  }
}
