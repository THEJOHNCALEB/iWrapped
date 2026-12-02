# iWrap

Make a shareable 2026 Wrapped top-artist story card. Customize the photo, name, stats, card finish, and labels, then export a 1080 × 1920 PNG.

**Try it:** [iwrap.thejohncaleb.com](https://iwrap.thejohncaleb.com)

## Features

- Responsive editor and live 9:16 preview
- Local JPG, PNG, WebP, and HEIC photo support; drag the portrait to reposition it
- Editable artist name, fan stats, card theme, tilt, glitter, labels, and branding
- Full-resolution PNG download and native file sharing where supported
- Static export with no backend or environment variables

## Stack

Next.js App Router, React, TypeScript, Tailwind CSS, and Lucide React.

## Privacy

Photos are opened and rendered in your browser. iWrap does not upload or persist them on a server. PNG export and HEIC conversion also run on your device. Sharing is initiated by you through your device's share sheet. Google Fonts are loaded from Google's font service.

## Run locally

Requirements: Node.js 20.9 or newer and npm.

```sh
git clone https://github.com/THEJOHNCALEB/iWrapped.git
cd iWrapped
npm ci
npm run dev
```

Open the local URL printed by Next.js. No environment variables are required.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run typecheck` | Run the TypeScript check |
| `npm run build` | Create the static production export |

## Deploy

The project uses Next.js static export. Run `npm run build` and publish the generated `out/` directory with a static host. For Vercel, Netlify, or Cloudflare Pages, use `npm run build` as the build command and `out` as the output directory.

## Credits

- **Created by [John Caleb](https://thejohncaleb.com).**
- [Star iWrapped on GitHub](https://github.com/THEJOHNCALEB/iWrapped).
- The interface palette and visual direction are inspired by [Git Recap's Chroma landing page](https://github.com/arewageek/git-recap).
- Icons by [Lucide](https://lucide.dev/), licensed under the ISC License.
- [Anton](https://fonts.google.com/specimen/Anton), [Archivo](https://fonts.google.com/specimen/Archivo), [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono), and [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) are served by Google Fonts.
- HEIC conversion uses [`heic2any`](https://github.com/alexcorvi/heic2any) (MIT); PNG rendering uses [`html-to-image`](https://github.com/bubkoo/html-to-image) (MIT).

## Disclaimer

iWrap is an independent fan-made project. It is not affiliated with, endorsed by, or sponsored by Spotify. Spotify and Wrapped are trademarks of Spotify AB.

## Contributing

Issues and pull requests are welcome. For interface changes, include before-and-after screenshots and run `npm run typecheck` and `npm run build`.

## License

This repository does not currently include a license. Public visibility does not grant permission to reuse or redistribute its code.
