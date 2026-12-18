export interface Task {
  id: number;
  title: string;
  done: boolean;
}

export const initialTasks: Task[] = [
  { id: 1, title: 'Read the Ionic docs', done: true },
  { id: 2, title: 'Build the tasks list', done: false },
  { id: 3, title: 'Try the dark mode', done: false },
  { id: 4, title: 'Share the app', done: false }
];
