import { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import styles from '@/styles/app-layout.module.css';
import { getUserFromCookies, sanitizeUser } from '@/lib/auth';
import NavLinks from '@/app/components/NavLinks';
import LogoutButton from '@/app/components/LogoutButton';

export default function AppLayout({ children }: { children: ReactNode }) {
  const user = getUserFromCookies();
  if (!user) {
    redirect('/login');
  }
  const safeUser = sanitizeUser(user);

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div>
          <div className={styles.logo}>LBC Scraper</div>
          <NavLinks />
        </div>
      </aside>
      <section className={styles.content}>
        <div className={styles.topBar}>
          <span className={styles.userBadge}>{safeUser.email}</span>
          <LogoutButton />
        </div>
        {children}
      </section>
    </div>
  );
}
