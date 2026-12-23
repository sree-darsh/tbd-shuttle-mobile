import { act, renderHook } from '@testing-library/react-native';

import { useLoad } from '@/hooks/useLoad';

it('never returns data from an earlier load, not even for one render', async () => {
  const first = () => Promise.resolve('first');
  const second = () => Promise.resolve('second');
  const renders: [unknown, unknown][] = [];
  const { rerender } = await renderHook(
    ({ load }: { load: () => Promise<string> }) => {
      const { state } = useLoad(load);
      renders.push([load, state.status === 'success' ? state.data : state.status]);
    },
    { initialProps: { load: first } }
  );
  await act(async () => {});
  await rerender({ load: second });
  await act(async () => {});

  expect(renders).toContainEqual([first, 'first']);
  expect(renders).toContainEqual([second, 'second']);
  expect(renders).not.toContainEqual([second, 'first']);
});
