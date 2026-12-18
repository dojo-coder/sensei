# Ionic React TypeScript Tabs

A runnable [Ionic](https://ionicframework.com/) + React + TypeScript sandbox built with Vite. It is a mobile-style app with three tabs: a list of tasks that are marked as done with a tap, a settings page with a dark mode switch, and an about page.

Ionic components are web components, so the app runs in the browser preview as it is. Only web code runs there: native device features (the camera, the file system and other Capacitor plugins) are not available.

## Files

- `index.html` — Vite entry point
- `index.tsx` — mounts the app
- `App.tsx` — the tab bar and the routes of the three pages (`IonReactRouter`, `IonTabs`, `IonRouterOutlet`)
- `pages/TasksPage.tsx` — the list of tasks, with the count of the ones that are done
- `pages/SettingsPage.tsx` — the dark mode switch
- `pages/AboutPage.tsx` — a page with text
- `tasks.ts` — the tasks the list starts with
- `theme.css` — keeps the content readable when the preview is wider than a phone
- `vite.config.ts` — Vite config
- `tsconfig.json` — TypeScript config

## Run locally

```bash
npm install
npm run dev
```

Then open the printed URL (http://localhost:5173).
