/* One coordinate system for live previews and larger exports. */
const formats = [
  ['Website hero', 788, 448, 'browser'],
  ['Event poster', 336, 448, 'calendar'],
  ['Instagram post', 374, 448, 'camera'],
  ['Product launch', 400, 400, 'spark'],
  ['Presentation', 706, 400, 'slides'],
  ['LinkedIn ad', 392, 400, 'linkedin'],
  ['Newsletter header', 1000, 370, 'mail'],
];
const themes = [
  ['#211832', '#fff8f2', '#ffae89', '#a96cad', '#f8e2ed'],
  ['#241813', '#fcf3e5', '#ffb282', '#bc6549', '#f3daca'],
  ['#101424', '#f9fcff', '#91acff', '#464acb', '#dae0f6'],
  ['#281725', '#fff7ed', '#ff93bf', '#814a69', '#edd8da'],
  ['#141a18', '#ffffff', '#9bf4d6', '#146958', '#cee6e0'],
];
const knobs = [
  ['Scale', 'Size of headlines and supporting type'],
  ['Weight', 'Weight of lettering and linework'],
  ['Energy', 'Tilt, spacing, crop and visual rhythm'],
  ['Warmth', 'Cool to warm tones in the artwork'],
];
const styles = ['Studio', 'Editorial', 'Signal'];
function preset(i) {
  return {
    style: i,
    values: [
      [53, 51, 60, 43],
      [60, 18, 23, 73],
      [76, 87, 85, 29],
    ][i].slice(),
    palette: themes[i].slice(),
    photos: [null, null, null],
    pins: {},
  };
}

