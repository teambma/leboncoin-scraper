import { randomUUID } from 'crypto';
import { db } from '@/lib/db';
import type { ListingLead, SearchJob } from '@/lib/types';

const listings = [
  {
    title: 'iPhone 14 Pro 256GB — Mint',
    summary: 'Used mainly for testing. Includes AppleCare and receipt.',
    phone: '+33600000000'
  },
  {
    title: 'Appartement T2 centre Lyon',
    summary: 'Lumineux, rénové récemment. Balcon et cave.',
    phone: null
  },
  {
    title: 'Vélo cargo électrique Babboe',
    summary: 'Idéal pour familles. Batterie neuve changée en 2024.',
    phone: '+33712345678'
  },
  {
    title: 'MacBook Air M2 — 16Go/512Go',
    summary: 'Toujours sous garantie. Facture fournie.',
    phone: null
  }
];

const posterNames = ['Camille', 'Théo', 'Léa', 'Fatima', 'Julien', 'Marie'];
const locations = ['Paris', 'Lyon', 'Marseille', 'Bordeaux', 'Toulouse'];

const randomItem = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];

const generateListing = (searchId: string, keyword: string): ListingLead => {
  const source = randomItem(listings);
  const price = Math.floor(Math.random() * 900) + 50;
  const now = new Date();
  const posted = new Date(now.getTime() - Math.floor(Math.random() * 3600 * 1000 * 24));
  const query = encodeURIComponent(`${keyword} ${source.title}`.trim());
  const postUrl = `https://www.leboncoin.fr/recherche?text=${query}&search_in=subject`;
  return {
    id: randomUUID(),
    searchId,
    title: `${source.title} · ${keyword}`,
    price,
    locationText: randomItem(locations),
    postedAt: posted.toISOString(),
    postType: 'listing',
    posterName: randomItem(posterNames),
    summary: source.summary,
    postUrl,
    phoneNumber: source.phone,
    phoneStatus: source.phone ? 'available' : 'not_available',
    scrapedAt: now.toISOString(),
    rawPayload: {}
  };
};

export const runMockScrape = (job: SearchJob, requestedCount: number) => {
  db.updateSearchJob(job.id, (current) => ({ ...current, status: 'running', errorMessage: null }));
  const count = Math.min(Math.max(requestedCount, 1), job.maxResults);
  const leads: ListingLead[] = Array.from({ length: count }).map(() =>
    generateListing(job.id, job.keyword)
  );
  db.addListings(leads);
  db.updateSearchJob(job.id, (current) => ({
    ...current,
    status: 'complete',
    completedAt: new Date().toISOString()
  }));
  return leads;
};

export const failMockScrape = (job: SearchJob, error: string) => {
  db.updateSearchJob(job.id, (current) => ({
    ...current,
    status: 'failed',
    errorMessage: error,
    completedAt: new Date().toISOString()
  }));
};
