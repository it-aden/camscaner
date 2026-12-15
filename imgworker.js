importScripts('imgcore.js');
const src = new Map();
onmessage = async e => {
  const m = e.data;
  if (m.t === 'load') { const c = new OffscreenCanvas(m.bmp.width, m.bmp.height); c.getContext('2d').drawImage(m.bmp, 0, 0); m.bmp.close(); src.set(m.sid, c); if (src.size > 3) src.delete(src.keys().next().value); postMessage({ t: 'loaded', sid: m.sid }); return }
  const sc = src.get(m.sid); if (!sc) { postMessage({ t: 'res', id: m.id, missing: true }); return }
  try {
    const out = coreRender(sc, m.corners.map(([x, y]) => [x * sc.width, y * sc.height]), m.max, m.rot, m.filter, m.br, m.ct), bmp = await createImageBitmap(out);
    postMessage({ t: 'res', id: m.id, bmp }, [bmp]);
  } catch (err) { postMessage({ t: 'res', id: m.id, error: String(err) }) }
};
