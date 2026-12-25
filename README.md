# Brandpost Studio

Concept project. Set up a personal brand once and plan 30 days of LinkedIn posts. Not made by or linked to LinkedIn.

## Run it

```bash
npm install
npm run dev
```

The three sample profiles work without an API key. To switch on AI writing, copy `.env.example` to `.env.local` and add a key.

## Environment variables

| Name | Needed | What it does |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | For AI writing | Read on the server only, in `src/lib/ai.ts` |
| `DEMO_AI_REQUESTS_PER_DAY` | No, default 20 | AI requests per visitor per day (resets at midnight UTC) |
| `DEMO_LIMIT_SECRET` | No | Signs the limit cookie. Falls back to a value made from the API key |

## Put it on Vercel

1. Push this folder to a Git repository and import it in Vercel. It is a standard Next.js app, so the default build settings work.
2. Add `ANTHROPIC_API_KEY` under Environment Variables. Without it the site still works, with AI writing switched off.
3. Set a monthly spending limit on the key.

## Demo limit

There is no database, so the limit uses a signed cookie plus a per-IP count in server memory. It stops ordinary overuse. Someone determined could get around it, so set a monthly spending limit on the API key as well. A Vercel Firewall rate limit on `/api/ai` adds another layer.

## Sample portraits

The three portraits in `public/headshots/` are AI-generated pictures of people who don't exist. The app says so on the profile picker and in Settings.

Every portrait is drawn by `Portrait` in `src/components/ui.tsx`. To change one, replace the file, or point `headshot` in `src/data/samples/` at another. Set it to `null` for initials. Visitors who have already opened that sample see the change after "Reset sample".

## Profiles

There are no accounts or passwords. Each person who sets up a brand gets a profile in that browser. "Log out" closes it so the next person can start, and can also delete the work. Saved profiles are listed on the start page.

## Fonts and styles

All 1,971 families on Google Fonts can be used for headings. The list is `src/data/google-fonts.json`, and `src/lib/fonts.ts` loads a family from `fonts.googleapis.com` when someone picks it. Five fonts are bundled and work offline.

A design style (`src/lib/looks.ts`) sets where words sit and one small detail. People can pick a built-in one, or bring a link or image. `src/lib/reference.ts` reads the image's colors and layout in the browser: where the words, photo and shapes sit. When AI is on, the image also goes to Claude (`readLook` in `src/lib/ai.ts`), which reads the lettering and finer details. Only the style is used, never the image's words or subject. People can change every part by hand and add their own photo, which stays in the browser. `src/app/api/picture/route.ts` fetches the preview picture of a public page, such as a pin, a post or a portfolio. It opens public https addresses only (`src/lib/public-fetch.ts`) and stores nothing. Posts that need a login can’t be read, so people paste a screenshot instead.

Several pictures, or one screenshot of an Instagram page, give a set of styles. `src/lib/grid.ts` finds the posts in the screenshot, each is read as its own style, and the posts in the plan take turns with them (`brandFor` in `src/lib/slides.ts`).

Claude can also draw a full design for a post after its sample (`drawPost` in `src/lib/ai.ts`). It answers with HTML, which is never inserted into the page: `src/lib/art.ts` reads it into a small tree of allowed tags and styles, and `src/components/art-design.tsx` draws that with the post’s current words. Words that aren’t in the post are taken out.

A post can also go without a design, or with a prompt for another image or video tool. `src/lib/prompt.ts` writes the prompt from the post, the brand’s style and what the person asks for. When AI is on, Claude fits it closer to the post.

## Where things are

- `src/data/samples` sample profiles and their hand-written plans
- `src/lib/rules.ts` hook length, banned phrases, unsupported claims
- `src/lib/plan.ts` schedule building and protection of edited posts
- `src/lib/demo-limit.ts` daily allowance
- `src/app/api/ai/route.ts` the only place AI is called from
- `src/data/samples/content` hooks, captions, slides and scripts of the sample posts
- `src/components/slide-design.tsx` every carousel slide and image post
- `src/components/video/post-video.tsx` the video, `src/lib/video-timing.ts` its length and captions
- `src/lib/export-media.ts` PNG, PDF and MP4 export

## Exports

The Export page makes three files for the whole plan or one week:

- **Designs, ZIP**: a folder per post with PNGs, the carousel PDF, `post.txt` and, if switched on, the MP4
- **Captions, PDF**: a page per post (`src/lib/export-booklet.ts`). Lines with emoji or non-Latin letters are added as pictures, because the bundled fonts only cover Latin
- **Captions, CSV**: a row per post. A cell that starts with `=`, `+`, `-` or `@` gets a leading `'` so spreadsheets don't run it as a formula

PNG, PDF and MP4 files are made in the visitor's browser, so there is no render server. MP4 export needs a browser with H.264 encoding, such as a current Chrome or Edge.

Videos use [Remotion](https://www.remotion.dev/license). It is free for individuals and companies of up to 3 people. Larger companies need a paid licence. Each MP4 export sends a usage event to remotion.pro with the site address and whether the export worked. It holds no post content.

Keep `turbopackScopeHoisting: false` in `next.config.ts`. Without it, exporting a video with sound fails.

The background music, `public/audio/soft-bed.mp3`, was made for this project. An uploaded voiceover stays in the visitor's browser.
