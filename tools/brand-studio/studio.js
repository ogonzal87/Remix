'use strict';
const $ = (s) => document.querySelector(s),
  $$ = (s) => Array.from(document.querySelectorAll(s));
const make = (tag, cls = '') => Object.assign(document.createElement(tag), { className: cls });
const clone = (o) => structuredClone(o);
const paths = {
  undo: 'M9 5 3 11l6 6M3 11h10q7 0 7 8',
  redo: 'm15 5 6 6-6 6m6-6H11q-7 0-7 8',
  export: 'M4 14v5q0 2 2 2h12q2 0 2-2v-5M12 15V3m-5 5 5-5 5 5',
  download: 'M4 16v3q0 2 2 2h12q2 0 2-2v-3M12 3v12m-5-5 5 5 5-5',
  bookmark: 'M6 3h12v18l-6-4-6 4z',
  split: 'M3 4h18v16H3zM12 4v16M7 8v8',
  stack: 'M12 3 2 8l10 5 10-5zM2 12l10 5 10-5M2 16l10 5 10-5',
  reset: 'M4 10a8 8 0 1 1 1 7M4 4v6h6',
  minus: 'M5 12h14',
  plus: 'M5 12h14M12 5v14',
  fit: 'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
  pin: 'M8 3h8l-1 8 4 4H5l4-4zM12 15v7',
  shuffle: 'M3 6h3c4 0 7 12 11 12h4m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 3-3h4m-3-3 3 3-3 3',
  browser: 'M3 4h18v16H3zM3 9h18M6 6.5h.2m2.5 0h.2',
  camera: 'M8 3h8q5 0 5 5v8q0 5-5 5H8q-5 0-5-5V8q0-5 5-5M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0m1-5h.2',
  calendar: 'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4',
  slides: 'M3 4h18v13H3zM12 17v4M8 21h8',
  spark: 'm12 2 2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z',
  linkedin: 'M3 3h18v18H3zM7 10v7m0-10v.2M11 17v-7m0 3a3 3 0 0 1 6 0v4',
  wand: 'M3 20 15 8l2 2L5 22zM12 11l2 2M5 3v6M2 6h6m10 9v5m-2.5-2.5h5M18 2v4m-2-2h4',
  close: 'M6 6l12 12M6 18 18 6',
  trash: 'M3 6h18m-15 0 1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7',
  file: 'M5 3h9l5 5v13H5zM14 3v6h5M9 13h6M9 17h5',
  check: 'm5 12 4 4L19 6',
};
function icon(key) {
  return (
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
    paths[key] +
    '"/></svg>'
  );
}
function button(label, symbol, callback, cls = '') {
  const el = make('button', cls);
  el.innerHTML = symbol ? icon(symbol) : '';
  if (cls.includes('icon')) {
    el.title = label;
    el.setAttribute('aria-label', label);
  } else el.append(label);
  el.onclick = callback;
  return el;
}
for (let i = 0; i < 12; i++)
  $('#symbol').innerHTML +=
    '<rect x="14" y="0" width="4" height="13" rx=".5" transform="rotate(' +
    30 * i +
    ' 16 16)" fill="currentColor"/>';
$$('[data-icon]').forEach((el) => el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon)));

let current = preset(0),
  saved = [],
  past = [],
  future = [],
  db;
let toastTimer,
  frame = 0;
const sheet = $('#sheet'),
  inside = $('#inside');
const toast = (msg) => {
  clearTimeout(toastTimer);
  $('#toast').textContent = msg;
  $('#toast').classList.add('on');
  toastTimer = setTimeout(() => $('#toast').classList.remove('on'), 2300);
};
const limit = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const pinless = (d) => ({ ...d, pins: {} });
const artAt = (d, i) => d.pins[i] || d;
const photosOf = (d) =>
  [...d.photos, ...Object.values(d.pins).flatMap((p) => p.photos)].filter(Boolean);
const warm = async (d) => Promise.all(photosOf(d).map(loadImage));

