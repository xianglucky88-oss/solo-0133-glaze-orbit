export function download(name, content) {
  const blob = content instanceof Blob ? content : new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.download = name;
  anchor.href = url;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function exportRestoration(value) {
  value.toBlob(blob => { if (blob) download('glaze-restoration.png', blob); },'image/png');
}
