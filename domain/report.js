export function report(image, half, quarter, order, repairs, proposed) {
  const missing = image.valid.reduce((sum, value) => sum + (1 - value), 0);
  return {
    format: 'glaze-orbit/report-v1', size: image.size, order, evidence: [half, quarter],
    missing, unresolved: missing - repairs.length, repairs, proposed,
  };
}
