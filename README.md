# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
EnergyMatch is a productivity web application built with React 18 and Vite that addresses a gap in existing task managers — the mismatch between task demands and cognitive capacity.
 Instead of scheduling by time or priority alone, EnergyMatch lets users tag tasks into three energy tiers (Quick, Medium, Deep Focus) and matches them to their self-reported energy state at any given moment using an oldest-first priority algorithm.
Built as a our project prototype, the app features a full glassmorphism dashboard with live Chart.js analytics, a monthly calendar for date-based task scheduling, a break room with four built-in games (Tic-Tac-Toe, Word Cipher, Memory Match, Math Sprint), light/dark theme switching, and full localStorage persistence across sessions.