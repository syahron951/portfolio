// Radiance RGBE (.hdr): decode (RLE baru), box-downsample, tulis ulang. Tanpa dependensi.
// Dipakai scripts/assets/compress.mjs untuk mengecilkan HDRI (mis. 1k → 256×128).

export function readHDR(buf) {
  let p = 0;
  const line = () => {
    let s = "";
    while (buf[p] !== 0x0a) s += String.fromCharCode(buf[p++]);
    p++;
    return s;
  };
  while (line() !== ""); // lewati header sampai baris kosong
  const [, h, , w] = line().split(" ").map((x, i) => (i % 2 ? Number(x) : x));
  const data = new Float32Array(w * h * 3);
  const scan = new Uint8Array(w * 4);
  for (let y = 0; y < h; y++) {
    if (buf[p] !== 2 || buf[p + 1] !== 2) throw new Error("HDR non-RLE tidak didukung");
    p += 4;
    for (let c = 0; c < 4; c++) {
      for (let x = 0; x < w; ) {
        let n = buf[p++];
        if (n > 128) {
          n -= 128;
          const v = buf[p++];
          while (n--) scan[x++ * 4 + c] = v;
        } else while (n--) scan[x++ * 4 + c] = buf[p++];
      }
    }
    for (let x = 0; x < w; x++) {
      const e = scan[x * 4 + 3];
      const f = e ? Math.pow(2, e - 136) : 0;
      for (let c = 0; c < 3; c++) data[(y * w + x) * 3 + c] = scan[x * 4 + c] * f;
    }
  }
  return { w, h, data };
}

export function writeHDR({ w, h, data }) {
  const head = Buffer.from(`#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y ${h} +X ${w}\n`, "ascii");
  const chunks = [head];
  const rgbe = new Uint8Array(w * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 3;
      const m = Math.max(data[i], data[i + 1], data[i + 2]);
      if (m < 1e-32) rgbe.set([0, 0, 0, 0], x * 4);
      else {
        const e = Math.ceil(Math.log2(m));
        const f = 256 / Math.pow(2, e);
        rgbe.set([data[i] * f, data[i + 1] * f, data[i + 2] * f, e + 128], x * 4);
      }
    }
    const row = [2, 2, w >> 8, w & 255];
    for (let c = 0; c < 4; c++) {
      for (let x = 0; x < w; x += 128) {
        const n = Math.min(128, w - x);
        row.push(n);
        for (let k = 0; k < n; k++) row.push(rgbe[(x + k) * 4 + c]);
      }
    }
    chunks.push(Buffer.from(row));
  }
  return Buffer.concat(chunks);
}

export function downsample({ w, h, data }, W, H) {
  const o = new Float32Array(W * H * 3);
  const sx = w / W, sy = h / H;
  for (let Y = 0; Y < H; Y++)
    for (let X = 0; X < W; X++) {
      let r = 0, g = 0, b = 0, n = 0;
      for (let y = Math.floor(Y * sy); y < Math.floor((Y + 1) * sy); y++)
        for (let x = Math.floor(X * sx); x < Math.floor((X + 1) * sx); x++) {
          const i = (y * w + x) * 3;
          r += data[i]; g += data[i + 1]; b += data[i + 2]; n++;
        }
      o.set([r / n, g / n, b / n], (Y * W + X) * 3);
    }
  return { w: W, h: H, data: o };
}
