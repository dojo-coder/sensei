<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonPage,
  IonTitle,
  IonToolbar
} from '@ionic/vue';

import { initialTasks } from '../tasks';
import type { Task } from '../tasks';

const tasks = ref<Task[]>(initialTasks.map((task) => ({ ...task })));

const doneCount = computed(() => tasks.value.filter((task) => task.done).length);

function toggleTask(task: Task): void {
  task.done = !task.done;
}
</script>

<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Tasks</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="page-content">
        <p class="ion-padding-horizontal" data-testid="summary">{{ doneCount }} of {{ tasks.length }} done</p>

        <ion-list>
          <ion-item v-for="task in tasks" :key="task.id" button :detail="false" @click="toggleTask(task)">
            <ion-label :class="{ 'task-done': task.done }">{{ task.title }}</ion-label>
            <ion-note slot="end">{{ task.done ? 'Done' : 'To do' }}</ion-note>
          </ion-item>
        </ion-list>
      </div>
    </ion-content>
  </ion-page>
</template>
