export async function glazeImage(file, options) {
  if (file.name.toLowerCase().endsWith('.json')) return JSON.parse(await file.text());
  if (!['image/png', 'image/webp'].includes(file.type)) throw new Error('请选择 PNG、WebP 或 JSON');
  if (file.size > 2 * 1024 * 1024) throw new Error('图片超过 2 MiB');
  const bitmap = await createImageBitmap(file);
  try {
    const size = bitmap.width;
    if (size !== bitmap.height || size < 4 || size > 128) throw new Error('请选择边长 4 至 128 像素的方形图片');
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(bitmap, 0, 0);
    const data = ctx.getImageData(0, 0, size, size).data;
    const rgb = [];
    const valid = [];
    for (let i = 0; i < data.length; i += 4) {
      rgb.push(data[i], data[i + 1], data[i + 2]);
      valid.push(Number(data[i + 3] >= 128));
    }
    return { size, rgb, valid, options };
  } finally {
    bitmap.close();
  }
}
