import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserFromCookies } from '@/lib/auth';
import { settingsSchema } from '@/lib/validators';

export async function GET() {
  const user = getUserFromCookies();
  if (!user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const settings = db.getSettings(user.id);
  return NextResponse.json({ settings });
}

export async function POST(request: Request) {
  const user = getUserFromCookies();
  if (!user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const payload = await request.json().catch(() => ({}));
  const parsed = settingsSchema.safeParse(payload);
  if (!parsed.success) {
    const [firstError] = parsed.error.errors;
    return NextResponse.json({ message: firstError?.message ?? 'Invalid webhook' }, { status: 400 });
  }

  const url = parsed.data.n8n_webhook_url;
  const setting = db.saveSettings({
    userId: user.id,
    n8nWebhookUrl: url ? url : null,
    updatedAt: new Date().toISOString()
  });

  return NextResponse.json({ settings: setting });
}
