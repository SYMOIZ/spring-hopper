# Spring Hopper

A one-button 3D pogo run over city traffic. It runs in the browser on desktop and phone.

**Play it: https://spring-hopper.vercel.app**

![Gameplay](screenshots/desktop-gameplay.png)

## Features

- Charge-and-release jumping with a mid-air double jump
- Cars, vans and buses of different sizes
- Combo scoring and rising traffic speed
- Pause, mute and a best score saved in your browser
- Art and sound generated in code, with no asset downloads

## How to play

Hold to coil the spring, release to leap. Tap again in the air for a second jump. Clear cars in a row for combos.

| Action | Control |
| --- | --- |
| Jump | Hold, then release Space, mouse or finger |
| Double jump | Press again while airborne |
| Pause / mute | P or Esc / M, or the buttons |

## Screenshots

| Menu | End of game |
| --- | --- |
| ![Menu](screenshots/desktop-menu.png) | ![End of game](screenshots/desktop-game-over.png) |

| Phone menu | Phone gameplay | Phone end of game |
| --- | --- | --- |
| <img src="screenshots/mobile-menu.png" width="240" alt="Menu on a phone-sized screen"> | <img src="screenshots/mobile-gameplay.png" width="240" alt="Gameplay on a phone-sized screen"> | <img src="screenshots/mobile-game-over.png" width="240" alt="End of game on a phone-sized screen"> |

Images were captured from the production build running in Google Chrome; phone images use mobile emulation.

## Technology

JavaScript, [three.js](https://threejs.org/), [Vite](https://vite.dev/), Web Audio API. Hosted on Vercel.

## Run locally

Needs Node.js 20.19 or newer.

```bash
git clone https://github.com/SYMOIZ/spring-hopper.git
cd spring-hopper
npm install
npm run dev
```

## Test, build and deploy

```bash
npm test          # game rule tests
npm run build     # output in dist/
npm run preview   # serve the build locally
```

Optional browser test (Python, Playwright, Google Chrome): `python3 tests/smoke.py http://localhost:4173`

Deployment: connected to Vercel with the Vite preset; every push to `main` publishes. No environment variables.

## Credits and license

Developed by Syed Moiz Musharraf with AI assistance (Claude).

Copyright (c) 2026 Syed Moiz Musharraf. All rights reserved. See [LICENSE](LICENSE) and [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
