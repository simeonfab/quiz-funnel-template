# Quiz Funnel Template

The archetype quiz I use to turn LinkedIn attention into booked calls.

Ten questions, a progress bar, six archetypes. Each result page routes to one next step: book a call, leave an email, or share your result.

## What's included

| Part | Detail |
|---|---|
| Scoring | Weighted answers map to six archetypes, with a percentage mix for each person |
| Results | One page per archetype with its own emblem and call to action |
| Storage | Supabase tables with insert-only access. Visitors can't read other responses |
| Rarity stats | Shown only after 50 responses, from an aggregate-only database function |
| Sharing | Social cards for every result |

Runs on the free tiers of Vercel and Supabase.


## Set it up

```bash
npm install
cp .env.example .env.local   # add your Supabase, booking link and domain
npm run dev
```

Run `supabase-setup.sql` once in a fresh Supabase project. Edit the questions and archetypes in `lib/quiz-data.ts`, then run `npm run og` to redraw the share cards.

Built by [Simeon Fabowale-Makinde](https://simeonfab.com).
