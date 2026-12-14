# Retro Pixel Cam

A real-time retro pixelation and Bayer-dithering web camera & photo booth app with instant QR code photo sharing. Capture stylized 8-bit/16-bit snapshots in the browser, share them via a temporary QR link, or save them directly to your device.

## Features

- **Real-Time Pixelation & Dithering**: Live HTML5 Canvas pipeline using a 4×4 Bayer ordered dithering matrix with color caching for smooth performance.
- **9 Color Palettes**: Switch live between `Original`, `Cyberpunk`, `Vaporwave`, `Vintage`, `Sunset`, `Crimson`, `Neon Red`, `GameBoy`, and `CGA`.
- **Live Controls**:
  - **Pixel Size** slider (`2px` – `16px`)
  - **Dither Noise** slider (`0%` – `100%`)
  - **CRT FX** scanline overlay toggle
  - **Camera Flip** (front / rear camera toggle)
- **QR Code Sharing & Viewer Mode**: Snap a photo to upload it to the backend and generate a scannable QR code pointing to `?img=<id>`, where guests can preview and download their photo on their phone.
- **Offline Fallback**: If the upload server is unreachable, the photo automatically downloads locally.
- **Ephemeral, Privacy-First Backend**: Images are stored in server RAM and automatically deleted after **15 minutes** — no database or disk storage required.

## Tech Stack

- **Frontend** ([`index.html`](index.html)): Single-file HTML5 Canvas, Vanilla JavaScript, Tailwind CSS (CDN), Font Awesome, Google Fonts (`VT323`), and `qrcode.js`.
- **Backend** ([`server.js`](server.js)): Node.js, Express, and `cors`.

## Project Structure

```text
.
├── index.html     # Camera UI, pixel/dither engine, QR modal, and photo viewer mode
├── server.js      # Ephemeral Express server (serves /, /config.js, POST /upload, GET /image/:id)
├── .env.example   # Example environment variables (copy to .env)
└── .gitignore     # Ignores .env, .env.local, config.js, and node_modules
```

## Getting Started

### 1. Configure Environment Variables

Copy `.env.example` to `.env` and set your `BACKEND_URL`:

```bash
cp .env.example .env
```

```env
BACKEND_URL=http://localhost:3000
PORT=3000
```

### 2. Run the App

Install the required Node dependencies and start the server:

```bash
npm init -y
npm install express cors
node server.js
```

Open `http://localhost:3000` in your browser and allow camera permissions. `server.js` automatically reads `.env` and injects `BACKEND_URL` into the frontend via `/config.js`.

## Deployment

- **Backend**: Deploy `server.js` to a Node.js host (e.g., Render, Railway, or Fly.io) and set `BACKEND_URL` in your host's environment variables.
- **Static Frontend (optional)**: If hosting `index.html` separately on a static host (e.g., GitHub Pages, Cloudflare Pages, Netlify, or Vercel), generate a `config.js` alongside `index.html` during your build step:
  ```bash
  echo "window.__ENV__ = { BACKEND_URL: '$BACKEND_URL' };" > config.js
  ```

> **Note:** On free-tier hosts that spin down when idle (such as Render Free Tier), the first upload may take ~30 seconds while the server wakes up.

## API Reference

### `POST /upload`
Uploads a Base64-encoded JPEG image and returns a short ephemeral ID.

- **Body**:
  ```json
  { "image": "data:image/jpeg;base64,..." }
  ```
- **Response** (`200 OK`):
  ```json
  { "id": "a1b2c3" }
  ```
- **Limits**: 15 MB JSON payload limit; images expire automatically after 15 minutes.

### `GET /image/:id`
Returns the stored image directly as `image/jpeg`, or `404 Not Found` if the ID does not exist or has expired.

## License

MIT
