# BuildRush — Visual Website Builder Competition

A 30-minute individual web builder competition platform built for TECHNOVA 2026.

## Quick Start

1. Visit the deployed URL
2. Click "Start Challenge" on the landing page
3. Register with your name and college
4. Choose a template
5. Build your tech fest website in 30 minutes!

## Tech Stack

- Pure HTML5, CSS3, ES Modules
- Supabase (PostgreSQL cloud database)
- Vercel (static hosting)

## Setup

### Database (Supabase)

1. Create a free project at [supabase.com](https://supabase.com)
2. Run the SQL from `supabase_schema.sql` in the Supabase SQL Editor
3. Update `js/supabase.js` with your project URL and anon key

### Deploy

```bash
npx vercel
```

## License

MIT
