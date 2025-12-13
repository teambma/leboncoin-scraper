'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import styles from '@/styles/app-layout.module.css';

export default function LogoutButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const handleClick = () => {
    if (pending) return;
    startTransition(async () => {
      await fetch('/api/logout', { method: 'POST' });
      router.replace('/login');
    });
  };

  return (
    <button className={styles.logoutButton} onClick={handleClick} disabled={pending}>
      {pending ? 'Logging out…' : 'Log out'}
    </button>
  );
}
