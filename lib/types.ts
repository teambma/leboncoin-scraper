export type SearchStatus = 'queued' | 'running' | 'complete' | 'failed';

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export interface Session {
  token: string;
  userId: string;
  createdAt: string;
}

export interface SearchJob {
  id: string;
  userId: string;
  keyword: string;
  locationText?: string | null;
  maxResults: number;
  status: SearchStatus;
  errorMessage?: string | null;
  createdAt: string;
  completedAt?: string | null;
}

export interface ListingLead {
  id: string;
  searchId: string;
  title: string;
  price?: number | null;
  locationText?: string | null;
  postedAt?: string | null;
  postType?: string | null;
  posterName?: string | null;
  summary?: string | null;
  postUrl: string;
  phoneNumber?: string | null;
  phoneStatus: 'available' | 'not_available' | 'blocked' | 'error';
  scrapedAt: string;
  rawPayload?: Record<string, unknown>;
}

export interface UserSettings {
  userId: string;
  n8nWebhookUrl?: string | null;
  updatedAt: string;
}
