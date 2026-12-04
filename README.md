# CHAOS LAB — Interactive Double Pendulum Laboratory

A scientific computing web application for investigating coupled Lagrangian mechanics, numerical integration accuracy, and deterministic chaos (the Butterfly Effect) in a planar double pendulum.

## Current Milestone: Foundation & Application Shell

This repository is currently scaffolded with:

- **React 19 + TypeScript + Vite** build and development pipeline
- **Vitest + jsdom + Testing Library** unit and integration test runner
- **ESLint (flat config) + Prettier** with strict architectural module-boundary checks
- **Three-area Laboratory UI Shell**:
  - **Area A**: Simulation Environment (Canvas 2D viewport + live state telemetry)
  - **Area B**: Experiment Control Panel (physical parameters, initial state, integrator settings, presets)
  - **Area C**: Analysis Environment (energy conservation, phase space, and divergence viewports)
- **Domain contracts and data types** across every architectural layer (no physics equations implemented yet)

## Directory Structure

```text
chaos-lab/
├── src/
│   ├── app/          # Application shell & SimulationController
│   ├── physics/      # Pure physical domain types, constants, and PhysicsModel contract
│   ├── numerical/    # Generic ODE solver contracts (RK4 / Euler)
│   ├── simulation/   # Lifecycle, fixed-timestep configuration, and snapshot types
│   ├── rendering/    # Canvas 2D renderer contracts and trail/viewport types
│   ├── analysis/     # Energy, phase-space, divergence, and Lyapunov metric contracts
│   ├── components/   # React UI components for Areas A, B, C, and toolbar
│   └── styles/       # Design tokens and global laboratory layout CSS
├── tests/
│   ├── physics/      # Physics contract & validation test suite
│   ├── numerical/    # Numerical integrator contract & convergence test suite
│   └── integration/  # Application shell & controller integration tests
├── package.json
└── README.md
```

## Scripts

```bash
npm run dev           # Start Vite development server
npm run build         # Type-check and build production bundle
npm run typecheck     # Run TypeScript compiler without emitting
npm run test:run      # Run Vitest suite once
npm run lint          # Run ESLint (including module-boundary rules)
npm run format:check  # Verify Prettier formatting
```