// IndexedDB keeps imported photos on this device, even between sessions.
function initStore() {
  return new Promise((resolve) => {
    const req = indexedDB.open('remix-postpetal-studio-v1', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('work');
    req.onsuccess = () => {
      db = req.result;
      const get = db.transaction('work').objectStore('work').get('current');
      get.onsuccess = () => resolve(get.result);
      get.onerror = () => resolve(null);
    };
    req.onerror = () => resolve(null);
    req.onblocked = () => resolve(null);
  });
}
function persist() {
  try {
    if (!db) throw Error();
    const req = db
      .transaction('work', 'readwrite')
      .objectStore('work')
      .put({ current, saved }, 'current');
    req.onerror = () => toast('Storage full. Export a direction file to keep your work.');
  } catch {
    toast('Session only. Export a direction file to keep it.');
  }
}
function track(before) {
  if (JSON.stringify(before) === JSON.stringify(current)) return;
  past.push(before);
  if (past.length > 40) past.shift();
  future = [];
  refresh();
  persist();
}
function edit(fn) {
  const old = clone(current);
  fn();
  track(old);
}
function change(from, to) {
  if (!from.length) return;
  to.push(current);
  current = from.pop();
  refresh();
  persist();
}
$('#undo').onclick = () => change(past, future);
$('#redo').onclick = () => change(future, past);
window.addEventListener('keydown', (ev) => {
  if (sheet.open || ev.target.tagName === 'INPUT') return;
  if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'z') {
    ev.preventDefault();
    (ev.shiftKey ? $('#redo') : $('#undo')).click();
  }
});
function startPreset(i) {
  edit(() => {
    const { pins, photos } = current;
    current = { ...preset(i), pins, photos };
  });
}
$('#reset').onclick = () => startPreset(current.style);
$('#cycle').onclick = () =>
  edit(() => {
    const n = themes.findIndex((th) => th.join() === current.palette.join());
    current.palette = themes[(n + 1) % themes.length].slice();
  });
