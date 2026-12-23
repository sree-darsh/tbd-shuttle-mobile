import { normalizePhone, validateBookingForm } from '@/lib/bookingForm';

const valid = { name: 'Anand', phone: '9876543210', seats: '3' };

it('accepts a complete form, up to the last remaining seat', () => {
  expect(validateBookingForm(valid, 3)).toEqual({});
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
  expect(Object.keys(validateBookingForm({ ...valid, [field]: value }, 10))).toEqual([field]);
});

it.each(['9876543210', '+91 98765 43210', '098765-43210'])('reads %s as one number', (phone) => {
  expect(normalizePhone(phone)).toBe('9876543210');
});
