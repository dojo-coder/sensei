<script setup lang="ts">
import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/vue';
</script>

<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>About</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="page-content ion-padding">
        <h2>Ionic tabs starter</h2>
        <p>
          A mobile-style app built with Ionic and Vue. It has three tabs, a list of tasks and a dark mode switch.
        </p>
        <p>
          The app runs in the browser, so only web code works here. Native device features, such as the camera or the
          file system through Capacitor plugins, are not available.
        </p>
      </div>
    </ion-content>
  </ion-page>
</template>
