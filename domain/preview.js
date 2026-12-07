export function preview(image, repairs) {
  const rgb = Array.from(image.rgb);
  const valid = Array.from(image.valid);
  for (const repair of repairs) {
    rgb.splice(repair.pixel * 3, 3, ...repair.rgb);
    valid[repair.pixel] = 1;
  }
  return { rgb, valid };
}
