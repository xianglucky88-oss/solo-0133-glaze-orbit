export function rotate90(index, size) {
  const x = index % size;
  const y = Math.floor(index / size);
  return x * size + size - 1 - y;
}

export function rotate180(index, size) {
  return size ** 2 - 1 - index;
}
