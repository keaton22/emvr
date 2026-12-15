# emVR

[Jump into a room using a VR headset](https://github.com/user-attachments/assets/98741693-3a76-4857-83ca-fe8c9663e044)

[Get an EMDR therapist to control your session](https://github.com/user-attachments/assets/443a4ec3-e128-497e-b539-5f25bf77c22d)

[Experience visual, auditory, and haptic stimuli](https://github.com/user-attachments/assets/fa7d0837-a80b-4ed8-b254-2c105c5128f4)

emVR is a web-based platform from Aktiga for running **EMDR (Eye Movement Desensitization and Reprocessing) therapy sessions in virtual reality**. A therapist (the **pilot**) controls a session from an ordinary browser, while the client (the **passenger**) is immersed in a 3D environment on any WebXR-capable VR headset. Nothing has to be installed: both sides just open the same room URL.

## How it works

1. Both people open the same room (`/1` through `/4`). The **Rooms** page shows which rooms already have a pilot or a passenger connected.
2. The room page checks whether the browser supports `immersive-vr` through WebXR:
   - **Headset → Passenger view.** A WebXR scene (React Three Fiber) puts the passenger in one of four environments, with a sphere that moves side to side for bilateral stimulation.
      - Note: Chrome for desktop can be used to preview the VR (passenger) view. Download the [Immersive Web Emulator](https://chromewebstore.google.com/detail/immersive-web-emulator/cgffilbpcibhmcfbgggfhfolhkfbhmik?hl=en&pli=1) on the Chrome Web Store, open a separate tab to `localhost:3000`, navigate to `rooms -> <pick one of the rooms> -> start session`, and then click the Immersive Web Emulator icon in the Chrome extensions bar to reload the tab as a WebXR tab.
   - **Desktop or mobile → Pilot view.** A control panel for the session.
3. The pilot's controls are sent to the passenger in real time over a private Pusher channel for that room:

| Stimulus | Pilot control | Passenger effect |
| --- | --- | --- |
| **Speed** | Play / pause, oscillation speed | Sphere movement speed |
| **Visual** | On / off, color (red, green, blue, yellow, purple) | Sphere color |
| **Audio** | On / off, volume | Tone panned left/right through virtual headphones |
| **Haptic** | On / off, intensity (low / medium / high) | Alternating controller vibration |

Each room has its own environment:

| Room | Environment |
| --- | --- |
| 1 | Beach |
| 2 | Mountains |
| 3 | Outer Space |
| 4 | Forest |

## Tech stack

- [Next.js 13](https://nextjs.org) (App Router plus a few Pages Router API routes), React 18, TypeScript
- [React Three Fiber](https://docs.pmnd.rs/react-three-fiber), [drei](https://github.com/pmndrs/drei) and [@react-three/xr](https://github.com/pmndrs/xr) for the 3D/VR scenes (Three.js)
- [Pusher Channels](https://pusher.com/channels) for real-time pilot ↔ passenger messaging and room occupancy
- [Tailwind CSS](https://tailwindcss.com), [Radix](https://www.radix-ui.com), [Zag](https://zagjs.com) and [React Aria](https://react-spectrum.adobe.com/react-aria/) for the UI
- Started from [create-t3-app](https://create.t3.gg); the MVP has no database or tRPC API.

## Project structure

```
src/
├── app/
│   ├── (website)/            # Marketing site: home, about, contact, rooms (room picker with live occupancy)
│   └── [roomId]/             # A session room; renders the pilot or passenger view
│       └── components/
│           ├── pilot/        # Control panels (speed, visual, audio, haptic)
│           └── passenger/    # XR scene: sphere, virtual headphones, motion controllers, spaces/ (environments)
├── pages/api/pusher/
│   ├── connection/           # Authorizes private room channels (private-1 … private-4)
│   └── occupancy/            # Authorizes the presence channel used to track who is in each room
├── components/               # Shared UI: nav, footer, buttons, stimulus inputs (sliders, toggles)
├── definitions/              # Shared TypeScript types and defaults (stimuli, Pusher messages, occupancy, layout)
├── lib/pusher.ts             # Pusher server and client factories
├── models/floors/            # Floor model components generated from the .glb files
└── utils/
public/
├── environments/             # Skybox cubemaps (WebP) for each environment
├── models/floors/            # Floor models (.glb)
├── sounds/tone/              # Bilateral audio tone
├── images/, fonts/           # Site imagery and the Poppins font
assets/                       # Source art, kept out of the build (see below)
├── environments/             # 4K source cubemap JPGs
├── textures/                 # 4K PBR texture sets (pavement, planks, slate)
└── models/floor.blend        # Blender source for the floor models
```

### Source assets

`assets/` holds the original high-resolution files that the optimized files in `public/` are made from. It is excluded from the TypeScript/Next.js build (`tsconfig.json`). Each asset folder has a `source.url` that links to where the asset came from (mostly [Poly Haven](https://polyhaven.com)). The tone sound comes from [Mixkit](https://mixkit.co) under its free sound-effects license.

## Getting started

### Prerequisites

- Node.js 18+
- [pnpm](https://pnpm.io) 9 (`corepack enable` installs the version pinned in `package.json`)
- Access to the Pusher Channels app secrets

### Setup

```bash
pnpm install
```

Create a `.env.local` file in the project root with credentials from [Pusher Channels](https://pusher.com/channels/):

```
APP_ID=
NEXT_PUBLIC_KEY=        # "key" in Pusher
SECRET=
CLUSTER=                # "cluster" in Pusher
```

### Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the development server at http://localhost:3000 |
| `pnpm build` | Production build |
| `pnpm start` | Serve the production build |
| `pnpm lint` | Run ESLint |

### Testing in VR

WebXR requires a secure context, so a headset on your local network can't use plain `http://<your-ip>:3000`. Use a deployed preview, an HTTPS tunnel (such as ngrok), or the headset browser's port forwarding to `localhost`. To test a session, open the same room on a desktop browser (pilot) and on the headset (passenger).

## Contributing

Work branches off `dev` and is merged back through pull requests. Branches are named after their issues (`<issue-number>-short-description`).
