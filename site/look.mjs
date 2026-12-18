// The shared look. Original art for HANS Society, scene 9, shot 2.
// Starts on the two phones. The builder looks up first. The tester answers half a beat later.
export default function create() {
  let screen, g, W, H, scale, vertical, background, surface, grain, front, T;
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
    const size = scale < 0.8 ? 293 : 571,
      fg = canvas(size, size),
      ctx = fg.getContext('2d'),
      data = ctx.createImageData(size, size);
    seed = 436;
    for (let i = 0; i < size * size; i++) {
      const f = (rnd() + rnd() + rnd() - 1.5) * 39 + 128;
      data.data.set([f + 1, f, f - 3, 255], 4 * i);
    }
    ctx.putImageData(data, 0, 0);
    for (let i = 0; i < (scale < 0.8 ? 9900 : 47000); i++) {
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

  let sets, leaves, sweaters, toppers, faces, glasses, frontier, phones, headLight, windowLight;
  const ink = '#162840',
    cream = '#fff3c9';
  const slip = (dx, dy, b, c, fn) =>
    layer(() => {
      g.shadowBlur = b * scale;
      g.shadowOffsetX = dx * scale;
      g.shadowOffsetY = dy * scale;
      g.shadowColor = c;
      fn();
    });
  function board(w, h, fn) {
    const temp = canvas(Math.round(w * scale), Math.round(h * scale)),
      prev = g;
    g = temp.getContext('2d', { willReadFrequently: true });
    g.scale(scale, scale);
    g.lineJoin = g.lineCap = 'round';
    fn();
    g.getImageData(0, 0, 1, 1);
    g = prev;
    return temp;
  }
  function sprig(x, y, s, angle, tone = 0, depth = 0) {
    local(x, y, angle, s, s, () => {
      line('M0 0 Q18 -55 13 -137', tone ? '#42644e' : '#284445', 3.3);
      for (let i = 0; i < 5; i++) {
        const shade = i % 2 === 0,
          k = shade ? 1 : -1,
          cc = tone
            ? ['#3d765e', '#9cb852', '#607e41', '#387463', '#86ad5b']
            : ['#0a3045', '#17605c', '#204a56', '#134b52', '#39876b'];
        local(10, -i * 23 - 30, (0.45 - 0.12 * i) * k, k, 1, () => {
          path('M0 0Q28 -50 85 -41Q72 2 0 0', lin(0, 0, 72, -41, cc[(i + 3) % 5], cc[i]));
          path('M0 0Q28 -50 85 -41Q39 -30 0 0', '#fceea725');
          line('M0 0Q37 -31 72 -39', tone ? '#fffcbb8b' : '#b6dbaf61', 1.3);
        });
      }
    });
  }
  function setting(m) {
    seed = m ? 783 : 448;
    return board(1230, 1280, () => {
      // The two windows are cut from different stock. Morning light falls inwards from the gutter.
      box(
        0,
        0,
        1230,
        1280,
        lin(
          184,
          10,
          1115,
          564,
          ...(m ? ['#23374d', '#38616c', '#94c4bf', '#feecc8'] : ['#304262', '#9183a5', '#fbb879', '#fee6bb']),
        ),
      );
      const view = m ? ['#99d7de', '#ffecc6', '#ffd38d', '#547773'] : ['#f4c599', '#fff7c2', '#c2cb82', '#45877f'];
      box(525, -10, 900, 1280, lin(0, 0, 0, 1000, ...view));
      const valley = board(1230, 1280, () => {
        for (let i = 0; i < 32; i++) {
          let x = r(560, 1240),
            y = r(m ? 540 : 660, 1010),
            w = r(36, 130);
          box(
            x,
            y,
            w,
            610,
            m ? ['#58858e', '#739195', '#deae89'][i % 3] : ['#a4b87e', '#e3966e', '#d9ac84'][i % 3],
          );
          for (let k = 0; k < 5; k++) box(x + 12, y + 22 + k * 52, w * 0.5, 24, '#f6e1b386');
        }
        for (let i = 0; i < (m ? 90 : 146); i++) {
          let x = r(550, 1240),
            y = 649 + sin(x * 0.015) * 62 + (m ? 100 : 0) + r(-100, 140);
          dot(
            x,
            y,
            r(15, 95),
            ['#5d9873bb', '#a8b03d9c', '#0e61618e', '#3070767c', '#f3bf477d', '#a4cb7940'][i % 6],
          );
        }
        dot(m ? 1043 : 943, m ? 287 : 330, m ? 112 : 135, '#ffffdf');
      });
      blur(10, () => g.drawImage(valley, 0, 0, 1230, 1280));
      for (let i = 0; i < 40; i++) {
        let x = r(530, 1190),
          y = r(460, 800);
        dot(x, y, r(5, 36), i % 3 ? '#fff3c32b' : '#fffbca52');
      }
      const frame = m ? 724 : 612;
      for (const x of [frame - 95, frame, frame + 365]) {
        box(x, -30, 26, 1220, lin(x, 0, x + 26, 0, '#334966', '#9c9d9b', '#ffe5b9'));
        box(x + 26, -20, 5, 1200, '#fff3b3');
      }
      if (m) {
        box(509, 140, 820, 27, lin(0, 140, 0, 167, '#fff5c3', '#989795', '#424d63'));
        for (let i = 0; i < 5; i++) line('M610 ' + (36 * i - 56) + ' L1250 ' + (36 * i + 4), '#26466587', 11);
        line('M784 0V249', '#fff1cb', 3);
        oval(784, 243, 6, 13, '#be875c');
        box(0, 138, 522, 32, '#172e45');
        for (let i = 0; i < 16; i++)
          box(i * 32, 16 + r(0, 53), 30, 108, ['#c79579', '#374a5d', '#e8b68d', '#236469', '#cf815a'][i % 5]);
        box(0, 143, 522, 26, '#253b4d');
        box(0, 165, 522, 4, '#e7b184');
      } else {
        path(
          'M540 -40Q650 202 576 484T685 1181L260 1220Q453 841 403 -50Z',
          lin(442, 0, 634, 100, '#8c6f80', '#efad7d', '#ffe5b8'),
        );
        line('M514 -5Q604 263 546 520T614 1149', '#af7366', 13);
        line('M551 0Q623 224 575 460T669 1133', '#fff2b6', 11);
        box(575, 766, 678, 26, '#48606d');
        box(575, 763, 678, 9, '#fff3bc');
      }
      for (let i = 0; i < 10; i++)
        sprig(m ? 1196 : 75, r(420, 732), r(0.7, 2.1), m ? r(-1.23, 0.07) : r(0.1, 1.4), 1);
      if (!m) for (let i = 0; i < 6; i++) sprig(r(790, 1280), -36, r(0.65, 1.9), r(2.1, 4.1), 1);
      for (let i = 0; i < 5; i++) sprig(r(806, 1200), 933, r(0.8, 1.72), r(-1.1, 0.6), 1);
      box(0, 867, 1320, 260, lin(0, 865, 0, 1103, '#ffd698', '#915747', '#4a3c4c'));
      for (let i = 0; i < 65; i++) {
        let x = r(0, 1250);
        box(x, r(869, 1070), r(14, 323), r(1, 3), '#fff2c35a');
      }
      for (let i = 0; i < 3; i++) {
        let y = 849 - i * 29;
        box(738 + i * 17, y, 219, 27, ['#26536b', '#f4d6a1', '#d2725d'][i]);
        box(755 + i * 17, y + 5, 188, 14, '#e5cca1');
      }
      const shade = lin(31, 510, 1147, 295, '#0d2246be', '#1a314505', '#ffce7c30', '#ffedb852');
      box(0, 0, 1230, 1280, shade);
      blend('screen', () => {
        halo(960, 412, 639, 616, '#ffb82aa1');
        halo(940, 357, 308, 256, '#fff5b279');
        for (let i = 0; i < 12; i++) {
          const x = r(770, 1170);
          path('M' + x + ' 0l62 0 -660 1020 -173 0Z', lin(x, 0, x - 580, 1020, '#fff4c31b', '#fff4c301'));
        }
      });
    });
  }
  // A tiny enamel printed cup sits on a paper-thin navy seam.
  function cup(x, y, s) {
    local(x, y, -0.115, s, s, () => {
      const shell = 'M-53 -49L-43 57 C-40 72 38 72 43 57 L53 -49Z';
      slip(-5, 9, 9, '#10183888', () =>
        path(shell, lin(-48, 0, 55, 0, '#dfb68e', '#fffde2', '#fffbde', '#cab08c'), ink, 3.1),
      );
      cut(shell, () => {
        path('M-61 -35 Q3 -12 63 -35V-22Q0 1 -61 -22Z', lin(-48, 0, 55, 0, '#11428a', '#2e7eda', '#1351b1'));
        path('M-60 -11 Q-7 15 61 -13V-1Q-10 30 -61 1Z', lin(-48, 0, 55, 0, '#124eaf', '#3682e6', '#12489a'));
        path('M-35 -41L-26 63H-16L-21 -38Z', '#ffffff44');
        line('M-42 49C-24 60 16 60 42 50', '#aa816c', 2);
      });
      oval(0, -49, 55, 13, '#fff5d4', ink, 3.1);
      oval(0, -49, 49, 8, lin(-40, 0, 45, 0, '#98514a', '#dcb185', '#ffe5ac'));
      line('M-54 -49C-45 -34 34 -29 55 -47', '#fff9e0', 4.5);
    });
  }
  function seal(v) {
    let x = W * 0.5,
      y = v ? 960 : 447;
    slip(0, 0, 19, '#1019308a', () => {
      if (v) box(-2, 941, 1090, 38, lin(0, 941, 0, 979, '#192f4b', navy, '#192e45'));
      else box(941, -1, 38, H + 2, lin(941, 0, 979, 0, '#192f4b', navy, '#142747'));
    });
    local(x, y, 0, 1, 1, () => {
      slip(0, 5, 13, '#081c3873', () => dot(0, 0, 96, lin(0, -97, 0, 97, '#24476a', '#192c48', '#0c1b37')));
      oval(0, 0, 95, 95, null, '#cbdddf', 1.9);
      oval(0, 0, 85, 85, null, '#8bbbd8b2', 1.1);
      cup(0, -1, 1.016);
    });
  }
  function shared(t, v) {
    g.drawImage(frontier, 0, 0, W, H);
    local(W / 2, v ? 960 : 447, 0, 1, 1, () => {
      for (const i of [0, 1, 2])
        local([-67, 58, 65][i], [-39, -56, 25][i], 0, 1, 1, () => {
          let m = (6.5 + 3 * sin(i * 1.8 + t * 2.1)) * (i === 0 ? 0.77 : 1);
          path('M0 ' + -m + 'Q0 0 ' + m + ' 0Q0 0 0 ' + m + 'Q0 0 ' + -m + ' 0Q0 0 0 ' + -m, '#ffe8ad');
        });
    });
  }

  // Knitted jumpers, the colors established in the two-desk sequence.
  function torso(m) {
    const neck = m
      ? 'M-149 -92 L61 116 Q39 242 96 320 L129 433 L-261 306 Q-93 216 -149 -92Z'
      : 'M-131 18 L32 72 C22 188 50 266 103 342 L-192 283 Q-90 234 -131 18Z';
    const shirt = m
      ? 'M-191 234 C-259 269 -377 308 -439 399 Q-522 524 -596 889 H330Q302 531 162 435 Q91 325 43 324 C-48 337 -97 273 -191 234Z'
      : 'M-179 203 Q-193 238 -286 256 C-415 287 -461 398 -496 588 L-544 902 H337 C358 675 290 466 179 390 Q90 315 61 304 Q-115 290 -179 203Z';
    const sleeve = m
      ? ['#332e4b', '#722e31', '#b75231', '#e07940', '#ffb76e']
      : ['#363666', '#674b85', '#9b74b6', '#c397cf', '#f2cae4'];
    path(
      neck,
      lin(-97, 149, 94, 320, m ? '#872f31' : '#56304a', m ? '#da7341' : '#a74e3b', m ? '#f9be87' : '#dd8754'),
      ink,
      4,
    );
    cut(neck, () => {
      path('M-193 -54L106 100L88 242L-137 115L-154 243Z', m ? '#803633' : '#663042');
      line('M42 204 Q60 266 82 298', '#ffe4a3', 5);
    });
    slip(-10, 9, 9, '#1424425e', () => path(shirt, lin(-424, 508, 230, 358, ...sleeve), ink, 4.2));
    cut(shirt, () => {
      path(
        'M-334 779 C-142 559 -194 218 -383 331 Q-111 235 -72 574 L-32 758 Q37 672 56 536 C94 653 70 753 168 842Z',
        sleeve[0] + '6e',
      );
      path('M-390 422 C-309 281 -142 260 -121 498 Q-188 276 -390 422', sleeve[4] + '8b');
      line('M-404 433 C-259 250 -126 380 -122 565', sleeve[0], 2.8);
      const stitches = new Path2D();
      for (let i = -32; i < 31; i++)
        for (let j = 0; j < 31; j++) {
          const y = j * 17 + 219,
            x = i * 19 + 24 * sin(y / 114 + i * 0.18);
          stitches.moveTo(x - 5, y);
          stitches.quadraticCurveTo(x - 5, y + 5, x, y + 11);
          stitches.quadraticCurveTo(x + 6, y + 5, x + 5, y);
        }
      g.lineWidth = 2.45;
      g.strokeStyle = sleeve[4] + '46';
      g.stroke(stitches);
      path('M69 305 C128 355 171 405 217 524 L201 430 L146 332Z', sleeve[4]);
      fib(shirt, 0.24);
    });
    const rib = 'M-187 178 C-147 243 12 307 72 288 L94 352 Q-62 354 -214 243Z';
    path(rib, lin(-191, 218, 67, 296, ...sleeve), ink, 3);
    line('M-195 227 Q-78 330 87 334', sleeve[4] + '80', 3);
    cut(rib, () => {
      for (let i = -224; i < 136; i += 10) line('M' + i + ' 157l-36 226', sleeve[0] + '80', 2.35);
    });
    if (!m) {
      line('M-153 261Q-44 395 120 448 Q158 447 143 383', '#553f6b', 7);
      line('M-152 259Q-45 391 120 445 Q157 445 142 381', '#ffc361', 3.2);
      oval(123, 462, 15, 22, '#ffc163', ink, 2, -0.36);
      oval(122, 462, 9.5, 16, '#426287', '#fff3c4', 3, -0.36);
    }
  }
  const builderFace =
    'M-134 81 C-172 -32 -106 -258 2 -251 C141 -249 192 -195 208 -95 C214 -56 198 -38 205 -19 C211 -2 239 24 257 44 Q266 58 248 64 L221 73 C218 89 232 95 211 108 Q224 119 209 127 Q196 136 204 161 C209 189 181 199 146 195 Q102 191 48 173 Q-21 151 -48 53L-98 -8Z';
  const testerFace =
    'M-192 -16 C-175 -178 -44 -270 117 -223 Q211 -198 207 -98 L211 -64 L208 -44 Q200 -26 214 2 L263 63 Q269 77 242 79 L224 81 C214 99 239 108 216 119 Q219 127 209 141 Q203 158 212 183 C209 215 155 236 114 219 Q-52 116 -88 7Z';
  function skin(m, smile) {
    const face = m ? testerFace : builderFace;
    const sw = m
      ? ['#74383a', '#bc5540', '#ed9061', '#ffbd85', '#ffdf9d']
      : ['#532843', '#913838', '#bc5941', '#d97b4e', '#f5a963'];
    path(face, lin(-132, 11, 222, -60, ...sw), ink, 4);
    cut(face, () => {
      const glow = sun(127, 28, 174, m ? '#ffd0a778' : '#feb065c4', '#ffe18800');
      dot(118, 15, 218, glow);
      path('M-181 -198 L130 -236 Q67 -149 53 -95 L-20 7 Q-11 167 99 181 Q-50 141 -70 17 L-196 38Z', sw[0] + '88');
      path('M-43 58 Q-38 147 137 207 L57 243 L-165 179 L-134 29Z', sw[0] + '82');
      path('M120 -214 Q172 -137 139 -107 L211 -62 Q229 -154 152 -214Z', '#ffdf914a');
      path('M129 -2 Q163 13 200 -4 Q175 25 129 -2Z', sw[1] + '9d');
      path('M219 1L238 30L243 54L216 61L209 75L231 82L293 61L271 9Z', sw[2] + 'a3');
      path('M211 36 L230 49 Q242 56 257 47 L205 -19Z', '#ffcb854a');
      path('M202 77Q211 67 224 75Q213 69 204 80Z', ink);
      path('M143 -63 Q189 -82 208 -39 L180 -25 Q161 -44 123 -34Z', sw[0] + '70');
      halo(106, 59 - smile * 10, 90, 54, m ? '#ed605175' : '#e8564fd7');
      halo(227, 51, 51, 36, '#e7654981');
      seed = m ? 194 : 735;
      for (let i = 0; i < (m ? 18 : 29); i++) {
        const x = r(56, 160),
          y = r(26, 69) + sin(x / 57) * 9 - smile * 5;
        oval(x, y, r(1.17, 3.1), r(1.3, 2.85), i % 3 ? sw[0] + '77' : '#ffe7b193');
      }
      for (let i = 0; i < 6; i++) line('M' + (77 + i * 11) + ' ' + (62 - smile * 7) + 'l5 -12', '#ffae7a9b', 1.6);
      // narrow, hand-cut rim light on the cheek and forehead
      cut('M29 -222 H295V220H29Z', () => line(face, '#ffdf96d9', 12));
      line(face, ink, 4.7);
      line('M196 -118Q207 -76 200 -56 M216 8L251 46 M209 152Q212 177 184 188', '#fff1bc', 4.8);
    });
    line(
      m ? 'M211 -4Q236 26 263 63 Q269 77 242 79 L224 81' : 'M205 -19 C211 -2 239 24 257 44 Q266 58 248 64 L221 73',
      ink,
      2.5,
    );
    if (!m) {
      path('M-26 74 C-23 108 3 148 44 172 L24 182 Q-28 155 -26 74', '#6c343e91');
      line('M-26 69 Q-10 145 48 173', '#40223a', 2.2);
    }
  }
  function ear(m) {
    local(-48, m ? 3 : 4, m ? 0.07 : -0.13, m ? 1 : 0.9, 1, () => {
      path(
        'M14 -25C-13 -62 -57 -42 -54 -4 C-49 38 -20 70 4 48 Q20 40 15 21',
        lin(-40, -15, 11, 43, m ? '#dc7849' : '#bb583e', m ? '#f7b47a' : '#e8834a', m ? '#e48a54' : '#ce623f'),
        ink,
        3.7,
      );
      line('M8 -23 Q-23 -49 -41 -20 Q-53 8 -18 42', '#ffca8d', 4);
      path('M5 -7 Q-16 -40 -34 -13 Q-40 -3 -21 23 Q-24 3 -6 9 L3 19 Z', '#7729379a');
      line('M2 -5 Q-23 -33 -33 -11 M-19 2Q3 9 -10 24', '#782839', 2);
      if (!m) {
        dot(-6, 45, 10, ink);
        dot(-6, 44, 8, '#ffd983');
        dot(-8, 41, 3.6, cream);
        oval(-12, 81, 21, 38, null, ink, 8, 0.18);
        oval(-12, 81, 21, 38, null, '#e8a347', 5, 0.18);
        line('M7 74Q3 107 -16 116', '#ffffcc', 4);
        dot(-16, 119, 5, cream);
      }
    });
  }
  function eye(m, t, aim, smile, v) {
    // One shared beat. The glance precedes the smile, with the shorter blink first.
    let f = clamp(1 - Math.pow(clamp(1 - abs(t - (m ? 92.56 : 92.28)) / 0.086), 0.5)),
      s = 1 - smile * 0.17;
    local(m ? 154 : 153, m ? -20 : -24, 0, 1, 1, () => {
      const eyePath = m
        ? 'M-35 1 Q-9 -22 23 -14 Q32 3 26 13 Q-4 17 -35 1Z'
        : 'M-36 1 Q-17 -21 17 -16 Q30 -15 27 12 Q3 21 -36 1Z';
      local(0, 0, 0, 1, max(0.02, f * s), () => {
        path(eyePath, lin(0, -19, 0, 15, '#b08b7f', '#fff7da', '#ffe4ad'), ink, 2.4);
        cut(eyePath, () => {
          const xx = 5.8 + aim * (v ? 1.2 : 7),
            yy = 11 + ((v ? (m ? -12.8 : 11) : -0.6) - 11) * aim;
          oval(
            xx,
            yy,
            14,
            21,
            lin(xx, -10, xx, 21, ink, m ? '#276164' : '#6c382b', m ? '#8cc69f' : '#ef9e3d'),
            ink,
            2.35,
          );
          oval(xx + 0.5, yy - 0.7, 8.5, 15, '#0b1a2c');
          oval(xx + 3.6, yy - 7, 4.2, 4.7, '#fffbe0');
          dot(xx - 5, yy + 6, 1.5, cream);
          path('M-36 3Q-10 -20 35 -6V-30H-39Z', '#29304461');
        });
        path(
          m
            ? 'M-37 5 Q-17 -25 24 -17 L29 -9 Q7 -18 -16 -5Z'
            : 'M-47 -6 Q-36 -1 -12 -14 Q15 -25 27 -12 Q6 -17 -21 -1 Q-33 7 -47 -6Z',
          ink,
        );
        if (!m) {
          path('M-35 -4 Q-43 -5 -50 -15 Q-42 -10 -22 -10 L-32 -4Z M-18 -9Q-28 -13 -32 -22 Q-19 -14 -6 -15Z', ink);
        }
      });
      if (f < 0.78) line('M-36 -1 Q-1 15 26 2', ink, 5.2);
      line('M-25 -21 Q-4 -31 16 -27', '#6c3540', 2.3);
      local(0, -42 - (m ? 1 : 3) - sin(PI * aim) * 5 - smile * 5, m ? 0.04 : -0.01, 1, 1, () => {
        path(
          m
            ? 'M-61 7 Q-31 -16 28 -4 Q42 2 33 14 Q-4 4 -28 5 L-50 13 L-45 6Z'
            : 'M-63 11Q-27 -20 29 -7 Q37 -5 30 3 Q-20 -5 -63 11',
          m ? '#252035' : '#432033',
        );
        line('M-49 1Q-16 -12 26 -6', m ? '#733c35' : '#ab4d3a', 1.8);
      });
      path('M-17 22 Q9 28 22 20 Q5 26 -17 22', '#a34e42');
      if (smile > 0.1) alpha(smile, () => line('M-40 9 Q-45 6 -52 10', '#803d37', 1.4));
    });
  }
  function smileLine(m, u) {
    local(m ? 2 : 0, m ? 11 : 0, 0, 1, 1, () => {
      const left = 169 - (m ? 50 : 28) * u,
        cy = 108 - (m ? 26 : 18) * u;
      path(
        'M' + left + ' ' + cy + ' Q194 ' + (98 + 8 * u) + ' 210 100 L218 106 Q210 119 195 118Z',
        m ? '#9c4133' : '#a2373b',
      );
      path(
        'M' + left + ' ' + cy + ' Q182 ' + (111 + u * 6) + ' 215 106 Q214 130 182 119Z',
        m ? '#bd5f4e' : '#e56b58',
      );
      if (u > 0)
        alpha(u, () =>
          path(
            'M' + (left + 7) + ' ' + (cy + 3) + 'Q182 110 212 106Q197 127 163 ' + (111 - 7 * u) + 'Z',
            '#fff4d9',
          ),
        );
      line('M' + left + ' ' + cy + ' Q178 ' + (110 + u * 2) + ' 217 106', ink, 3.5);
      line('M' + (left - 2) + ' ' + (cy + 3) + 'l4 -6', '#603040', 2.2);
      line('M193 119Q203 120 210 114', '#ffb082', 2.5);
      line('M189 129 l8 -1', '#933b39', 1.6);
    });
  }

  const backHair =
    'M-118 -225 C-326 -170 -292 -22 -243 101 Q-174 211 -235 264 C-155 288 -67 252 -32 148 Q-24 65 8 -69Z';
  function topKnot(t) {
    let base = lin(-300, 24, -116, -225, '#131e39', '#292641', '#563445');
    path(backHair, base, ink, 5);
    local(-235, -146, -0.3 + sin(t * 2.4) * 0.013, 1, 1, () => {
      const bun = 'M67 -15C106 -175 -66 -204 -116 -136 C-191 -114 -169 32 -129 61 C-91 106 38 89 80 24Z';
      path(bun, lin(-40, -154, -16, 72, '#a85637', '#513044', '#1c253f', '#0e1e34'), ink, 4);
      path('M3 -162Q-125 -125 -144 -27Q-118 -133 3 -162M-155 -20Q-149 92 4 79Q-123 71 -155 -20', '#744042');
      line('M-183 32Q-189 -170 -10 -177Q69 -180 78 -85', '#322541', 3);
      line('M-122 -100Q-88 -153 -4 -159 M-113 -135Q-15 -181 37 -112', '#df8043', 3.5);
      line('M-68 -140Q-110 -93 -118 -33M-120 -67Q-123 3 -70 27M-145 -30Q-125 67 -44 54', '#bc644b', 3);
      path('M-70 -28Q-29 0 -36 70L43 33L51 -43Z', '#14183352');
      for (let i = 0; i < 3; i++) line('M-126 ' + (-62 + i * 12) + ' Q-46 -54 -41 61', '#492d44', 3);
      path(
        'M-15 -105 Q-88 0 -24 121 L34 89Q-57 -19 27 -120Z',
        lin(-14, -90, -18, 67, '#aee8ff', '#3192db', '#1a477f'),
        ink,
        4,
      );
      line('M-12 -100 Q-67 10 -25 108', '#bcf4fe', 4.2);
    });
  }
  function bob(t) {
    const hair =
      'M-243 -26 C-259 -142 -196 -254 -86 -281 C5 -334 175 -296 203 -189 Q214 -147 193 -127 C153 -135 125 -164 116 -200 C85 -126 -13 -113 -23 -18 L-31 21 L-71 -26 Q-125 3 -124 64 Q-225 22 -243 -26Z';
    slip(-2, 7, 7, '#47233948', () =>
      path(hair, lin(-136, 78, 44, -272, '#151e36', '#1d2340', '#392640', '#5a2c39', '#8b4337'), ink, 4),
    );
    path(
      'M-223 -94C-174 -226 -67 -254 58 -269Q-84 -244 -223 -94M107 -213Q34 -133 -112 -101Q8 -138 107 -213',
      '#764036',
    );
    path(
      'M108 -218Q153 -151 195 -140 C152 -144 126 -172 108 -218 M117 -220Q156 -177 199 -174Q161 -172 117 -220',
      '#ab4c32',
    );
    for (const [p, c, w] of [
      ['M-225 -127Q-173 -261 -26 -281 Q94 -311 166 -250', '#f69450', 5],
      ['M-247 -69Q-209 -240 -55 -242M-157 -94Q55 -172 110 -235', '#b45f45', 2.6],
      ['M-70 -275Q106 -320 174 -210 M-55 -246Q26 -287 89 -251', '#cf6644', 3.3],
      ['M-145 -145Q-25 -193 51 -243 M-165 -149Q-54 -226 10 -239 M-149 -165 Q-72 -220 -46 -218', '#6e3942', 3.5],
      ['M-205 -79Q-43 -110 22 -187 M-164 -23Q-52 -92 -18 -88', '#3f324a', 3.4],
      ['M-218 -222C-107 -358 97 -306 138 -266M-186 -189Q-94 -364 100 -300', '#35283e', 2.5],
      ['M122 -270 Q199 -231 204 -158 M142 -265 Q172 -250 190 -205', '#ffd17d', 5.5],
      ['M198 -138C232 -188 177 -278 111 -285', '#643144', 2.3],
      ['M92 -232Q-8 -188 -19 -87 M54 -191Q29 -106 -63 -98', '#442640', 2.2],
    ])
      line(p, c, w);
    path(
      'M-26 -78Q6 -36 -11 32Q-17 89 16 112C-10 102 -32 69 -28 19C-21 -21 -35 -28 -38 -30Z',
      lin(0, -84, 4, 100, '#33243b', '#572d3c', '#9d483e'),
      ink,
      2.6,
    );
    line('M-27 -59 C14 5 -2 36 -12 64 Q-26 116 10 128', '#5d2c40', 2.2);
    line('M74 -214 C26 -160 77 -118 35 -69 Q-3 -7 31 14', '#713c3b', 2.1);
    line('M142 -293Q234 -257 211 -121', '#693346', 2.1);
    line('M66 -301 Q145 -292 180 -246', '#ffdc91', 3.7);
    path('M127 -218Q164 -193 198 -202 L206 -161 Q170 -164 127 -218Z', '#ffa1414a');
  }
  function curls() {
    const contour =
      'M-152 48 Q-265 -42 -247 -185 Q-267 -245 -195 -241 Q-171 -304 -117 -288 Q-74 -339 -27 -304 Q45 -356 85 -309 Q164 -329 185 -279 Q274 -267 243 -188 Q231 -130 144 -157 Q118 -183 127 -208 Q31 -202 19 -153 Q-68 -142 -41 -6 Q-134 -78 -152 48Z';
    path(contour, lin(-44, -318, -94, -51, '#bd643d', '#713e37', '#352c38', '#242639', '#1a263a'), ink, 5);
    seed = 852;
    const clouds = [
      [-204, -205, 66],
      [-138, -250, 62],
      [-74, -281, 52],
      [-5, -268, 55],
      [56, -294, 53],
      [119, -246, 77],
      [182, -230, 72],
      [-204, -127, 65],
      [-149, -169, 68],
      [-66, -174, 57],
      [18, -208, 77],
      [98, -192, 58],
      [187, -199, 56],
      [-178, -72, 60],
      [-91, -90, 55],
    ];
    clouds.forEach(([x, y, R], i) => {
      local(x, y, r(-2, 0.5), R / 58, R / 58, () => {
        const hi = i < 7 || i === 12;
        path(
          'M-45 22 C-80 -60 -16 -75 35 -54 Q69 -42 57 -7 C52 39 5 53 -20 30 Q-35 79 -45 22Z',
          sun(50, 6, 105, hi ? '#a35430' : '#4f3133', hi ? '#69323b' : '#2d283b', i > 7 ? '#1d2739' : '#302337'),
        );
        line('M-45 15 Q-73 -58 -6 -61Q59 -65 51 -4', '#241f35', 3.3);
        line('M-26 30Q11 61 42 7 M-28 -29 Q19 -53 27 -21', '#211e33', 2.7);
        line('M-3 -55Q36 -56 51 -29 M28 -53 Q54 -33 47 -1', hi ? '#e38045' : '#874137', 3);
        line('M33 -40 Q58 -14 39 13', hi ? '#ffbe5e' : '#ac5331', 2.7);
      });
    });
    path('M-114 -95Q-49 -122 40 -147Q-14 -87 -46 -88L-44 -20L-32 21 L-54 13Z', '#252539');
    line('M112 -173Q138 -107 210 -128 Q292 -167 248 -250', '#553444', 3);
    line(
      'M239 -258Q272 -190 236 -164 Q218 -154 196 -150 M240 -199Q241 -163 218 -164 M96 -321Q147 -330 186 -295',
      '#ffd57f',
      4.5,
    );
    line('M205 -272 Q307 -255 267 -166 M254 -212Q233 -130 150 -153 M211 -254Q229 -310 173 -315', '#592d37', 2.4);
  }
  function beard(smile) {
    const shape =
      'M-43 -43Q-5 -46 -4 42 Q1 103 74 115 Q119 131 146 107 Q166 88 206 91 L224 108 Q207 125 204 142 Q224 175 211 209 Q199 257 148 247 Q60 244 -25 180 Q-82 120 -64 25Z';
    path(shape, lin(-58, 122, 227, 147, '#172337', '#2e263a', '#582b32', '#723537', '#b5603c'), ink, 3.2);
    line('M-21 92Q54 250 196 220 M74 162Q124 210 196 209', '#783b30', 2.3);
    path(
      'M' +
        (161 - 48 * smile) +
        ' ' +
        (112 - 20 * smile) +
        'Q155 114 189 101 Q226 100 214 137 Q177 151 ' +
        (161 - 48 * smile) +
        ' ' +
        (112 - 20 * smile) +
        'Z',
      '#b35840',
    );
    seed = 784;
    for (let n = 0; n < 70; n++) {
      const x = r(10, 210),
        y = r(152, 223) - max(0, 114 - x) * 0.7;
      if (y < 149 && x > 112) continue;
      line('M' + x + ' ' + y + 'q5 8 10 11', n % 4 ? '#281f32a0' : '#bf5a3daa', 1.65);
    }
    line('M214 148 Q228 199 191 232 M163 244L178 240', '#ed9c59', 4.4);
  }
  function specs() {
    line('M-62 -35Q-41 -46 19 -31L120 -29', ink, 8);
    line('M-62 -38Q-46 -45 27 -33L119 -32', '#e89e57', 2.4);
    local(163, -16, -0.105, 1, 1, () => {
      const lens = 'M-55 -14Q-48 -52 18 -52 Q55 -53 58 -38 Q67 26 40 48 Q4 66 -36 38 Q-57 24 -55 -14Z';
      path(lens, lin(0, -48, -15, 49, '#b9ecff66', '#c3eeff12', '#5bb6ed2b'), ink, 7.5);
      line(lens, '#e5a15b', 3.2);
      line('M-49 -26 Q-39 -54 19 -53 M44 -50 Q59 -48 59 -34 M43 45L29 53', cream, 3.6);
      cut(lens, () => {
        path('M-13 -57 L-48 40 H-32 L6 -61Z M17 -57L-22 46H-15L24 -61Z', '#fff9cd56');
        path('M62 -53L35 51H40L65 -33Z', '#fffce95d');
      });
      oval(-54, -23, 8, 5.3, ink);
      dot(-54, -23, 2.5, cream);
    });
  }
  function person(m, t, v) {
    const look = smooth(m ? 92.5 : 92.2, 92.8, t),
      smile = smooth(m ? 92.89 : 92.8, m ? 93.62 : 93.44, t);
    const breathe = sin(t * 2.28 + (m ? 2.78 : 0));
    const offset = m ? -1 : 1;
    const gaze = v ? (m ? -0.19 : 0.163) : m ? -0.018 : -0.05;
    const tilt = mix(m ? 0.231 : v ? 0.331 : 0.255, gaze, look) - smile * 0.029;
    local(0, 2.5 * breathe + 3 * smile, 0, 1, 1, () => {
      g.drawImage(sweaters[+m], -595, -381, 1010, 1280);
      local(-57, 63 + 10 * (1 - look) + 2 * breathe, tilt, 1, 1, () => {
        g.translate(57, -63);
        g.drawImage(faces[+m], -249, -300, 550, 607);
        if (m) beard(smile);
        g.drawImage(toppers[+m], -299, -364, 610, 568);
        ear(m);
        eye(m, t, look, smile, v);
        smileLine(m, smile);
        if (m) g.drawImage(glasses, -74, -112, 320, 200);
        if (!m) {
          line('M-167 -80Q-187 46 -88 86 M-150 -110Q-208 43 -122 150Q-91 185 -145 221', '#372438', 2.6);
          line('M-203 -39Q-141 32 -114 37', '#77413d', 2);
        }
        blend('screen', () => g.drawImage(headLight, -68, -380, 489, 694));
      });
    });
  }

  function phoneShape(m, t, x, y, d) {
    local(x, y, 0, 1, 1, () => {
      const shell = 'M-70 0H76 Q104 0 103 28 L101 384Q101 413 72 414L-72 415Q-104 415 -104 393V27Q-104 0 -70 0Z';
      path(shell, '#122035', '#131c35', 5);
      line('M101 133V39 Q101 -1 70 -1H-66', '#b5cdd0', 4);
      const display = 'M-83 33Q-85 19 -64 19H69 Q84 20 84 39V379Q84 397 70 397H-69 Q-85 398 -84 380Z';
      path(display, lin(0, 0, 0, 383, '#fff6db', '#f7bb7f'), ink, 2);
      cut(display, () => {
        cup(0, 103, 0.68);
        for (let j = 0; j < 3; j++) {
          dot(-54, j * 40 + 193, 7, '#0f6480');
          box(-31, j * 40 + 188, j === 1 ? 58 : 95, 9, '#3d5574');
        }
        path('M-83 30L60 12L-96 270Z', '#ffffff46');
      });
      box(-24, 7, 48, 5, '#6a7892');
    });
  }
  function phone(m, t, x, y, d) {
    local(x, y + 25 * smooth(92.24, 92.96, t), 0.225 + 0.035 * sin(2 * t), d * 0.8, d, () =>
      g.drawImage(phones, -122, -12, 242, 442),
    );
  }
  function picture(m, t) {
    let v = vertical,
      amount = smooth(91.4, 94.65, t),
      rise = smooth(91.4, 92.43, t);
    const x = v ? (m ? W : 0) : m ? W : 0,
      y = v ? (m ? 982 : 0) : 0;
    const margin = v ? 960 : 958;
    const w = v ? W : 958;
    const delta = v ? -42 : 0;
    layer(() => {
      if (m) {
        g.translate(x, y);
        g.scale(-1, 1);
      }
      g.beginPath();
      g.rect(0, 0, w, v ? 959 : 1080);
      g.clip();
      const atY = v ? (m ? 274 : 484) : 363;
      const pan = v ? 70 * (1 - rise) : 0;
      const pz = v ? 1 : 1 + amount * 0.064;
      local(w * 0.5, atY + delta - pan, 0, pz, pz, () => {
        g.translate(-w * 0.5, -atY - delta);
        g.drawImage(sets[+m], -66 - 11 * amount, -60 + pan * 0.3, 1230, 1280);
        seed = m ? 147 : 45;
        for (let i = 0; i < 47; i++)
          dot(
            r(105, w - 4) + 17 * cos(t * 0.91 + i),
            r(0, v ? 850 : 892) + 8 * sin(t + i),
            r(0.85, 4.4),
            i % 3 ? '#fff5c88e' : '#ffe87ddd',
          );
        const faceX = v ? (m ? 254 : 222) : m ? 381 : 401;
        const faceY = v ? (m ? 367 : 563) : 389;
        const size = v ? (m ? 1.033 : 1.037) : 1.124;
        local(faceX, faceY, 0, size, size, () => person(m, t, v));
        if (v) phone(m, t, m ? 738 : 748, m ? 485 : 692, 0.99);
        else phone(m, t, 792, 620, 0.999);
        blend('screen', () => g.drawImage(windowLight[+m], w - 642, 0, 642, 742));
        g.drawImage(leaves[+m], 4 * sin(t), 3 * cos(t * 0.7), w, 1080);
      });
    });
  }
  const start = (v = false, s = 1) => {
    vertical = v;
    W = v ? 1080 : 1920;
    H = v ? 1920 : 1080;
    scale = s;
    screen = canvas(W * s, H * s);
    g = screen.getContext('2d', { alpha: false, willReadFrequently: true });
    g.scale(s, s);
    g.lineJoin = g.lineCap = 'round';
    grain = texture();
    const both = (fn) => [fn(false), fn(true)];
    sets = both((m) => {
      const art = setting(m);
      return board(1230, 1280, () => blur(4.5, () => g.drawImage(art, 0, 0, 1230, 1280)));
    });
    sweaters = both((m) =>
      board(1010, 1280, () => {
        g.translate(595, 381);
        if (!m) topKnot(92.64);
        torso(m);
      }),
    );
    faces = both((m) =>
      board(550, 607, () => {
        g.translate(249, 300);
        skin(m, 0.44);
      }),
    );
    glasses = board(320, 200, () => {
      g.translate(74, 112);
      specs();
    });
    toppers = both((m) =>
      board(610, 568, () => {
        g.translate(299, 364);
        if (m) curls();
        else bob(92.64);
      }),
    );
    phones = board(242, 442, () => phoneShape(false, 0, 122, 12, 1));
    const w = v ? 1080 : 958;
    headLight = board(489, 694, () => {
      g.translate(68, 380);
      blend('screen', () => {
        halo(183, -211, 212, 224, '#ff9c304f');
        halo(239, -7, 121, 255, '#ffd6443b');
        halo(108, 76, 92, 86, '#ee76391b');
      });
    });
    windowLight = both((m) =>
      board(642, 742, () => {
        g.translate(642 - w, 0);
        blend('screen', () => {
          halo(w - 114, m ? 224 : 145, 400, 435, '#ffc55e69');
          halo(w, 373, 213, 182, '#fff1af94');
        });
      }),
    );
    frontier = board(W, H, () => {
      for (let i = 0; i < 2; i++)
        local(i ? W : 0, i && v ? 982 : 0, 0, i ? -1 : 1, 1, () => {
          box(0, 0, w, 1080, lin(0, 0, w, 0, '#00143944', '#00143900', '#ffab4313'));
        });
      seal(v);
      box(
        0,
        0,
        W,
        H,
        v
          ? lin(
              0,
              0,
              0,
              1920,
              [0, '#091830f7'],
              [0.097, '#071833dc'],
              [0.134, '#0b1a35bf'],
              [0.24, '#09183000'],
              [0.74, '#09183000'],
              [0.86, '#08162cdd'],
              [1, '#091830'],
            )
          : lin(0, 632, 0, 1080, '#0a1c3300', '#0b1732d6', '#091830'),
      );
    });
    leaves = both((m) => {
      const leaf = board(w, 1080, () => {
        sprig(w - 24, 1024 + (m ? -34 : 20), 1.28 + (m ? 0.18 : 0), -0.09);
        sprig(w + 89, 1085, 2.1, 0.45);
        sprig(-26, 1010, 1.62, 0.34);
        if (v || m) sprig(w + 34, 72, 1.56, -2.15);
      });
      return board(w, 1080, () => blur(7, () => g.drawImage(leaf, 0, 0, w, 1080)));
    });
  };
  const draw = (t) => {
    const v = vertical;
    box(0, 0, W, H, navy);
    picture(false, t);
    picture(true, t);
    shared(t, v);

    alpha(0.427, () => blend('overlay', () => box(0, 0, W, H, g.createPattern(grain, 'repeat'))));
    return screen;
  };
  return { start, draw };
}
