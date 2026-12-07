import { field } from './elements.js';

export function configure(form, picker, input) {
  picker.accept = 'image/png,image/webp,application/json,.json';
  form.replaceChildren();
  field(form, '釉色容差', 'tolerance', 'number', input.options.tolerance, { min: 0, max: 128, step: 'any' });
  field(form, '最小覆盖率', 'support', 'number', input.options.support, { min: .1, max: 1, step: 'any' });
  field(form, '冲突率上限', 'conflictLimit', 'number', input.options.conflictLimit, { min: 0, max: .25, step: 'any' });
}

export function fields(input, form) {
  const options = Object.fromEntries(Object.keys(input.options).map(key => [key, form.elements.namedItem(key)?.valueAsNumber ?? input.options[key]]));
  return { ...input, options };
}
