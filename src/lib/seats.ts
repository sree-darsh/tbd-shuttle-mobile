export function formatSeats(count: number): string {
  return `${count} ${count === 1 ? 'seat' : 'seats'}`;
}
