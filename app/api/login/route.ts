import { NextResponse } from 'next/server';
import { authSchema } from '@/lib/validators';
import { db } from '@/lib/db';
import { createSession, sanitizeUser, setSessionCookie, verifyPassword } from '@/lib/auth';

export async function POST(request: Request) {
  const payload = await request.json().catch(() => ({}));
  const parsed = authSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ message: 'Invalid login payload' }, { status: 400 });
  }

  const { email, password } = parsed.data;
  const user = db.findUserByEmail(email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return NextResponse.json({ message: 'Incorrect email or password' }, { status: 401 });
  }

  const session = createSession(user.id);
  const response = NextResponse.json({ user: sanitizeUser(user) });
  setSessionCookie(response, session.token);
  return response;
}
