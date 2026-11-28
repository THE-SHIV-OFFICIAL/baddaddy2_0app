# Roadmap

- [x] Keep the website layout unchanged while creating an Android-only visual system.
- [x] Replace the app Movies screen with Bollywood-first horizontal cinema shelves.
- [x] Remove K-Drama and KukuTV from app navigation; use Home, Movies, Series, and Shorts.
- [x] Apply the Cinema Red palette, Space Grotesk/DM Sans typography, and restrained glow effects.
- [x] Add Android DownloadManager progress/completion notifications and external-player playback.
- [x] Add daily TMDB upcoming alerts for popular movies with first-run deduplication.
- [x] Validate the Android project and package the updated clean source ZIP.
- [x] Replace all third-party iframe players with the built-in ad-free MOVIE BOX player (ads only if NEXT_PUBLIC_ENABLE_PLAYER_ADS=true).
- [x] Serve the APK directly with Android install headers (no browser-memory download).
- [x] Replace the MongoDB movie catalogue and playback lookup with the server-side Movie API.
- [x] Group repeated movie variants by quality and language, and remember player preferences.
- [x] Redirect stream and download requests to provider URLs without buffering whole files in browser memory.
- [x] Add watch-page and external-player fallbacks for browser-incompatible audio/video formats.
- [x] Keep the Movie API key out of the browser and document Railway hosting variables.
- [x] Remove the private Android signing keystore from the source delivery.
