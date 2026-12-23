import { useState } from 'react';
import { IonContent, IonHeader, IonItem, IonList, IonPage, IonTitle, IonToggle, IonToolbar } from '@ionic/react';
import type { ToggleCustomEvent } from '@ionic/react';

export default function SettingsPage() {
  const [darkMode, setDarkMode] = useState(document.documentElement.classList.contains('ion-palette-dark'));

  function changeDarkMode(event: ToggleCustomEvent): void {
    setDarkMode(event.detail.checked);
    document.documentElement.classList.toggle('ion-palette-dark', event.detail.checked);
  }

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Settings</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        <div className="page-content">
          <IonList>
            <IonItem>
              <IonToggle checked={darkMode} onIonChange={changeDarkMode}>
                Dark mode
              </IonToggle>
            </IonItem>
          </IonList>
        </div>
      </IonContent>
    </IonPage>
  );
}
