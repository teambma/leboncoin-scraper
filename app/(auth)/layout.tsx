import styles from '@/styles/auth-layout.module.css';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className={styles.wrapper}>
      <section className={styles.panel}>{children}</section>
    </main>
  );
}
