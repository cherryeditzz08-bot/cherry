# Cherry (`ce`)

A cinematic, colourful social media web app for sharing **photos**, **videos**, **reels**, **stories**, and **posts**.

Built with React, Vite, Vanilla CSS, and local browser persistence (`localStorage` + `IndexedDB` for uploaded media).

## Features

- **Home Feed**: Stories tray, inline quick composer, `For You` / `Following` tabs, photo carousels, HTML5 video player with play/pause/mute/scrubbing, double-tap heart burst, nested comments, reposts, bookmarks, and post edit/delete.
- **Media Studio (`Create` modal)**: Post text/quote cards, multi-photo carousels, videos, vertical Reels, and photo/video/text Stories with drag-and-drop uploads, CSS photo filters, location tags, and audience controls.
- **Reels**: Vertical snap-scroll video feed with auto-play, ambient cinema backlight glow, mute toggle, progress bar, likes, comments, save, share, and upload.
- **Explore**: Live search across people, captions, and `#hashtags`, trending tags strip, and 3-column media grid with full lightbox viewer.
- **Direct Messages**: Split-pane chat inbox with search, online status, unread dots, photo/video attachments, shared post cards, quick emoji bar, and new chat picker.
- **Notifications & Saved**: Filterable activity feed and saved collections (`All`, `Photos`, `Videos & Reels`, `Text posts`).
- **Profiles & Settings**: Cover banner, editable profile with avatar/cover uploads, clickable followers/following modals, **Golden Hour (Light)** & **Midnight Cinema (Dark)** themes, reduced motion, privacy toggle, account switcher, JSON export, and demo reset.

## Run Locally

```bash
npm install
npm run dev
```

## Build for Production

```bash
npm run build
npm run preview
```

## Deployment

This repo uses `base: './'` and relative media paths (`./media/...`), plus a GitHub Actions workflow (`.github/workflows/deploy.yml`) so it works seamlessly on **GitHub Pages**, **Netlify**, and **Vercel**.

To enable GitHub Pages: open **Settings → Pages → Build and deployment → Source: GitHub Actions**.
