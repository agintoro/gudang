# Driva Storage OS - Node.js RetroUI Edition

Internal green bean storage dashboard for Driva Coffee.

## What changed

- Converted from static localStorage-only app into a lightweight Node.js app.
- Data is stored server-side at `data/storage.json`.
- The browser still keeps a local fallback, but the main source is the server.
- Added optional internal PIN protection via `APP_PIN` or `OWNER_PIN` environment variable.
- Reworked UI into a RetroUI-inspired neo-brutalist dashboard: thick borders, hard shadows, bold cards, mobile-friendly controls.

## Two-language interface

This version includes a language switcher for:

- English
- Bahasa Indonesia

The selected language is saved in the browser, so the app opens with the last language used on that device.

## Hostinger Node.js setup

1. Upload all files in this folder to your subdomain Node.js app directory.
2. In hPanel Node.js, set:
   - Entry point: `server.js`
   - Start command: `npm start`
   - Node version: `20.x` if available, otherwise `18.x` minimum.
3. Run `npm install` from hPanel or terminal.
4. Add environment variable:
   - `APP_PIN=your-private-pin`
5. Restart / redeploy the Node.js app.

## Important

Do not delete the `data` folder unless you already exported a JSON backup. That folder contains your server-side inventory.

## API

- `GET /api/health`
- `GET /api/state`
- `PUT /api/state`
- `GET /api/backup`

If `APP_PIN` is set, requests require header `x-app-pin`.
