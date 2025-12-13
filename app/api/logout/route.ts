import { NextResponse } from 'next/server';
import { destroySessionFromCookies } from '@/lib/auth';

export async function POST() {
  const response = NextResponse.json({ success: true });
  destroySessionFromCookies(response);
  return response;
}
