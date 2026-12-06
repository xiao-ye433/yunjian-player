# 云笺 · Yunjian

A guofeng lyric player for the DeepSeek Harness sidebar. It keeps local audio and LRC files on the device, fetches synced lyrics from LRCLIB, follows the vocal character by character, and paints a background from the current song.

![Yunjian icon](assets/icon-180.png)

## Features

- **Sidebar panel** — open it from the panel list as 「云笺」.
- **Local library** — upload audio and LRC together; audio blobs and lyrics stay in the browser's IndexedDB and can be replayed from 「藏」 without picking the file again.
- **Online lookup** — search the public Apple Music catalog for official 30-second previews; fetch LRC or plain lyrics from LRCLIB. No paid or protected stream is bypassed.
- **Lyrics** — paste LRC or plain text, upload `.lrc`/`.txt`, convert plain text to evenly spaced LRC, and fine-tune the offset.
- **Tap sync studio** — decode the local audio waveform, play the song, press Space to stamp the selected line, undo or nudge by 0.1s, seek by clicking the waveform, then save the LRC back to the library.
- **Vocal-synced characters** — with LRC, each character appears across the active line's estimated singing interval. This is line-based timing, not phoneme or word-level alignment.
- **Effects** — fourteen stackable per-character effects: fade, rise, left/right drift, drop, pop, spin, ink bloom, glow, neon, sway, twinkle, gold sweep, and colour flow.
- **Looks** — bundled OFL calligraphy font, system font choices, font upload, size/colour/alignment/spacing, vertical layout, ink shadow, and cover/title/lyrics-derived or fixed backgrounds.
- **Favorites** — keep online tracks and local tracks in a queue; local favorites rebind to the saved library record.

## Install

Requires a DSH build with the sidebar/layout client packages. The bundle declares `dsh.bundle.patch` and `dsh.client.platform`.

From a checkout:

```powershell
dsh plugin add github:xiao-ye433/yunjian-player
```

Or install this directory from **Plugins → Add plugin** in DSH. The package is not yet published to npm; the GitHub source is the install source.

## Use

1. Open 「云笺」 in the left panel list.
2. Pick 「音乐 + LRC」 to import both at once, or 「上传我的音乐」.
3. Or use 「搜」 for an official Apple Music preview.
4. Edit lyrics in 「词」; adjust the offset if the LRC drifts.
5. Style and effects live in 「设」.
6. Reopen saved local tracks from 「藏 → 本地曲库」.

## Data and privacy

- Audio blobs, LRC text, settings, custom fonts, and background images stay in the browser profile for the local origin.
- The plugin has no account, analytics, telemetry, or upload endpoint.
- Online search sends the query to Apple's public iTunes Search API; online lyrics send the title/artist/album/duration query to LRCLIB. Apple preview audio is loaded from Apple's CDN. Those requests are subject to the providers' privacy terms.
- Clearing site data or the Windows app's `YunjianData` folder removes the local library and settings.

## Limits

- Apple previews are 30 seconds; a full-song LRC may not line up with the clip.
- LRCLIB may not have the song or version, or may return plain text only.
- Character timing inside a line is estimated from the line interval. Word-level LRC or word-sync data is not used.
- The assistant hand-off only copies a timing request; it cannot hear local audio.
- The demo is 李白《静夜思》, a public-domain poem, with an original inline SVG cover. No copyrighted lyrics, artwork, or audio are bundled.

## Repository layout

```
client.js                 DSH client bundle (React, no build step)
index.js                  Host half (no-op)
cordis.patch.yml          Bundle patch
locale/                   Display metadata
assets/icon-180.png       Marketplace tile
marketplace/              awesome-dsh-plugin entry
app/web/                  Standalone web app source
app/windows/              Windows Edge-App launcher source
app/android/              Android WebView wrapper source
store/                    Store listing, privacy policy, release checklist
scripts/                  Tests and asset sync
```

## Development

```powershell
node scripts/test-client.mjs
node scripts/render-test.mjs
node scripts/controller-test.mjs

powershell -NoProfile -ExecutionPolicy Bypass -File scripts/sync-app-assets.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File app/windows-webview2/build.ps1
# Android: app/android/build-apk.ps1 with JDK 17 + Android SDK 35
```

The Windows app uses a native WebView2 window with embedded assets and no local server. See `app/windows-webview2/README.md` for the SDK layout. The older Edge-App launcher remains in `app/windows/` for reference but is not the shipped Windows app.

## Marketplace

The entry for [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin) is in [`marketplace/awesome-entry.yml`](marketplace/awesome-entry.yml). Submission is a one-file PR after the repository is at least one day old. The entry uses category `fun` and the raster icon in `assets/`.

## License

MIT for this repository's own code. Copyright (c) 2026 xiao-ye433. See [LICENSE](LICENSE).

Third-party components and their licenses are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
