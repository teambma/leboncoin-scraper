import { NextResponse } from 'next/server';
import { authSchema } from '@/lib/validators';
import { db } from '@/lib/db';
import { createSession, hashPassword, sanitizeUser, setSessionCookie } from '@/lib/auth';

export async function POST(request: Request) {
  const payload = await request.json().catch(() => ({}));
  const parsed = authSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ message: 'Invalid credentials payload' }, { status: 400 });
  }

  const { email, password } = parsed.data;
  const existing = db.findUserByEmail(email);
  if (existing) {
    return NextResponse.json({ message: 'Account already exists' }, { status: 409 });
  }

  const user = db.createUser(email, hashPassword(password));
  const session = createSession(user.id);
  const response = NextResponse.json({ user: sanitizeUser(user) });
  setSessionCookie(response, session.token);
  return response;
}