const thumbnails = styles.map((name, i) => {
  const b = button(name, null, () => startPreset(i));
  const thumb = make('canvas');
  b.prepend(thumb);
  $('#presets').append(b);
  return thumb;
});
const ranges = knobs.map(([name, detail], i) => {
  const el = make('div', 'dial');
  el.tabIndex = 0;
  el.setAttribute('role', 'slider');
  el.title = detail + ' · Double-click to reset';
  el.setAttribute('aria-label', name);
  el.setAttribute('aria-description', detail + '. Drag, or use the arrow keys.');
  el.setAttribute('aria-valuemin', '0');
  el.setAttribute('aria-valuemax', '100');
  let ticks = '';
  for (let n = 0; n <= 40; n++) {
    ticks +=
      '<line x1="49" y1="1" x2="49" y2="' +
      (n % 5 === 0 ? 9 : 6) +
      '" stroke-width="' +
      (n % 5 === 0 ? 1.7 : 1.2) +
      '" transform="rotate(' +
      (-135 + n * 6.75) +
      ' 49 49)"/>';
  }
  el.innerHTML =
    '<div class="knob"><svg aria-hidden="true" viewBox="0 0 98 98">' +
    ticks +
    '</svg><div class="cap"><div class="needle"></div></div></div><div class="label">' +
    name +
    ' <span class="reading"></span></div>';
  let drag = null;
  const knob = el.querySelector('.knob'),
    marks = Array.from(el.querySelectorAll('line')),
    readout = el.querySelector('.reading');
  function draw() {
    const v = current.values[i];
    el.setAttribute('aria-valuenow', v);
    knob.style.setProperty('--angle', -135 + 2.7 * v + 'deg');
    readout.textContent = String(v).padStart(2, '0');
    marks.forEach((line, n) => line.setAttribute('stroke', n / 40 <= v / 100 ? '#fa5827' : '#c2c3c0'));
  }
  function value(n) {
    current.values[i] = limit(Math.round(n));
    draw();
    paintSoon();
  }
  el.onpointerdown = (ev) => {
    if (drag || ev.button !== 0) return;
    ev.preventDefault();
    el.focus({ preventScroll: true });
    el.setPointerCapture(ev.pointerId);
    const rect = knob.getBoundingClientRect(),
      cx = rect.left + rect.width / 2,
      cy = rect.top + rect.width / 2;
    const x = ev.clientX - cx,
      y = ev.clientY - cy;
    drag = {
      id: ev.pointerId,
      x: ev.clientX,
      y: ev.clientY,
      old: clone(current),
      cx,
      cy,
      angle:
        Math.hypot(x, y) > rect.width * 0.36 &&
        Math.hypot(x, y) < rect.width * 0.55 &&
        ev.clientY <= rect.bottom,
    };
    el.classList.add('dragging');
    if (drag.angle) el.onpointermove(ev);
  };
  el.onpointermove = (ev) => {
    if (drag?.id !== ev.pointerId) return;
    if (drag.angle) {
      const a = (Math.atan2(ev.clientX - drag.cx, drag.cy - ev.clientY) * 180) / Math.PI;
      if (Math.abs(a) < 153) value((a + 135) / 2.7);
    } else {
      const dx = ev.clientX - drag.x,
        dy = drag.y - ev.clientY;
      value(drag.old.values[i] + (Math.abs(dx) > Math.abs(dy) ? dx : dy) / (ev.shiftKey ? 5 : 1.35));
    }
  };
  el.onlostpointercapture =
    el.onpointerup =
    el.onpointercancel =
      (ev) => {
        if (drag?.id !== ev.pointerId) return;
        el.classList.remove('dragging');
        const { old } = drag;
        drag = null;
        track(old);
      };
  el.ondblclick = () => edit(() => value(preset(current.style).values[i]));
  el.onkeydown = (ev) => {
    const n = {
      ArrowUp: 1,
      ArrowRight: 1,
      ArrowDown: -1,
      ArrowLeft: -1,
      PageUp: 10,
      PageDown: -10,
      Home: -100,
      End: 100,
    }[ev.key];
    if (n) {
      ev.preventDefault();
      edit(() => value(current.values[i] + n * (ev.shiftKey ? 5 : 1)));
    }
  };
  $('#controls').append(el);
  return draw;
});
const swatches = ['Ink', 'Paper', 'Accent', 'Midtone', 'Tint'].map((name, i) => {
  const holder = make('label', 'swatch'),
    picker = make('input');
  picker.type = 'color';
  picker.setAttribute('aria-label', name);
  let start;
  picker.oninput = () => {
    start ??= clone(current);
    current.palette[i] = picker.value;
    holder.style.background = picker.value;
    paintSoon();
  };
  picker.onchange = () => {
    if (start) {
      track(start);
      start = null;
    }
  };
  holder.append(picker);
  $('#colors').append(holder);
  return () => {
    holder.title = name + ' · ' + current.palette[i];
    picker.value = current.palette[i];
    holder.style.background = picker.value;
  };
});
let photoSlot;
const photoButtons = SAMPLE.photos.map((src, i) => {
  const name = ['landscape', 'motion', 'architecture'][i];
  const b = button('', null, () => {
    photoSlot = i;
    $('#photoFile').click();
  });
  b.title = 'Replace ' + name + ' photo · click or drop';
  b.setAttribute('aria-label', b.title);
  b.innerHTML = '<img alt=""><span>' + icon('export') + '</span>';
  b.ondragover = (e) => {
    e.preventDefault();
    b.classList.add('over');
  };
  b.ondragleave = () => b.classList.remove('over');
  b.ondrop = (e) => {
    e.preventDefault();
    b.classList.remove('over');
    replace(e.dataTransfer.files[0], i);
  };
  $('#photos').append(b);
  return b;
});
$('#photoFile').onchange = (e) => {
  replace(e.target.files[0], photoSlot);
  e.target.value = '';
};
async function replace(file, i) {
  if (!file) return;
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 25e6) {
    toast('Choose a JPG, PNG or WebP under 25 MB.');
    return;
  }
  try {
    const img = await createImageBitmap(file),
      r = Math.min(1, 1700 / Math.max(img.width, img.height));
    const c = make('canvas');
    c.width = img.width * r;
    c.height = img.height * r;
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    img.close();
    const url = c.toDataURL('image/jpeg', 0.91);
    await loadImage(url);
    edit(() => (current.photos[i] = url));
    toast('Updated unpinned artwork');
  } catch {
    toast('Couldn’t load this photo. Try another file.');
  }
}
$('#restore').onclick = () => edit(() => (current.photos = [null, null, null]));

// The viewport moves the artboards together. Individual posters stay editable.
const viewport = $('#viewport'),
  board = $('#board');
let zoom = 1,
  panX = 0,
  panY = 0,
  fit = 1,
  dragBoard;
