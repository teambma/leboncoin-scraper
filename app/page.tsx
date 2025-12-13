import Link from 'next/link';
import styles from '@/styles/landing.module.css';

export default function LandingPage() {
  return (
    <main className={styles.container}>
      <section className={styles.card}>
        <p className={styles.beta}>MVP • Private Beta</p>
        <h1>Leboncoin leads without the grind.</h1>
        <p className={styles.lede}>
          Run focused searches, capture fresh listings, and push them into n8n in seconds. This MVP
          proves the fastest route from Leboncoin to your workflow.
        </p>
        <div className={styles.actions}>
          <Link href="/signup" className={styles.ctaPrimary}>
            Create account
          </Link>
          <Link href="/login" className={styles.ctaSecondary}>
            I already have access
          </Link>
        </div>
      </section>
    </main>
  );
}
