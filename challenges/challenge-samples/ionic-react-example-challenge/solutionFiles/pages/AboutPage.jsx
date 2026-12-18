import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/react';

export default function AboutPage() {
  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>About</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        <div className="page-content ion-padding">
          <h2>Ionic tabs starter</h2>
          <p>
            A mobile-style app built with Ionic and React. It has three tabs, a list of tasks and a dark mode switch.
          </p>
          <p>
            The app runs in the browser, so only web code works here. Native device features, such as the camera or the
            file system through Capacitor plugins, are not available.
          </p>
        </div>
      </IonContent>
    </IonPage>
  );
}
