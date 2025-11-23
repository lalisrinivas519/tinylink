# TinyLink - URL Shortener

A URL shortening service built with Next.js 14, TypeScript, and PostgreSQL (Neon).

## Features

- ✅ Create short links with custom or auto-generated codes
- ✅ Track click statistics for each link
- ✅ View detailed stats per link
- ✅ Delete links
- ✅ Dark/Light theme toggle
- ✅ Responsive design
- ✅ HTTP 302 redirects
- ✅ Health check endpoint

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL (Neon)
- **Styling**: Tailwind CSS
- **Hosting**: Vercel

## Quick Setup

### 1. Create the project

```bash
npx create-next-app@latest tinylink
cd tinylink
```

### 2. Install dependencies

```bash
npm install @neondatabase/serverless
```

### 3. Setup Database

1. Create a free account at [Neon](https://neon.tech)
2. Create a new project
3. Run the SQL from `database-schema.sql` in the SQL Editor
4. Copy your connection string

### 4. Environment Variables

Create `.env.local`:

```bash
DATABASE_URL=postgresql://user:password@host/dbname
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

### 5. Run Development Server

```bash
npm run dev
```

Visit http://localhost:3000

## Project Structure

```
tinylink/
├── app/
│   ├── api/
│   │   └── links/
│   │       ├── route.ts              # GET /api/links, POST /api/links
│   │       └── [code]/
│   │           └── route.ts          # GET /api/links/:code, DELETE /api/links/:code
│   ├── code/
│   │   └── [code]/
│   │       └── page.tsx              # Stats page /code/:code
│   ├── healthz/
│   │   └── route.ts                  # Health check /healthz
│   ├── [code]/
│   │   └── route.ts                  # Redirect /:code
│   ├── page.tsx                      # Dashboard /
│   ├── layout.tsx                    # Root layout
│   └── globals.css                   # Global styles
├── database-schema.sql               # Database setup
├── .env.example                      # Environment variables template
└── README.md                         # This file
```

## API Endpoints

| Method | Path | Description | Status Codes |
|--------|------|-------------|--------------|
| POST | `/api/links` | Create a new short link | 201, 400, 409, 500 |
| GET | `/api/links` | List all links | 200, 500 |
| GET | `/api/links/:code` | Get stats for a link | 200, 404, 500 |
| DELETE | `/api/links/:code` | Delete a link | 200, 404, 500 |
| GET | `/:code` | Redirect to target URL | 302, 404, 500 |
| GET | `/healthz` | Health check | 200 |

## Routes

| Path | Description |
|------|-------------|
| `/` | Dashboard - List, create, and delete links |
| `/code/:code` | Stats page for a specific link |
| `/:code` | Redirect to target URL (302) |
| `/healthz` | Health check endpoint |

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Go to [Vercel](https://vercel.com)
3. Import your repository
4. Add environment variables:
   - `DATABASE_URL` - Your Neon connection string
   - `NEXT_PUBLIC_BASE_URL` - Your Vercel URL (e.g., https://your-app.vercel.app)
5. Deploy!

### Deploy to Render

1. Create a new Web Service
2. Connect your repository
3. Build Command: `npm install && npm run build`
4. Start Command: `npm start`
5. Add environment variables
6. Deploy!

## Features Checklist

- [x] Create short links with validation
- [x] Custom short codes (6-8 alphanumeric)
- [x] Auto-generate codes if not provided
- [x] Duplicate code detection (409 error)
- [x] HTTP 302 redirects
- [x] Click tracking
- [x] Last clicked timestamp
- [x] Delete links
- [x] Dashboard with table
- [x] Stats page for individual links
- [x] Health check endpoint
- [x] Responsive design
- [x] Dark/Light theme
- [x] Copy link functionality
- [x] Error handling and validation
- [x] Loading states
- [x] Empty states

## Development Notes

- Custom codes must match regex: `[A-Za-z0-9]{6,8}`
- URLs must start with `http://` or `https://`
- Duplicate codes return HTTP 409
- Database uses PostgreSQL with indexes for performance
- All timestamps are stored in UTC

## Testing

The application supports automated testing with the following conventions:

- `/healthz` returns 200 with `{ ok: true, version: "1.0" }`
- POST `/api/links` with existing code returns 409
- GET `/:code` performs 302 redirect
- DELETE `/api/links/:code` makes `/:code` return 404

## License

MIT