# Leboncoin Scraper MVP

A minimal Next.js app that lets users create an account, run Leboncoin searches, inspect the scraped leads, and export them to an n8n webhook. All persistence is in-memory for the MVP so it can run without external services.

## Getting started

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Features
- Email/password auth with cookie-based sessions
- Search workspace with keyword, location, and max-result inputs (hard limit 20)
- Mock scraper that generates realistic listings and updates job status
- Results dashboard with lead table (title, price, location, posted date, poster, phone, type, scraped time, URL)
- Settings view to store an n8n webhook URL and one-click exports
- Simple daily quota enforcement (5 searches per user)

Because everything is in-memory, restart the server to reset users/jobs. Hook up real storage + scraping workers when moving beyond the MVP.
