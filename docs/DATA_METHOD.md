# Historical market data: the Anchor & Tick method

## The constraint

Twelve markets, four centuries, itch's file-count and size ceilings. A tick archive is impossible and unnecessary. The game needs a path that is recognisably the market's shape and honest about what is documented.

## The encoding

Each market is a small **Anchor & Tick** document:

1. **Anchors** — 15–21 dated closes (or documented exchange-rate observations) per market, stored as `[date, log price]`. Dates are ISO strings; prices are in the market's own nominal unit.
2. **Monotone cubic interpolation** in log-price (Fritsch–Carlson). Monotone, not plain cubic: an overshooting spline would print a price nobody printed — fatal in a hyperinflation.
3. **Microstructure** — a seeded deterministic jitter (mulberry32) added between anchors, scaled by the local volatility. The seed travels in the Journey save, so a resumed run sees the same tape.
4. **Normalisation** — the tape is normalised for the screen; the HUD prints the real date and session clock, and the splash manual states the path is a reconstruction.

Payload: a few hundred numbers for all twelve markets, versus gigabytes for ticks. The entire dataset lives in `live/js/data/markets.js`.

## The twelve legs

| # | Place | Date | Exchange / instrument | Money |
|---|---|---|---|---|
| 1 | Amsterdam | 1604–1607 | VOC share, Amsterdam exchange | Dutch guilder |
| 2 | London | 1719–1720 | South Sea Company share | Pound sterling |
| 3 | Paris | 1719–1720 | Mississippi Company / John Law | Livre tournois |
| 4 | Vienna | 1873 | Vienna Stock Exchange | Austro-Hungarian gulden |
| 5 | Berlin | 1922–1923 | USD/DEM paper mark | Papiermark |
| 6 | New York | 1929 | Dow Jones Industrial Average | US dollar |
| 7 | Budapest | 1945–1946 | Pengő hyperinflation | Pengő |
| 8 | Tokyo | 1989 | Nikkei 225 | Yen |
| 9 | Mexico City | 1994 | IPC / tesobono crisis | Peso |
| 10 | Moscow | 1998 | GKO market / default | Rouble |
| 11 | New York | 2008 | S&P 500 / credit crisis | US dollar |
| 12 | Bitcoin | 2026 | BTC/USD, 24/7 network market | Bitcoin (XDR scoring) |

## Worked anchors

- Dow Jones: 381.17 on 3 September 1929; the 1929–32 decline; the 1932 trough; the recovery.
- Nikkei 225: 38,915.87 on 29 December 1989; the long deflation.
- S&P 500: 676.53 on 9 March 2009; the 2007 peak; the Lehman weeks.
- Pengő: the 1946 hyperinflation, where the unit of account ceased to be a unit.
- Amsterdam: the VOC share around the 1602 charter and the 1607–09 secondary market.

## Purchasing power and XDR

Every pickup pays a **nominal** amount in the local money and is banked as **XDR** at a purchasing-power weight (`CURRENCIES[code].power`). The weights are order-of-magnitude, not a price index: the guilder buys real things; the 1946 pengő buys, to twenty-eight decimals, nothing. Cards can change the unit of account (Indexation, Dollarisation), which is the point of those cards.

## Caveats

- The intraday path is reconstructed, not historical tick data. The game says so.
- Early modern "closes" are often merchant quotations, not a continuous auction; the anchor notes say which.
- The 2026 Bitcoin leg is a game leg, not a forecast.
- This is edutainment, not investment advice.
