export function confirmedOrder(half, quarter) {
  if (half.status !== 'verified') return null;
  return quarter.status === 'verified' ? 4 : 2;
}
