<script setup lang="ts">
import { ref } from 'vue';
import { IonContent, IonHeader, IonItem, IonList, IonPage, IonTitle, IonToggle, IonToolbar } from '@ionic/vue';
import type { ToggleCustomEvent } from '@ionic/vue';

const darkMode = ref(document.documentElement.classList.contains('ion-palette-dark'));

function setDarkMode(event: ToggleCustomEvent): void {
  darkMode.value = event.detail.checked;
  document.documentElement.classList.toggle('ion-palette-dark', darkMode.value);
}
</script>

<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Settings</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="page-content">
        <ion-list>
          <ion-item>
            <ion-toggle :checked="darkMode" @ionChange="setDarkMode">Dark mode</ion-toggle>
          </ion-item>
        </ion-list>
      </div>
    </ion-content>
  </ion-page>
</template>
