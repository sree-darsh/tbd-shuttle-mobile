import { fireEvent, render, screen } from '@testing-library/react-native';

import { Calendar } from '@/components/Calendar';
import { formatDay, getUpcomingDays } from '@/lib/dates';

it('reaches available days in the next month, and goes no further', async () => {
  const days = getUpcomingDays(new Date(2026, 11, 28), 7);
  const onSelect = jest.fn();
  await render(<Calendar selected={days[0]} availableDays={days} onSelect={onSelect} />);
  expect(screen.getByRole('button', { name: 'Previous month' })).toBeDisabled();

  await fireEvent.press(screen.getByRole('button', { name: 'Next month' }));
  expect(screen.getByText('January 2027')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Next month' })).toBeDisabled();

  await fireEvent.press(screen.getByRole('button', { name: formatDay(new Date(2027, 0, 3)) }));
  expect(onSelect).toHaveBeenCalledWith(new Date(2027, 0, 3));
});
