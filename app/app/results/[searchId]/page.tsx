'use client';

import { useEffect, useState } from 'react';
import clsx from 'clsx';
import styles from '@/styles/results.module.css';

type Listing = {
  id: string;
  title: string;
  price?: number | null;
  locationText?: string | null;
  postedAt?: string | null;
  postType?: string | null;
  posterName?: string | null;
  summary?: string | null;
  postUrl: string;
  phoneNumber?: string | null;
  phoneStatus: string;
  scrapedAt: string;
};

type SearchJobResponse = {
  search: {
    id: string;
    keyword: string;
    locationText?: string | null;
    maxResults: number;
    status: string;
    createdAt: string;
    completedAt?: string | null;
    errorMessage?: string | null;
  };
};

export default function ResultsPage({ params }: { params: { searchId: string } }) {
  const [job, setJob] = useState<SearchJobResponse['search'] | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setListings([]);
    setLoading(true);
    setError(null);
    setJob(null);
    setToast(null);
    let interval: ReturnType<typeof setInterval>;

    const fetchResults = async () => {
      const res = await fetch(`/api/search/${params.searchId}/results`, { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      setListings(data.listings ?? []);
    };

    const fetchStatus = async () => {
      const res = await fetch(`/api/search/${params.searchId}`, { cache: 'no-store' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.message ?? 'Search not found');
        setLoading(false);
        return true;
      }
      const data: SearchJobResponse = await res.json();
      setJob(data.search);
      setError(null);
      if (data.search.status === 'complete') {
        await fetchResults();
        setLoading(false);
        return true;
      }
      if (data.search.status === 'failed') {
        setError(data.search.errorMessage || 'Scrape failed. Try again from the search page.');
        setLoading(false);
        return true;
      }
      return false;
    };

    fetchStatus();
    interval = setInterval(async () => {
      const done = await fetchStatus();
      if (done) {
        clearInterval(interval);
      }
    }, 2000);

    return () => {
      clearInterval(interval);
    };
  }, [params.searchId]);

  const handleExport = async () => {
    setToast(null);
    try {
      const res = await fetch(`/api/search/${params.searchId}/export`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        setToast({ type: 'error', message: data.message || 'Export failed' });
        return;
      }
      setToast({
        type: 'success',
        message: `Webhook status: ${data.statusCode ?? 'sent'}`
      });
    } catch (error) {
      setToast({ type: 'error', message: error instanceof Error ? error.message : 'Export failed' });
    }
  };

  return (
    <div className={styles.layout}>
      <section className={styles.summaryCard}>
        <h1>Results overview</h1>
        {job ? (
          <div className={styles.meta}>
            <span>Status: <span className={styles.badge}>{job.status}</span></span>
            <span>Keyword: <strong>{job.keyword}</strong></span>
            {job.locationText && <span>Location: {job.locationText}</span>}
            <span>Requested: {job.maxResults}</span>
          </div>
        ) : (
          <p>Loading search…</p>
        )}
      </section>

      <section className={styles.exportCard}>
        <div className={styles.actions}>
          <button
            className={styles.exportButton}
            onClick={handleExport}
            disabled={!listings.length || job?.status !== 'complete'}
          >
            Export to n8n
          </button>
          <span className={styles.badge}>{listings.length} leads</span>
        </div>
        <p>Exports send the latest batch to your saved webhook as JSON.</p>
        {toast && (
          <p
            className={clsx(
              styles.toast,
              toast.type === 'success' ? styles.toastSuccess : styles.toastError
            )}
          >
            {toast.message}
          </p>
        )}
      </section>

      <section className={styles.tableWrapper}>
        {loading && <p>Scraping in progress…</p>}
        {!loading && error && <p className={styles.emptyState}>{error}</p>}
        {!loading && !error && listings.length === 0 && <p className={styles.emptyState}>No leads yet.</p>}
        {!loading && listings.length > 0 && (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Listing</th>
                <th>Price</th>
                <th>Location</th>
                <th>Posted</th>
                <th>Poster</th>
                <th>Phone</th>
                <th>Type</th>
                <th>Scraped</th>
                <th>Link</th>
              </tr>
            </thead>
            <tbody>
              {listings.map((listing) => (
                <tr key={listing.id}>
                  <td>
                    <strong>{listing.title}</strong>
                    {listing.summary && <p>{listing.summary}</p>}
                  </td>
                  <td>{listing.price != null ? `${listing.price} €` : '—'}</td>
                  <td>{listing.locationText ?? '—'}</td>
                  <td>{listing.postedAt ? new Date(listing.postedAt).toLocaleString() : '—'}</td>
                  <td>{listing.posterName ?? '—'}</td>
                  <td>{listing.phoneNumber ?? listing.phoneStatus}</td>
                  <td>{listing.postType ?? 'listing'}</td>
                  <td>{listing.scrapedAt ? new Date(listing.scrapedAt).toLocaleString() : '—'}</td>
                  <td>
                    <a
                      className={styles.linkButton}
                      href={listing.postUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Open →
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
