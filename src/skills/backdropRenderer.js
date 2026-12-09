// High-resolution artistic backdrop loader for Live Preview, Theme Gallery & PowerPoint (.pptx)

export function getBackdropImageUrl(theme) {
  return theme?.backdropImage || null;
}

// Loads a real artwork JPEG/PNG from public/assets/backdrops/ into a high-res DataURL for pptxgenjs
export async function renderBackdropPngDataUrl(theme) {
  if (!theme?.backdropImage) return null;

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 1600;
        canvas.height = 900;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, 1600, 900);
        resolve(canvas.toDataURL('image/jpeg', 0.92));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = theme.backdropImage;
  });
}
