export class InputError extends Error {}

export function insist(condition, message) {
  if (!condition) throw new InputError(message);
}

export function range(value, low, high, label, integer = false) {
  insist(Number.isFinite(value) && value >= low && value <= high && (!integer || Number.isInteger(value)),
    `${label}须在 ${low} 至 ${high} 范围内${integer ? '且为整数' : ''}`);
  return value;
}
