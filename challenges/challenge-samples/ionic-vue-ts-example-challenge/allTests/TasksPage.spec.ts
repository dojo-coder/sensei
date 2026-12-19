import { mount } from '@vue/test-utils';
import TasksPage from './views/TasksPage.vue';

describe('TasksPage', () => {
  test('shows one item for each task', () => {
    const wrapper = mount(TasksPage);
    const items = wrapper.findAll('ion-item');

    expect(items).toHaveLength(4);
    expect(items[0].text()).toContain('Read the Ionic docs');
    expect(items[1].text()).toContain('Build the tasks list');
    expect(items[2].text()).toContain('Try the dark mode');
    expect(items[3].text()).toContain('Share the app');
  });

  test('shows how many tasks are done', () => {
    const wrapper = mount(TasksPage);

    expect(wrapper.find('[data-testid="summary"]').text()).toBe('1 of 4 done');
  });

  test('shows "Done" or "To do" next to each task', () => {
    const wrapper = mount(TasksPage);
    const notes = wrapper.findAll('ion-item ion-note').map((note) => note.text());

    expect(notes).toEqual(['Done', 'To do', 'To do', 'To do']);
  });

  test('a click on a task that is not done marks it as done', async () => {
    const wrapper = mount(TasksPage);

    await wrapper.findAll('ion-item')[1].trigger('click');

    expect(wrapper.findAll('ion-item')[1].find('ion-note').text()).toBe('Done');
    expect(wrapper.find('[data-testid="summary"]').text()).toBe('2 of 4 done');
  });

  test('a click on a task that is done marks it as not done', async () => {
    const wrapper = mount(TasksPage);

    await wrapper.findAll('ion-item')[0].trigger('click');

    expect(wrapper.findAll('ion-item')[0].find('ion-note').text()).toBe('To do');
    expect(wrapper.find('[data-testid="summary"]').text()).toBe('0 of 4 done');
  });

  test('a click changes only the task that was clicked', async () => {
    const wrapper = mount(TasksPage);

    await wrapper.findAll('ion-item')[2].trigger('click');
    const notes = wrapper.findAll('ion-item ion-note').map((note) => note.text());

    expect(notes).toEqual(['Done', 'To do', 'Done', 'To do']);
  });

  test('several clicks add up: each task keeps its own state', async () => {
    const wrapper = mount(TasksPage);
    const notes = (): string[] => wrapper.findAll('ion-item ion-note').map((note) => note.text());

    await wrapper.findAll('ion-item')[1].trigger('click');
    await wrapper.findAll('ion-item')[2].trigger('click');

    expect(notes()).toEqual(['Done', 'Done', 'Done', 'To do']);
    expect(wrapper.find('[data-testid="summary"]').text()).toBe('3 of 4 done');

    await wrapper.findAll('ion-item')[1].trigger('click');

    expect(notes()).toEqual(['Done', 'To do', 'Done', 'To do']);
    expect(wrapper.find('[data-testid="summary"]').text()).toBe('2 of 4 done');
  });
});
