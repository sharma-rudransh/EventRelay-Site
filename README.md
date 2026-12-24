# EventRelay website

This is the one-page showcase for [EventRelay](https://github.com/sharma-rudransh/EventRelay), a self-hosted webhook delivery service. It runs independently of the API, database and workers. To send a real webhook, use the [product quickstart](https://github.com/sharma-rudransh/EventRelay/blob/main/docs/quickstart.md).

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

Restart Vite or rebuild after changing the ID. The page shows an illustrated walkthrough with two expandable Failure Lab examples even when the ID is blank. With a valid ID, **Play walkthrough** loads the YouTube privacy-enhanced player on demand. The video ID is public in the built page.

## Edit the site

- `src/App.tsx` holds the page copy, project links and demo commands.
- `src/alley-pals.svg`, `src/motion.ts` and `src/AlleyPals.tsx` draw and animate the hero. The animation pauses offscreen and starts still for visitors who prefer reduced motion.
- `src/Walkthrough.tsx` contains the bookstore example and player. The duplicate submission and Failure Lab tests are separate events.
- `public/wordmark.svg` and `public/mark.svg` are the Sunday wordmark and favicon. The local fonts have their licenses in `public/fonts/`.

Keep recordings, private assets and review captures outside `public/`. Vite copies that folder into every build.