function blend(a, b, k) {
  const m = [1, 3, 5].map((j) =>
    Math.round(parseInt(a.slice(j, j + 2), 16) * (1 - k) + parseInt(b.slice(j, j + 2), 16) * k),
  );
  return '#' + m.map((v) => v.toString(16).padStart(2, '0')).join('');
}
function dark(hex) {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return channels[0] * 0.299 + channels[1] * 0.587 + channels[2] * 0.114 < 0.52;
}
const images = new Map();
function loadImage(url) {
  if (images.has(url)) return images.get(url).decode();
  const img = new Image();
  img.src = url;
  images.set(url, img);
  return img.decode();
}
const artReady = Promise.all(
  SAMPLE.photos
    .map(loadImage)
    .concat([
      document.fonts.load('500 50px DM'),
      document.fonts.load('400 48px SerifArt'),
      document.fonts.load('italic 48px SerifArt'),
    ]),
);
function renderArt(canvas, id, d, ratio = 1) {
  const [, w, h] = formats[id];
  const width = Math.round(w * ratio),
    height = Math.round(h * ratio);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const c = canvas.getContext('2d', { alpha: false });
  c.save();
  c.setTransform(width / w, 0, 0, height / h, 0, 0);
  const [s, b, e, t] = d.values.map((v) => v / 100);
  const [ink, paper, accent, middle, faint] = d.palette.map((col, i) =>
    blend(
      col,
      t < 0.5 ? '#6c94ec' : '#ff8039',
      Math.abs(t - 0.5) * (i === 2 ? 0.53 : i === 0 ? 0.21 : 0.43),
    ),
  );
  const white = '#fffcf5',
    black = '#101112';
  const st = d.style,
    editor = st === 1,
    signal = st === 2;
  const head = editor ? 'serif' : 'sans',
    highlight = signal ? 'sans' : 'italic';
  const scale = 0.76 + 0.46 * s,
    weight = Math.round(280 + 575 * b),
    small = 0.93 + 0.12 * s;
  const on = (color) => (dark(color) ? white : black);
  function box(x, y, a, r, fill, corner = 0) {
    c.fillStyle = fill;
    c.beginPath();
    c.roundRect(x, y, a, r, corner);
    c.fill();
  }
  function glow(x, y, r, color, alpha = 1) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color + '00');
    c.save();
    c.globalAlpha = alpha;
    box(0, 0, w, h, g);
    c.restore();
  }
  function txt(str, x, y, sz, col, type = 'body', align = 'left', max = w, wt = weight, ls) {
    c.save();
    const serif = type === 'italic' || type === 'serif',
      body = type === 'body';
    const f = serif
      ? (type === 'italic' ? 'italic 400' : '400') + ' '
      : ' ' + (body ? Math.min(790, wt) : wt) + ' ';
    function font(z) {
      c.font = f + z + 'px ' + (serif ? 'SerifArt' : 'DM');
      c.wordSpacing = (body ? '0' : z * 0.037) + 'px';
      c.letterSpacing = z * (ls ?? (body ? -0.007 : serif ? -0.012 : -0.036)) + 'px';
    }
    let size = sz * (body ? small : scale);
    font(size);
    let wide = c.measureText(str).width;
    if (wide > max) {
      size *= max / wide;
      font(size);
    }
    c.textAlign = align;
    c.textBaseline = 'alphabetic';
    c.fillStyle = col;
    c.fillText(str, x, y);
    if (serif && b > 0.13) {
      c.strokeStyle = col;
      c.lineWidth = size * 0.032 * (b - 0.13);
      c.strokeText(str, x, y);
    }
    c.restore();
  }
  function logo(x, y, a, col = white) {
    c.save();
    c.translate(x, y);
    c.scale(a / 184, a / 184);
    c.fillStyle = col;
    c.fill(new Path2D('M17 30C5 30 1 23 1 11C12 11 17 19 17 30ZM19 30C19 19 24 11 35 11C35 23 30 30 19 30ZM18 20C11 13 12 6 18 0C24 6 25 13 18 20Z'));
    c.font = '800 33px DM, sans-serif';
    c.textAlign = 'left';
    c.textBaseline = 'alphabetic';
    c.letterSpacing = '-1.4px';
    c.fillText('Postpetal', 42, 26, 142);
    c.restore();
  }
  function photo(n, x, y, a, r, strength = 1, align = 0.5) {
    const img = images.get(d.photos[n] || SAMPLE.photos[n]);
    if (!img || !img.naturalWidth) {
      box(x, y, a, r, middle);
      return;
    }
    c.save();
    c.beginPath();
    c.rect(x, y, a, r);
    c.clip();
    const z = Math.max(a / img.naturalWidth, r / img.naturalHeight) * (1 + 0.56 * e);
    const iw = z * img.naturalWidth,
      ih = z * img.naturalHeight;
    c.globalAlpha = strength;
    c.drawImage(img, x + (a - iw) * (0.35 + e * 0.3), y + (r - ih) * align, iw, ih);
    c.globalAlpha = 0.86;
    c.globalCompositeOperation = 'color';
    box(x, y, a, r, blend(t < 0.5 ? '#6990ba' : '#d99462', middle, 0.4));
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = Math.abs(t - 0.5) * 0.46;
    box(x, y, a, r, t > 0.5 ? '#fd852c' : '#5688e2');
    c.restore();
  }
  function arrow(x, y, r, col) {
    c.save();
    c.translate(x, y);
    c.strokeStyle = col;
    c.lineWidth = r * (0.067 + 0.09 * b);
    c.beginPath();
    c.moveTo(0, r);
    c.lineTo(r, 0);
    c.moveTo(0, 0);
    c.lineTo(r, 0);
    c.lineTo(r, r);
    c.stroke();
    c.restore();
  }
  function star(x, y, r, arms, col, rotation = 0) {
    c.save();
    c.translate(x, y);
    c.rotate(rotation);
    for (let i = 0; i < arms; i++) {
      c.rotate((Math.PI * 2) / arms);
      box(-r * 0.055, 0, r * (0.07 + 0.11 * b), r, col);
    }
    c.restore();
  }
  function coil(x, y, r, col) {
    c.save();
    c.translate(x, y);
    c.rotate(-0.2 - e * 0.97);
    c.strokeStyle = col;
    c.lineWidth = 0.86 + b * 1.5;
    const n = 15 + Math.round(e * 26);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI;
      c.beginPath();
      c.ellipse(0, 0, r * (0.79 + e * 0.19), r * (0.22 + e * 0.24), a, 0, Math.PI * 2);
      c.stroke();
    }
    c.restore();
  }
  function hero() {
    box(0, 0, w, h, ink);
    photo(0, 0, 0, w, h, 0.97, 0.435);
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#06090772');
    g.addColorStop(0.53, '#0a0d0999');
    g.addColorStop(1, '#090b0b5e');
    box(0, 0, w, h, g);
    if (editor) {
      box(0, 0, w * 0.67, h, ink);
      c.save();
      c.beginPath();
      c.roundRect(455, 78, 284, 338, [142, 142, 0, 0]);
      c.clip();
      photo(0, 455, 78, 284, 338, 1, 0.38);
      c.restore();
    }
    logo(30, 26, 121);
    txt('Work       Services       About', w - 180, 39, 12, white, 'body', 'right', 210, 530);
    box(w - 148, 15, 120, 36, accent, 22);
    txt('Get in touch', w - 96, 37, 12, on(accent), 'body', 'center', 88, 660);
    arrow(w - 56, 29, 8, on(accent));
    const x = editor ? 42 : w / 2,
      al = editor ? 'left' : 'center';
    const a = signal ? 73 : editor ? 75 : 74;
    const h1 = 211 - e * 15 - 26 * (s - 0.5);
    txt(signal ? 'GOOD STORIES,' : 'Good stories,', x, h1, a, white, head, al, editor ? 400 : w - 100);
    txt(
      signal ? 'IN SEASON.' : 'in season.',
      x,
      h1 + a * scale * 0.96,
      editor ? 91 : signal ? 72 : 83,
      signal ? accent : dark(accent) ? white : accent,
      highlight,
      al,
      editor ? 393 : w - 100,
    );
    const center = editor ? 125 : x;
    box(center - 83, 342 + e * 8, 166, 41, white, 24);
    txt('Plan a campaign', center - 10, 367 + e * 8, 14, black, 'body', 'center', 115, 625);
    arrow(center + 52, 358 + e * 8, 9, black);
    txt('01   /   03', 32, 422, 11, white, 'body', 'left', 90, 520, 0.06);
    for (let k = 0; k < 3; k++) box(w - 111 + k * 26, 415, 22, 2, k === 0 ? white : '#ffffff70');
  }
  function poster() {
    const f = on(accent);
    box(0, 0, w, h, accent);
    logo(21, 22, 94, f);
    arrow(w - 41, 23, 17, f);
    const a = editor ? 60 : 56;
    txt('Spring', 21, 100, a, f, head, 'left', w - 35);
    txt('Sessions', 20, 100 + scale * a * 0.93, a, f, editor ? 'italic' : head, 'left', w - 35);
    if (signal) {
      for (let i = 0; i < 11; i++) {
        c.save();
        c.translate(28 + i * 26, 282);
        c.rotate(-e * 0.45);
        box(-7, -35 - i * 4, 15, 82 + i * 5, f, 8);
        c.restore();
      }
    } else coil(w * 0.5, 271 + 13 * s, 110 - 12 * s, f);
    box(22, 392, w - 44, 1, f);
    txt('New York City', 22, 423, 15, f, 'body', 'left', 158, 610);
    txt('Oct 16     6 PM', w - 22, 423, 15, f, 'body', 'right', 127, 610);
  }
  function social() {
    box(0, 0, w, h, ink);
    photo(1, 0, 0, w, h, 0.94);
    const g = c.createLinearGradient(0, h * 0.05, 0, h);
    g.addColorStop(0, '#0909093f');
    g.addColorStop(1, '#0808058f');
    box(0, 0, w, h, g);
    if (editor) {
      box(0, 0, w, h, paper);
      photo(1, 20, 20, w - 40, 232, 1, 0.47);
      logo(27, 407, 116, on(paper));
      star(w - 51, 415, 15 + e * 7, 12, middle, e);
      txt('Make a move.', 17, 342, 74, on(paper), 'italic', 'left', w - 34);
      txt('One idea can fill a class.', 21, 371, 15, on(paper), 'body', 'left', 300, 520);
      return;
    }
    logo(24, 25, 113);
    star(w - 44, 38, 21 + e * 5, 12, accent, e);
    const y = 300 - 26 * e - 33 * (s - 0.5);
    txt('Make', 21, y, editor ? 93 : 82, white, head, 'left', w - 32);
    txt('a move.', 21, y + 77 * scale, editor ? 95 : 83, white, highlight, 'left', w - 36);
    txt('One idea can fill a class.', 26, 418, 14, white, 'body', 'left', 259, 515);
    arrow(w - 47, 398, 17, white);
  }
  function launch() {
    const bg = dark(ink) ? ink : black;
    box(0, 0, w, h, bg);
    const x = w / 2,
      y = 159 - 18 * s;
    glow(x, y, 196 + e * 42, middle, 0.54);
    glow(x, y, 135, accent, 0.74);
    c.save();
    c.translate(x, y);
    c.rotate(e * 1.97 - 0.75);
    const r = 86 + e * 20 - 10 * s;
    for (let i = 0; i < 70; i++) {
      const z = i / 35 - 1;
      c.beginPath();
      c.ellipse(
        z * r * 0.64,
        0,
        r * 0.45 * Math.sqrt(1 - z * z),
        r * Math.sqrt(1 - z * z),
        z * e * 1.5,
        0,
        Math.PI * 2,
      );
      c.lineWidth = 0.74 + b * 1.3;
      c.strokeStyle = blend(accent, white, 0.4);
      c.globalAlpha = 0.62 + z * 0.25;
      c.stroke();
    }
    c.restore();
    logo(22, 21, 103);
    txt('Introducing', w - 24, 34, 13, white, 'body', 'right', 130, 530);
    txt('Meet Rue.', x, 337, editor ? 67 : 60, white, head, 'center', w - 33);
    txt('Your next post starts with a conversation.', x, 371, 15, white, 'body', 'center', w - 34, 490);
  }
  function deck() {
    box(0, 0, w, h, paper);
    const f = on(paper),
      bound = 425 - 50 * e;
    if (signal) {
      photo(2, 0, 0, w, h);
      box(0, 0, w, h, '#06070c99');
      logo(30, 28, 130);
      box(32, 117, w - 64, 1, white);
      txt('The studio', 29, 213, 79, white, head, 'left', w - 66);
      txt('almanac.', 29, 213 + 76 * scale, 81, accent, head, 'left', w - 80);
      txt('A year of ideas for small businesses', 32, 367, 17, white, 'body', 'left', 320, 500);
      arrow(w - 93, 236, 48 + e * 12, white);
      return;
    }
    photo(2, bound, 0, w - bound, h);
    if (!editor) {
      c.save();
      c.beginPath();
      c.moveTo(bound - 1, 0);
      c.lineTo(bound + 98 * e, 0);
      c.lineTo(bound - 1, h * 0.55);
      c.fillStyle = paper;
      c.fill();
      c.restore();
    }
    logo(32, 30, 129, f);
    txt('The studio', 28, 176 - 16 * (s - 0.5), editor ? 74 : 66, f, head, 'left', bound - 44);
    txt(
      'almanac.',
      29,
      176 - 16 * (s - 0.5) + 64 * scale,
      editor ? 74 : 71,
      f,
      highlight,
      'left',
      bound - 44,
    );
    txt('A year of ideas for small businesses', 32, 302, 17, f, 'body', 'left', 315, 480);
    box(33, 347, 29, 21, accent);
    txt('VOL. 01', 72, 363, 13, f, 'body', 'left', 99, 700, 0.08);
    txt('2026', bound - 25, 363, 13, f, 'body', 'right', 80, 620, 0.07);
  }
  function ad() {
    box(0, 0, w, h, faint);
    glow(10, w, 425, middle, 0.8);
    glow(w, 239, 280, accent, 0.9);
    const f = on(faint);
    logo(24, 25, 111, f);
    arrow(345, 25, 19, f);
    txt('One class.', 20, 119, editor ? 69 : 62, f, head, 'left', w - 38);
    txt('Full house.', 19, 119 + 65 * scale, editor ? 69 : 66, f, highlight, 'left', w - 42);
    c.save();
    c.translate(195, 363 + 10 * s);
    c.rotate(-0.24 + e * 0.38);
    for (let i = 0; i < 22; i++) {
      const z = i / 22;
      c.beginPath();
      c.moveTo(-250, 80);
      c.bezierCurveTo(-78, -305 + z * 170, 75, 78 + z * 158, 260, -192 + z * 138);
      c.lineTo(290, -189 + z * 138);
      c.bezierCurveTo(75, 83 + z * 158, -78, -299 + z * 170, -250, 89);
      c.fillStyle = blend(f, accent, z * 0.55);
      c.fill();
      if (b > 0.4) {
        c.lineWidth = b;
        c.strokeStyle = c.fillStyle;
        c.stroke();
      }
    }
    c.restore();
  }
  function news() {
    box(0, 0, w, h, paper);
    photo(0, 570, 0, 430, h, 1, 0.44);
    const color = on(paper);
    logo(34, 30, 145, color);
    star(568, 194, 55 + 30 * e, 15, accent, e * 3);
    txt('The monthly', 29, 178, editor ? 87 : 76, color, head, 'left', 495);
    txt('cuttings.', 29, 178 + 78 * scale, editor ? 97 : 82, color, highlight, 'left', 465);
    txt('Small business stories    /    Issue 07', 35, 333, 17, color, 'body', 'left', 487, 550);
  }
  [hero, poster, social, launch, deck, ad, news][id]();
  c.restore();
}
