// The first pour · scene 10, shot 2. One clock, two compositions.
// All props and scenery are cut from the paths below. Time is absolute film time in seconds.
export default function create() {
  let screen, g, W, H, scale, vertical, background, surface, grain, front, pile, T;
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
  function grove() {
    seed = 801;
    const floor = T.table;
    box(0, 0, W, H, lin(0, 0, 0, floor, '#62bec5', '#adcfc2', '#ffe097', '#e3bc62'));
    const sx = W * 0.41,
      sy = floor * 0.18;
    halo(sx, sy, W * 0.7, floor, '#fff2b5fc');
    const hill = (y, size, color, waves) => {
      const pts = [[0, floor + 16]];
      for (let i = -10; i < W + 20; i += 6)
        pts.push([i, y + size * (sin(i * 0.005 + waves) + 0.37 * sin(i * 0.009 + waves)) + r(-2, 2)]);
      pts.push([W + 30, floor + 16]);
      path(polygon(pts), color);
    };
    hill(floor * 0.47, 36, '#98b38c', 0.3);
    hill(floor * 0.59, 42, '#559388', 4);
    hill(floor * 0.73, 29, '#185b68', 0);
    hill(floor * 0.88, 35, '#88a74f', 0.4);
    for (let i = 0; i < 420; i++) {
      const x = r(-40, W + 40),
        y = r(floor * 0.31, floor * 0.83) + 65 * sin(x * 0.009),
        d = r(10, 65);
      if (y < floor * 0.37 && i % 3) continue;
      dot(x, y, d, ['#448276', '#96aa5b', '#235e5a', '#bed071', '#88ac66', '#5f9669'][Math.floor(rnd() * 6)]);
    }
    for (let i = 0; i < 165; i++) {
      const x = r(0, W),
        y = r(0, floor * 0.91);
      dot(x, y, r(4, 35), ['#ffffcc3f', '#ffffc346', '#ffefb627', '#fff5bb2b'][i % 4]);
    }
    const tree = W * 0.86;
    path(
      'M' +
        (tree + 130) +
        ' -70 q-110 165 -133 ' +
        floor * 0.53 +
        ' l-150 -148 -22 -112 -16 133 183 228 -37 ' +
        floor * 0.63 +
        ' 94 0 15 -435 175 -268 -181 204 140 -516Z',
      '#315d55',
    );
    for (let k = 0; k < 7; k++)
      canopy(W + r(-290, 130), r(-45, floor * 0.21), r(193, 405), r(1.28, 4.06), [
        '#144550',
        '#246355',
        '#428351',
      ]);
    for (let i = 0; i < 170; i++) {
      const x = r(W * 0.67, W + 80),
        y = r(-40, floor * 0.55) - abs(x - W * 0.85) * 0.42;
      dot(x, y, r(15, 74), ['#4e955b', '#1d6b58', '#1f5760', '#0b495b', '#42865a'][i % 5]);
    }
    hill(floor * 0.86, 19, lin(0, 0.88 * floor, 0, floor, '#dacf70', '#9ea74d'), 0);
    for (let i = 0; i < 82; i++) {
      const x = r(0, W),
        y = floor - r(0, 88);
      line('M' + x + ' ' + (floor + 20) + 'q-3 -8 25 ' + (y - floor - 20), i % 2 ? '#91a64e' : '#ccca63', 5);
      if (rnd() < 0.3) {
        dot(x + 25, y, 8, '#fff3cb');
        dot(x + 25, y, 4, '#f9a33f');
      }
    }
    halo(sx, sy, W * 0.58, floor * 0.91, '#ffe398ec');
    halo(sx, sy, W * 0.29, W * 0.36, '#ffffe3f2');
    for (let i = 0; i < 45; i++) {
      const rx = r(4, 44),
        x = r(W * 0.44, W),
        y = r(-20, floor);
      dot(x, y, rx, ['#ffffcc63', '#f1ffd72d', '#ffffca58', '#f9cf635f'][i % 4]);
    }
  }
  function table() {
    const y = T.table;
    box(-15, y, W + 30, H - y + 20, lin(200, y, 300, H, '#edab62', '#efb16b', '#d88a50', '#a34539'));
    for (let j = 0; j < 6; j++) {
      const ny = y + (vertical ? 130 : 92) * j ** 1.2;
      const d = 'M-10 ' + ny + ' l' + (W + 40) + ' ' + (-32 + j * 9);
      line(d, '#6f333a', 7);
      line('M-10 ' + (ny + 4) + ' l' + (W + 40) + ' ' + (-32 + j * 9), '#ffc479', 3);
    }
    seed = 32;
    for (let i = 0; i < 780; i++) {
      const x = r(-100, W),
        v = r(y, H),
        w = r(8, 450);
      line(
        'M' + x + ' ' + v + 'q' + w / 2 + ' ' + r(-4, 5) + ' ' + w + ' ' + r(-7, 4),
        i % 2 ? '#fff1b830' : '#80363c29',
        r(0.65, 2),
      );
    }
    // Woven gingham picnic cloth. Its receding checks follow the tabletop.
    local(vertical ? 452 : 896, y - 78, -0.105, 1, 1, () => {
      const w = 2250,
        h = 1350;
      const edge = 'M6 0 L' + w + ' 0 ' + w + ' ' + h + ' -900 ' + h + 'Z';
      cut(edge, () => {
        box(-980, -2, 3310, h + 4, lin(50, 20, 490, h, '#f1f7fd', '#c1d9f8', '#6580bc'));
        for (let i = -15; i < 26; i++) {
          const x = 110 * i;
          path('M' + x + ' 0 l57 0 ' + (i * 3.1 + 240) + ' ' + h + ' -87 0Z', '#336ac1ad');
          for (let j = 0; j < 6; j++) line('M' + (x + 6 * j) + ' 0l' + (i * 3.1 + 238) + ' ' + h, '#1634814a', 1);
        }
        for (let i = 0; i < 19; i++) {
          const ny = i * 42 + i * i * 2.9;
          box(-1020, ny, 3430, 23 + i * 3.1, '#164da3aa');
        }
        for (let i = 0; i < 550; i++) box(-980, i * 2.5, 3340, 0.68, i % 2 ? '#e0f1ff45' : '#08205122');
        box(-1020, 0, 3400, h, lin(0, 0, -10, 540, '#ffe8b169', '#fce2c51a', '#162e7118'));
        for (let i = 0; i < 14; i++) {
          const x = r(-730, 2200),
            v = r(0, 1150);
          local(x, v, r(-PI, PI), 1, 1, () => {
            halo(0, 0, r(170, 620), r(22, 72), '#64194372');
            halo(0, -43, 244, 19, '#ffecb887');
          });
        }
      });
      line('M7 0L-896 1350', '#ffd4ae', 9);
      line('M16 0L-887 1350', '#9f3943', 3);
    });
  }
  function lemon(x, y, s, tilt, a) {
    local(x, y, a, s, s * tilt, () => {
      oval(-3, 15, 109, 109, '#e48621', '#67422d', 2);
      dot(0, 0, 109, '#ffca32', '#884531', 2);
      dot(0, 0, 99, '#fff8c8');
      for (let i = 0; i < 10; i++)
        local(0, 0, (tau * i) / 10, 1, 1, () => {
          const sl = 'M8 2 Q55 0 90 3 Q97 18 77 51 Q39 34 8 6Z';
          path(sl, i % 2 ? '#fac126' : '#ffcc37');
          for (let j = 0; j < 9; j++)
            local(0, 0, 0.061 * j, 1, 1, () =>
              line('M' + r(20, 44) + ' 5 L' + r(62, 90) + ' 4', j % 3 ? '#ffec8980' : '#fff8c4bb', r(1, 4)),
            );
          if (i % 3 === 1) oval(48, 16, 9, 4, '#fffae0', null, 1, 0.35);
        });
      dot(0, 0, 12, '#fffce1');
      line('M-100 -10Q-86 -98 -9 -100', '#fff3a3', 6);
    });
  }
  function ice(x, y, s, a) {
    local(x, y, a, s, s, () => {
      path('M-74 -42 L-8 -75 70 -46 61 29 4 69 -65 37 Z', '#dcf7eded', '#769594', 2);
      path('M-74 -42 L4 -18 3 67 -65 37Z', '#8bc0cdaf');
      path('M4 -17L70 -46 61 29 4 69 Z', '#5da7b695');
      path('M-70 -42L-8 -71 47 -51 -2 -53Z', '#ffffeb');
      line('M-61 -31L4 -17 52 -38 M4 -17L3 50 M-13 -47L25 -46 42 -42', '#fffdeaca', 5);
      line('M-61 5L-36 21 -24 16M27 24L40 13 38 1', '#f4ffde', 3);
    });
  }
  function icebag(x, y, s) {
    local(x, y, -0.09, s, s, () => {
      cast(65, 216, 315, 55, 0, 'b9');
      const bag =
        'M-60 -175 L-125 -254 -76 -246 -40 -269 32 -248 75 -260 43 -166 Q137 -123 177 39 L210 173 164 218 66 227 -122 219 -211 189 -198 106 -208 36 -153 -93Z';
      path(bag, '#b3dbdcce', '#37576a', 4);
      cut(bag, () => {
        box(-250, -200, 550, 455, lin(-210, 0, 180, 20, '#4c95b5', '#d5f1ef', '#85b7ce'));
        for (let i = 0; i < 14; i++) ice(r(-165, 140), r(-100, 210), r(0.56, 1.1), r(-1.5, 1.5));
        path(
          'M-61 -172L-115 -77 -182 22 -171 145 -135 96 -128 -24Z M13 -150L116 -66 145 123 163 -30Z',
          '#efffffad',
        );
        path('M-50 -168L-109 155 -48 -44 42 -143 77 143 155 186 89 -120Z', '#effaff4d');
      });
      line('M-52 -173L43 -171', '#1f537b', 13);
    });
  }
  function napkin(x, y, s) {
    local(x, y, -0.23, s, s * 0.84, () => {
      const p = torn(-215, -126, 458, 312, 3);
      local(6, 10, 0, 1, 1, () => path(p, '#4f263977'));
      path(p, lin(-87, -117, 10, 166, '#fff8d9', '#ffe9bf', '#dbb591'));
      path('M-202 141 L206 -126 246 -120 237 181Z', '#e0ab762d');
      line('M-194 168H221 V-112', '#fff9d891', 4);
      for (let j = 0; j < 4; j++) for (let i = 0; i < 46; i++) dot(-197 + 9 * i, 143 + j * 6, 1.4, '#86644a58');
      local(11, 16, 0.2, 1, 1, () => {
        const drawing =
          'M-82 -65L-55 86Q-5 106 58 80L87 -70 M-82 -68C-85 -103 89 -104 88 -69C82 -40 -76 -32 -82 -68Z';
        line(drawing, '#203557', 4.6);
        for (let j = 0; j < 11; j++) {
          const slope = j * 2.7;
          line(
            'M' + (-52 + slope) + ' ' + (88 + j / 3) + ' l' + (14 + slope * 0.57) + ' ' + (-19 + j * 0.78),
            '#22447181',
            1.55,
          );
        }
        line('M-90 84Q-27 112 51 92M-112 89 Q-19 121 91 84 M-34 -80 Q-9 -86 14 -84', '#2344789a', 2);
        local(2, -3, 0.022, 1, 1, () => line(drawing, '#2a406689', 2));
        for (let i = 0; i < 7; i++) {
          line('M-68 ' + (-30 + 2 * i) + 'Q-13 ' + (-13 + 2 * i) + ' 74 ' + (-30 + 2 * i), '#216bc8b4', 4);
          line('M-65 ' + (5 + 2 * i) + 'Q-9 ' + (34 + 2 * i) + ' 68 ' + (-11 + 2 * i), '#147ed0df', 4);
        }
      });
      fib(p, 0.63);
    });
  }
  function wood() {
    const y = T.table;
    cut('M0 ' + (y - 2) + ' H' + W + 'V' + H + 'H0Z', () => {
      table();
      // botanical shadows on the warm table
      for (let i = 0; i < 15; i++) {
        const x = r(-10, W),
          v = r(y, H);
        cast(x, v, r(70, 350), r(12, 64), -0.39, '42');
      }
      halo(W * 0.52, y + 120, 620, 170, '#fff4968a');
      for (let i = 0; i < 20; i++) {
        const xc = r(245, 860),
          yc = r(y + 21, y + 109);
        halo(xc, yc, r(13, 68), r(1, 10), '#ffe875a3');
      }
      local(W - 10, y + 350, -2.65, 1.12, 1.12, () => {
        alpha(0.2, () => {
          canopy(-70, 87, 318, 0.1, ['#502843', '#492636', '#4d283f']);
        });
      });
    });
  }
  const cupHull = 'M-163 0 Q-151 138 -121 323 C-105 370 101 368 125 324 Q147 157 164 0Z';
  function cup(x, y, s, t, stack = 0, contact = 1) {
    local(x, y, 0, s, s, () => {
      const raised = stack * 20;
      if (contact > 0)
        alpha(contact, () => {
          path('M-116 331 C-31 316 102 301 137 315 L324 380 C373 404 197 423 142 400Z', '#4e21476f');
          cast(98, 351, 301, 58, 0.095, 'ba');
          cast(5, 336, 159, 44, 0.001, 'd6');
        });
      const body = lin(
        -168,
        160,
        156,
        135,
        '#f6c073',
        '#ffecba',
        '#fff9db',
        '#fff8df',
        '#fff0d4',
        '#e5c5ad',
        '#b18a83',
        '#9b6a65',
        '#f0a879',
      );
      path(cupHull, body, '#332b38', 3.1);
      cut(cupHull, () => {
        path('M58 0C40 102 49 276 48 390 H193V0Z', '#98535413');
        path('M120 0L93 336 120 338 156 0Z', '#b8664b25');
        path('M-126 4L-80 371 -52 384 -79 0Z', '#fffff524');
        path('M-170 0Q10 148 174 5L176 -62H-190Z', '#9d4c2934');
        line('M-115 28 Q-91 249 -79 351', '#fffceaa3', 4);
        line('M126 37L95 352', '#734f5035', 2);
        line('M-132 307C-108 345 102 358 134 302', '#b98872ad', 3);
        line('M-132 310C-108 352 113 359 134 305', '#fff9ddc4', 2);
        if (!stack) {
          halo(-62, 303, 233, 65, '#fc98472f');
          halo(-105, 50, 155, 121, '#ffe084aa');
        }
      });
      fib(cupHull, 0.33);
      const rim = 'M-171 0 C-170 -65 165 -68 171 -1 L171 6 C162 76 -168 73 -171 7Z';
      for (let j = 0; j <= stack; j++)
        local(0, -20 * j, 0, 1, 1, () => {
          path(rim, lin(-160, 0, 172, 0, '#ffe3b0', '#ffffee', '#ffc989', '#854847', '#f9be85'), '#463640', 2.7);
          line('M-168 2C-140 60 141 62 169 0', '#fffae2', 6);
        });
      local(0, -raised, 0, 1, 1, () => {
        const bowl = 'M-156 -1C-156 -56 153 -56 157 0C147 57 -157 55 -156 -1Z';
        path(bowl, lin(-131, 5, 130, -39, '#855445', '#b67750', '#f0bc79', '#ffe7a8', '#fff4be'), '#b67a4c', 2);
        if (!stack && t > 101.65) {
          const up = smooth(101.64, 103, t),
            p = clamp((t - 101.68) * 1.3) * clamp((103.18 - t) / 0.18);
          cut(bowl, () => {
            const surface = 45 - 62 * up;
            let top = 'M-160 ' + surface;
            for (let i = -160; i <= 170; i += 10)
              top += 'L' + i + ' ' + (surface + max(0, (i * i) / 1800) + p * 3 * sin(i * 0.09 - t * 24));
            path(top + ' V90H-170Z', lin(0, surface, 0, 44, '#fff088', '#ffca24', '#e68b08'), '#fffcc8', 4);
            for (let i = 0; i < 44; i++) {
              const dx = sin(i * 5.3) * 141,
                v = surface + r(2, 28) + sin(i * 6.7 + t * 21) * 2;
              oval(dx, v, r(1, 6), r(1, 3), '#fffacaab');
            }
          });
        }
        line('M-165 3 C-169 -62 167 -62 164 1', '#fffde0', 6);
        line('M-166 5C-145 55 130 68 168 2', '#fffad5', 5);
        if (!stack) {
          line('M-156 10C-126 38 -72 45 -25 46', '#fffff4', 3.5);
          line('M-141 46Q-84 70 -14 66 M102 56Q152 45 164 29', '#9b593868', 1.2);
        }
      });
    });
  }
  function glass(x, y, ang, s, flow, t) {
    local(x, y, ang, s, s, () => {
      const jug =
        'M0 0 C-18 49 -92 72 -62 131 C-31 195 13 253 18 405 L14 566 C4 680 -483 708 -531 593 C-575 485 -601 311 -531 153 Q-514 108 -552 53 C-583 -12 -419 -55 -267 -58 Q-108 -60 0 0Z';
      path(
        jug,
        lin(-526, 60, 34, 230, '#518397e8', '#b7dfccaa', '#fdfada72', '#c5f0e0aa', '#5d9a918e'),
        '#293745',
        5,
      );
      seed = 805;
      cut(jug, () => {
        // The free surface stays horizontal as the pitcher turns.
        local(0, 0, -ang, 1, 1, () => {
          const water = mix(139, -16, flow);
          const liquid =
            'M-1220 ' +
            water +
            ' Q-845 ' +
            (water - 4) +
            ' -444 ' +
            (water + 3) +
            ' T-38 ' +
            water +
            ' Q-10 ' +
            (water - 11) +
            ' 12 ' +
            water +
            ' L100 960H-1240Z';
          path(
            liquid,
            lin(-724, water, -633, water + 450, '#fff09d', '#ffcf2d', '#f99e10', '#f67709', '#bb4931'),
            '#ffd746',
            5,
          );
          cut(liquid, () => {
            halo(-367, water + 98, 281, 199, '#fff6a09f');
            for (let i = 0; i < 14; i++) oval(r(-764, -21), water + r(6, 29), r(3, 39), r(1, 4), '#fffbe492');
            for (let i = 0; i < 100; i++) {
              const u = r(-767, -50),
                v = water + 24 + ((r(0, 415) + 400 - t * r(1, 3)) % 410);
              dot(u, v, r(0.3, 3.3), '#fff5bccc');
            }
            ice(-181, water + 49, 0.91, 0.25);
            ice(-354, water + 71, 1.08, -0.24);
            ice(-654, water + 60, 1.25, 0.45);
            lemon(vertical ? -293 : -456, water + 90, vertical ? 0.88 : 1.19, 0.89, 0.26);
            lemon(-707, water + 218, 1.35, 0.9, -0.14);
            leaf(-573, water + 178, 122, 75, -1.21, '#42835e', '#77aa50', true);
            leaf(-246, water + 106, 134, 64, -2.55, '#4a9056', '#7ab756', true);
            box(-900, water, 926, 500, lin(-76, water, -245, water + 371, '#ffce1f1c', '#efaf1188', '#e4862188'));
            line(
              'M-621 ' + (water + 9) + 'L-465 ' + (water + 6) + ' M-256 ' + (water + 3) + ' L-61 ' + (water + 4),
              '#fffccd',
              6,
            );
          });
        });
        path(
          'M-184 32 Q-113 67 -117 125 Q-76 191 -77 383L-84 637 -122 657 -71 679 -36 433C-27 207 -116 168 -59 62Z',
          '#fffde730',
        );
        path('M-60 89C-66 214 56 234 22 607 L-22 638 Q6 419 -12 364 Q-6 283 -73 160Z', '#faffc469');
        line('M-44 223 Q13 327 -14 540 M-514 114Q-566 270 -531 419', '#ffffecb0', 9);
        line('M-39 273 Q-4 401 -24 472 M-96 169Q-64 232 -55 290', '#fffff4be', 4);
        line('M-524 579 C-485 670 -30 645 11 576', '#ffffdbc9', 14);
        for (let i = 0; i < 61; i++) {
          const dx = r(-522, -24),
            dy = r(121, 570),
            rad = r(1, 6);
          oval(dx, dy, rad, rad * 1.4, '#aa713332', '#ffffff9d', 1);
          dot(dx - rad * 0.3, dy - rad * 0.5, rad * 0.36, '#ffffdd');
        }
      });
      fib(jug, 0.21);
      if (flow > 0.94)
        alpha((flow - 0.94) / 0.06, () =>
          local(0, 0, -ang, 1, 1, () => {
            const lipLiquid = 'M-98 -16 Q-70 -14 -54 -16 Q-34 -21 -4 -11 L6 14 Q-49 -3 -102 6 Z';
            path(lipLiquid, lin(-44, -12, -44, 14, '#ffe572', '#ffc234', '#f39514'));
            line('M-106 -9 Q-40 -15 -8 -6', '#fff9c2', 4);
          }),
        );
      const lip = 'M-550 54 C-583 -12 -419 -55 -267 -58 Q-108 -60 0 0 C-56 54 -161 92 -314 94 Q-525 97 -550 54Z';
      path(lip, lin(-228, -66, -210, 97, '#33778078', '#5c998969', '#fff7b829'), '#29464c', 3);
      line(
        'M-546 46Q-546 -45 -270 -51 Q-131 -57 -4 1 M-2 0C-67 56 -158 81 -307 87 Q-493 94 -540 52',
        '#fffdec',
        7,
      );
      line('M-63 25Q-147 70 -277 73', '#ffeaad', 5);
      line('M-64 124Q-83 64 -23 18', '#fff8da', 7);
    });
  }
  function ribbon(x, y, X, Y, t) {
    if (t >= 101.48 && t < 102.9)
      alpha(smooth(101.48, 101.55, t) * (1 - smooth(102.84, 102.9, t)), () => {
        const spout =
          'M-224 -15 C-140 -16 -71 -17 -45 -15 Q7 -16 23 4 L14 21 Q-19 -7 -62 2 C-126 6 -165 22 -209 61 C-202 38 -212 2 -224 -15 Z';
        local(x, y, 0, 1, 1, () => {
          path(spout, lin(-228, -10, -69, -9, '#ffcc3600', '#ffcf3aea', '#ffb01b'));
          line('M-223 62C-152 7 -84 -2 -27 6 Q-3 11 5 3', '#306573a3', 7);
          line('M-220 55 C-154 3 -94 -4 -8 4', '#fffbc9', 4.5);
          line('M-122 4 Q-91 -3 -58 -3', '#fffde5', 3);
          line('M-168 -11 C-94 -14 -28 -20 5 -3', '#fffcc7', 4.2);
          line('M-65 0Q-41 -4 -7 11', '#fff396', 2);
        });
      });
    let start = smooth(101.49, 101.56, t),
      finish = clamp((t - 102.84) / 0.155);
    if (start === 0 || finish >= 1) return;
    const bounds = clamp((t - 101.49) / 0.196);
    const centre = (v) => [
      x + (X - x) * (1.41 * v - 0.41 * v * v) + v * 3 * sin(v * 8 - t * 22),
      y + (Y - y) * (0.11 * v + 0.89 * v * v),
    ];
    function strip(k, d, c, edge, w) {
      const a = [],
        b = [];
      for (let i = 0; i < 54; i++) {
        const v = mix(finish, bounds, i / 53),
          [u, z] = centre(v),
          radius = (31 - 18 * sqrt(v) + 1.55 * sin(t * 31 - v * 15)) * start * (0.6 + 0.4 * smooth(0, 0.15, v));
        a.push([u + radius * (d - k), z + radius * (0.67 - 0.66 * v) * (k - d)]);
        b.push([u + radius * (d + k), z - radius * (0.67 - 0.66 * v) * (k + d)]);
      }
      path(polygon(a.concat(b.reverse())), c, edge, w);
    }
    strip(1, 0, lin(x, y, X, Y, '#ffbd23', '#ffbf16', '#fa9213', '#ffca23'), '#ad5e2b90', 1.6);
    strip(0.28, 0.53, '#fff7a0');
    strip(0.13, 0.71, '#ffffe2');
    strip(0.16, -0.65, '#ee7412a3');
    strip(0.09, -0.37, '#ffed68ce');
    if (finish > 0) {
      const [rx, ry] = centre(finish);
      oval(rx, ry, 12, 18, '#ffb71b');
      for (let j = 0; j < 6; j++) {
        const [dx, dy] = centre(finish * (0.5 + j * 0.084));
        oval(dx + sin(j * 4) * 6, dy, 2 + j * 0.92, 4 + j * 1.92, '#ffb51d', '#ffe598', 1, -0.44);
      }
    }
    if (finish === 0) oval(x + 4, y + 2, 21 * start, 12 * start, '#ffc43b');
    const [bx, by] = centre(bounds);
    oval(bx, by, 12 * start, 13 * start, '#ffc533');
    if (finish === 0) line('M' + (x - 25) + ' ' + (y - 9) + ' q35 -4 56 10', '#fffbc8', 4);

    for (let i = 0; i < 24; i++) {
      const q = (t * 3 + i * 0.739) % 1;
      if (q < finish || q > bounds) continue;
      const [u, z] = centre(q);
      oval(u + sin(i * 14) * 9, z, 1.75, 3 + 5 * q, '#fffccba6', null, 0, -0.65 + 0.42 * q);
    }
    if (bounds === 1) {
      const k = clamp((103.08 - t) / 0.13);
      for (let i = 0; i < 24; i++) {
        const a = (i * 0.765 + t * 2.12) % 1,
          sign = i % 2 ? 1 : -1;
        const xx = X + sign * a * (63 + 77 * cos(i) ** 2),
          yy = Y - (40 + 72 * sin(i + 0.7) ** 2) * 4 * a * (1 - a) * k;
        if (i < 7)
          line(
            'M' +
              (X + sign * 4) +
              ' ' +
              Y +
              'q' +
              sign * 18 +
              ' ' +
              -20 * k +
              ' ' +
              sign * (17 + i * 4) +
              ' ' +
              -27 * k,
            '#ffcf37cc',
            8,
          );
        oval(xx, yy, 2.2 + 3 * cos(i) ** 2, 3 + 5 * sin(i) ** 2, '#ffcc4b', '#fff8b4', 1.5, sign * a * 2);
      }
      for (let i = 0; i < 19; i++)
        oval(
          X + sin(i * 7.31) * 55,
          Y - abs(sin(t * 23 + i)) * 16,
          3 + 6 * sin(i) ** 2,
          3 + 7 * cos(i) ** 2,
          i % 2 ? '#ffeb69' : '#fff7b3',
        );
    }
  }
  // The top cup rides in the stack until its base comes clear of the rolled rim.
  function passCup(t) {
    const v = vertical,
      { cupX, cupY, s } = T;
    const { sx, sy, ss } = T,
      drop = 9 * sin(PI * clamp((t - 99) / 0.16)) * Math.exp(-16 * max(0, t - 99));
    const sy0 = sy + drop,
      top = sy0 - 100 * ss;
    const rise = smooth(99.13, 99.56, t),
      out = smooth(99.51, 99.88, t),
      slide = smooth(99.8, 100.39, t);
    const sc = mix(ss, s, out),
      cx = mix(sx, cupX, 0.59 * out + 0.41 * slide),
      air = rise * (1 - out);
    const cy = mix(top - 20 * ss, cupY, out) - air * (v ? 343 : 313);
    const open = smooth(100.39, 100.73, t),
      flee = smooth(100.51, 101.18, t);
    const rock = -0.105 * sin(out * PI) + 0.012 * sin(PI * slide * 2.2) * (1 - slide);
    const contact = smooth(99.76, 99.875, t);
    if (t <= 99.37) cup(sx, sy0, ss, 0, 5);
    else {
      const soft = smooth(99.37, 99.89, t);
      if (soft < 1) cup(sx, sy0, ss, 0, 5);
      alpha(soft, () => g.drawImage(pile, 0, 0, W, H));
    }
    if (air > 0 && contact < 1)
      alpha((1 - contact) * smooth(99.41, 99.7, t), () => cast(cx + 30, cupY + 345 * s, 235, 53, 0.05, 'a9'));
    function pose(fn) {
      local(cx, cy, rock, sc, sc, fn);
    }
    const hero = () => pose(() => cup(0, 0, 1, t, 0, contact));
    if (t < 99.56) {
      local(sx, top, 0, ss, ss, () => {
        cut('M-180 -650H180V0H157 C147 57 -157 55 -156 -1H-180Z', () => {
          local(-sx / ss, -top / ss, 0, 1 / ss, 1 / ss, hero);
        });
        line('M-156 0C-156 55 147 56 157 0', '#885444', 2);
        line('M-164 2C-145 55 130 68 166 2', '#fffad5', 5);
      });
    } else hero();
    if (t < 101.16)
      pose(() => {
        const dy = -71 * open - 206 * flee - 52 * sin(PI * flee);
        const dx = 24 * open + 872 * flee;
        local(dx, dy, -0.23 * flee, 1, 1, () => take(open, air, slide));
      });
  }
  // Interpolate matching hand contours only as the thumb and forefinger loosen.
  function gesture(d, e, q) {
    const numbers = /-?\d+(?:\.\d+)?/g,
      vals = e.match(numbers);
    let i = 0;
    return d.replace(numbers, (n) => mix(+n, +vals[i++], q).toFixed(2));
  }
  function take(q, air, slide) {
    const shift = (a, b) => gesture(a, b, q);
    const edge = '#492d36';
    // Reflected shadow of the thumb on the near side of the cup.
    if (q < 0.84)
      alpha(1 - q * 1.2, () => {
        halo(136, 58, 108, 53, '#6924399b');
        path('M159 19 Q123 35 86 50 Q59 66 76 82 Q92 101 146 80L155 75Z', '#69243957');
      });
    const palm =
      'M369 -135 C324 -128 305 -120 276 -121 C231 -125 204 -121 173 -108 Q142 -94 130 -65 L149 -18 Q166 -14 166 5 Q182 56 227 41 C255 35 271 15 292 11 L382 -2Z';
    path(palm, lin(221, -116, 257, 53, '#ffe0a2', '#f8b278', '#df754c', '#a54843'), edge, 3);
    const innermost = shift(
      'M234 -70 Q211 -28 191 -18 Q163 -9 158 -27 Q150 -48 184 -69 L205 -80Z',
      'M232 -64 Q210 -12 191 1 Q162 10 150 -1 Q141 -17 176 -40 L205 -80Z',
    );
    path(innermost, lin(175, -68, 164, -18, '#fcab75', '#db7655', '#ab453b'));
    line(shift('M199 -22 Q164 -9 158 -27 Q150 -48 184 -69', 'M198 -6 Q162 10 150 -1 Q141 -17 176 -40'), edge, 2.5);
    line('M177 -40 Q176 -37 183 -34 M184 -44Q181 -41 188 -38', '#72313a83', 1.8);
    const middle = shift(
      'M218 -87 Q195 -88 172 -68 C155 -53 151 -32 137 -19 Q119 1 104 -8 Q92 -19 105 -47 Q129 -104 172 -110Q209 -112 223 -100Z',
      'M218 -87 Q197 -78 177 -50 C162 -32 145 -13 123 -6 Q97 2 88 -14 Q83 -31 100 -39 Q130 -76 165 -106Q199 -116 223 -100Z',
    );
    path(middle, lin(132, -95, 161, -2, '#f9b878', '#cf6146', '#a7423a'), edge, 2.6);
    const index = shift(
      'M236 -91 Q197 -62 174 -71 C157 -65 149 -57 136 -43 L105 16 Q87 45 70 30 C57 16 64 -8 74 -33 L108 -84 Q117 -97 138 -104 L188 -121Q210 -127 230 -121 L281 -110Z',
      'M236 -91 Q199 -62 180 -67 C162 -65 151 -58 126 -49 L60 -24 Q32 -14 24 -31 C17 -45 32 -59 56 -69 L109 -93 Q134 -108 149 -110 L190 -122Q210 -127 230 -121 L281 -110Z',
    );
    path(index, lin(165, -117, 179, -7, '#ffe5ae', '#ffb377', '#e47749', '#c25a42'));
    line(
      shift(
        'M275 -121 Q240 -124 221 -124 Q203 -126 184 -120 L138 -104 Q117 -97 108 -84 L74 -33 C64 -8 57 16 70 30 Q87 45 105 16 L136 -43 C149 -57 157 -65 174 -71',
        'M275 -121 Q240 -124 221 -124 Q203 -126 190 -122 L149 -110 Q134 -108 109 -93 L56 -69 C32 -59 17 -45 24 -31 Q32 -14 60 -24 L126 -49 C151 -58 162 -65 180 -67',
      ),
      edge,
      3.1,
    );
    cut(index, () => {
      path(
        shift('M60 -15 Q124 -92 143 -96 L212 -133 L92 -128Z', 'M19 -29 Q109 -85 154 -101 L212 -133 L92 -128Z'),
        '#ffe2a974',
      );
      line(
        shift('M69 -7Q69 -35 112 -85Q124 -100 161 -108', 'M30 -43Q49 -72 112 -89Q133 -101 161 -108'),
        '#fff2bd',
        3.4,
      );
      line(
        shift(
          'M107 -73Q114 -78 123 -77 M112 -68Q117 -72 122 -71',
          'M109 -89Q115 -88 118 -80 M110 -85Q114 -83 115 -81',
        ),
        '#a947358f',
        1.85,
      );
      line(shift('M84 -31L94 -30 M81 -26L89 -25', 'M74 -63L80 -58 M72 -60L77 -56'), '#b957387f', 1.7);
    });
    fib(index, 0.26);
    // The thumb rolls off the rim. It remains attached at the thenar pad.
    const thumb = shift(
      'M283 -82 Q242 -70 209 -44 C186 -25 173 -11 145 -1 Q119 9 88 17 C61 24 49 43 63 60 Q75 76 106 71 L160 62 Q181 60 204 56 C248 50 258 26 299 10 L355 -4 L342 -91Z',
      'M283 -82 Q242 -70 212 -52 C183 -35 166 -4 141 16 Q124 29 89 49 C64 61 57 83 75 94 Q92 105 118 92 L166 73 Q189 65 210 57 C248 50 258 26 299 10 L355 -4 L342 -91Z',
    );
    path(thumb, lin(147, -28, 173, 91, '#f4a26a', '#ffc28a', '#ed9061', '#ad4d43'));
    line(
      shift(
        'M208 -44 C186 -25 173 -11 145 -1 Q119 9 88 17 C61 24 49 43 63 60 Q75 76 106 71 L160 62 Q181 60 204 56 C248 50 258 26 299 10 L355 -4',
        'M212 -52 C183 -35 166 -4 141 16 Q124 29 89 49 C64 61 57 83 75 94 Q92 105 118 92 L166 73 Q189 65 210 57 C248 50 258 26 299 10 L355 -4',
      ),
      edge,
      3.2,
    );
    cut(thumb, () => {
      path(
        shift(
          'M53 47 Q60 78 125 59 Q147 50 179 53 Q213 55 247 35 L204 86 L77 89Z',
          'M60 67 Q75 116 133 71 Q153 58 183 55 Q213 55 247 35 L204 86 L77 119Z',
        ),
        '#98373865',
      );
      line(shift('M62 40 Q71 25 99 20 L135 9', 'M71 73 Q76 60 98 50 L135 27'), '#ffe8b9', 3.4);
      line(
        shift('M149 14 Q156 18 158 27 M156 12 Q160 14 162 19', 'M141 30 Q149 30 154 40 M146 26 Q151 27 156 32'),
        '#984338a8',
        2,
      );
      local(86 + 9 * q, 42 + 30 * q, -0.26 - 0.19 * q, 1, 1, () => {
        path(
          'M-17 -6 Q-6 -16 14 -13 Q23 -11 23 0 Q21 14 5 14 Q-9 15 -17 10Q-22 1 -17 -6Z',
          lin(1, -12, 1, 12, '#fff6d2', '#f9b494'),
          '#b75b4cbc',
          1.8,
        );
        line('M-15 -4 Q-8 -10 5 -10', '#fff4d4', 3.6);
      });
    });
    fib(thumb, 0.3);
    line('M208 -43 Q225 -59 233 -58 M246 4Q257 8 266 4', '#96373391', 2.3);
    local(vertical ? 271 : 288, -56, -0.2 + 0.11 * air - 0.058 * slide, 0.96, 0.96, mustard);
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
  function support(x, y, a, s, t, over) {
    // Register the palm to a point on the curving underside of the jug.
    const v = vertical,
      axis = v ? 343 : 566,
      k = v ? 0.82 : 0.97;
    const u = x + s * (13 * cos(a) - axis * sin(a)),
      w = y + s * (13 * sin(a) + axis * cos(a));
    local(u, w, a - 0.86, k, k, () =>
      local(v ? -18 : -65, v ? -54 : -32, v ? -0.52 : -0.038, 1, 1, () => {
        const edge = '#382432';
        if (!over) {
          const forearm =
            'M-244 -55 Q-249 -58 -245 -55 C-224 -44 -195 -47 -154 -70 L-106 53 C-173 78 -195 105 -255 111 L-250 109Z';
          path(forearm, lin(-210, -71, -197, 117, '#f3ac66', '#cf7342', '#974235', '#562736'), edge, 3.2);
          const far =
            'M-74 71 Q19 54 33 -8 L35 -25 Q54 -78 103 -106 Q125 -115 127 -97 Q131 -72 100 -50 L70 5 Q54 55 -19 99Z';
          path(far, lin(62, -91, 92, 24, '#eca25e', '#b85838', '#742d32'), edge, 3.1);
          line('M83 -92 Q110 -114 120 -103', '#ffe29b', 3.1);
          const middle =
            'M-18 71 Q23 36 50 -11 L92 -57 Q126 -86 142 -71 Q154 -57 129 -34 L97 -4 Q79 43 38 65 L11 88Z';
          path(middle, lin(93, -66, 128, -19, '#f2ac69', '#b45337', '#792f34'), edge, 3.2);
          line('M106 -64 Q124 -78 136 -71', '#ffcb8c', 3.4);
          line('M88 -32 Q91 -36 96 -35 M83 -28L87 -29', '#6a24338c', 2.2);
          const ring = 'M-31 92 Q21 57 61 19 Q89 -22 124 -34 C146 -44 158 -21 140 -3 L108 25 Q85 61 59 75 L22 93Z';
          path(ring, lin(115, -27, 124, 24, '#e39351', '#a84a32', '#772b33'), edge, 3.2);
          line('M110 -23 Q132 -40 140 -29', '#ffd787', 3.5);
          line('M105 -7 Q111 -10 115 -6 M96 -5L101 -7', '#68272e8c', 2.1);
        } else {
          halo(-72, -39, 150, 170, '#9a432b74');
        }
        const palm =
          'M-276 -48 C-220 -35 -183 -56 -158 -69 Q-151 -81 -130 -90 Q-87 -97 -66 -62 Q-26 -11 -24 32 C-2 37 6 38 24 38 Q58 33 87 24 C115 -1 146 7 124 36 Q101 61 81 75 Q60 92 29 104 Q-11 122 -74 127 Q-125 132 -168 119 Q-199 107 -231 111 L-275 114Z';
        path(palm, lin(-106, -83, -63, 132, '#e48a4f', '#e79458', '#c3613b', '#9c4135', '#702837'));
        line(
          'M-276 -48 C-220 -35 -183 -56 -158 -69 M-24 32 C-2 37 6 38 24 38 Q58 33 87 24 C115 -1 146 7 124 36 Q101 61 81 75 Q60 92 29 104 Q-11 122 -74 127 Q-125 132 -168 119 Q-199 107 -231 111 L-275 114',
          edge,
          3.25,
        );
        cut(palm, () => {
          path('M-237 111 Q-139 89 -90 108 Q-25 117 44 83 L115 42 L77 112 -94 152Z', '#64203258');
          path('M-217 -34Q-166 -46 -145 -72 L-81 -20 Q-133 -41 -140 -20 Q-163 -10 -194 0Z', '#f9ac5b7c');
          path('M53 29 Q123 -4 130 22 L110 20 56 45 27 45Z', '#ffce8a9c');
          path('M-35 18Q-15 53 20 61Q-23 61 -45 28Z', '#7230356e');
          line('M-207 -45Q-163 -53 -151 -73 M80 30 Q112 4 124 17', '#ffce8b', 3);
          line('M50 48Q19 73 8 73 M73 42 Q77 38 80 39 M-178 75Q-168 90 -149 94', '#6323329f', 2.2);
          line('M-164 77 Q-159 86 -145 88', '#ffb4656e', 2.8);
        });
        fib(palm, 0.36);
        if (!over) return;
        const thumb =
          'M-184 -55 Q-153 -63 -136 -99 L-107 -148 Q-96 -166 -72 -173 Q-51 -176 -48 -158 Q-45 -138 -63 -118 L-72 -91 C-76 -74 -65 -55 -49 -34 Q-15 -5 -24 32 Q-32 63 -58 69 C-117 65 -143 13 -159 -3Z';
        path(thumb, lin(-129, -138, -34, 28, '#e58c51', '#e69251', '#c1643e', '#a04537', '#a84c35'));
        line(
          'M-184 -55 Q-153 -63 -136 -99 L-107 -148 Q-96 -166 -72 -173 Q-51 -176 -48 -158 Q-45 -138 -63 -118 L-72 -91 C-76 -74 -65 -55 -49 -34 Q-15 -5 -24 32 Q-26 43 -35 49',
          edge,
          3.2,
        );
        cut(thumb, () => {
          path('M-164 -20 Q-124 -48 -115 -78 Q-105 -109 -74 -157 L-85 -198 -201 -97Z', '#ffbe7389');
          path('M-64 -138 Q-89 -101 -85 -77 Q-77 -47 -56 -29 Q-20 4 -23 28 L-7 39 -8 -177Z', '#80303574');
          line('M-158 -72 Q-130 -107 -112 -134 Q-98 -161 -75 -167', '#ffe69a', 3.8);
          line(
            'M-121 -98Q-112 -105 -102 -102 M-112 -96Q-103 -99 -98 -96 M-108 -34Q-92 -36 -84 -30',
            '#743032a9',
            2.2,
          );
          path(
            'M-91 -138 Q-84 -151 -69 -159 Q-53 -157 -55 -146 Q-60 -131 -72 -125 Q-87 -122 -91 -138Z',
            lin(-83, -152, -64, -129, '#ffd89c', '#e08e70'),
            '#87383b9e',
            2.1,
          );
          line('M-85 -139 Q-79 -149 -69 -153', '#ffefb9', 2.2);
        });
        fib(thumb, 0.4);
        line('M-208 -45Q-153 -57 -133 -103', '#f5b0667f', 3);
        local(-206, 34, 0.07 - (a - 0.86) * 0.62, 1, 1, green);
      }),
    );
  }
  function green() {
    const edge = '#193242';
    const shirt = 'M-80 -103Q-174 -118 -232 -131L-726 -156 L-734 122 L-196 125 Q-110 117 -76 87Z';
    path(shirt, lin(-174, -110, -198, 120, '#91bf70', '#398166', '#14585a', '#16344b'), edge, 3.6);
    cut(shirt, () => {
      path('M-315 -96 L-110 -10 -156 -48 -99 -111Z', '#a4dd7a7e');
      path('M-407 97 L-126 -14 -82 76 -234 135Z', '#0a2d464f');
    });
    const outside =
      'M-74 -119 Q-115 -134 -130 -103 C-154 -69 -158 32 -144 75 Q-130 120 -97 124 L-44 116 Q-64 -8 -74 -119Z';
    path(outside, lin(-115, -109, -127, 118, '#d3e986', '#65ac6b', '#2b7661', '#123449'), edge, 3.2);
    line('M-135 -80 Q-131 -116 -102 -119', '#e6ef94', 4);
    const fold =
      'M-31 -124 Q5 -127 11 -97 C32 -26 31 53 16 96 Q9 117 -16 125 L-79 119 Q-104 110 -112 86 C-127 30 -122 -69 -101 -106 Q-87 -136 -31 -124Z';
    path(
      fold,
      lin(-48, -125, -67, 125, '#d7e990', '#81bc6a', '#418c68', '#266763', '#184655', '#132e48'),
      edge,
      3.5,
    );
    cut(fold, () => {
      path('M-129 -34 Q-66 -94 15 -70 L25 -119 -78 -158Z', '#def49540');
      path('M-132 40 Q-26 29 38 70 L30 116 -95 131 -58 89Z', '#112d483c');
      path('M-34 -130Q1 -28 -10 26 Q-23 74 -45 111 L-26 127 Q23 47 9 -43 L-19 -129Z', '#17505956');
      line('M-106 -93Q-81 -132 -23 -118 M-94 -98Q-55 -108 -18 -103', '#e7f5a2', 4);
      line('M-19 -107 Q18 -38 0 70 Q-5 108 -27 115 M-109 59 Q-98 105 -81 104', '#0e334c86', 2.8);
      for (let i = 0; i < 20; i++) {
        const y = -98 + i * 10,
          x = -14 + 14 * (1 - (y / 103) ** 2);
        line('M' + x + ' ' + y + ' l' + -y * 0.026 + ' 4', '#edfdb053', 1.9);
      }
    });
    fib(fold, 0.68);
  }

  function sparkle(x, y, amp, a) {
    local(x, y, a, amp, amp, () => {
      blend('screen', () => halo(0, 0, 59, 59, '#ffdb769b'));
      path('M0 -24Q1 -3 16 0Q1 1 0 23Q-1 1 -16 0Q-1 -2 0 -24Z', '#fffde4');
    });
  }
  function vignette() {
    const v = vertical;
    const x = T.cupX,
      y = T.cupY;
    if (v) {
      napkin(232, 1500, 0.96);
      lemon(15, 1480, 1.15, 0.66, -0.19);
      leaf(109, 1492, 140, 63, -2.44, '#19565b', '#337765', true);
    } else {
      napkin(544, 786, 0.96);
      lemon(260, 820, 1.24, 0.59, -0.06);
      leaf(315, 826, 174, 90, 2.5, '#1e644f', '#74a847', true);
      leaf(265, 830, 157, 86, 0.16, '#206a52', '#72964b', true);
    }
  }
  function base() {
    const trees = baked(grove);
    const back = baked(() => {
      g.drawImage(trees, -16, -16, W + 32, H + 32);
      blur(8, () => g.drawImage(trees, -42, -42, W + 84, H + 84));
      wood();
    });
    const iceb = baked(() => {
      seed = 8;
      icebag(vertical ? 116 : 1841, vertical ? 1028 : 542, vertical ? 0.99 : 0.755);
    });
    return baked(() => {
      g.drawImage(back, 0, 0, W, H);
      blur(4, () => g.drawImage(iceb, 0, 0, W, H));
      vignette();
    });
  }
  const start = (v, density) => {
    vertical = v;
    W = v ? 1080 : 1920;
    H = v ? 1920 : 1080;
    scale = density;
    screen = canvas(Math.round(W * scale), Math.round(H * scale));
    g = screen.getContext('2d', { alpha: false });
    T = v
      ? { table: 1133, cupX: 534, cupY: 1001, s: 1.23, x: 479, y: 545, jar: 1.095 }
      : { table: 616, cupX: 1172, cupY: 482, s: 1.03, x: 1018, y: 219, jar: 1.32 };
    g.scale(scale, scale);
    g.lineJoin = 'round';
    g.lineCap = 'round';
    grain = texture();
    background = base();
    T.sx = v ? 914 : 1592;
    T.sy = v ? 982 : 488;
    T.ss = 0.81;
    const high = baked(() => cup(T.sx, T.sy, T.ss, 0, 5));
    pile = baked(() => blur(1.95, () => g.drawImage(high, 0, 0, W, H)));
    front = baked(() => {
      seed = 1908;
      canopy(W + 218, vertical ? 36 : -106, vertical ? 402 : 305, 2.83, ['#0a3944', '#156058', '#72a661']);
      canopy(W + 95, H + 111, vertical ? 333 : 412, -2.55, ['#0b3042', '#1d4e4c', '#376852']);
      canopy(-70, H + 48, vertical ? 224 : 321, -0.41, ['#122e43', '#296056', '#54884a']);
    });
  };
  const draw = (t) => {
    seed = 247;
    const v = vertical,
      { cupX, cupY, s, jar, x, y } = T;
    const tilt = smooth(100.51, 101.54, t) - smooth(102.84, 103.59, t) * 0.79;
    const flow = smooth(100.99, 101.51, t) - smooth(102.88, 103.27, t);
    const tiltAngle = 0.59 + tilt * 0.425 + smooth(101.55, 102.85, t) * 0.042;
    const jx = x - (v ? 50 : 195) * (1 - tilt),
      jy = y - (v ? 96 : 174) * (1 - tilt) + 3 * sin(t * 4);
    const lift = v ? 1 - smooth(99.46, 100.28, t) : 0;
    g.save();
    g.translate(-W * 0.042 * lift, -H * 0.011 * lift);
    g.scale(1 + 0.072 * lift, 1 + 0.072 * lift);
    g.drawImage(background, 0, 0, W, H);
    for (let i = 0; i < 21; i++) {
      const hx = r(0, W),
        hy = r(20, T.table * 0.93),
        sz = r(10, 43);
      dot(hx, hy, sz, '#ffffdf22');
      oval(hx, hy, sz, sz, null, '#fffcee1f', 2);
    }
    alpha(0.51, () => halo(cupX + 70, cupY + 300, 550, 100, '#ffba4777'));
    for (let i = 0; i < 43; i++) {
      const dx = r(0, W),
        dy = r(0, T.table);
      dot(dx + 22 * sin(t * 0.8 + i * 2), dy + 10 * sin(i + t), r(1.1, 3.4), '#fffcc294');
    }
    cast(135, T.table + 60, 680, 143, 0.029, '82');
    passCup(t);
    support(jx, jy, tiltAngle, jar, t, false);
    glass(jx, jy, tiltAngle, jar, flow, t);
    support(jx, jy, tiltAngle, jar, t, true);
    ribbon(jx - 9, jy - 2, cupX, cupY + 19 - 35 * smooth(101.66, 102.97, t), t);
    blend('screen', () => {
      halo(jx - 95, jy - 126, 445, 349, '#ffc66a54');
      halo(jx - 9, jy - 4, 95, 98, '#ffff9173');
    });
    if (t > 101.5 && t < 103) {
      const strength = smooth(101.5, 101.7, t) * (1 - smooth(102.86, 103, t));
      sparkle(jx - 59, jy - 12, (0.26 + 0.6 * abs(cos(t * 4))) * strength, 0.18);
      sparkle(cupX - 88, cupY - 18, (0.08 + 0.52 * abs(sin(t * 7))) * strength, 0.14);
      sparkle(cupX + 51, cupY - 51, max(0.01, 0.57 * sin(t * 8)) * strength, 0.24);
    }
    sparkle(jx - 207, jy + 24, 0.18 + 0.44 * sin(t * 3.1) ** 6, 0.12);
    blur(5, () => g.drawImage(front, 10 * sin(t), 6 * cos(t), W, H));
    g.restore();
    const dark = g.createRadialGradient(W * 0.57, H * 0.47, 140, W * 0.56, H * 0.47, W * 0.72 + H * 0.13);
    dark.addColorStop(0.32, '#0b1f3000');
    dark.addColorStop(1, '#061d3d90');
    box(0, 0, W, H, dark);
    alpha(0.36, () => blend('overlay', () => box(0, 0, W, H, g.createPattern(grain, 'repeat'))));
    // Hold the foreground in cool shade, through the end of the pour.
    const shade = lin(
      0,
      H * 0.59,
      0,
      H,
      [0, '#07142800'],
      [0.25, '#07142812'],
      [0.49, '#07142866'],
      [0.65, '#071428a9'],
      [0.84, '#06122ac2'],
      [1, '#07152bce'],
    );
    box(0, H * 0.59, W, H * 0.41, shade);
    return screen;
  };
  return { start, draw };
}
