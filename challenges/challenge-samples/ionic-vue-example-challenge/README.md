Build the `TasksPage` page of an Ionic app, a list of tasks in which a click on a task marks it as done.

### Rules & clarifications

- The page shows one `ion-item` for each task in `tasks.js`, in the same order. At the start there are four tasks: `Read the Ionic docs`, `Build the tasks list`, `Try the dark mode` and `Share the app`.
- Each `ion-item` holds the title of the task in an `ion-label` and, in an `ion-note`, the text `Done` when the task is done and `To do` when it is not. At the start only the first task is done.
- Above the list, a `<p>` with `data-testid="summary"` shows how many tasks are done, as `1 of 4 done`.
- When an `ion-item` is clicked, its task changes: a task that is not done becomes done, and a task that is done becomes not done. Its note and the summary change with it.
- A click changes only the task that was clicked.
- Write the code in `views/TasksPage.vue`. The header of the page is already there, and the other files (the tabs, the other two pages and the entry file) need no change.
- The tests check the content of the page, not its styling: no CSS is needed, and you may add elements around the ones below, as long as the tags, the texts and the `data-testid` above stay the same.
- The rendered HTML has this structure:

```html
<p data-testid="summary">1 of 4 done</p>
<ion-list>
  <ion-item>
    <ion-label>Read the Ionic docs</ion-label>
    <ion-note>Done</ion-note>
  </ion-item>
  <ion-item>
    <ion-label>Build the tasks list</ion-label>
    <ion-note>To do</ion-note>
  </ion-item>
  <ion-item>
    <ion-label>Try the dark mode</ion-label>
    <ion-note>To do</ion-note>
  </ion-item>
  <ion-item>
    <ion-label>Share the app</ion-label>
    <ion-note>To do</ion-note>
  </ion-item>
</ion-list>
```

### Examples

- Click **Build the tasks list** → its note shows `Done` and the summary shows `2 of 4 done` _(the task was not done, so the click marks it as done)_.
- Click **Read the Ionic docs** at the start → its note shows `To do` and the summary shows `0 of 4 done`.
