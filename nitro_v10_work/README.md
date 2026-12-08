# Nitro Rush — Android-ready racing game

A mobile-first 3D arcade racing game built with Three.js, Vite and Capacitor.

## Features
- 3D endless highway, traffic opponents, lane steering and collision detection
- Touch buttons, swipe steering and optional device tilt steering
- Nitro boost, pickups, coins, score, distance and speed HUD
- Garage with three unlockable cars and saved upgrades
- Pause/resume, restart, sound toggle, language toggle (Arabic/English)
- Persistent progress via localStorage
- Capacitor Android wrapper and GitHub Actions APK workflow

## Local web preview
Requires Node.js 20+.
```bash
npm install
npm run dev
```

## Android build
The included workflow `.github/workflows/build-apk.yml` extracts this project ZIP from the repository, installs dependencies, builds the web app, creates the Android project, and builds a debug APK.

## Important
This is a polished arcade-game foundation, not a AAA console racing simulator. Test the generated APK on target Android devices before release. A signed release APK/AAB requires a private signing key and Play Console setup.


## V10 — Road, biome and driving feel pass
- Generated asphalt surface texture with subtle aggregate and wear detail (created locally at runtime).
- Improved car model with hood vents, exhaust tips, and animated wheel rotation.
- Replaced identical roadside blocks with six themed procedural environment families: city, farmland, desert, coast, railway and airport; scenery recycles as the route progresses.
- Added zone transitions and matching atmosphere colors.
- Added near-miss scoring, short combo chains, small nitro rewards, and a live near-miss HUD counter.
- Added a nitro camera FOV kick for stronger speed sensation.

Validation: JavaScript syntax checked. Build/device testing requires installing dependencies and running on Android hardware.
