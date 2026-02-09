function createTexture(w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const cx = c.getContext('2d');
  drawFn(cx, w, h);
  return c;
}

let textureCache = null;

export function getTextures() {
  if (textureCache) return textureCache;

  textureCache = {
    // Stone wall
    1: createTexture(64, 64, (cx, w, h) => {
      cx.fillStyle = '#555';
      cx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 16) {
        for (let x = 0; x < w; x += 32) {
          const ox = (y % 32 === 0) ? 0 : 16;
          cx.fillStyle = '#666';
          cx.fillRect(x + ox, y, 30, 14);
          cx.strokeStyle = '#444';
          cx.strokeRect(x + ox, y, 30, 14);
        }
      }
    }),
    // Red brick
    2: createTexture(64, 64, (cx, w, h) => {
      cx.fillStyle = '#723';
      cx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 8) {
        for (let x = 0; x < w; x += 16) {
          const ox = (y % 16 === 0) ? 0 : 8;
          cx.fillStyle = '#834';
          cx.fillRect(x + ox, y, 14, 7);
          cx.strokeStyle = '#612';
          cx.strokeRect(x + ox, y, 14, 7);
        }
      }
    }),
    // Metal panel
    3: createTexture(64, 64, (cx, w, h) => {
      cx.fillStyle = '#445';
      cx.fillRect(0, 0, w, h);
      cx.strokeStyle = '#556';
      for (let y = 0; y < h; y += 16) {
        cx.beginPath(); cx.moveTo(0, y); cx.lineTo(w, y); cx.stroke();
      }
      cx.fillStyle = '#667';
      cx.fillRect(4, 4, 8, 8);
      cx.fillRect(52, 4, 8, 8);
      cx.fillRect(28, 28, 8, 8);
    }),
    // Bloody stone
    4: createTexture(64, 64, (cx, w, h) => {
      cx.fillStyle = '#555';
      cx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 16) {
        for (let x = 0; x < w; x += 32) {
          const ox = (y % 32 === 0) ? 0 : 16;
          cx.fillStyle = '#666';
          cx.fillRect(x + ox, y, 30, 14);
        }
      }
      cx.fillStyle = 'rgba(150,0,0,0.6)';
      cx.beginPath(); cx.arc(20, 30, 12, 0, Math.PI * 2); cx.fill();
      cx.beginPath(); cx.arc(45, 15, 8, 0, Math.PI * 2); cx.fill();
      cx.fillStyle = 'rgba(100,0,0,0.4)';
      cx.beginPath(); cx.arc(35, 50, 10, 0, Math.PI * 2); cx.fill();
    }),
  };

  return textureCache;
}
