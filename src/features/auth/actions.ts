'use server';

import { cookies } from 'next/headers';
import { SignJWT } from 'jose';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().email({ message: 'Email invalide' }),
  password: z.string().min(6, { message: 'Mot de passe requis (min 6 caractères)' }),
});

export async function loginUser(prevState: any, formData: FormData) {
  try {
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    const validatedFields = loginSchema.safeParse({ email, password });
    if (!validatedFields.success) {
      return { error: validatedFields.error.errors[0].message, success: false, redirectPath: '' };
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive) {
      return { error: 'Identifiants invalides ou compte inactif', success: false, redirectPath: '' };
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return { error: 'Identifiants invalides', success: false, redirectPath: '' };
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });

    // Create JWT
    const secret = new TextEncoder().encode(
      process.env.JWT_SECRET || 'fallback-secret-key-for-development-only'
    );
    
    const token = await new SignJWT({ userId: user.id, role: user.role })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('24h')
      .sign(secret);

    // Set cookie
    (await cookies()).set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24, // 24 hours
      path: '/',
    });

    // Determine redirect path
    let redirectPath = '/dashboard';
    if (user.role === 'CLIENT_B2B') redirectPath = '/portal';

    return { success: true, redirectPath, error: '' };
  } catch (error) {
    console.error('Login error:', error);
    return { error: 'Une erreur est survenue lors de la connexion', success: false, redirectPath: '' };
  }
}

export async function logoutUser() {
  (await cookies()).delete('token');
}
