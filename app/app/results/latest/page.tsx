import Link from 'next/link';
import { redirect } from 'next/navigation';
import styles from '@/styles/results.module.css';
import { getUserFromCookies } from '@/lib/auth';
import { db } from '@/lib/db';

export default function LatestResultsPage() {
  const user = getUserFromCookies();
  if (!user) {
    redirect('/login');
  }

  const searches = db.listSearchJobs(user.id, 20);

  if (searches.length === 0) {
    return (
      <section className={styles.summaryCard}>
        <h1>No saved results yet</h1>
        <p className={styles.emptyState}>
          Run a search and you&apos;ll be redirected to its results page automatically.
        </p>
        <Link className={styles.linkButton} href="/app/search">
          Go to search workspace →
        </Link>
      </section>
    );
  }

  return (
    <section className={styles.summaryCard}>
      <h1>Recent searches</h1>
      <p className={styles.emptyState}>
        Select a search to reopen its saved results. You can run a new search from the workspace at
        any time.
      </p>
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Keyword</th>
              <th>Location</th>
              <th>Status</th>
              <th>Requested</th>
              <th>Created</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {searches.map((search) => (
              <tr key={search.id}>
                <td>{search.keyword}</td>
                <td>{search.locationText || '—'}</td>
                <td>
                  <span className={styles.badge}>{search.status}</span>
                </td>
                <td>{search.maxResults}</td>
                <td>{new Date(search.createdAt).toLocaleString()}</td>
                <td>
                  <Link className={styles.linkButton} href={`/app/results/${search.id}`}>
                    Open →
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
