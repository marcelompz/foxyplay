# Casanova Frontend — Real-Time iGaming & Sportsbook

[![Next.js](https://img.shields.io/badge/Next.js-15.5-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.1-blue?style=for-the-badge&logo=react)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.0-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Socket.IO](https://img.shields.io/badge/Socket.io-4.8-010101?style=for-the-badge&logo=socket.io)](https://socket.io/)
[![License](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](LICENSE)

High-performance, luxury dark-themed frontend for the **Casanova** iGaming ecosystem. Built with Next.js 15 App Router, React 19, Tailwind CSS v4, PixiJS, and Socket.IO, offering real-time sportsbook betting, dynamic casino lobby navigation, interactive bet slips, and standalone slot game iframe mounting.

---

## 🌟 Key Features

- **🎰 Casino Lobby & Game Launcher**:
  - Instant game catalog filtering (Slots, Live Casino, Table Games, Popular, Favorites).
  - Search with debounce, quick categorization, and optimistic favorite toggling.
  - Resilient iframe game loader with automated pre-flight cold-start warmup beacons.

- **⚽ Real-Time Sportsbook**:
  - Live in-play and pre-match odds across major European leagues (Serie A, Premier League, La Liga, Bundesliga, Ligue 1, UEFA Champions League).
  - Automated odds fluctuation highlighting and match status updates.

- **🎟️ Interactive Bet Slip**:
  - Unified slip management supporting **Single**, **Combo / Acca**, and **System** bets.
  - Dynamic odds calculation, return projections, and instant balance synchronization.

- **⚡ WebSocket Event Engine**:
  - Socket.IO connection handling live balance updates, match state transitions, and server-side notifications.

- **🎨 Modern Luxury Design System**:
  - Cyber-luxury dark theme with custom gradients, neon accents, and smooth GSAP micro-interactions.
  - Virtual keypad integration (`react-simple-keyboard`) for touch terminals and kiosk environments.

- **🐳 Docker & Cloud Ready**:
  - Multi-stage standalone Dockerfile with sub-100MB production runner footprint and built-in HTTP healthchecks.

---

## 🏗️ Architecture & Tech Stack

| Layer | Technologies |
|---|---|
| **Core Framework** | Next.js 15.5 (App Router, Turbopack), React 19.1 |
| **Language & Typings** | TypeScript 5 (Strict Mode) |
| **Styling & Animation** | Tailwind CSS v4, PostCSS, GSAP 3.15, Lucide Icons |
| **Graphics & 2D Canvas** | PixiJS 6.5.10 (WebGL/Canvas renderer) |
| **Networking & Realtime**| Socket.IO Client 4.8, SWR (Stale-While-Revalidate), Native Fetch |
| **Authentication & State**| JWT in secure cookies (`js-cookie`), local storage tokens, event emitters |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js**: `>=20.0.0`
- **npm**, **pnpm**, or **yarn**
- Running instance of [Casanova-backend](https://github.com/cadorowo/Casanova-backend) (optional for local mock mode)

### 1. Installation

```bash
# Clone repository
git clone https://github.com/cadorowo/Casanova-frontend.git
cd Casanova-frontend

# Install dependencies
npm install
```

### 2. Configure Environment

Copy the example environment configuration:

```bash
cp .env.example .env.local
```

Edit `.env.local` to match your local setup:

```env
# Fastify Backend API
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1

# Real-Time WebSocket Endpoint
NEXT_PUBLIC_WS_URL=http://localhost:5000

# Standalone Slot Game Engine (Iframe Target)
NEXT_PUBLIC_SLOT_URL=http://localhost:3001

# Allowed image domains for next/image
NEXT_PUBLIC_IMAGE_HOSTS=media.api-sports.io
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📦 Production & Docker Deployment

### Local Production Build

```bash
npm run build
npm start
```

### Docker Multi-Stage Build

```bash
# Build Docker image with build arguments
docker build \
  --build-arg NEXT_PUBLIC_API_URL="https://api.yourdomain.com/api/v1" \
  --build-arg NEXT_PUBLIC_WS_URL="https://api.yourdomain.com" \
  --build-arg NEXT_PUBLIC_SLOT_URL="https://slots.yourdomain.com" \
  -t casanova-frontend .

# Run container
docker run -d -p 3000:3000 --name casanova-ui casanova-frontend
```

---

## 📁 Project Structure

```
Casanova-frontend/
├── app/                  # Next.js App Router (pages & layouts)
│   ├── games/            # Casino lobby & slot catalog
│   ├── sports/           # Live sportsbook & match fixtures
│   ├── profile/          # User dashboard, transactions & KYC
│   └── layout.tsx        # Global shell, navigation & audio providers
├── components/           # Reusable UI component library
│   ├── BetSlip.tsx       # Interactive betting slip drawer
│   ├── Header.tsx        # Top navbar with live balance counter
│   ├── Sidebar.tsx       # Navigation drawer & quick links
│   └── ...
├── lib/                  # Core services & API clients
│   ├── api.ts            # Typed REST API client & JWT refresh interceptor
│   ├── socket.ts         # Socket.IO client singleton
│   ├── warmup.ts         # Microservice cold-start keepalive beacon
│   └── mock-matches.ts   # Offline mock data for standalone preview
├── public/               # Static assets, branding, sound effects
├── Dockerfile            # Multi-stage standalone production build
└── next.config.ts        # Next.js optimization and remote image domains
```

---

## 🔗 Related Projects

- **[Casanova-backend](https://github.com/cadorowo/Casanova-backend)**: Fastify, Prisma ORM, PostgreSQL & Redis gaming engine.
- **[Casanova-slot-game](https://github.com/cadorowo/Casanova-slot-game)**: Standalone Gates of Olympus slot simulation harness.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
