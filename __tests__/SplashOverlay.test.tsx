import { act, render, screen } from '@testing-library/react-native';

import { SplashOverlay } from '@/components/SplashOverlay';

afterEach(() => {
  jest.useRealTimers();
});

it('gets out of the way after about a second', async () => {
  jest.useFakeTimers();
  await render(<SplashOverlay />);
  const options = { includeHiddenElements: true };
  expect(screen.getByTestId('splash', options)).toBeOnTheScreen();

  await act(() => jest.advanceTimersByTimeAsync(1200));
  expect(screen.queryByTestId('splash', options)).not.toBeOnTheScreen();
});
