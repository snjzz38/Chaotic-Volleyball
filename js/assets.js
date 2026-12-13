// -- ASSET FILE --
// js/assets.js

// Load sprite cache by asset name.
const imgs = {};

// -- IMAGE PROCESSING --

// Gets rid of corner background pixels and trims empty margins.
function processImg(im) {
  try {
    const w = im.naturalWidth;
    const h = im.naturalHeight;
    const tmp = document.createElement("canvas");
    tmp.width = w;
    tmp.height = h;
    const tctx = tmp.getContext("2d");
    tctx.drawImage(im, 0, 0);

    const id = tctx.getImageData(0, 0, w, h);
    const d = id.data;
    const [r0, g0, b0, a0] = d;

    let minX = w;
    let minY = h;
    let maxX = 0;
    let maxY = 0;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        if (
          a0 >= 240 &&
          Math.abs(d[i] - r0) < 20 &&
          Math.abs(d[i + 1] - g0) < 20 &&
          Math.abs(d[i + 2] - b0) < 20
        ) {
          d[i + 3] = 0;
        }
        if (d[i] + d[i + 1] + d[i + 2] > 10) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    tctx.putImageData(id, 0, 0);
    if (maxX >= minX && maxY >= minY) {
      const cw = maxX - minX + 1;
      const ch = maxY - minY + 1;
      const out = document.createElement("canvas");
      out.width = cw;
      out.height = ch;
      out.getContext("2d").drawImage(tmp, minX, minY, cw, ch, 0, 0, cw, ch);
      return out;
    }
  } catch (e) {}
  return im;
}

// -- LOAD ASSETS --

// Loads assets in order.
for (const [k, list] of Object.entries(FILES)) {
  (function loadNext(idx) {
    if (idx >= list.length) return;
    const im = new Image();
    im.onload = () => {
      imgs[k] = processImg(im);
    };
    im.onerror = () => loadNext(idx + 1);
    im.src = "assets/" + list[idx];
  })(0);
}
