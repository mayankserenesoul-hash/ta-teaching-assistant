# TA — Teaching Assistant

_Learn your way. Understand anything. Master every subject._

An AI-powered, gamified learning platform for Classes 1–12.

## What it does

- **Learn:** choose a class (and stream for 11–12), a subject and a topic, then pick one of 12 learning modes: Quiz, Revision, Flashcards, AI Tutor, Story, Practice, Homework Help, Doubt Solver, Study Plan, Mini Games, Boss Battle and Exam Mode. There is also a free-form Ask TA page.
- **Play:** XP, levels, gems, streaks, badges and daily missions. Sounds and read-aloud voice are optional.
- **Accounts (optional):** nickname + password. Guests can use everything; accounts save progress on the server, show learning history and join the leaderboard.
- **Demo Mode:** a 2-minute guided tour. Pre-written content is labelled SAMPLE; the Ask TA step uses the real AI and is labelled LIVE AI.
- **Admin:** `/admin` (password protected) with overview, student moderation, feature switches (AI / sign-ups / leaderboard), logs and a content overview.

## Honesty rules

- The AI is never faked. If it is offline, students see a friendly message, not invented text.
- Demo content is always labelled as sample content.
- API keys and the database address stay on the server. Students' typed text and passwords are never logged.
- Leaderboard scores are reported by each student's browser. The server limits how much XP one activity or one day can give, but treat the board as friendly fun.

## Run it on your computer

1. Install Node.js (LTS) from https://nodejs.org.
2. In this folder run `npm install`.
3. Copy `.env.example` to `.env.local` and fill in:

| Name | What it is |
| --- | --- |
| `GEMINI_API_KEY` | Your Google Gemini key (from Google AI Studio). Needed for the AI. |
| `GEMINI_MODEL` | The Gemini model name. |
| `AI_PROVIDER` | Leave as `gemini`. |
| `DATABASE_URL` | Your Neon connection string. Optional: without it the app runs in guest mode. |
| `ADMIN_PASSWORD` | Your own admin password, at least 12 characters. Without it `/admin` stays locked. |

4. If you use a database, open the Neon SQL Editor and run `db/all-in-one.sql` once.
5. Run `npm run dev` and open http://localhost:3000.

Never put real keys in `.env.example` or upload `.env.local` anywhere.

## Put it on the internet (Vercel + Neon)

1. Upload the project to a **private** GitHub repository (do not upload `.env.local`; `.gitignore` already blocks it).
2. On https://vercel.com choose **Add New → Project**, import the repository.
3. Under **Environment Variables** add the five names from the table above, with your real values.
4. Click **Deploy**.
5. Open `https://YOUR-SITE.vercel.app/api/health/db` (should say the database is connected), then `/demo`, then make a test account, then log in at `/admin`.

## Known limits

- Rate limits are remembered in each server's memory, so on a busy site they are only a soft brake. The admin AI switch is the real emergency stop.
- Passwords cannot be recovered (there is no email). Admin can reset progress and rename or delete accounts.
- Curriculum and demo content live in `src/lib/curriculum/data.ts` and `src/lib/demo/content.ts`. Quiz questions are written by the AI when asked.
- No automatic test suite yet; use the manual checklist in the project guide.
