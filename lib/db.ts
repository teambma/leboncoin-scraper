import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import type {
  ListingLead,
  SearchJob,
  Session,
  User,
  UserSettings
} from '@/lib/types';

const keyFromQuota = (userId: string, day: string) => `${userId}:${day}`;

type PersistedPayload = {
  users: User[];
  sessions: Array<[string, Session]>;
  searchJobs: SearchJob[];
  listings: ListingLead[];
  settings: Array<[string, UserSettings]>;
  dailySearchCounts: Array<[string, number]>;
};

const defaultPayload = (): PersistedPayload => ({
  users: [],
  sessions: [],
  searchJobs: [],
  listings: [],
  settings: [],
  dailySearchCounts: []
});

class PersistentDatabase {
  private users: User[];
  private sessions: Map<string, Session>;
  private searchJobs: SearchJob[];
  private listings: ListingLead[];
  private settings: Map<string, UserSettings>;
  private dailySearchCounts: Map<string, number>;
  private readonly filePath: string;

  constructor(filePath = path.join(process.cwd(), 'data', 'db.json')) {
    this.filePath = filePath;
    const payload = this.loadFromDisk();
    this.users = payload.users;
    this.sessions = new Map(payload.sessions);
    this.searchJobs = payload.searchJobs;
    this.listings = payload.listings;
    this.settings = new Map(payload.settings);
    this.dailySearchCounts = new Map(payload.dailySearchCounts);
  }

  private loadFromDisk(): PersistedPayload {
    try {
      const contents = fs.readFileSync(this.filePath, 'utf8');
      const parsed = JSON.parse(contents) as Partial<PersistedPayload>;
      return {
        ...defaultPayload(),
        ...parsed,
        sessions: parsed.sessions ?? [],
        settings: parsed.settings ?? [],
        dailySearchCounts: parsed.dailySearchCounts ?? []
      };
    } catch {
      return defaultPayload();
    }
  }

  private persist() {
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    const payload: PersistedPayload = {
      users: this.users,
      sessions: Array.from(this.sessions.entries()),
      searchJobs: this.searchJobs,
      listings: this.listings,
      settings: Array.from(this.settings.entries()),
      dailySearchCounts: Array.from(this.dailySearchCounts.entries())
    };
    fs.writeFileSync(this.filePath, JSON.stringify(payload, null, 2), 'utf8');
  }

  createUser(email: string, passwordHash: string): User {
    const user: User = {
      id: randomUUID(),
      email: email.toLowerCase(),
      passwordHash,
      createdAt: new Date().toISOString()
    };
    this.users.push(user);
    this.persist();
    return user;
  }

  findUserByEmail(email: string) {
    return this.users.find((user) => user.email === email.toLowerCase()) || null;
  }

  getUser(userId: string) {
    return this.users.find((user) => user.id === userId) || null;
  }

  createSession(userId: string): Session {
    const session: Session = {
      token: randomUUID(),
      userId,
      createdAt: new Date().toISOString()
    };
    this.sessions.set(session.token, session);
    this.persist();
    return session;
  }

  getSession(token: string) {
    return this.sessions.get(token) ?? null;
  }

  deleteSession(token: string) {
    this.sessions.delete(token);
    this.persist();
  }

  createSearchJob(input: Omit<SearchJob, 'id' | 'status' | 'createdAt'>) {
    const job: SearchJob = {
      id: randomUUID(),
      status: 'queued',
      createdAt: new Date().toISOString(),
      ...input
    };
    this.searchJobs.push(job);
    this.persist();
    return job;
  }

  updateSearchJob(id: string, updater: (job: SearchJob) => SearchJob) {
    const index = this.searchJobs.findIndex((job) => job.id === id);
    if (index === -1) return null;
    const updated = updater(this.searchJobs[index]);
    this.searchJobs[index] = updated;
    this.persist();
    return updated;
  }

  getSearchJob(id: string) {
    return this.searchJobs.find((job) => job.id === id) || null;
  }

  addListings(leads: ListingLead[]) {
    this.listings.push(...leads);
    this.persist();
  }

  getListings(searchId: string) {
    return this.listings.filter((listing) => listing.searchId === searchId);
  }

  listSearchJobs(userId: string, limit = 10) {
    return this.searchJobs
      .filter((job) => job.userId === userId)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, limit);
  }

  saveSettings(settings: UserSettings) {
    this.settings.set(settings.userId, settings);
    this.persist();
    return settings;
  }

  getSettings(userId: string) {
    return this.settings.get(userId) ?? null;
  }

  incrementDailySearch(userId: string, day: string) {
    const key = keyFromQuota(userId, day);
    const next = (this.dailySearchCounts.get(key) ?? 0) + 1;
    this.dailySearchCounts.set(key, next);
    this.persist();
    return next;
  }

  getDailySearchCount(userId: string, day: string) {
    return this.dailySearchCounts.get(keyFromQuota(userId, day)) ?? 0;
  }
}

export const db = new PersistentDatabase();
