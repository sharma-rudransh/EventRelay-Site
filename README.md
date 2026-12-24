# EventRelay website

This is the one-page guide to [EventRelay](https://github.com/sharma-rudransh/EventRelay), a self-hosted webhook delivery service. It runs independently of the API, database and workers. The quickstart explains the disposable demo output. The publish example requires a [persistent installation](https://github.com/sharma-rudransh/EventRelay#run-locally).

## Run the website

Use Node.js 24 and npm from the root of this repository.

```sh
npm ci
npm run dev
```

Open the local URL Vite prints. On Windows PowerShell, use `npm.cmd` in place of `npm` if script execution is restricted.

## Check the production site

```sh
npm run build
npm run preview
```

The build checks TypeScript, bundles React and Tailwind CSS, then renders the page into `dist/index.html`. Serve `dist/` at the root of a static host. The text, links, illustrations and walkthrough examples work without JavaScript.

## Connect the Willow Books walkthrough

Copy `.env.example` to `.env.local`. Set `VITE_WILLOW_BOOKS_YOUTUBE_ID` to the 11-character ID of the unlisted YouTube video. For a watch URL, use only the value after `v=`. Allow embedding in YouTube Studio.

Restart Vite or rebuild after changing the ID. The inline player shows a 20-second silent preview (`public/willow-preview.mp4`) by default. With a valid ID, the play button loads the YouTube privacy-enhanced embed in the same space. The video ID is public in the built page.

## Edit the site

- `src/App.tsx` holds the page copy, project links and demo commands.
- `src/Architecture.tsx` draws the desktop and mobile delivery paths described in the [architecture guide](https://github.com/sharma-rudransh/EventRelay/blob/main/docs/architecture.md).
- `src/alley-pals.svg`, `src/motion.ts` and `src/AlleyPals.tsx` draw and animate the hero. The animation pauses offscreen and starts still for visitors who prefer reduced motion.
- `src/Walkthrough.tsx` contains the inline video and its YouTube fallback link. The duplicate submission and Failure Lab tests are separate events.
- `public/wordmark.svg` and `public/mark.svg` are the Sunday wordmark and favicon. The local fonts have their licenses in `public/fonts/`.
- The production build includes `THIRD-PARTY-NOTICES.txt` for React, React DOM, Scheduler, Tailwind CSS and Vite.

Keep recordings, private assets and review captures outside `public/`. Vite copies that folder into every build.
