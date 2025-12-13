import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserFromCookies } from '@/lib/auth';

interface Params {
  params: { searchId: string };
}

export async function POST(_: Request, { params }: Params) {
  const user = getUserFromCookies();
  if (!user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const job = db.getSearchJob(params.searchId);
  if (!job || job.userId !== user.id) {
    return NextResponse.json({ message: 'Search not found' }, { status: 404 });
  }

  const settings = db.getSettings(user.id);
  if (!settings?.n8nWebhookUrl) {
    return NextResponse.json({ message: 'Save an n8n webhook URL before exporting' }, { status: 400 });
  }

  const listings = db.getListings(job.id);
  const payload = {
    userId: user.id,
    searchId: job.id,
    keyword: job.keyword,
    location: job.locationText,
    scrapedAt: job.completedAt ?? new Date().toISOString(),
    results: listings.map((listing) => ({
      title: listing.title,
      price: listing.price,
      location_text: listing.locationText,
      posted_at: listing.postedAt,
      poster_name: listing.posterName,
      summary: listing.summary,
      post_url: listing.postUrl,
      post_type: listing.postType,
      phone_number: listing.phoneNumber,
      phone_status: listing.phoneStatus,
      scraped_at: listing.scrapedAt
    }))
  };

  try {
    const response = await fetch(settings.n8nWebhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!response.ok) {
      return NextResponse.json(
        { message: `Webhook responded with status ${response.status}` },
        { status: 502 }
      );
    }
    return NextResponse.json({ success: true, statusCode: response.status });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : 'Export failed' },
      { status: 500 }
    );
  }
}
