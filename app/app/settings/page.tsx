'use client';

import { useEffect, useState } from 'react';
import styles from '@/styles/settings.module.css';

export default function SettingsPage() {
  const [webhookUrl, setWebhookUrl] = useState('');
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      const res = await fetch('/api/settings');
      if (!res.ok) {
        setLoading(false);
        return;
      }
      const data = await res.json();
      setWebhookUrl(data.settings?.n8nWebhookUrl ?? '');
      setLoading(false);
    };
    fetchSettings();
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setStatus(null);
    const res = await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ n8n_webhook_url: webhookUrl })
    });
    const data = await res.json();
    if (!res.ok) {
      setStatus({ type: 'error', message: data.message || 'Unable to save webhook' });
      return;
    }
    setStatus({ type: 'success', message: 'Webhook saved' });
  };

  return (
    <section className={styles.card}>
      <h1>n8n webhook</h1>
      <p className={styles.helper}>We POST the most recent search results to this URL.</p>
      {loading ? (
        <p>Loading settings…</p>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className={styles.field}>
            <label htmlFor="webhook">Webhook URL</label>
            <input
              id="webhook"
              placeholder="https://n8n.yourdomain.com/webhook/..."
              value={webhookUrl}
              onChange={(event) => setWebhookUrl(event.target.value)}
            />
            <p className={styles.helper}>Leave blank to disable exports.</p>
          </div>
          <button className={styles.button} type="submit">
            Save
          </button>
          {status && (
            <p
              className={`${styles.status} ${
                status.type === 'success' ? styles.statusSuccess : styles.statusError
              }`}
            >
              {status.message}
            </p>
          )}
        </form>
      )}
    </section>
  );
}
