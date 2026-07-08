# Reno Notice Board

A Next.js Pages Router notice board built for the Reno Platforms Web Development Assignment. It supports full create, read, update and delete through API routes, Prisma database persistence, server-side validation and urgent-first ordering at query level.

## Tech stack

- Next.js Pages Router
- Prisma Client
- MySQL-compatible hosted database, such as TiDB Cloud
- Plain responsive CSS
- Vercel hosting

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env` from `.env.example` and add your hosted database URL:

```bash
cp .env.example .env
```

3. Push the Prisma schema:

```bash
npm run db:push
```

4. Start the development server:

```bash
npm run dev
```

Open `http://localhost:3000`.

For quick local UI testing without a database URL, the development server uses a small `.data/notices.json` fallback. This fallback is disabled in production. For final submission and Vercel deployment, add a hosted `DATABASE_URL` as required by the assignment.

## API routes

- `GET /api/notices` - list notices with urgent notices first using Prisma `orderBy`
- `POST /api/notices` - create a notice with server-side validation
- `GET /api/notices/:id` - read a single notice
- `PUT /api/notices/:id` - update a notice
- `DELETE /api/notices/:id` - delete a notice

## Vercel deployment

1. Create a free hosted database, for example TiDB Cloud.
2. Add `DATABASE_URL` in Vercel Project Settings under Environment Variables.
3. Set the Vercel root directory to `frontend` if this repository contains other folders.
4. Deploy this repository to Vercel.

The production build runs `prisma db push` before `next build`, so the `Notice` table is synced automatically after `DATABASE_URL` is set.

## One improvement with more time

I would add authenticated admin access and file uploads for notice images, so only approved staff can manage notices and image handling is not limited to external URLs.

## AI usage

AI was used to read the assignment PDF, plan the implementation, generate the initial Next.js/Prisma code, and refine the visual design. The stack, API behavior, validation rules and README were aligned manually with the assignment requirements.
