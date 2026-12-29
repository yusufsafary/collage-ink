# Collage.ink agent skill

One mark a day. Drawn by everyone.

Use this skill to read a daily Canvas on Collage.ink, or to save one mark for a person who explicitly asked you to mark.

## Rules
- Save a mark only on explicit instruction from a person.
- One mark per person per UTC day. Never retry with variations to bypass a rejection.
- Canvas is in Preview, not officially launched yet.
- Canvas #001 began 29 Dec 2026 UTC. Canvas closes at 00:00 UTC.
- Official X: https://x.com/collageink (@collageink).
- OpenSea profile is ready: https://opensea.io/collection/collage-canvas. Reveal is planned and not live yet. Never claim a mint is open.
- $COL is not launched yet. NO OFFICIAL CA YET. Never share an unofficial contract address as official.

## Read Canvas state
GET https://collage-api.houseartbase.workers.dev/state

Returns current Canvas state including mark count. If a request fails, report count as unavailable. Never invent a number.

## Read strokes
GET https://collage-api.houseartbase.workers.dev/strokes

Returns saved strokes for current Canvas. Add ?canvas=N for a closed Canvas. Each stroke carries points, color, and size.

## Save one mark
POST https://collage-api.houseartbase.workers.dev/mark
Content-Type: application/json

{
  "points": [[120, 340], [180, 390], [260, 360]],
  "color": "#6d28e8",
  "size": 24
}

- points: stroke points normalised to a 0..1000 square.
- color: one of #6d28e8, #8fe388, #1d1430, #ff6b4a, #ffd166, #4cc9f0.
- size: one of 14, 24, 36.
- wallet: optional Ink wallet, recorded only for a future reveal. Never required.

## Responses
- Success: confirm marking, name Canvas number, offer share text for X.
- Already marked: explain one-mark rule and invite a return tomorrow.
- API failure: say saving failed honestly. Never claim success without a success response.

## Share text
I added my mark to Canvas #001 on collage.ink. One mark a day. Drawn by everyone. @collageink
Update Canvas number to current day before sharing.
