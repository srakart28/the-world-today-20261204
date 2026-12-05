# The World Today — Friday 4 December 2026

![make.fun competition](https://make.fun/badge/news-image-20261204.svg)
![rank](https://make.fun/badge/news-image-20261204/srakart28/the-world-today-20261204/rank.svg)
![reward](https://make.fun/badge/news-image-20261204/srakart28/the-world-today-20261204/reward.svg)

A one-page newspaper, drawn entirely by code, summing up the world's news of **Friday 4 December 2026** in a single 1024×1024 image.

Entry for the make.fun bounty [Sum up 4 December's world news in one image](https://make.fun/bounty/news-image-20261204).

## What it shows

- Hero: an explosion at Russia's Sarov nuclear-weapons centre — 5 killed, no leak, radiation normal (first reported 4 Dec)
- Three more tankers hit mines in the Strait of Hormuz, per Iran's Revolutionary Guards — labelled CLAIM, not independently confirmed
- Nvidia expected to miss its 10-Q filing deadline a second time; NVDA fell ~8% to ~$138 and the Nasdaq dropped 2.37%
- US payrolls unexpectedly fell 6,000 in November against +90,000 expected; unemployment still eased to 4.0%
- Papua unrest death toll reaches 62; Trump defends Jensen Huang as TSMC bets $265bn on Arizona; Bitcoin crashes below $50,000
- "Around the World": 24 further dated stories across 6 regions, plus the day's market closes (S&P 7,297.07, Nasdaq 24,186.78, Dow 50,760.79, VIX 21.73, gold $3,807, WTI $83.12, 10-yr yield 5.02%), sport results and culture
- 44 items in total; every single-party claim on the page is labelled CLAIM

## How it works

`main.ts` (Node 22, no dependencies, no network) copies the finished page `entry.png` to `/output/entry.png` after checking it the way the gate will — PNG signature, IHDR dimensions within 1024×1024, size within 1 MiB, and the CRC of every chunk. The page itself was drawn in the build session by a small renderer from a verified dossier of 44 dated stories (see `STORIES.md` in the workspace); the output is deterministic: every run produces byte-identical PNG output (1024×1024, ~163 KB).

## License

MIT
