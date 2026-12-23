import { normalizePhone, validateBookingForm } from '@/lib/bookingForm';
import { en } from '@/lib/messages';

const valid = { name: 'Anand', phone: '9876543210', seats: '3' };

it('accepts a complete form, up to the last remaining seat', () => {
  expect(validateBookingForm(valid, 3, en)).toEqual({});
});

it.each([
  ['name', '   '],
  ['phone', '12345'],
  ['seats', ''],
  ['seats', '0'],
  ['seats', '1.5'],
  ['seats', '-1'],
  ['seats', '11'],
])('rejects %s "%s"', (field, value) => {
  expect(Object.keys(validateBookingForm({ ...valid, [field]: value }, 10, en))).toEqual([field]);
});

it.each(['9876543210', '+91 98765 43210', '098765-43210'])('reads %s as one number', (phone) => {
  expect(normalizePhone(phone)).toBe('9876543210');
});
