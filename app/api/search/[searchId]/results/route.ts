import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserFromCookies } from '@/lib/auth';

interface Params {
  params: { searchId: string };
}

export async function GET(_: Request, { params }: Params) {
  const user = getUserFromCookies();
  if (!user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const job = db.getSearchJob(params.searchId);
  if (!job || job.userId !== user.id) {
    return NextResponse.json({ message: 'Search not found' }, { status: 404 });
  }

  const listings = db.getListings(job.id);
  return NextResponse.json({ search: job, listings });
}
