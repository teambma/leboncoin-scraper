'use client';

import { useState } from 'react';
import Link from 'next/link';
import styles from '@/styles/search.module.css';
import { DEFAULT_MAX_RESULTS, MAX_RESULTS_LIMIT } from '@/lib/constants';

export default function SearchPage() {
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [maxResults, setMaxResults] = useState(DEFAULT_MAX_RESULTS);
  const [status, setStatus] = useState<'idle' | 'loading' | 'complete' | 'failed'>('idle');
  const [jobId, setJobId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!keyword.trim()) {
      setError('Keyword is required');
      return;
    }
    setError(null);
    setStatus('loading');

    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keyword, location_text: location, max_results: maxResults })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Search failed');
      }
      setJobId(data.searchId);
      setStatus('complete');
    } catch (err) {
      setStatus('failed');
      setError(err instanceof Error ? err.message : 'Unknown error');
    }
  };

  return (
    <section className={styles.panel}>
      <h1>Run a Leboncoin search</h1>
      <p>Keyword is required. Up to 5 manual scrapes per day in this MVP.</p>
      <form onSubmit={handleSubmit}>
        <div className={styles.field}>
          <label htmlFor="keyword">Keyword *</label>
          <input
            id="keyword"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="e.g., iphone 14 pro"
            required
          />
        </div>
        <div className={styles.row}>
          <div className={styles.field}>
            <label htmlFor="location">Location</label>
            <input
              id="location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., Paris"
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="maxResults">Max results</label>
            <select
              id="maxResults"
              value={maxResults}
              onChange={(e) => setMaxResults(Number(e.target.value))}
            >
              {[10, 15, 20].map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className={styles.actions}>
          <button type="submit" className={styles.primaryButton} disabled={status === 'loading'}>
            {status === 'loading' ? 'Searching…' : 'Search Leboncoin'}
          </button>
          <span className={styles.statusBadge}>{status}</span>
        </div>
        {error && <p className={styles.error}>{error}</p>}
        {jobId && status === 'complete' && (
          <Link className={styles.successLink} href={`/app/results/${jobId}`}>
            View {maxResults} results →
          </Link>
        )}
      </form>
      <small>Hard limit: {MAX_RESULTS_LIMIT} leads per scrape.</small>
    </section>
  );
}
