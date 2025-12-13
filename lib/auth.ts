import { randomBytes, scryptSync, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import type { Session, User } from '@/lib/types';

const AUTH_COOKIE_NAME = 'lbc_session';
const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export const sanitizeUser = (user: User) => ({
  id: user.id,
  email: user.email,
  createdAt: user.createdAt
});

export const hashPassword = (password: string) => {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
};

export const verifyPassword = (password: string, stored: string) => {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  const candidate = scryptSync(password, salt, 64).toString('hex');
  const storedBuffer = Buffer.from(hash, 'hex');
  const candidateBuffer = Buffer.from(candidate, 'hex');
  if (storedBuffer.length !== candidateBuffer.length) return false;
  return timingSafeEqual(storedBuffer, candidateBuffer);
};

export const createSession = (userId: string): Session => db.createSession(userId);

export const setSessionCookie = (response: NextResponse, token: string) => {
  response.cookies.set({
    name: AUTH_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: SESSION_MAX_AGE,
    path: '/'
  });
};

export const clearSessionCookie = (response: NextResponse) => {
  response.cookies.set({
    name: AUTH_COOKIE_NAME,
    value: '',
    expires: new Date(0),
    path: '/'
  });
};

export const getUserFromCookies = (): User | null => {
  const token = cookies().get(AUTH_COOKIE_NAME)?.value;
  if (!token) return null;
  const session = db.getSession(token);
  if (!session) return null;
  return db.getUser(session.userId);
};

export const destroySessionFromCookies = (response: NextResponse) => {
  const token = cookies().get(AUTH_COOKIE_NAME)?.value;
  if (token) {
    db.deleteSession(token);
  }
  clearSessionCookie(response);
};
