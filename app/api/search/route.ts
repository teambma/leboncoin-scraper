import { NextResponse } from 'next/server';
import { DAILY_SEARCH_LIMIT, DEFAULT_MAX_RESULTS } from '@/lib/constants';
import { db } from '@/lib/db';
import { getUserFromCookies } from '@/lib/auth';
import { runMockScrape, failMockScrape } from '@/lib/mockScraper';
import { searchSchema } from '@/lib/validators';

export async function POST(request: Request) {
  const user = getUserFromCookies();
  if (!user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const payload = await request.json().catch(() => ({}));
  const parsedMax = Number(payload.max_results ?? payload.maxResults ?? DEFAULT_MAX_RESULTS);
  const incomingMax = Number.isFinite(parsedMax) ? parsedMax : DEFAULT_MAX_RESULTS;
  const normalizedKeyword = typeof payload.keyword === 'string' ? payload.keyword.trim() : '';
  const normalizedLocation =
    typeof payload.location_text === 'string'
      ? payload.location_text.trim()
      : typeof payload.locationText === 'string'
        ? payload.locationText.trim()
        : '';
  const normalized = {
    keyword: normalizedKeyword,
    location_text: normalizedLocation,
    max_results: incomingMax
  };
  const parsed = searchSchema.safeParse(normalized);
  if (!parsed.success) {
    const [firstError] = parsed.error.errors;
    return NextResponse.json({ message: firstError?.message ?? 'Invalid search payload' }, { status: 400 });
  }

  const today = new Date().toISOString().slice(0, 10);
  const alreadyUsed = db.getDailySearchCount(user.id, today);
  if (alreadyUsed >= DAILY_SEARCH_LIMIT) {
    return NextResponse.json(
      { message: `Daily search limit reached (${DAILY_SEARCH_LIMIT} per day)` },
      { status: 429 }
    );
  }

  db.incrementDailySearch(user.id, today);

  const { keyword, location_text, max_results } = parsed.data;
  const job = db.createSearchJob({
    userId: user.id,
    keyword,
    locationText: location_text ? location_text : null,
    maxResults: max_results,
    errorMessage: null,
    completedAt: null
  });

  try {
    runMockScrape(job, Math.min(5, max_results));
  } catch (error) {
    failMockScrape(job, error instanceof Error ? error.message : 'Scrape failed');
  }

  const latest = db.getSearchJob(job.id);
  return NextResponse.json({ searchId: job.id, status: latest?.status ?? 'queued' });
}
