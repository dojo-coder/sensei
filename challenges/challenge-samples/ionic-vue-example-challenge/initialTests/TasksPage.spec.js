import { mount } from '@vue/test-utils';
import TasksPage from './views/TasksPage.vue';

describe('TasksPage', () => {
  test('shows one item for each task', () => {
    const wrapper = mount(TasksPage);
    const items = wrapper.findAll('ion-item');

    expect(items).toHaveLength(4);
    expect(items[0].text()).toContain('Read the Ionic docs');
    expect(items[3].text()).toContain('Share the app');
  });

  test('shows how many tasks are done', () => {
    const wrapper = mount(TasksPage);

    expect(wrapper.find('[data-testid="summary"]').text()).toBe('1 of 4 done');
  });
});
