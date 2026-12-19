# A Little Surprise for You

A React and TypeScript birthday story built with Vite. The cottage leads to the envelope, celebration room, Chocolate Catcher, three gifts, cake, personal letter and night sky. Progress lives in the current tab and resets on reload. There is no backend, login or microphone requirement.

## Run locally

Use Node.js 24 and npm. From PowerShell on this computer, start inside the folder containing `package.json`.

```powershell
Set-Location D:\Birthday\birthday-surprise
npm ci
npm run dev
```

Open the local URL printed by Vite. If Vite reports an existing project lock, use the server URL in that message or stop the original terminal with Ctrl+C before restarting. If npm reports a missing package.json, check the working directory.

## Personalize the story

Edit [src/config/birthdayConfig.ts](src/config/birthdayConfig.ts). Use plain text. The names and letter ship with sample values. Review them before sharing.

| Field | What it controls |
| --- | --- |
| `recipientName`, `senderName` | Greeting and signature. Replace “you” and “Someone who loves you” for the recipient. |
| `letter` | One string per paragraph. Use `{name}` to insert the recipient. The letter scrolls for longer messages. |
| `messages` | Cottage prompt, envelope delivery, note and celebration. Keep the envelope note short enough for the illustrated card. |
| `chocolate` | Instructions, scoring, timing, controls and completion message. Update the secret text if changing the 10-point target. |
| `gifts.cards` | Three gift messages, illustrations, colors and heights. Keep one flower, star and heart. |
| `cake` | Candle prompts, wish and letter salutation. |
| `ending.stars` | Five notes in constellation order. Each supports `{name}`. |
| `audio` | Local paths, chapter overrides, fade duration, music and letter levels, and each cue volume and ducking time. |
| `theme` | Base colors applied as CSS variables in `src/main.tsx`. |
| `birthdayDate` | Optional metadata. The site opens immediately on any date. |

Check the actual recipient name and letter at phone width before publishing. Everything included in the client bundle can be read by a visitor, including unopened messages. Keep secrets and sensitive information out of the project. The noindex tag discourages indexing but does not restrict access.

## Optional candle microphone

Open the site over HTTPS or localhost. Phone browsers visiting an HTTP LAN address can still use **Blow out candles manually**. The Vercel Permissions-Policy allows microphone requests only from this origin. Keep that policy when changing hosts.

Choose **Use microphone**, allow access, wait quietly for about one second, then blow gently toward the microphone for a second or two. Starting microphone detection or blowing manually pauses the story music. Stopping the microphone or relighting candles keeps the story music paused. The browser analyzes input locally without recording, uploading or saving audio. Stop listening, finish manually, switch tabs or wait 30 seconds to end the session. Relighting never reopens the microphone automatically.

For device QA, try Android Chrome and iPhone Safari with both allowed and denied permissions. Check that the microphone indicator clears after completion or cancellation and music fades back. Browser tests use synthetic input and cannot measure physical microphone sensitivity.

## Artwork and audio

- [src/assets](src/assets) contains the layered SVG artwork and paper texture. [Teddy.tsx](src/components/Teddy.tsx) uses the same [BearArt.tsx](src/assets/BearArt.tsx) across chapters. Preserve its 320 × 320 view box and animation layer classes when replacing it.
- Sound is off by default. The speaker button controls music and effects together. A saved preference takes effect on the next intentional click, tap or keyboard activation. The opening instrumental crossfades into the primary track when the curtains open. The letter plays more quietly.
- The cake plays the supplied WhatsApp recording from `public/music/happy-birthday.mp3`. The file is MP3 audio even though the original extension was .mpeg. The song loops from the celebration until **Read my letter** crossfades to the saved position in the story music. Relighting stops the birthday song and lets the next celebration start it again. If the file is missing, the celebration continues silently. Adjust `audio.birthdayVolume` and `audio.letterCrossfade` (seconds) in the config. Confirm website use and distribution rights for both recordings before sharing or deploying.
- The supplied recording of "Count on Me" by Bruno Mars is served from `public/music/count-on-me.mp3`. Confirm you have permission to distribute and use this recording on the website before uploading it to a repository or deployment. The project license does not grant music rights. To use only the original instrumental, remove both MP3s from `public/music` and set `audio.primary` to `"/music/keepsake.wav"`.
- Put other authorized tracks under `public/music/` and use local URL paths. For example, set `audio.tracks` to `{ finale: "/music/night.mp3" }` for a separate finale track. Matching paths keep playing across chapters. Missing tracks fall back to the primary song or instrumental. Missing effects are skipped.
- Run `node scripts/sounds.mjs` to regenerate the original instrumental and eight WAV cues. This leaves the supplied MP3 untouched.
- The fonts are bundled locally via Fontsource.
- Use the motion control to simplify animations or pause the game. The system reduced-motion preference skips decorative sequences. Move the basket with touch, mouse or arrow keys. You can skip the game and open gifts in any order. All three gifts unlock the cake.

## Curtain gestures

Pull each golden heart outward or drag both at once. Release past 65% of travel to leave a panel open. The keyboard-accessible **Open the curtains** button opens both. The lights, greeting and soundtrack wait for both panels. Run `npm test -- curtains.spec.ts` for gesture coverage. On phones, check simultaneous dragging in Safari and Chrome, including lifting one finger before the other.

## Verify changes

```powershell
npx playwright install chromium webkit
npm run lint
npm run typecheck
npm run build
npm run preview
```

Use `npm run check` for lint, type checking, build and all browser tests. `npm test` builds once and runs Playwright against a temporary production preview on port 5188. Keep that port free. The tests use Chromium and WebKit and write screenshots to `test-results/`. Run individual suites with `npm test -- layout.spec.ts`, `npm test -- cover.spec.ts` or `npm test -- cake.spec.ts`. Check the wrap of custom messages on a real phone as well.

## Deploy to Vercel

1. Push the project and its lockfile to your Git repository, then import it into Vercel.
2. Choose the directory containing `package.json` and `vercel.json` as the Root Directory. Select `birthday-surprise` if the repository contains its parent. Leave the root at `.` if this folder is the repository.
3. Use the Vite preset, Node.js 24.x, `npm run build` and output directory `dist`. [vercel.json](vercel.json) supplies the build and output settings. No environment variables are required.
4. Open the preview deployment on a phone. Verify the greeting, all three messages, the letter, music toggle and replay before sharing the production URL. Set deployment access appropriately for the recipient.

See [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite) and [Vercel build settings](https://vercel.com/docs/builds/configure-a-build).
