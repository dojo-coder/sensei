<script setup lang="ts">
import { ref } from 'vue';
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

// TODO: count the tasks that are done.

// TODO: write a function that marks a task as done, or as not done when it already is.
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
        <!-- TODO: show the summary, for example "1 of 4 done", in a <p> with data-testid="summary". -->

        <ion-list>
          <!--
            TODO: show one <ion-item> for each task, with its title in an <ion-label>
            and "Done" or "To do" in an <ion-note>. A click on the item changes the task.
          -->
        </ion-list>
      </div>
    </ion-content>
  </ion-page>
</template>
