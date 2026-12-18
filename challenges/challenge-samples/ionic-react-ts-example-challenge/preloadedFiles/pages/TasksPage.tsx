import { useState } from 'react';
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
} from '@ionic/react';

import { initialTasks } from '../tasks';
import type { Task } from '../tasks';

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);

  // TODO: count the tasks that are done.

  // TODO: write a function that marks a task as done, or as not done when it already is.

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Tasks</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        <div className="page-content">
          {/* TODO: show the summary, for example "1 of 4 done", in a <p> with data-testid="summary". */}

          <IonList>
            {/*
              TODO: show one <IonItem> for each task, with its title in an <IonLabel>
              and "Done" or "To do" in an <IonNote>. A click on the item changes the task.
            */}
          </IonList>
        </div>
      </IonContent>
    </IonPage>
  );
}
