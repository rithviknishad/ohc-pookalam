# Onam Pookalam Vote

A small voting site for the OHC Network. A voter enters a GitHub username and
likes a maximum of 3 pookalam designs. The `/stats` page shows the results.

## Stack

| Part | Tool |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) |
| UI | [Care UI](https://careui.ohc.network) shadcn registry |
| Style | Tailwind CSS 4, Figtree, Geist Mono, emerald primary |
| Database | SQLite through `better-sqlite3` |

## Start the site

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000.

## Build the site

```bash
pnpm build
pnpm start
```

## Deploy with Docker

```bash
docker compose up -d --build
```

The site starts on port 3000. The named volume `pookalam-data` keeps the votes.

**CAUTION: The votes are in the `/data` directory in the container. You must
attach a volume to `/data`. If you remove the volume, you lose all of the
votes.**

Read [DEPLOY.md](./DEPLOY.md) for the full instructions.

## Configuration

Copy `.env.example` to `.env.local`, then set the values that you need.

| Variable | Function |
| --- | --- |
| `GITHUB_TOKEN` | Optional. It increases the GitHub API rate limit. |
| `POOKALAM_DB_PATH` | Optional. It moves the SQLite file. |

## How the vote works

1. The voter enters a GitHub username.
2. The server reads `https://api.github.com/users/<username>`.
3. A bad username or an unknown username causes an error message.
4. The server stores the voter and sets a session cookie for 30 days.
5. The voter likes a maximum of 3 designs. A second click removes the like.
6. The vote counts stay hidden on the vote page. This prevents bias.

**Caution:** The site does not prove that the voter owns the GitHub account.
Use the site only in a group that you trust.

## Pages

| Path | Function |
| --- | --- |
| `/` | The gallery and the vote controls. |
| `/stats` | The summary, the leaderboard and the detailed analysis. |

## Designs

The 20 images are in `public/designs`. Each file has the name
`design-01.jpeg` to `design-20.jpeg`. To change the number of designs, edit
`DESIGN_COUNT` in `src/lib/designs.ts`.

## Data

The database file is `data/pookalam.db`. Git ignores this folder.

| Table | Contents |
| --- | --- |
| `voters` | 1 row for each GitHub user that signed in. |
| `votes` | 1 row for each like. The pair (voter, design) is unique. |

To clear all results, delete the `data` folder, then restart the server.

## Add more Care UI components

```bash
pnpm careui:add tooltip popover
```

## Checks

```bash
pnpm typecheck
pnpm lint
pnpm build
```
