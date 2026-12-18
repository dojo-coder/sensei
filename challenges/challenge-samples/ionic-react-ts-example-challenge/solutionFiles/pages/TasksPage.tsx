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

  const doneCount = tasks.filter((task) => task.done).length;

  function toggleTask(id: number): void {
    setTasks(tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task)));
  }

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Tasks</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        <div className="page-content">
          <p className="ion-padding-horizontal" data-testid="summary">
            {doneCount} of {tasks.length} done
          </p>

          <IonList>
            {tasks.map((task) => (
              <IonItem key={task.id} button detail={false} onClick={() => toggleTask(task.id)}>
                <IonLabel className={task.done ? 'task-done' : ''}>{task.title}</IonLabel>
                <IonNote slot="end">{task.done ? 'Done' : 'To do'}</IonNote>
              </IonItem>
            ))}
          </IonList>
        </div>
      </IonContent>
    </IonPage>
  );
}
