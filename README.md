# Ayesha Ramzan — Portfolio

Personal portfolio built with Next.js 16 (App Router), Tailwind CSS 4 and Framer Motion, with **Aira**, an AI chat assistant that answers visitors' questions about Ayesha's work.

## Preview

![Ayesha Ramzan portfolio homepage on desktop and mobile](docs/images/project-preview.jpg)

## Getting started

```bash
npm install
cp .env.example .env.local   # add GEMINI_API_KEY to enable live AI replies
npm run dev
```

Open http://localhost:3000.

## Structure

- `src/data/profile.ts`: all content (profile, experience, projects, skills, certificates, services, FAQs, assistant settings). Edit this file to update the site.
- `src/components/`: page sections (Hero, About, Experience, Projects, Skills, Certificates, Services, Contact) and the `ChatBot` widget.
- `src/lib/knowledge.ts`: builds Aira's system prompt from `profile.ts`, plus offline fallback answers.
- `src/app/api/chat/route.ts`: streaming chat endpoint (Gemini), with input limits and per-IP rate limiting. With no `GEMINI_API_KEY` set, or if Gemini fails, it falls back to the built-in answers.
- `public/projects/`: project screenshots (`.webp`).

## Scripts

- `npm run dev`: development server
- `npm run build`: production build
- `npm run lint`: ESLint

## Tests

```bash
npm ci
npx playwright install chromium
npm run lint
npm test
```

`npm run test:unit` runs the portfolio and chat logic tests, including Gemini SDK calls backed by fixture responses. `npm run test:e2e` builds the app and starts its own server on `127.0.0.1:3210` for HTTP integration and Chromium browser tests. It disables the live Gemini key and uses fresh browser contexts. The contact test captures the email draft URL in Chromium without sending an email.

The portfolio reads its content from TypeScript and keeps theme preferences in the browser. There is no database, account system, or authenticated CRUD API to seed or exercise.
