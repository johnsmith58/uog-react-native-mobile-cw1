# Event Manager — attendee app

Expo / React Native companion to the Android EventManager admin app. Lists events from the same PHP/MySQL service using `GET retrieve.php` (`{ success: true, events: [...] }`). Supports name search, exact date search, event details, cover/gallery photos, sessions and device-persistent favourites.

## Run

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and set `EXPO_PUBLIC_API_URL` to the full `retrieve.php` URL of the service used by your Android app.
3. Run `npx expo start` and open Android, iOS or web. Restart Expo after changing environment variables.

Without an environment setting, the app uses `http://192.168.100.100:8000/retrieve.php`. Physical devices must use your computer's LAN address or the deployed service URL. Use HTTPS for deployed builds. The phone and computer must be on the same network for local testing, and the PHP server must listen on the LAN interface.

Create and upload events in the Android admin app first. This attendee app only reads the service; pull down to refresh after uploading changes. Favourites store event IDs locally on each device and survive app restarts. Removed events disappear after refreshing. A connection failure shows an error and retains events already loaded in the current session.

The local reference projects available here are `../EventManager` (Android design and data model) and `../php-api` (API contract). The list mirrors its date badge, type/status chips, photo card and session count; the details mirror its about, organiser, gallery and sessions sections.

## Verify

- `npx expo lint`
- `npx tsc --noEmit`
- Upload an event from Android, then verify it appears after refresh.
- Search its name and date (`YYYY-MM-DD`), and open details.
- Save a favourite, restart the app, and open the heart button to verify persistence.
- Stop the API and refresh to verify the error and retry state.

For web, `../php-api/retrieve.php` now allows the confirmed app origin `http://localhost:8081` through CORS. If the app address changes, update that exact allowed origin in PHP. Native Android/iOS requests do not require browser CORS headers. The PHP retrieve endpoint includes this browser-access configuration; Android project files are unchanged.
