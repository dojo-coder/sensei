import { fireEvent, render, screen } from '@testing-library/react';
import TasksPage from './pages/TasksPage';

// Ionic components finish loading a moment after the first render, so each
// test waits for the list with `findBy...` before it reads anything else.
async function renderTasks(): Promise<void> {
  render(<TasksPage />);
  await screen.findByText('Read the Ionic docs');
}

function notes(): (string | null)[] {
  return Array.from(document.querySelectorAll('ion-item ion-note')).map((note) => note.textContent);
}

describe('TasksPage', () => {
  test('shows one item for each task', async () => {
    await renderTasks();

    const labels = Array.from(document.querySelectorAll('ion-item ion-label')).map((label) => label.textContent);

    expect(labels).toEqual(['Read the Ionic docs', 'Build the tasks list', 'Try the dark mode', 'Share the app']);
  });

  test('shows how many tasks are done', async () => {
    await renderTasks();

    expect(screen.getByTestId('summary')).toHaveTextContent('1 of 4 done');
  });

  test('shows "Done" or "To do" next to each task', async () => {
    await renderTasks();

    expect(notes()).toEqual(['Done', 'To do', 'To do', 'To do']);
  });

  test('a click on a task that is not done marks it as done', async () => {
    await renderTasks();

    fireEvent.click(screen.getByText('Build the tasks list'));

    expect(notes()[1]).toBe('Done');
    expect(screen.getByTestId('summary')).toHaveTextContent('2 of 4 done');
  });

  test('a click on a task that is done marks it as not done', async () => {
    await renderTasks();

    fireEvent.click(screen.getByText('Read the Ionic docs'));

    expect(notes()[0]).toBe('To do');
    expect(screen.getByTestId('summary')).toHaveTextContent('0 of 4 done');
  });

  test('a click changes only the task that was clicked', async () => {
    await renderTasks();

    fireEvent.click(screen.getByText('Try the dark mode'));

    expect(notes()).toEqual(['Done', 'To do', 'Done', 'To do']);
  });

  test('several clicks add up: each task keeps its own state', async () => {
    await renderTasks();

    fireEvent.click(screen.getByText('Build the tasks list'));
    fireEvent.click(screen.getByText('Try the dark mode'));

    expect(notes()).toEqual(['Done', 'Done', 'Done', 'To do']);
    expect(screen.getByTestId('summary')).toHaveTextContent('3 of 4 done');

    fireEvent.click(screen.getByText('Build the tasks list'));

    expect(notes()).toEqual(['Done', 'To do', 'Done', 'To do']);
    expect(screen.getByTestId('summary')).toHaveTextContent('2 of 4 done');
  });
});
