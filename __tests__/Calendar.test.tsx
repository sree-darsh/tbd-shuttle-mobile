import { fireEvent, render, screen } from '@testing-library/react-native';

import { Calendar } from '@/components/Calendar';
import { formatDay, getUpcomingDays, istDate } from '@/lib/dates';
import { LanguageProvider } from '@/lib/LanguageProvider';

it('reaches available days in the next month, and goes no further', async () => {
  const days = getUpcomingDays(istDate(2026, 11, 28), 7);
  const onSelect = jest.fn();
  await render(<Calendar selected={days[0]} availableDays={days} onSelect={onSelect} />, {
    wrapper: LanguageProvider,
  });
  expect(screen.getByRole('button', { name: 'Previous month' })).toBeDisabled();

  await fireEvent.press(screen.getByRole('button', { name: 'Next month' }));
  expect(screen.getByText('January 2027')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Next month' })).toBeDisabled();

  await fireEvent.press(screen.getByRole('button', { name: formatDay(istDate(2027, 0, 3), 'en') }));
  expect(onSelect).toHaveBeenCalledWith(istDate(2027, 0, 3));
});
