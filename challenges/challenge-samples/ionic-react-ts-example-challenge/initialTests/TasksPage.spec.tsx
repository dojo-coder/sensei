import { render, screen } from '@testing-library/react';
import TasksPage from './pages/TasksPage';

describe('TasksPage', () => {
  test('shows one item for each task', async () => {
    render(<TasksPage />);

    expect(await screen.findByText('Read the Ionic docs')).toBeInTheDocument();
    expect(screen.getByText('Share the app')).toBeInTheDocument();
    expect(document.querySelectorAll('ion-item')).toHaveLength(4);
  });

  test('shows how many tasks are done', async () => {
    render(<TasksPage />);

    expect(await screen.findByTestId('summary')).toHaveTextContent('1 of 4 done');
  });
});
