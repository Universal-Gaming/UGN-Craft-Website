# UGN Craft — Official website

The official hub for **UGN Studios' first full game**. UGN Craft is an original multiplayer voxel sandbox for Discord Activities and web browsers in ongoing development.

- Official site: https://ugncraft.universalgaming.us/
- Play: https://craft.sdk.universalgaming.us/
- Game source: https://github.com/Universal-Gaming/UGN-Craft
- UGN Studios Discord: https://discord.gg/h5YPnGNJCQ
- Universal Gaming Network Discord: https://discord.universalgaming.us/

The site is static, responsive, and deployed using GitHub Pages from the main branch. The wiki registry and recipes are snapshots of UGN Craft Preview 10.3 and should be refreshed as the game evolves. The visitor counter uses the same hits.sh service as UGN Links; it counts visits, not unique players.

## Local preview

Run `python -m http.server 8000` from the repository root and open http://localhost:8000/. No dependencies or build step are required.

Concept art is illustrative and independent from in-game graphics. No gameplay or backend files in the UGN-Craft repository are modified.

## Development history and discovery

The release archive records 69 verified milestones and 299 source commits, including labels recovered from the game's early HUD. The site checks the public game repository on load and every five minutes while visible, with a cached fallback when GitHub is unavailable. Updates are source milestones, not guarantees of production deployment. The public canonical URL, Open Graph / Twitter card, structured game data, robots.txt and sitemap.xml enable search and social discovery.

## Search discovery pages

- `/discord/`: launch, invite and troubleshooting guide.
- `/guide/`: world setup, controls, crafting and multiplayer.
- `/changelog/`: crawlable static release archive as of the recorded snapshot. The homepage remains the live history; refresh the static archive when publishing a revised snapshot.

All four URLs have unique canonical metadata and are included in `sitemap.xml`; secondary pages have breadcrumb structured data and plain HTML without a JS dependency. The image sitemap points to original UGN Craft artwork and wordmark.
