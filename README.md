# NEXUS VIC — Orbital SHMUP

Premium 2.5D space shoot ’em up inspired by *Gradius III*, built with:

- **React + Vite + TypeScript**
- **React Three Fiber / Three.js**
- **@react-three/postprocessing** (Bloom + Vignette)
- **Zustand** (global game state)
- **Tailwind CSS v4** (holographic HUD)

## Run

```bash
cd gradius-shmup
npm install
npm run dev
```

## Controls

| Key | Action |
|-----|--------|
| `WASD` / arrows | Move ship |
| `Z` / `Space` | Hold fire (bullet / double / laser + missiles) |
| `Enter` / `Shift` | Activate selected power-up |
| `C` | Simulate capsule → advance bar |
| `P` / `Esc` | Pause / resume |

Power sequence: **Speed → Missile → Double → Laser → Option → Shield** (loops).

## Structure

```
src/
  store/useGameStore.ts
  input/gameInput.ts              # Mutable keyboard snapshot
  systems/shipPhysics.ts
  systems/optionTrail.ts
  systems/projectilePool.ts       # Fixed object pool
  systems/weaponSystem.ts         # Fire patterns from power levels
  runtime/shipRuntime.ts
  components/canvas/PlayerShip.tsx
  components/canvas/ProjectileLayer.tsx  # InstancedMesh + Bloom
  components/canvas/WeaponController.tsx
  components/canvas/GameCanvas.tsx
  components/ui/PowerUpBar.tsx
  hooks/useGameInput.ts
  constants/playfield.ts
  constants/weapons.ts
  constants/powerUps.ts
```
