import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';

import TabsPage from './views/TabsPage.vue';
import TasksPage from './views/TasksPage.vue';
import SettingsPage from './views/SettingsPage.vue';
import AboutPage from './views/AboutPage.vue';

export const routes: RouteRecordRaw[] = [
  { path: '/', redirect: '/tabs/tasks' },
  {
    path: '/tabs/',
    component: TabsPage,
    children: [
      { path: '', redirect: '/tabs/tasks' },
      { path: 'tasks', component: TasksPage },
      { path: 'settings', component: SettingsPage },
      { path: 'about', component: AboutPage }
    ]
  }
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
});

export default router;
