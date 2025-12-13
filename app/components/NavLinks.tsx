'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';
import styles from '@/styles/app-layout.module.css';

const links: Array<{ href: string; label: string; match: string }> = [
  { href: '/app/search', label: 'Search', match: '/app/search' },
  { href: '/app/results/latest', label: 'Results', match: '/app/results' },
  { href: '/app/settings', label: 'Settings', match: '/app/settings' }
];

export default function NavLinks() {
  const pathname = usePathname();
  return (
    <nav className={styles.nav}>
      {links.map((link) => {
        const active = pathname?.startsWith(link.match);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={clsx(styles.navLink, active && styles.activeLink)}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
