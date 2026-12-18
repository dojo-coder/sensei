# Ionic Vue Tabs

A runnable [Ionic](https://ionicframework.com/) + Vue sandbox built with Vite. It is a mobile-style app with three tabs: a list of tasks that are marked as done with a tap, a settings page with a dark mode switch, and an about page.

Ionic components are web components, so the app runs in the browser preview as it is. Only web code runs there: native device features (the camera, the file system and other Capacitor plugins) are not available.

## Files

- `index.html` — Vite entry point
- `index.js` — mounts the app and loads the Ionic styles
- `App.vue` — the root of the app (`ion-app` and the router outlet)
- `router.js` — the routes of the three pages
- `views/TabsPage.vue` — the tab bar
- `views/TasksPage.vue` — the list of tasks, with the count of the ones that are done
- `views/SettingsPage.vue` — the dark mode switch
- `views/AboutPage.vue` — a page with text
- `tasks.js` — the tasks the list starts with
- `theme.css` — keeps the content readable when the preview is wider than a phone
- `vite.config.js` — Vite config

## Run locally

```bash
npm install
npm run dev
```

Then open the printed URL (http://localhost:5173).