function layout() {
  const W = viewport.clientWidth,
    H = viewport.clientHeight;
  if (!W || !H) return;
  const gap = W < 700 ? 12 : 19,
    pad = W < 700 ? 12 : Math.min(52, W * 0.045),
    bar = W < 700 ? 59 : 85;
  const labels = W < 660 ? 0 : 34;
  fit = Math.min((W - 2 * pad - gap * 2) / 1498, (H - bar - 2 * labels - 40) / 848);
  fit = Math.max(0.08, fit);
  const z = zoom * fit;
  const rowH = labels || gap,
    row2 = 448 * z + rowH + gap;
  const bw = 1498 * z + 2 * gap,
    bh = row2 + 400 * z;
  const maxX = Math.max(0, (bw - W) / 2 + pad),
    maxY = Math.max(0, (bh - H + bar) / 2 + labels + 20);
  panX = limit(panX, -maxX, maxX);
  panY = limit(panY, -maxY, maxY);
  board.style.left = (W - bw) / 2 + panX + 'px';
  board.style.top = (H - bar - bh + labels) / 2 + 10 + panY + 'px';
  let x = 0;
  assets.forEach((a, i) => {
    if (i === 3) x = 0;
    const [, w, h] = formats[i];
    Object.assign(a.wrap.style, {
      width: w * z + 'px',
      height: h * z + 'px',
      left: x + 'px',
      top: (i > 2 ? row2 : 0) + 'px',
    });
    a.wrap.querySelector('.asset-title').hidden = !labels;
    a.pin.hidden = !labels;
    x += w * z + gap;
  });
  $('#seventh').lastChild.textContent = W < 660 ? 'Try on' : 'Try on new asset';
  $('#magnification').textContent = Math.round(zoom * 100) + '%';
  $('#less').disabled = zoom <= 0.7;
  $('#more').disabled = zoom >= 3;
  viewport.style.cursor = zoom > 1 ? 'grab' : 'default';
}
function scaleBy(f) {
  zoom = limit(zoom * f, 0.7, 3);
  layout();
}
$('#less').onclick = () => scaleBy(0.8);
$('#more').onclick = () => scaleBy(1.25);
$('#fit').onclick = $('#magnification').onclick = () => {
  panX = panY = 0;
  zoom = 1;
  layout();
};
viewport.onwheel = (ev) => {
  ev.preventDefault();
  if (zoom > 1 && !ev.ctrlKey && !ev.metaKey) {
    panX -= ev.deltaX;
    panY -= ev.deltaY;
    layout();
  } else if (ev.ctrlKey || ev.metaKey) scaleBy(Math.exp(-ev.deltaY * 0.009));
};
viewport.onpointerdown = (ev) => {
  if (zoom > 1 && ev.button === 0 && !ev.target.closest('.keep'))
    dragBoard = { x: ev.clientX, y: ev.clientY, ox: panX, oy: panY };
};
viewport.onpointermove = (ev) => {
  if (!dragBoard) return;
  const dx = ev.clientX - dragBoard.x,
    dy = ev.clientY - dragBoard.y;
  if (Math.hypot(dx, dy) > 5 || dragBoard.didMove) {
    dragBoard.didMove = true;
    viewport.setPointerCapture(ev.pointerId);
    panX = dragBoard.ox + dx;
    panY = dragBoard.oy + dy;
    layout();
  }
};
viewport.onpointerup = viewport.onpointercancel = () => {
  dragBoard = null;
};
function togglePin(i) {
  edit(() => {
    if (current.pins[i]) delete current.pins[i];
    else current.pins[i] = clone(pinless(current));
  });
  toast(
    current.pins[i]
      ? 'Pinned · this asset will stay as it is'
      : 'Unpinned · using the current direction',
  );
}
const assets = formats.slice(0, 6).map(([name, w, h, sym], i) => {
  const wrap = make('div', 'asset'),
    label = make('div', 'asset-title');
  label.innerHTML = icon(sym) + name;
  const art = button('', null, () => focusAsset(i), 'art');
  art.setAttribute('aria-label', 'Open ' + name);
  const canvas = make('canvas');
  art.append(canvas);
  const pin = button('Pin ' + name, 'pin', () => togglePin(i), 'keep icon');
  wrap.append(label, art, pin);
  board.append(wrap);
  return { wrap, pin, canvas };
});
function paint() {
  frame = 0;
  if (focusIndex >= 0) renderArt(focusArt, focusIndex, artAt(current, focusIndex), 2.25);
  else assets.forEach(({ canvas }, i) => renderArt(canvas, i, artAt(current, i), 1.45));
}
function paintSoon() {
  if (!frame) frame = requestAnimationFrame(paint);
}
function refresh() {
  if (focusIndex >= 0) updateLock();
  ranges.forEach((fn) => fn());
  swatches.forEach((fn) => fn());
  photoButtons.forEach((b, i) => {
    const url = current.photos[i] || SAMPLE.photos[i];
    const img = b.querySelector('img');
    if (img.getAttribute('src') !== url) img.src = url;
  });
  $('#restore').hidden = !current.photos.some(Boolean);
  assets.forEach(({ pin }, i) => {
    pin.setAttribute('aria-pressed', !!current.pins[i]);
    pin.title = (current.pins[i] ? 'Unpin ' : 'Pin ') + formats[i][0];
    pin.setAttribute('aria-label', pin.title);
  });
  thumbnails.forEach((el, i) => el.parentElement.setAttribute('aria-pressed', i === current.style));
  $('#undo').disabled = !past.length;
  $('#redo').disabled = !future.length;
  $('#count').textContent = saved.length || '';
  paintSoon();
}
function modal(title, description) {
  inside.replaceChildren();
  const row = make('div', 'row'),
    h = make('h2');
  h.textContent = title;
  h.id = 'title';
  row.append(
    h,
    button('Close', 'close', () => sheet.close(), 'icon'),
  );
  inside.append(row);
  sheet.setAttribute('aria-labelledby', 'title');
  if (description) {
    const p = make('p');
    p.textContent = description;
    inside.append(p);
  }
  if (!sheet.open) sheet.showModal();
}
sheet.onclick = (ev) => {
  if (ev.target === sheet) sheet.close();
};
function actions(...buttons) {
  const row = make('div', 'actions');
  row.append(...buttons);
  inside.append(row);
}
function snapshot(i, d, r = 2) {
  const c = make('canvas');
  renderArt(c, i, artAt(d, i), r);
  return c;
}
function boardImage(d, r = 1) {
  const canvas = make('canvas');
  canvas.width = 1570 * r;
  canvas.height = 902 * r;
  const c = canvas.getContext('2d');
  c.fillStyle = '#f0f0ee';
  c.fillRect(0, 0, canvas.width, canvas.height);
  let x = 18;
  for (let i = 0; i < 6; i++) {
    if (i === 3) x = 18;
    const art = snapshot(i, d, r);
    c.drawImage(art, x * r, (i < 3 ? 18 : 484) * r);
    x += formats[i][1] + 18;
  }
  return canvas;
}
function download(blob, name) {
  const a = make('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
function png(c, name) {
  c.toBlob((blob) => download(blob, 'Postpetal-' + name + '.png'), 'image/png');
}
// A closer look leaves the controls available. The seventh format uses the same mix.
let focusIndex = -1;
const focusPanel = make('section', 'focus-panel'),
  focusArt = make('canvas');
focusPanel.hidden = true;
const focusBar = make('div', 'focus-bar');
const back = button('All assets', null, () => focusAsset(-1), 'outlined');
const saveArt = button(
  'Export PNG',
  'download',
  () => {
    const id = focusIndex;
    png(snapshot(id, current, 2.5), formats[id][0].replaceAll(' ', '-'));
  },
  'outlined',
);
const lock = button('Pin asset', 'pin', () => togglePin(focusIndex), 'outlined');
focusBar.append(back, lock, saveArt);
const focusName = make('span'),
  switcher = make('nav', 'switcher');
function stepFocus(step) {
  focusAsset((focusIndex + step + formats.length) % formats.length);
}
const prev = button('Previous asset', null, () => stepFocus(-1), 'icon'),
  next = button('Next asset', null, () => stepFocus(1), 'icon');
prev.innerHTML =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 6-6 6 6 6"/></svg>';
next.innerHTML = prev.innerHTML;
next.style.rotate = '180deg';
focusName.setAttribute('aria-live', 'polite');
switcher.append(prev, focusName, next);
const focusFrame = make('div', 'focus-frame');
focusFrame.append(focusArt);
focusPanel.append(focusBar, focusFrame, switcher);
$('#work').append(focusPanel);
function updateLock() {
  const held = !!current.pins[focusIndex];
  lock.hidden = focusIndex === 6;
  lock.innerHTML = icon('pin') + (held ? 'Unpin' : 'Pin');
  lock.setAttribute('aria-pressed', held);
  lock.title = held ? 'Unpin to follow the dials' : 'Hold this asset while the others change';
}
function focusAsset(i) {
  const old = focusIndex;
  focusIndex = i;
  viewport.hidden = $('#toolbar').hidden = i >= 0;
  focusPanel.hidden = i < 0;
  if (i < 0) {
    layout();
    (assets[old]?.wrap.querySelector('.art') || $('#seventh')).focus({ preventScroll: true });
  } else {
    focusName.textContent = formats[i][0];
    focusArt.setAttribute('aria-label', formats[i][0]);
    updateLock();
    if (old === -1) back.focus({ preventScroll: true });
  }
  paintSoon();
}
$('#seventh').onclick = () => focusAsset(6);
window.addEventListener('keydown', (ev) => {
  if (focusIndex < 0 || sheet.open || (ev.target.closest('.dial,input,select') && ev.key !== 'Escape'))
    return;
  if (ev.key === 'Escape') focusAsset(-1);
  if (ev.key === 'ArrowLeft') stepFocus(-1);
  if (ev.key === 'ArrowRight') stepFocus(1);
});

$('#save').onclick = () => {
  modal('Save direction', 'Keep this mix, photos and pinned assets in this browser.');
  const form = make('form'),
    title = make('input');
  title.type = 'text';
  title.maxLength = 52;
  title.value = styles[current.style] + ' ' + (saved.length + 1);
  title.required = true;
  title.setAttribute('aria-label', 'Direction name');
  const row = make('div', 'actions'),
    ok = button('Save', 'bookmark', null, 'primary');
  row.append(ok);
  form.append(title, row);
  inside.append(form);
  title.focus();
  title.select();
  form.onsubmit = (ev) => {
    ev.preventDefault();
    if (!title.value.trim()) {
      title.focus();
      return;
    }
    saved.unshift({ name: title.value.trim(), direction: clone(current) });
    persist();
    refresh();
    sheet.close();
    if (db) toast('Direction saved');
  };
};
function choose(d) {
  const old = clone(current);
  current = clone(d);
  track(old);
  sheet.close();
}
function library() {
  modal(
    'Saved directions',
    saved.length
      ? 'Choose a direction to restore it on the canvas.'
      : 'Save a direction or import a Remix JSON file to revisit it here.',
  );
  const list = make('div', 'library');
  saved.forEach(({ name, direction }, i) => {
    const row = make('div', 'row'),
      label = make('span');
    label.textContent = name;
    const open = button('', null, () => choose(direction), 'load');
    open.append(snapshot(0, direction, 0.25), label);
    const remove = button(
      'Delete ' + name,
      'trash',
      () => {
        modal(
          'Delete direction?',
          '“' + name + '” will be removed from this browser. Your current canvas stays open.',
        );
        actions(
          button('Cancel', null, library, 'outlined'),
          button(
            'Delete',
            null,
            () => {
              saved.splice(i, 1);
              persist();
              refresh();
              library();
            },
            'primary',
          ),
        );
      },
      'icon',
    );
    row.append(open, remove);
    list.append(row);
  });
  inside.append(list);
  actions(button('Import direction', 'file', () => $('#dataFile').click(), 'outlined'));
}
$('#saved').onclick = library;
$('#compare').onclick = () => {
  modal('Compare directions');
  const grid = make('div', 'compareGrid');
  inside.append(grid);
  const choices = [
    ['Current mix', current],
    ...saved.map((s) => [s.name, s.direction]),
    ...styles.map((n, i) => [n, { ...preset(i), photos: current.photos, pins: current.pins }]),
  ];
  let subject = -1;
  const views = [0, 1].map((side) => {
    const pane = make('div'),
      select = make('select');
    select.setAttribute('aria-label', side ? 'Right direction' : 'Left direction');
    choices.forEach(([name], i) => select.add(new Option(name, i)));
    select.selectedIndex =
      side === 0
        ? 0
        : saved.length && JSON.stringify(saved[0].direction) !== JSON.stringify(current)
          ? 1
          : saved.length + 1 + ((current.style + 1) % 3);
    const picture = make('div');
    pane.append(select, picture);
    grid.append(pane);
    const render = () => {
      const d = choices[select.selectedIndex][1];
      const preview = subject === -1 ? boardImage(d) : snapshot(subject, d);
      preview.style.objectFit = 'contain';
      preview.style.maxHeight = 'min(53vh,550px)';
      picture.replaceChildren(preview);
    };
    select.onchange = render;
    render();
    return { render, select };
  });
  const target = make('select');
  target.setAttribute('aria-label', 'Asset to compare');
  target.add(new Option('All six assets', -1));
  formats.forEach(([n], i) => target.add(new Option(n, i)));
  target.onchange = () => {
    subject = Number(target.value);
    views.forEach((v) => v.render());
  };
  const apply = (side) => choose(choices[views[side].select.selectedIndex][1]);
  const stacked = matchMedia('(max-width:780px)').matches;
  actions(
    target,
    button(stacked ? 'Use top' : 'Use left', null, () => apply(0), 'outlined'),
    button(stacked ? 'Use bottom' : 'Use right', null, () => apply(1), 'outlined'),
  );
};
$('#export').onclick = () => {
  modal('Export', 'Open any asset for its own PNG. A direction file includes any photos you added.');
  const list = make('div', 'actionlist');
  list.append(
    button('Full board · PNG', 'download', () => {
      png(boardImage(current, 2), 'board');
      sheet.close();
    }),
    button('Direction · JSON', 'file', () => {
      download(
        new Blob([JSON.stringify({ remix: 1, direction: current })], { type: 'application/json' }),
        'Postpetal-direction.json',
      );
      sheet.close();
    }),
    button('Import direction', 'export', () => $('#dataFile').click()),
  );
  inside.append(list);
};
function valid(d, allowPins = true) {
  return (
    d &&
    [0, 1, 2].includes(d.style) &&
    Array.isArray(d.values) &&
    d.values.length === 4 &&
    d.values.every((v) => Number.isInteger(v) && v >= 0 && v <= 100) &&
    Array.isArray(d.palette) &&
    d.palette.length === 5 &&
    d.palette.every((c) => typeof c === 'string' && /^#[a-f0-9]{6}$/i.test(c)) &&
    Array.isArray(d.photos) &&
    d.photos.length === 3 &&
    d.photos.every(
      (p) => p === null || (typeof p === 'string' && p.startsWith('data:image/jpeg;base64,')),
    ) &&
    d.pins &&
    typeof d.pins === 'object' &&
    !Array.isArray(d.pins) &&
    Object.entries(d.pins).every(([key, p]) => allowPins && /^[0-5]$/.test(key) && valid(p, false))
  );
}
$('#dataFile').onchange = async (ev) => {
  const file = ev.target.files[0];
  ev.target.value = '';
  if (!file) return;
  try {
    if (file.size > 60e6) throw Error();
    const obj = JSON.parse(await file.text());
    if (obj.remix !== 1 || !valid(obj.direction)) throw Error();
    await warm(obj.direction);
    choose(obj.direction);
    toast('Imported. Save to add it to your library.');
  } catch {
    sheet.close();
    toast('Couldn’t open that direction file. Your mix is unchanged.');
  }
};
async function init() {
  await artReady;
  try {
    const data = await initStore();
    if (data && valid(data.current)) {
      await Promise.all([warm(data.current), ...data.saved.map((s) => warm(s.direction))]);
      current = data.current;
      saved = data.saved;
    }
  } catch {
    toast('Local saving unavailable. Use Export to keep a mix.');
  }
  // A preset changes the art direction while keeping imported photos and any pins.
  thumbnails.forEach((c, i) => renderArt(c, [0, 4, 5][i], preset(i), 0.6));
  new ResizeObserver(layout).observe(viewport);
  layout();
  refresh();
}
init().catch(() => {
  toast('Could not load the bundled fonts or photos. Check that the studio files are together.');
});
