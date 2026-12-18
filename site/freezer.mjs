// The wrong bag. Scene 1, 0.00 to 2.40. All timings use absolute film seconds.
// Original ink, cut-paper shapes and transparent washes, drawn offline.
export default function create() {
  let screen, g, W, H, scale, vertical, background, grain, front, bagBody, display, T;
  const PI = Math.PI,
    tau = PI * 2,
    { sin, cos, sqrt, min, max, abs } = Math;
  let seed = 7;
  const rnd = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const r = (a, b) => a + (b - a) * rnd();
  const clamp = (v, a = 0, b = 1) => max(a, min(b, v));
  const mix = (a, b, u) => a + (b - a) * u;
  const smooth = (a, b, t) => {
    let z = clamp((t - a) / (b - a));
    return z * z * (3 - 2 * z);
  };
  const navy = '#192c46';
  const canvas = (w, h) => {
    const el = document.createElement('canvas');
    el.width = w;
    el.height = h;
    return el;
  };
  const local = (x, y, angle, sx, sy, fn) => {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.scale(sx, sy);
    fn();
    g.restore();
  };
  const layer = (fn) => {
    g.save();
    fn();
    g.restore();
  };
  const alpha = (v, fn) =>
    layer(() => {
      g.globalAlpha *= clamp(v);
      fn();
    });
  const blend = (mode, fn) =>
    layer(() => {
      g.globalCompositeOperation = mode;
      fn();
    });
  const blur = (rad, fn) =>
    layer(() => {
      g.filter = 'blur(' + rad * scale + 'px)';
      fn();
    });
  const fill = (p, c, s, w = 1) => {
    if (c) {
      g.fillStyle = c;
      g.fill(p);
    }
    if (s) {
      g.strokeStyle = s;
      g.lineWidth = w;
      g.stroke(p);
    }
  };
  const path = (d, c, s, w) => fill(new Path2D(d), c, s, w);
  const line = (d, s, w) => path(d, null, s, w);
  const oval = (x, y, rx, ry, c, s, w = 1, angle = 0) => {
    const p = new Path2D();
    p.ellipse(x, y, max(0.001, rx), max(0.001, ry), angle, 0, tau);
    fill(p, c, s, w);
  };
  const dot = (x, y, rad, c) => oval(x, y, rad, rad, c);
  const box = (x, y, w, h, c) => {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  };
  const cut = (d, fn) =>
    layer(() => {
      g.clip(typeof d === 'string' ? new Path2D(d) : d);
      fn();
    });
  const grad = (o, colors) => {
    colors.forEach((c, i) =>
      Array.isArray(c) ? o.addColorStop(...c) : o.addColorStop(i / (colors.length - 1), c),
    );
    return o;
  };
  const lin = (x, y, X, Y, ...cols) => grad(g.createLinearGradient(x, y, X, Y), cols);
  const sun = (x, y, a, ...cols) => grad(g.createRadialGradient(x, y, 0, x, y, a), cols);
  const halo = (x, y, rx, ry, c) =>
    local(x, y, 0, rx, ry, () => dot(0, 0, 1, sun(0, 0, 1, c, c.slice(0, 7) + '00')));
  const polygon = (pts) => 'M' + pts.map(([x, y]) => x.toFixed(2) + ' ' + y.toFixed(2)).join('L') + 'Z';
  const points = (pts) => 'M' + pts.map(([x, y]) => x.toFixed(2) + ' ' + y.toFixed(2)).join('L');
  function baked(fn, expand = 0) {
    const prev = g,
      el = canvas(screen.width, screen.height);
    g = el.getContext('2d');
    g.scale(scale, scale);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    fn();
    g = prev;
    return el;
  }
  function cast(x, y, rx, ry, angle, opacity) {
    local(x, y, angle, rx, ry, () => {
      dot(0, 0, 1, sun(0, 0, 1, '#211d43' + opacity, '#23173d00'));
    });
  }
  function texture() {
    const size = 642,
      fg = canvas(size, size),
      ctx = fg.getContext('2d'),
      data = ctx.createImageData(size, size);
    seed = 436;
    for (let i = 0; i < size * size; i++) {
      const f = (rnd() + rnd() + rnd() - 1.5) * 39 + 128;
      data.data.set([f + 1, f, f - 3, 255], 4 * i);
    }
    ctx.putImageData(data, 0, 0);
    for (let i = 0; i < 46000; i++) {
      const x = r(-6, size),
        y = r(-6, size),
        a = r(-PI, PI),
        n = r(0.8, 6);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + cos(a) * n, y + sin(a) * n);
      ctx.strokeStyle = rnd() < 0.56 ? '#fffce530' : '#312d422a';
      ctx.lineWidth = r(0.23, 1.7);
      ctx.stroke();
    }
    return fg;
  }
  const fib = (d, amount = 0.36) =>
    cut(d, () => {
      alpha(amount, () => blend('overlay', () => box(-1600, -1200, 3400, 3000, g.createPattern(grain, 'repeat'))));
    });
  function torn(x, y, w, h, rag = 3) {
    const pts = [];
    for (let i = 0; i < 4; i++) {
      const length = i % 2 ? h : w;
      for (let v = 0; v < length; v += r(2, 8)) {
        const noise = (sin(v * 0.045) + r(-1.2, 1.2)) * rag;
        pts.push(
          [
            [x + v, y + noise],
            [x + w + noise, y + v],
            [x + w - v, y + h + noise],
            [x + noise, y + h - v],
          ][i],
        );
      }
    }
    return polygon(pts);
  }
  function leaf(x, y, len, thick, a, base, light, detail = false) {
    local(x, y, a, len / 100, thick / 100, () => {
      path('M0 0 C14 -46 52 -77 100 -12 C78 22 36 72 0 0Z', base);
      path('M0 0 C17 -39 54 -79 100 -12 Q49 -24 0 0Z', light);
      if (detail) {
        line('M-12 5 Q46 -21 99 -12', '#f6f1a7b0', 1.7);
        for (let i = 0; i < 5; i++) {
          let X = 6 + 15 * i,
            Y = -2 - i * 3;
          line('M' + X + ' ' + Y + 'q11 6 24 ' + (i > 3 ? 7 : 24), '#bce99e85', 1.4);
        }
      }
    });
  }
  function canopy(x, y, len, a, palette) {
    local(x, y, a, len / 320, len / 320, () => {
      line('M0 0Q121 36 343 -41', palette[0], 13);
      for (let i = 0; i < 6; i++) {
        const u = 30 + 44 * i,
          v = 19 * sin(i * 0.73) - 3 * i;
        for (const side of [-1, 1])
          leaf(
            u,
            v,
            r(103, 177),
            r(65, 139),
            r(0.58, 1.5) * side,
            palette[i % 3],
            palette[(i + 1) % 3],
            i % 3 === 2,
          );
      }
      leaf(303, -24, 160, 94, -0.2, palette[0], palette[1]);
    });
  }
  function mustard() {
    const sleeve =
      'M79 -113 Q116 -152 145 -121 Q192 -143 213 -126 Q279 -153 364 -149 L1006 -232 L1006 62 L276 108 Q209 126 172 105 Q150 108 137 118 Q115 127 76 98Z';
    path(sleeve, lin(202, -127, 228, 112, '#ffe298', '#edac30', '#ca7612', '#8b411c'), '#603b2d', 3.4);
    cut(sleeve, () => {
      path('M95 13 Q158 62 270 23L168 80 Q228 93 329 69L285 85 114 130Z', '#84431e73');
      path('M133 -58Q250 -47 374 -98L211 -78 146 -109Z', '#ffe79853');
      path('M157 -131Q160 -59 102 -8Q127 -71 122 -118Z', '#803d2d82');
      line('M135 -96 Q142 -70 128 -51 M182 103 Q201 78 236 74 M312 -55 L583 -124', '#91461e92', 2.3);
      line('M140 -115 Q134 -135 116 -126 M161 -109 Q180 -128 205 -120 L259 -126', '#fff0ab', 5.1);
    });
    fib(sleeve, 0.61);
    const cuff =
      'M17 -92 Q36 -102 77 -107 Q109 -110 117 -92 Q141 -23 135 73 Q133 107 114 108 L34 113 Q8 112 -1 88 Q-16 48 -10 -29 Q-6 -80 17 -92Z';
    path(cuff, lin(45, -95, 60, 108, '#ffe696', '#ffcc44', '#e4a11c', '#ce7015', '#953f1e'), '#643427', 3.7);
    cut(cuff, () => {
      for (let j = 0; j < 20; j++) {
        const y = -100 + 10.85 * j,
          b = 8 * sin(j * 0.4);
        const d = 'M-6 ' + y + 'Q54 ' + (y - 10 + b * 0.17) + ' 138 ' + (y - 9);
        line(d, '#87461c65', 3.6);
        local(0, 2.7, 0, 1, 1, () => line(d, '#fff6b45b', 2.1));
        for (let k = 0; k < 11; k++) {
          const x = 5 + k * 12;
          line('M' + x + ' ' + (y + 5 - x * 0.065) + 'l4 -3', '#fff7bc42', 1.55);
        }
      }
      path('M95 -115 Q129 -13 112 101L89 111 153 114 158 -114Z', '#ad4b1945');
      line('M-10 32Q-12 -79 23 -89 Q39 -97 84 -101', '#fff2a3', 5);
      line('M21 -97Q-10 -31 13 83Q20 105 43 108', '#a24f1ca6', 2.6);
    });
    fib(cuff, 0.77);
  }
  function sparkle(x, y, amp, a) {
    local(x, y, a, amp, amp, () => {
      blend('screen', () => halo(0, 0, 59, 59, '#ffdb769b'));
      path('M0 -24Q1 -3 16 0Q1 1 0 23Q-1 1 -16 0Q-1 -2 0 -24Z', '#fffde4');
    });
  }
  // Open shop window and the lifted lid of a chest freezer.
  function backWindow() {
    const v = vertical,
      x = W * (v ? 0.62 : 0.57),
      y = v ? 503 : 135;
    seed = 164;
    box(0, 0, W, H, lin(0, 0, W, 0.5 * H, '#113146', '#306181', '#64a1a0', '#79c4c6', '#c7e7cd', '#ffcd7e'));
    halo(x, y, W * 0.54, H * 0.72, '#fff6bff4');
    for (let i = 0; i < 60; i++) {
      const xx = r(-0.2 * W, 1.2 * W),
        yy = r(-150, T.rim * 0.68);
      const rr = r(8, 106);
      dot(xx, yy, rr, i % 4 ? '#ffeda63d' : '#fffed996');
    }
    // A soft row of foliage outside, broken by the reflected window frame.
    for (let i = 0; i < 30; i++) {
      const d = r(0, 1),
        u = d ** 0.8 * W * 1.33 - W * 0.14;
      const f = sin(d * PI);
      canopy(u, T.rim * 0.4 + 120 * f, r(90, 260), r(0, 3), ['#133f5795', '#30706f88', '#a7b96d8b']);
    }
    for (let i = 0; i < 5; i++) {
      const x = W * 0.1 + i * 444;
      path('M' + x + ' -80 l-58 1150 h-72 l65 -1150Z', '#163359b4');
      line('M' + x + ' -80 l-58 1150', '#fffac984', 15);
    }
    const wx = v ? 884 : 955;
    local(wx, v ? 437 : 177, 0.052, 1, 1, () => {
      box(-50, -644, 72, 1353, '#153a57');
      box(-12, -644, 10, 1332, '#73a3ac');
      box(16, -641, 13, 1392, '#fff2ac');
      box(-522, -12, 1102, 19, '#33516f');
      box(-512, 6, 1102, 14, '#ffe996');
    });
    // Reflected leaves on the shop glass, above the lid.
    local(v ? 812 : 619, v ? 28 : -3, 0.22, 1, 1, () => {
      canopy(0, -45, v ? 282 : 224, 1.05, ['#133e5ce1', '#165464bb', '#669465a4']);
      canopy(129, -29, 227, -0.25, ['#143655cc', '#1d665ab6', '#9ba854be']);
    });
    const beam = v ? 562 : 853;
    local(beam, v ? 68 : 2, 0.43, 1, 1, () => {
      box(-42, -241, 302, 1053, lin(-37, 0, 245, 530, '#ffffb607', '#ffe1a991', '#fff5b900'));
      box(307, -241, 51, 1007, '#ffecae49');
    });
    // The glow crossing a length of cool enamel.
    blend('screen', () => halo(x, y, 545, 475, '#ffd783c6'));
  }
  function drift(x, y, sz, a) {
    local(x, y, a, sz, sz, () => {
      const d = 'M-177 4 L-129 -96 Q-120 -117 -83 -114 L104 -118 161 -86 184 111 121 124 -162 107Z';
      path(d, lin(-155, -91, 129, 85, '#c5feff', '#a1e7f4', '#4e87b0', '#21517b'), '#406e91', 4);
      cut(d, () => {
        for (let i = 0; i < 12; i++) cube(r(-168, 159), r(-109, 114), r(0.49, 0.87), r(-2, 2), 0.5);
        path('M-144 -135L-95 -98 -53 76 -63 -91 66 -114 94 64 108 -120Z', '#eefbffa8');
        path('M-174 111H171L195 -20L147 80 24 59Z', '#3868aab0');
      });
      line('M-128 -96L-83 -114 104 -118M-171 -5L-133 -80 -115 -88', '#f2fcff', 4.6);
    });
  }
  function frost(x, y, w, h, count) {
    for (let i = 0; i < count; i++) {
      const xx = x + r(0, w),
        yy = y + r(-0.54, 0.42) * h * (sin(i * 11) ** 4 + 0.18),
        rad = r(1, 8.4);
      dot(xx, yy, rad, i % 3 ? '#f4fdfff2' : '#b3e7f7e8');
      if (i % 5 === 0)
        local(xx, yy, r(-0.45, 0.45), rad, rad, () =>
          path('M-1 0L-2 -3 -.5 -2 .4 -5 1 -2 3 -3 1.7 1Z', '#f1fdffcc'),
        );
    }
  }
  function cabinet() {
    seed = 233;
    const v = vertical,
      ry = T.rim;
    local(0, ry, -0.048, 1, 1, () => {
      // Lid gasket and streaks in the lifted glass.
      box(-160, -495, W + 450, 438, lin(0, -488, 30, -48, '#12385b00', '#9bdfe81f', '#85cef065', '#3f7b8b86'));
      for (let i = 0; i < 9; i++) {
        const x = 40 + i * (v ? 185 : 218);
        path('M' + x + ' -462 l-287 406 h' + r(8, 117) + 'l295 -405Z', '#d3fbff25');
      }
      box(-174, -78, W + 375, 145, lin(0, -79, 0, 48, '#ecffe9', '#9cc3c7', '#5c899e', '#162e48'));
      box(-175, -69, W + 400, 21, '#6f9db4');
      box(-188, -45, W + 352, 8, '#e2f4ef');
      box(-165, -27, W + 392, 30, '#173555');
      for (let i = 0; i < 3; i++)
        local(151 + i * 724, -52, 0, 1, 1, () => {
          box(-65, -21, 130, 78, '#406684');
          box(-53, -34, 113, 29, '#9ed5e2');
          box(-53, -34, 113, 5, '#f4ffff');
          box(-42, -13, 98, 71, '#b0deea');
          box(-43, 16, 100, 31, '#789cb2');
          dot(-23, 1, 7, '#41617c');
          dot(37, 1, 7, '#426079');
        });
      box(-173, 0, W + 352, H, lin(0, 0, 0, 585, '#233e60', '#397099', '#235079', '#102c58', '#0c2045'));
      box(-173, 0, W + 391, 63, lin(0, 0, 0, 63, '#e3ffff', '#afd7e8', '#4f7392', '#3b5973'));
      box(-173, 9, W + 352, 4, '#ffffff');
      box(-194, 45, W + 472, 14, '#173c58');
      box(-174, 67, W + 352, 78, lin(0, 71, 0, 152, '#0b2345', '#295079', '#3a84a8'));
      box(-173, 117, W + 348, 24, '#51a2be');
      box(-173, 141, W + 348, 14, '#e2ffff');
      halo(W * 0.64, 155, 1030, 226, '#c3faffcb');
      frost(0, 139, W, 38, 172);
      for (let i = 0; i < 2; i++) {
        const x = i ? W - 73 : 93;
        path('M' + x + ' 90 l' + (i ? -400 : 400) + ' 673 h-56L' + (x - 32) + ' 120Z', '#102c55a6');
      }
      for (let i = 0; i < 90; i++) {
        const x = r(0, W),
          y = r(169, 406),
          size = r(3, 36);
        dot(x, y, size, '#bff8ff21');
        dot(x + 3, y - 3, size * 0.36, '#e5fdff47');
      }
      for (let i = 0; i < 11; i++)
        drift((i % 6) * 377 - 55, 392 + 225 * (i > 5) + r(-42, 55), r(0.91, 1.15), r(-0.45, 0.34));
      halo(W * 0.61, 195, W * 0.55, 357, '#89edff9f');
    });
  }
  function rimFront() {
    seed = 6;
    const v = vertical;
    local(-120, v ? 1614 : 922, -0.061, 1, 1, () => {
      const w = W + 384;
      box(0, 0, w, 680, lin(10, 0, 11, 278, '#a2d7e5', '#4c95a8', '#215075', '#112448'));
      box(0, -22, w, 52, '#afd4d9');
      box(0, -24, w, 10, '#edffff');
      box(0, 2, w, 8, '#154564');
      box(0, 16, w, 7, '#dcf6f8');
      box(0, 38, w, 41, lin(0, 38, 0, 79, '#9daab7', '#32618e'));
      box(0, 48, w, 3, '#e6e6de');
      for (let i = 0; i < 11; i++) frost(i * 225, -22, r(62, 214), 42, 61);
      for (let i = 0; i < 45; i++) {
        let x = r(47, w);
        line('M' + x + ' -25l-4 ' + r(4, 25), '#effeff93', r(1, 6));
      }
    });
  }
  function shop() {
    const glow = baked(backWindow),
      boxback = baked(cabinet),
      near = baked(rimFront);
    return baked(() => {
      box(0, 0, W, H, '#17365b');
      g.drawImage(glow, 0, 0, W, H);
      blur(10, () => g.drawImage(glow, -28, -28, W + 56, H + 56));
      blur(3.85, () => g.drawImage(boxback, 0, 0, W, H));
      const v = vertical;
      halo(W * 0.6, T.rim + 35, W * 0.43, 190, '#b6f0ff58');
      blend('screen', () => {
        halo(v ? 727 : 1024, v ? 509 : 130, 490, 339, '#ffb84bc6');
        halo(v ? 667 : 1048, v ? 442 : 100, 191, 229, '#ffdc80ea');
        halo(v ? 705 : 1084, v ? 384 : 118, 79, 76, '#fff4c6df');
      });
      for (let i = 0; i < 11; i++) {
        const x = r(W * 0.42, W * 0.82),
          y = r(0, T.rim * 0.69);
        dot(x, y, r(11, 46), '#ffedd445');
      }
      for (let i = 0; i < 27; i++) {
        const x = r(W * 0.06, W * 0.98),
          y = r(7, T.rim + 82),
          s = r(8, 48);
        dot(x, y, s, '#fffde82a');
        oval(x, y, s, s, null, '#fffffb1c', 1.5);
      }
      blur(2.15, () => g.drawImage(near, 0, 0, W, H));
      box(0, 0, W, H, lin(0, 0, 0, T.rim * 0.39, '#0b24489d', '#10314e00'));
    });
  }
  // Each ice cube has a trapped air pocket, frosted bevel and chips of reflected sky.
  function cube(x, y, s, a, fog) {
    local(x, y, a, s, s, () => {
      const k = r(-9, 13),
        base =
          'M-79 -45 Q-82 -59 -64 -64 L-11 -85 Q-4 -89 8 -84 L72 -56 Q83 -52 81 -38 L74 28 Q73 40 63 46 L12 81 Q5 86 -5 83 L-66 57 Q-78 51 -77 39Z';
      path(base, lin(-67, -71, 68, 73, '#f4feef', '#d3faff', '#82ccdf', '#3488ae', '#185481'), '#356489a9', 2.5);
      cut(base, () => {
        path(
          'M-79 -53 L-' + (2 + k) + ' -16 6 85 -81 58Z',
          lin(-48, -45, -40, 76, '#bef3ff', '#8ad9ea', '#448bb4'),
        );
        path('M0 -15L82 -47 73 44 5 85Z', lin(1, -14, 49, 65, '#9adaea', '#4c98bf', '#2a6494'));
        path('M-74 -55L-2 -85 79 -48 1 -16Z', lin(-6, -81, -29, -15, '#f8fdee', '#e2fffb', '#b2deed'));
        path('M-61 -52L-26 -70 34 -51 46 -23 -42 -10Z M19 24L64 -24 59 38 8 68Z', '#ffffff26');
        path('M-70 -50L-67 24 -38 47 4 46 3 74 -61 49Z M-1 -14L28 -22 8 32Z', '#ffffff42');
        line(
          'M-69 -48 L-13 -21 Q0 -15 17 -22 L69 -44 M3 -12L6 65 M-66 -57L-16 -77 M-73 -41L-71 9',
          '#fcfff6cf',
          5,
        );
        line('M-64 32L-55 44 -19 58 M17 68L61 38 M65 4L70 -21 M26 -66L44 -58', '#bcfaffb3', 3);
        const cx = r(-33, 26),
          cy = r(-35, 35);
        halo(cx, cy, 46, 42, '#effeff96');
        for (let j = 0; j < 17; j++) {
          const u = cx + r(-29, 38),
            v = cy + r(-22, 18);
          dot(u, v, r(0.5, 3.8), '#f4ffffb4');
        }
        if (rnd() > 0.47) line('M-33 -31L-10 -46 11 1 31 -7 25 27', '#ffffff81', 1.6);
        if (fog) box(-88, -89, 175, 180, 'rgba(64,131,166,' + fog + ')');
      });
    });
  }
  const pouch =
    'M-63 4 Q-79 42 -116 66 L-215 127 Q-264 154 -285 208 L-323 325 Q-335 355 -326 408 L-344 519 -318 557 -344 640 -297 627 Q-230 681 -115 675 L76 682 Q175 681 235 641 L298 646 282 579 303 516 287 442 Q300 376 266 314 L228 215 Q212 159 147 115 L64 57 34 3Z';
  function bagPaint() {
    seed = 9164;
    const plastic = lin(-320, 69, 236, 578, '#fff2bd99', '#d9fcffb0', '#b8e8f0cb', '#65bdd3cf', '#29678fce');
    path(pouch, plastic, '#25455c', 4.5);
    cut(pouch, () => {
      halo(-62, 83, 341, 380, '#f3ffffe3');
      halo(-256, 229, 254, 318, '#ffe4abed');
      path(
        'M-347 341Q-197 175 -91 227 Q9 190 114 234 Q214 203 286 358L324 725H-368Z',
        lin(-225, 188, 7, 665, '#b6f2ff', '#65badb', '#4885ac', '#143b67'),
      );
      for (let i = 0; i < 25; i++) {
        const y = 235 + 99 * Math.floor(i / 6);
        cube(-264 + (i % 6) * 99 + r(-20, 12), y + r(-27, 33), r(0.67, 0.98), r(-0.72, 0.72), 0.46);
      }
      // Individual silhouettes keep the ice readable through the film.
      const pieces = [
        [-221, 318, 1.02, -0.29],
        [-67, 244, 0.91, 0.23],
        [82, 243, 1.01, -0.34],
        [181, 345, 1.02, 0.33],
        [-167, 461, 1.13, 0.29],
        [-289, 526, 0.92, -0.2],
        [28, 391, 1.24, 0.18],
        [225, 514, 1.11, 0.55],
        [-68, 581, 1.29, -0.31],
        [109, 546, 1.15, 0.23],
        [-228, 637, 0.98, 0.6],
        [76, 689, 1.14, -0.55],
      ];
      for (const [x, y, s, a] of pieces) cube(x, y, s, a, 0);
      box(-356, 130, 691, 619, lin(-292, 180, 285, 597, '#f5ffff00', '#c3faff24', '#61a8d73c', '#1330578f'));
      // Clear edges of foil double back over the ice.
      path(
        'M-58 7L-187 112 -242 169 -281 316 -258 498 -321 637 -279 526 -314 366 -279 172Z',
        lin(-242, 74, -275, 592, '#fffdde', '#c3faffdd', '#aff0f684', '#e9feffc7'),
      );
      path('M-109 64L-192 198 -252 482 -237 243 -157 114Z M29 9Q89 74 118 167L123 269 77 179Z', '#ffffff81');
      path(
        'M-47 6L-91 142 -138 284 -81 197 -27 17Z M-8 12L5 83 71 189 36 84Z M85 77 L203 293 240 466 242 258Z',
        '#548cb16e',
      );
      path('M-35 0 L-50 155 -134 349 -94 182 -91 101Z M6 13Q20 112 70 197L21 152 2 86Z', '#f3fffbc6');
      path(
        'M-18 11Q-37 100 -19 208L-4 255 -10 145 0 39Z M158 158L241 371 202 574 229 524 268 380 221 243Z',
        '#e5ffff8d',
      );
      path('M-351 649L-212 540 -13 628 80 627 250 528 306 658 172 677 -148 710Z', '#16366965');
      path('M-342 638L-226 586 -67 656 -261 621Z M41 669L241 582 289 638 240 611Z', '#95d8eea5');
      path('M-173 107Q-265 211 -211 437 Q-163 609 -141 626 L-93 588 Q-182 411 -138 242 L-92 98Z', '#eaffff25');
      path('M-15 0L-43 205 -146 542 6 378 61 187Z', '#d9f9ff2e');
      path('M202 171L280 343 289 445 214 560 263 406 226 272Z', '#144a7294');
      line(
        'M-61 23L-122 96 -167 173 -212 238 M-16 28Q-25 133 -12 165 M38 43L158 150 229 294 M-308 312L-321 361 -305 467',
        '#fcfff3dc',
        5.1,
      );
      line(
        'M-23 22L-82 168 -76 125 M38 55L106 234 M119 114Q160 147 163 201 M188 243Q234 371 178 468 L194 538 M-239 299L-212 439 -196 369',
        '#295d8d89',
        3.3,
      );
      line(
        'M-278 195Q-230 136 -183 115 M-289 234L-315 343 M-129 195L-154 256 M-204 462L-166 562 -135 576 M-331 612L-240 601 -207 612 M158 619L243 582 278 604',
        '#ffffffd6',
        4,
      );
      line(
        'M-325 549L-262 576 -101 644 25 655 132 630 260 559 285 565 M-293 627Q-193 687 79 666Q154 670 216 643',
        '#a8f7ffae',
        3,
      );
      halo(-214, 198, 277, 351, '#ffe7ac66');
      halo(56, 219, 198, 226, '#efffff69');
      halo(230, 544, 162, 228, '#0e2d6555');
      for (let i = 0; i < 470; i++) {
        const x = r(-321, 288),
          y = 118 + rnd() * 548,
          z = r(1.1, 3.4);
        dot(x, y, z, '#ffffff6f');
        if (i % 4 === 1) dot(x + 2, y + 3, z * 0.64, '#30688d72');
      }
      for (let i = 0; i < 172; i++) {
        const x = r(-301, 279),
          y = r(135, 661);
        bead(x, y, r(1.4, 6.4), r(0.82, 1.52));
      }
      for (const [x, y, d] of [
        [-179, 212, 10],
        [-231, 355, 14],
        [-167, 376, 9],
        [-58, 282, 10],
        [80, 374, 9],
        [164, 270, 11],
        [177, 458, 13],
        [-73, 508, 11],
        [-141, 545, 7],
        [15, 591, 11],
        [226, 579, 9],
      ])
        bead(x, y, d, 1.3);
    });
    line('M-328 346L-279 200Q-268 157 -208 130 L-110 68 -70 15', '#fffbd3', 6);
    line('M-334 554L-336 617 M291 516L269 583 M181 601L288 528', '#d1ffffc0', 3.4);
    fib(pouch, 0.56);
  }
  function bead(x, y, d, tall = 1) {
    local(x, y, 0, d, d * tall, () => {
      oval(0.16, 0.22, 0.99, 1.12, '#0923494d');
      oval(0, 0, 1, 1.12, lin(0, -1.1, 0.1, 1, '#265a82a6', '#539ec42f', '#e8fffee0'), '#2373a28f', 0.14);
      oval(-0.3, -0.54, 0.49, 0.23, '#ffffffed', null, 1, -0.59);
      oval(0.27, 0.65, 0.51, 0.2, '#fdffe6ae', null, 1, -0.43);
    });
  }
  function wet(t) {
    for (let i = 0; i < 6; i++) {
      const x = [-262, -118, -212, 32, 146, 242][i],
        y = [248, 266, 399, 173, 307, 364][i],
        d = [10, 12, 8, 10, 12, 9][i];
      const q = smooth([0.12, 0.8, 0.33, 1.17, 0.21, 0.93][i], [1.32, 2.4, 2.31, 1.96, 2.08, 2.39][i], t);
      const dx = x + sin(q * 6 + i) * 7,
        dy = y + q * (88 + i * 18);
      line(
        'M' + (x + sin(i) * 7) + ' ' + y + 'Q' + (x - 6) + ' ' + (dy * 0.45 + y * 0.55) + ' ' + dx + ' ' + dy,
        '#ffffff4c',
        d * 0.75,
      );
      bead(dx, dy, d, 1.12 + sin(q * PI) * 0.49);
    }
    for (const [x, y, t0] of [
      [-303, 628, 0.69],
      [-121, 674, 1.51],
      [194, 658, 0.23],
    ]) {
      const u = clamp((t - t0) / 0.54);
      if (u < 1) {
        const length = 6 + 23 * smooth(0, 0.4, u) + 127 * u ** 3;
        const stretch = 1 + sin(PI * u) * 0.61;
        alpha(1 - smooth(0.61, 1, u), () => {
          if (u < 0.44) line('M' + x + ' ' + (y - 5) + ' v' + length, '#c1ffffca', 6 * (1.4 - u * 2.7));
          bead(x, y + length, 7.5, stretch * 1.48);
        });
      }
    }
    for (const [i, x, y] of [
      [0, -242, 245],
      [1, -84, 194],
      [2, 166, 288],
      [3, -63, 507],
      [4, 219, 547],
    ]) {
      sparkle(x, y, 0.09 + sin(t * 2.65 + i * 1.1) ** 16 * 0.81, 0.16 + t * 0.3);
    }
  }
  const edge = '#4d2c35';
  function nail(x, y, a, s = 1) {
    local(x, y, a, s, s, () => {
      path(
        'M-20 -11 Q-6 -19 12 -16 Q25 -15 26 -3 Q27 11 16 15 Q-5 21 -20 11 Q-23 2 -20 -11Z',
        lin(-5, -15, 4, 16, '#fff2cb', '#f8c59f', '#e9987e'),
        '#994138b3',
        1.8,
      );
      line('M-17 -8Q-8 -14 7 -13', '#fffee2', 4);
    });
  }
  function bagGrip(t, q) {
    const hand =
      'M296 -119Q230 -85 187 -92Q117 -124 75 -118L-21 -89 Q-75 -77 -98 -46 C-116 -14 -104 30 -84 42 Q-41 67 2 38 C35 88 84 101 130 88 Q163 82 206 58 L305 21Z';
    path(hand, lin(98, -120, 132, 97, '#ffe1a3', '#fab377', '#da7047', '#a23935'), edge, 3.7);
    line('M-85 -55 Q-64 -81 -21 -85 L61 -109 Q85 -117 118 -105', '#fff3c7', 5);
    line('M170 -70 Q181 -67 187 -62 M145 -82 L158 -77', '#ae503d9e', 2);
    // The gathered bag lip folds back behind the thumb.
    const neck =
      'M-66 37 L-80 10 -57 -33 -88 -47 -149 -117 -126 -132 -111 -123 -94 -164 -53 -145 -31 -158 -14 -140 21 -147 30 -122 55 -113 27 -53 44 19 67 56Z';
    path(neck, lin(-117, -115, 38, -13, '#fff8cc', '#e2fffa', '#87c5d7', '#6facce', '#d4f6ed'), '#274969', 3.1);
    cut(neck, () => {
      path(
        'M-98 -169L-56 -54 -42 -48 -39 -109 -73 -178Z M-35 -149L-21 -65 30 -127 39 -162Z M-50 -50L17 -17 -19 -6Z',
        '#f3ffff9a',
      );
      path('M-70 -160L-31 -41 -64 -72Z M-20 -153L4 -115 -21 -64 16 -98Z M33 -134L42 -93 5 -55Z', '#3979a578');
      line('M-128 -122L-66 -70 -52 -47 M-87 -143L-47 -94 M21 -123L-8 -71', '#fffdef', 5);
    });
    line(
      'M-140 -110 L-120 -116 -106 -111 -85 -148 -56 -133 -36 -144 -20 -126 16 -134 31 -116 50 -110',
      '#5186a19b',
      3.6,
    );
    fib(neck, 0.4);
    const collar = 'M-67 -30 Q-12 -49 31 -40 L36 -10 Q-15 -21 -69 4Z';
    path(collar, lin(-76, -22, 27, -23, '#557da2', '#dae8ec', '#477999', '#2c5579'), '#254461', 2.5);
    line('M-61 -26Q-11 -42 24 -36', '#fffedd', 4);
    // Curled fingers on the far side, under the overlapping thumb.
    for (let j = 2; j >= 0; j--) {
      const x = -61 + 55 * j,
        y = 36 + j * 11 - 5 * j * j;
      local(x + q * (6 * j - 12), y + q * 12, -0.26 - 0.16 * j - 0.15 * q, 1 - j * 0.074, 1 - j * 0.025, () => {
        const d = 'M-31 -33 Q-37 -4 -32 29 Q-22 55 0 54 Q25 53 32 36 Q45 7 27 -43 Q-2 -66 -31 -33Z';
        path(d, lin(-32, 30, 34, 13, '#ffca88', '#f09763', '#ce6446', '#9b403a'), edge, 3.2);
        line('M-28 2Q-34 31 -12 44', '#ffda92', 3.1);
        line('M-9 24Q1 27 13 23 M2 30L10 29', '#903d308c', 1.8);
        nail(-8, -0.5, -1.7, 0.72);
      });
    }
    // Knuckles in the sunlight, the thumb eases off as she notices Ben.
    local(130, -24, 0.155 * q, 1, 1, () => {
      const thumb =
        'M119 -50Q43 -56 -3 -50 Q-52 -48 -87 -36 Q-116 -29 -157 -36 Q-203 -44 -214 -15 C-230 23 -191 46 -150 49 L-84 57 C-43 62 -23 87 18 80 Q56 73 90 51 L154 39Z';
      path(thumb, lin(-73, -43, -76, 85, '#ffe1a0', '#ffbb80', '#f2945e', '#c95d44'));
      line(
        'M13 -51Q-52 -48 -87 -36 Q-116 -29 -157 -36 Q-203 -44 -214 -15 C-230 23 -191 46 -150 49 L-84 57 C-43 62 -23 87 18 80 Q56 73 90 51 L154 39',
        edge,
        3.6,
      );
      cut(thumb, () => {
        path('M-220 -12 Q-216 28 -162 33 L-80 44 Q-17 58 9 70 L2 86 -191 78Z', '#ad443566');
        line('M-208 -14Q-196 -36 -169 -33 L-113 -29 M-92 -31Q-69 -40 -45 -40', '#fff1c4', 4.8);
        line('M-109 -20Q-99 -7 -104 9 M-96 -21Q-91 -13 -94 -8 M-51 28Q-42 41 -32 43', '#a245349e', 2.45);
        nail(-172, -2, 0.07, 1.16);
      });
      fib(thumb, 0.36);
    });
    local(225, -26, -0.258 + 0.073 * q, 1.22, 1.15, mustard);
  }
  function leftPalm() {
    // The hand wraps around the phone; only the pads on the opposite edge show.
    const d =
      'M-426 339 Q-329 267 -306 168 L-277 23 Q-261 -78 -185 -119 Q-141 -143 -83 -79 L113 -82 Q202 41 200 165 Q158 350 -17 408 Q-158 440 -242 419 L-341 352Z';
    path(d, lin(-314, 95, -52, 390, '#ffbe78', '#e28558', '#cc5b40', '#88323b'), edge, 3.5);
    for (let j = 0; j < 4; j++) {
      local(202 - j * 3, 197 - j * 96, 0.21 - 0.02 * j, 0.84 + j * 0.066, 0.84 + j * 0.056, () => {
        const end = 'M-43 -36 C-8 -58 37 -57 49 -35 Q67 -5 46 20 Q28 44 6 49 L-52 69Z';
        path(end, lin(47, -47, 19, 52, '#ffde99', '#ef9868', '#c65c44', '#9a3e38'), edge, 3.1);
        line('M-9 -44Q41 -54 49 -21', '#fff1b1', 3.2);
        line('M35 -5Q39 1 37 11 M32 4L30 9', '#97403c93', 2);
      });
    }
  }
  function leftThumb(t, q) {
    const d =
      'M-373 300Q-293 184 -300 73L-289 -55 Q-286 -113 -254 -127 Q-217 -144 -198 -98 C-181 -60 -195 -31 -201 4 Q-232 81 -199 154 C-171 228 -194 314 -213 347 L-291 419 -391 367Z';
    path(d, lin(-307, 43, -165, 224, '#f2a267', '#ffc187', '#f39562', '#d36a49'), edge, 3.5);
    cut(d, () => {
      path(
        'M-285 -169Q-216 -155 -213 -93Q-206 -34 -229 12 Q-242 96 -191 148 Q-155 254 -208 326L-337 409 -84 399 -112 -109Z',
        '#b7473666',
      );
      path('M-296 -138L-246 -160Q-263 -82 -264 20L-290 143Z', '#ffe5a470');
      line('M-284 -55 Q-273 -119 -244 -122 Q-217 -124 -206 -95', '#fff1bb', 4.7);
      line(
        'M-264 9Q-245 1 -226 8 M-259 15L-246 14 M-246 120 Q-224 140 -220 156 M-235 341L-201 336',
        '#97352c86',
        2.7,
      );
      nail(-231, -81, 1.71, 1.15);
    });
    fib(d, 0.29);
    local(-254, 322, -3.89, 1.069, -1.32, mustard);
  }
  function round(x, y, w, h, r, c, s, width = 1) {
    const p = new Path2D();
    p.roundRect(x, y, w, h, r);
    fill(p, c, s, width);
    return p;
  }
  function label(text, x, y, size, col, maxWidth = 8192, weight = 700) {
    g.font = weight + ' ' + size + 'px "Space Grotesk",sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = col;
    g.fillText(text, x, y, maxWidth);
  }
  function littleCup(x, y, k) {
    local(x, y, -0.046, k, k, () => {
      const body = 'M-81 -67L-55 86 Q1 105 58 81 L83 -69Z';
      local(5, 8, 0, 1, 1, () => path(body, '#0b204ea6'));
      path(body, lin(-67, -13, 58, -11, '#ffcb78', '#fffadf', '#fffdf6', '#eedfbf'), '#162f57', 4.2);
      oval(0, -66, 84, 21, '#fffde7', '#193660', 4);
      oval(2, -68, 76, 14, lin(-64, -77, 68, -65, '#a85e38', '#ffd899', '#fff2d1'));
      line('M-76 -59Q-38 -37 71 -57', '#ffffff', 4);
      cut(body, () => {
        path('M-77 -28Q-1 -13 81 -35L77 -15Q6 7 -75 -10Z', '#245bc9');
        path('M-75 6Q-19 23 28 6L82 -14 77 3 37 21 Q-25 40 -71 24Z', '#1474db');
        line('M-75 22Q-6 43 38 21 L87 3 M-72 -21 Q6 -6 76 -28', '#1c468f', 2.6);
        line('M-69 -15 Q0 -2 72 -24 M-67 18 Q-15 32 34 17 L75 -2', '#88b9ef', 1.65);
      });
      line('M-40 81 Q-15 89 34 81 M-64 -37 L-60 -19', '#e6ae6f', 2.4);
    });
  }
  function wallpaper() {
    seed = 78;
    box(-203, -360, 406, 728, lin(-122, -360, 27, 312, '#f2d5a3', '#fff7d9', '#fff7e8', '#ffecb8', '#ffb861'));
    halo(110, -243, 213, 194, '#fffce2fe');
    // Painted hills on the same paper as the shopping list.
    path('M-221 84Q-116 38 -71 95 Q20 150 66 113 Q115 81 199 68 L226 385H-217Z', '#edb975');
    dot(71, 91, 44, '#fff7c9');
    path('M-209 90 Q-76 81 -11 139 Q37 170 105 132 Q165 99 216 108V382H-217Z', '#9bb48c');
    path('M-205 206 Q-72 204 15 156 Q140 99 226 178V380H-224Z', '#728a57');
    path('M-211 214 Q-147 166 -56 156 Q83 144 229 230L235 390H-210Z', '#467965');
    path('M-198 265 Q-78 215 109 223 L221 245 V382H-210Z', '#23585a');
    for (let i = 0; i < 48; i++) {
      let x = r(-158, 204),
        y = r(209, 316);
      line('M' + x + ' ' + y + 'l4 -15', '#a3c85d', 2);
      dot(x + 4, y - 14, r(1, 4), i % 2 ? '#ffeb96' : '#fffcd9');
    }
    local(72, 290, -0.11, 1.04, 0.95, () => {
      const d = 'M-101 -48L70 -36 125 56 -183 41Z';
      path(d, '#fffcde');
      cut(d, () => {
        for (let i = 0; i < 11; i++) {
          const x = 26 * i - 160;
          line('M' + x + ' 67L' + (x - 12) + ' -67', '#336ac1ad', 13);
          line('M-216 ' + (i * 16 - 85) + 'l352 21', '#164da3aa', 8);
        }
      });
    });
    for (let i = 0; i < 3; i++) {
      const y = 297 - r(23, 51),
        x = r(-178, -91);
      line('M' + x + ' 360L' + (x + 27) + ' ' + y, '#c7dd8e', 3);
      for (let j = 0; j < 6; j++)
        oval(x + 26 + 13 * cos(j * 1.04), y + 13 * sin(j * 1.04), 11, 6, '#fffae2', null, 1, j * 1.04);
      dot(x + 26, y, 7, '#ffa929');
    }
    canopy(232, 351, 138, -2.03, ['#16444e', '#33665c', '#5f8f44']);
    canopy(-218, -356, 131, 0.38, ['#567746', '#91a34f', '#b0b85c']);
    halo(4, -131, 227, 154, '#fffef484');
  }
  function phone(t) {
    const q = smooth(1.6, 2.24, t),
      coming = clamp((t - 1.6) / 0.32);
    const v = vertical,
      s = v ? 1.015 + q * 0.018 : 1.06 + q * 0.041;
    const x = (v ? 330 : 466) + q * (v ? 3 : 25) + 3 * sin(t * 1.9),
      y = (v ? 598 : 592) - (v ? 55 : 59) * q - 3 * sin(t * 2.01);
    local(x, y, 0.009 * (1 - q), s, s, () => {
      leftPalm();
      cast(-24, 196, 318, 245, 0.1, '96');
      round(-231, -357, 440, 741, 70, '#142940', '#091b37', 5);
      round(-235, -219, 12, 64, 5, '#acb9be', '#17294d', 3);
      round(-235, -137, 12, 64, 5, '#718599', '#17294d', 3);
      round(212, -138, 14, 104, 7, '#b6d6d3', '#212c50', 3);
      round(
        -220,
        -371,
        440,
        740,
        68,
        lin(-210, -351, 203, 348, '#fff8cd', '#85a6b0', '#18345a', '#6da4b9', '#f8dfb0'),
        '#132548',
        4.8,
      );
      round(
        -216,
        -366,
        432,
        731,
        64,
        lin(-209, -351, 54, 355, '#33506e', '#112541', '#0a1836', '#142c4d'),
        '#0f2040',
        2.7,
      );
      const pane = round(-200, -349, 400, 696, 53, '#ffebc7', '#050e21', 6.2);
      cut(pane, () => {
        g.drawImage(display, -206, -360, 412, 720);
        cube(-3, -178, 1.23, 0.09, 0.02);
        // A pencil tick set into the ice drawing.
        dot(69, -130, 40, '#fff6cf');
        dot(69, -130, 35, '#245bb8');
        line('M51 -129L64 -116 L88 -144', '#fffbe6', 9.4);
        label('Ice · Ben', 0, -21, 80, '#112b4b', 339);
        if (t >= 1.6) {
          const move = (1 - coming) ** 3;
          local(0, -6 + 9 * move, 0, 1, 1, () => {
            const paper =
              'M-230 130L-182 125 -145 131 -127 128 -84 134 -61 131 -27 135 10 133 53 125 99 129 165 121 218 124 208 278 159 281 136 275 89 282 26 279 -6 284 -55 279 -88 282 -125 277 -157 281 -221 278Z';
            local(3, 7, 0, 1, 1, () => path(paper, '#1b374682'));
            path(paper, lin(-169, 121, 133, 276, '#206cbd', '#174f9e', '#103d8d'));
            line(
              'M-202 130L-127 128 -84 134 -61 131 -27 135 10 133 53 125 99 129 165 121 218 124',
              '#fffbce9a',
              2.9,
            );
            littleCup(1, 108, 0.7);
            label('I’ll bring cups', 4, 206, 52, '#fffaf1', 326);
            fib(paper, 0.32);
          });
        }
        if (q > 0)
          alpha(q, () => {
            const z = mix(0, 197, q);
            path('M' + (z - 124) + ' -386l-212 460h65l224 -460Z', '#fff6d528');
            path('M' + (z - 30) + ' -386l-212 460h12l224 -460Z', '#ffffe73d');
          });
        path('M-247 -381H182L-40 -285 -223 142Z M203 61L-63 380H-24L235 128Z', '#fffcec15');
        alpha(0.2, () => blend('overlay', () => box(-202, -352, 404, 714, g.createPattern(grain, 'repeat'))));
      });
      round(-57, -335, 114, 22, 11, '#0d1d32');
      dot(36, -324, 6, '#304563');
      dot(38, -325, 2, '#a0d5e0');
      round(-53, 326, 106, 6, 3, '#cedbd7');
      line('M-210 -313 Q-203 -360 -152 -362 H74 M216 -187V-53 M207 322 Q195 357 155 360', '#fff8d6', 3.5);
      leftThumb(t, q);
      sparkle(204, -325, 0.05 + 0.52 * q, 0.24);
      sparkle(-207, 233, 0.06 + 0.45 * sin(1.53 * t) ** 14, 0.16);
    });
  }
  function paintAsset(w, h, dx, dy, draw) {
    const prev = g,
      el = canvas(Math.ceil(w * scale), Math.ceil(h * scale));
    g = el.getContext('2d');
    g.scale(scale, scale);
    g.translate(dx, dy);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    draw();
    g = prev;
    return el;
  }
  const start = (v, density = 1) => {
    vertical = !!v;
    scale = density;
    W = v ? 1080 : 1920;
    H = v ? 1920 : 1080;
    T = { rim: v ? 819 : 347, bx: v ? 691 : 1305, by: v ? 924 : 195 };
    screen = canvas(Math.round(W * scale), Math.round(H * scale));
    g = screen.getContext('2d', { alpha: false });
    g.scale(scale, scale);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    grain = texture();
    background = shop();
    bagBody = paintAsset(790, 747, 395, 28, bagPaint);
    display = paintAsset(412, 720, 206, 360, wallpaper);
  };
  const draw = (t) => {
    const v = vertical,
      q = smooth(1.6, 2.31, t),
      z = clamp(t / 2.4),
      s = 1 + z * 0.048;
    const bx = T.bx + sin(t * 2.2) * 8 - 14 * q,
      by = T.by - 14 * sin(z * PI) + 26 * q;
    seed = 349;
    g.save();
    g.translate(-W * 0.51 * (s - 1), -H * (v ? 0.39 : 0.32) * (s - 1));
    g.scale(s, s);
    g.drawImage(background, 0, 0, W, H);
    blend('screen', () => halo(W * (v ? 0.63 : 0.54), T.rim * 0.57, 218, 216, '#ffce6358'));
    for (let i = 0; i < 50; i++) {
      const x = r(0, W),
        y = r(46, H * 0.85);
      dot(x + 12 * sin(t + i), y - 17 * t, r(1.3, 3.7), '#fffce68d');
    }
    cast(bx - 80, by + 641, 511, 100, -0.04, 'ba');
    local(bx, by, -0.07 + 0.048 * sin(t * 2.76) + 0.029 * q, v ? 1.025 : 1.082, v ? 0.919 : 0.927, () => {
      g.drawImage(bagBody, -395, -28, 790, 747);
      wet(t);
      blend('screen', () => halo(-194, 173, 204, 205, '#ffda7929'));
      halo(-12, 21, 172, 137, '#5d3245a3');
      bagGrip(t, q);
    });
    phone(t);
    g.restore();
    const sh = g.createRadialGradient(W * 0.51, H * 0.41, 135, W * 0.48, H * 0.42, W * 0.66 + H * 0.21);
    sh.addColorStop(0.31, '#0b193400');
    sh.addColorStop(1, '#091936ab');
    box(0, 0, W, H, sh);
    box(0, H * 0.752, W, H * 0.248, lin(0, H * 0.752, 0, H * 0.915, '#06173500', '#051532f0'));
    if (!v) box(0, 838, W, 242, lin(0, 842, 0, 931, '#03152e00', '#03132c5e', '#04122ac9'));
    halo(89, 0, v ? 500 : 641, 206, '#08172bdd');
    alpha(0.34, () => blend('overlay', () => box(0, 0, W, H, g.createPattern(grain, 'repeat'))));
    layer(() => {
      g.font = '600 ' + (v ? 42 : 41) + 'px "Space Grotesk",sans-serif';
      g.textBaseline = 'middle';
      g.fillStyle = '#fffbe9';
      g.textAlign = 'left';
      g.fillText('A fictional example', v ? 58 : 72, v ? 66 : 60);
    });
    return screen;
  };
  return { start, draw };
}
