(function () {
  'use strict';

  const TAU = Math.PI * 2;

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function hash(value) {
    const result = Math.sin(value * 127.1 + 311.7) * 43758.5453123;
    return result - Math.floor(result);
  }

  function mod(value, span) {
    return ((value % span) + span) % span;
  }

  function ellipsePath(ctx, x, y, rx, ry, rotation) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rotation || 0, 0, TAU);
  }

  function paintSky(ctx, w, ground, stops) {
    const gradient = ctx.createLinearGradient(0, 0, 0, ground + 80);
    for (let i = 0; i < stops.length; i += 1) {
      gradient.addColorStop(stops[i][0], stops[i][1]);
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, ground + 80);
  }

  function drawSun(ctx, x, y, radius, core, edge, glowRgb, glowAlpha) {
    const halo = ctx.createRadialGradient(x, y, radius * 0.15, x, y, radius * 4.5);
    halo.addColorStop(0, 'rgba(' + glowRgb + ',' + glowAlpha + ')');
    halo.addColorStop(0.42, 'rgba(' + glowRgb + ',' + (glowAlpha * 0.36) + ')');
    halo.addColorStop(1, 'rgba(' + glowRgb + ',0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, radius * 4.5, 0, TAU);
    ctx.fill();

    const disc = ctx.createRadialGradient(x - radius * 0.28, y - radius * 0.32, radius * 0.08, x, y, radius);
    disc.addColorStop(0, core);
    disc.addColorStop(0.55, edge);
    disc.addColorStop(1, edge);
    ctx.fillStyle = disc;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.fill();
  }

  function drawStars(ctx, w, time, maxY, alpha) {
    ctx.save();
    for (let i = 0; i < 46; i += 1) {
      const x = hash(i * 3.1 + 0.7) * w;
      const y = hash(i * 7.7 + 2.3) * maxY;
      const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * 1.7 + i * 1.3));
      ctx.globalAlpha = alpha * twinkle;
      ctx.fillStyle = '#ffefd2';
      ctx.beginPath();
      ctx.arc(x, y, 0.55 + hash(i * 1.9) * 1.45, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawCloud(ctx, x, y, size, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x - size * 0.55, y + size * 0.08, size * 0.5, size * 0.24, 0, 0, TAU);
    ctx.ellipse(x + size * 0.52, y + size * 0.07, size * 0.56, size * 0.25, 0, 0, TAU);
    ctx.ellipse(x, y - size * 0.08, size * 0.72, size * 0.38, 0, 0, TAU);
    ctx.ellipse(x + size * 0.17, y + size * 0.15, size * 0.58, size * 0.21, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawClouds(ctx, w, ground, time, scroll, colors) {
    const span = w + 340;
    for (let i = 0; i < 6; i += 1) {
      const speed = 3.5 + hash(i * 2.3) * 7;
      const x = mod(i * span * 0.21 + time * speed - scroll * 0.01, span) - 170;
      const y = ground * (0.1 + hash(i * 7.1) * 0.27);
      const size = w * (0.085 + hash(i * 3.3) * 0.065);
      drawCloud(ctx, x, y, size, colors[i % colors.length], 0.24 + hash(i * 5.7) * 0.3);
    }
  }

  function drawBird(ctx, x, y, size, flap, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    ctx.globalAlpha = alpha === undefined ? 0.8 : alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-1, 0);
    ctx.quadraticCurveTo(-0.45, -0.7 * flap, 0, 0);
    ctx.quadraticCurveTo(0.45, -0.7 * flap, 1, 0);
    ctx.stroke();
    ctx.restore();
  }

  function drawBirdFlock(ctx, w, ground, time, color) {
    ctx.save();
    for (let i = 0; i < 6; i += 1) {
      const drift = mod(time * (10 + i * 2.4) + i * 130, w + 260) - 130;
      const x = w - drift;
      const y = ground * (0.22 + hash(i * 4.4) * 0.14) + Math.sin(time + i) * 5;
      const flap = 0.35 + 0.65 * Math.abs(Math.sin(time * 5 + i * 1.2));
      drawBird(ctx, x, y, 4 + hash(i * 2.2) * 4, flap, color, 0.5);
    }
    ctx.restore();
  }

  function drawHills(ctx, w, ground, offset, baseY, amplitude, color, wavelength) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-40, ground + 4);
    for (let x = -40; x <= w + 40; x += 14) {
      const y = baseY
        - Math.sin((x + offset) / wavelength) * amplitude * 0.58
        - Math.sin((x + offset) / (wavelength * 0.37) + 1.4) * amplitude * 0.2
        - Math.sin((x + offset) / (wavelength * 0.13) + 0.4) * amplitude * 0.06;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w + 40, ground + 4);
    ctx.closePath();
    ctx.fill();
  }

  function drawUluruRock(ctx, w, ground, scroll) {
    const base = ground - 46;
    const height = Math.min(ground * 0.41, 250);
    const half = Math.min(w * 0.455, 320);
    const cx = w * 0.61 - scroll * 0.008;
    const top = base - height;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - half, base);
    ctx.bezierCurveTo(cx - half * 0.93, base - height * 0.3, cx - half * 0.73, base - height * 0.8, cx - half * 0.36, base - height * 0.94);
    ctx.bezierCurveTo(cx - half * 0.08, base - height * 1.025, cx + half * 0.34, base - height * 0.99, cx + half * 0.61, base - height * 0.78);
    ctx.bezierCurveTo(cx + half * 0.85, base - height * 0.56, cx + half * 0.95, base - height * 0.24, cx + half, base);
    ctx.quadraticCurveTo(cx, base + height * 0.055, cx - half, base);
    ctx.closePath();

    const rock = ctx.createLinearGradient(cx - half, top, cx + half, base);
    rock.addColorStop(0, '#e88a5d');
    rock.addColorStop(0.28, '#d96b4b');
    rock.addColorStop(0.62, '#bd5941');
    rock.addColorStop(1, '#8e3c35');
    ctx.fillStyle = rock;
    ctx.fill();
    ctx.clip();

    for (let i = 0; i < 19; i += 1) {
      const t = i / 18;
      const x = cx - half * 0.92 + half * 1.84 * t;
      const shade = t > 0.62 ? 0.18 : 0.1;
      ctx.strokeStyle = 'rgba(92,38,33,' + (shade + hash(i * 4.4) * 0.08) + ')';
      ctx.lineWidth = 3 + hash(i * 7.8) * 9;
      ctx.beginPath();
      ctx.moveTo(x, top + height * 0.06);
      ctx.bezierCurveTo(x - 7, top + height * 0.38, x + 10, base - height * 0.24, x - 4, base + 6);
      ctx.stroke();
    }

    const shoulder = ctx.createLinearGradient(cx - half * 0.2, top, cx + half, base);
    shoulder.addColorStop(0, 'rgba(255,191,133,0)');
    shoulder.addColorStop(1, 'rgba(105,34,34,0.28)');
    ctx.fillStyle = shoulder;
    ctx.fillRect(cx - half, top - 20, half * 2, height + 40);

    for (let i = 0; i < 7; i += 1) {
      const y = top + height * (0.3 + hash(i * 3.9) * 0.62);
      ctx.strokeStyle = 'rgba(255,176,116,' + (0.025 + hash(i * 2.5) * 0.035) + ')';
      ctx.lineWidth = 2 + hash(i) * 4;
      ctx.beginPath();
      ctx.moveTo(cx - half, y);
      ctx.quadraticCurveTo(cx, y + 10 + hash(i * 5.6) * 12, cx + half, y - 5);
      ctx.stroke();
    }

    ctx.restore();

    ctx.save();
    ctx.strokeStyle = 'rgba(255,197,139,0.28)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx - half * 0.9, base - height * 0.2);
    ctx.bezierCurveTo(cx - half * 0.7, base - height * 0.73, cx - half * 0.34, base - height * 0.96, cx - half * 0.08, base - height * 0.98);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = '#ffb47a';
    ctx.beginPath();
    ctx.ellipse(cx - half * 0.28, base - 6, half * 1.1, 25, -0.04, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawDuneLayer(ctx, w, ground, offset, baseY, amplitude, color, wavelength) {
    drawHills(ctx, w, ground, offset, baseY, amplitude, color, wavelength);
  }

  function drawDesertPlants(ctx, w, ground, scroll) {
    const gap = Math.max(150, w * 0.3);
    const startIndex = Math.floor((scroll * 0.52) / gap) - 1;
    const offset = (scroll * 0.52) % gap;

    for (let i = -1; i <= w / gap + 3; i += 1) {
      const index = startIndex + i;
      const x = i * gap - offset + hash(index * 1.71) * gap * 0.56;
      if (x < -60 || x > w + 60) {
        continue;
      }

      const seed = hash(index * 4.13);
      ctx.save();
      ctx.translate(x, ground + 9);

      if (seed < 0.38) {
        const height = 38 + hash(index * 2.9) * 48;
        ctx.fillStyle = 'rgba(101,60,44,0.58)';
        ctx.beginPath();
        ctx.moveTo(-11, 0);
        ctx.quadraticCurveTo(-8, -height * 0.55, -3, -height);
        ctx.quadraticCurveTo(2, -height * 0.6, 12, 0);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(66,38,31,0.22)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-3, -6);
        ctx.lineTo(-2, -height * 0.72);
        ctx.moveTo(3, -4);
        ctx.lineTo(5, -height * 0.58);
        ctx.stroke();
      } else if (seed < 0.7) {
        const height = 75 + hash(index * 6.7) * 75;
        ctx.strokeStyle = 'rgba(73,48,42,0.55)';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-4, -height * 0.45, 4, -height);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(73,48,42,0.5)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(2, -height * 0.7);
        ctx.lineTo(-17, -height * 0.9);
        ctx.moveTo(3, -height * 0.82);
        ctx.lineTo(21, -height * 0.96);
        ctx.stroke();
        ctx.fillStyle = 'rgba(90,100,65,0.42)';
        ctx.beginPath();
        ctx.ellipse(0, -height, 30, 16, 0, 0, TAU);
        ctx.ellipse(-17, -height * 0.9, 18, 11, -0.4, 0, TAU);
        ctx.ellipse(21, -height * 0.95, 20, 12, 0.35, 0, TAU);
        ctx.fill();
      } else {
        ctx.strokeStyle = 'rgba(115,75,48,0.45)';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        for (let blade = 0; blade < 7; blade += 1) {
          const lean = (hash(index * 7.1 + blade) - 0.5) * 36;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(lean * 0.2, -13, lean, -20 - hash(index + blade * 3.3) * 17);
          ctx.stroke();
        }
      }

      ctx.restore();
    }
  }

  function drawDesertGround(ctx, w, h, ground, scroll) {
    const sand = ctx.createLinearGradient(0, ground, 0, h);
    sand.addColorStop(0, '#dd844c');
    sand.addColorStop(0.28, '#ca6d42');
    sand.addColorStop(1, '#9b4530');
    ctx.fillStyle = sand;
    ctx.fillRect(0, ground, w, h - ground);

    ctx.fillStyle = '#f5b674';
    ctx.fillRect(0, ground, w, 3);
    ctx.fillStyle = 'rgba(115,45,34,0.42)';
    ctx.fillRect(0, ground + 3, w, 6);

    ctx.save();
    for (let band = 0; band < 8; band += 1) {
      const y = ground + 22 + band * ((h - ground) / 8);
      ctx.strokeStyle = 'rgba(104,40,31,' + (0.08 + band * 0.012) + ')';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let x = -30; x <= w + 30; x += 30) {
        const wave = Math.sin((x + scroll * 0.14 + band * 80) * 0.014) * 4;
        if (x === -30) {
          ctx.moveTo(x, y + wave);
        } else {
          ctx.lineTo(x, y + wave);
        }
      }
      ctx.stroke();
    }
    ctx.restore();

    const gap = 92;
    const startIndex = Math.floor(scroll / gap) - 1;
    for (let i = -1; i <= w / gap + 3; i += 1) {
      const index = startIndex + i;
      const x = index * gap - scroll + hash(index * 2.43) * 65;
      if (x < -40 || x > w + 40) {
        continue;
      }

      const y = ground + 20 + hash(index * 5.2) * (h - ground - 30);
      const seed = hash(index * 8.11);

      if (seed < 0.42) {
        ctx.fillStyle = 'rgba(111,47,34,0.3)';
        ellipsePath(ctx, x, y, 3 + hash(index * 3.2) * 5, 2 + hash(index * 1.7) * 3, 0);
        ctx.fill();
        ctx.fillStyle = 'rgba(247,185,122,0.24)';
        ellipsePath(ctx, x - 1, y - 1.4, 2 + hash(index * 5.1) * 3, 1.2, 0);
        ctx.fill();
      } else if (seed < 0.72) {
        ctx.strokeStyle = 'rgba(116,53,35,0.34)';
        ctx.lineWidth = 1.7;
        ctx.lineCap = 'round';
        for (let blade = 0; blade < 5; blade += 1) {
          const lean = (hash(index * 3.1 + blade) - 0.5) * 16;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.quadraticCurveTo(x + lean * 0.25, y - 8, x + lean, y - 12 - hash(index + blade) * 8);
          ctx.stroke();
        }
      } else {
        ctx.strokeStyle = 'rgba(121,53,36,0.18)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x - 9, y);
        ctx.lineTo(x + 3, y - 5);
        ctx.lineTo(x + 11, y + 2);
        ctx.stroke();
      }
    }
  }

  function drawDesertForeground(ctx, w, h, scroll) {
    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.strokeStyle = '#5c2e24';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    for (let side = 0; side < 2; side += 1) {
      const baseX = side === 0 ? w * 0.045 : w * 0.955;
      const sway = Math.sin(scroll * 0.01 + side) * 4;
      for (let blade = 0; blade < 9; blade += 1) {
        const spread = (hash(side * 10 + blade * 2.2) - 0.5) * 55;
        const height = 25 + hash(side * 21 + blade * 4.1) * 52;
        ctx.beginPath();
        ctx.moveTo(baseX, h + 2);
        ctx.quadraticCurveTo(baseX + spread * 0.3 + sway, h - height * 0.55, baseX + spread + sway, h - height);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function sceneUluru(ctx, w, h, ground, time, scroll) {
    paintSky(ctx, w, ground, [
      [0, '#241840'],
      [0.3, '#5e2959'],
      [0.57, '#b9455b'],
      [0.78, '#ef7f57'],
      [0.92, '#ffbf7b'],
      [1, '#ffe1a8']
    ]);

    drawStars(ctx, w, time, ground * 0.41, 0.5);
    drawClouds(ctx, w, ground, time, scroll, ['#8b4469', '#ba5a6b', '#e88967']);
    drawSun(ctx, w * 0.71, ground * 0.43, Math.min(w * 0.18, 88), '#fff0b0', '#ffb45d', '255,175,92', 0.5);

    drawHills(ctx, w, ground, scroll * 0.03, ground - 108, 58, '#7f3d57', 330);
    drawHills(ctx, w, ground, scroll * 0.05, ground - 72, 46, '#9a4751', 250);
    drawUluruRock(ctx, w, ground, scroll);

    ctx.fillStyle = 'rgba(255,177,113,0.15)';
    ctx.fillRect(0, ground - 94, w, 94);

    drawDuneLayer(ctx, w, ground, scroll * 0.13, ground - 26, 27, '#b95a42', 235);
    drawDuneLayer(ctx, w, ground, scroll * 0.2, ground + 3, 18, '#d37548', 180);
    drawDesertPlants(ctx, w, ground, scroll);
    drawDesertGround(ctx, w, h, ground, scroll);
    drawBirdFlock(ctx, w, ground, time, '#37233f');
    drawDesertForeground(ctx, w, h, scroll);
  }

  function drawDistantGumLine(ctx, w, ground, scroll, color) {
    const gap = 76;
    const offset = mod(scroll * 0.08, gap);
    ctx.save();
    ctx.fillStyle = color;
    for (let i = -1; i <= w / gap + 2; i += 1) {
      const index = Math.floor((scroll * 0.08) / gap) + i;
      const x = i * gap - offset + hash(index * 3.1) * 18;
      const height = 28 + hash(index * 5.7) * 31;
      ctx.fillRect(x, ground - height - 42, 2.5, height);
      ctx.beginPath();
      ctx.ellipse(x + 1, ground - height - 48, 12 + hash(index * 2.3) * 10, 7 + hash(index) * 5, 0, 0, TAU);
      ctx.ellipse(x - 9, ground - height - 39, 8, 5, 0, 0, TAU);
      ctx.ellipse(x + 12, ground - height - 40, 9, 5, 0, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawGumTree(ctx, x, base, scale, time, alpha) {
    ctx.save();
    ctx.translate(x, base);
    ctx.scale(scale, scale);
    ctx.rotate(Math.sin(time * 0.33 + x * 0.02) * 0.008);
    ctx.globalAlpha = alpha === undefined ? 1 : alpha;

    ctx.fillStyle = '#e7dcc4';
    ctx.beginPath();
    ctx.moveTo(-7, 0);
    ctx.bezierCurveTo(-5, -55, -1, -115, 12, -190);
    ctx.lineTo(23, -190);
    ctx.bezierCurveTo(12, -122, 9, -58, 6, 0);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(174,158,134,0.42)';
    ctx.beginPath();
    ctx.ellipse(-1, -42, 4.5, 13, 0.1, 0, TAU);
    ctx.ellipse(8, -102, 4, 16, -0.06, 0, TAU);
    ctx.ellipse(14, -154, 3.4, 12, 0.2, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = '#e7dcc4';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(4, -116);
    ctx.quadraticCurveTo(-28, -139, -45, -166);
    ctx.moveTo(12, -158);
    ctx.quadraticCurveTo(39, -178, 61, -186);
    ctx.stroke();

    const sway = Math.sin(time * 0.6 + x * 0.01) * 2;
    const canopies = [
      [-46 + sway, -178, 34, 22, '#729978'],
      [60 + sway, -195, 38, 24, '#6d9472'],
      [9 + sway, -214, 45, 28, '#7ba17c'],
      [-14 + sway, -194, 29, 20, '#89aa83'],
      [31 + sway, -181, 32, 19, '#648a6b'],
      [-52 + sway, -200, 20, 14, '#7ea07b']
    ];

    for (let i = 0; i < canopies.length; i += 1) {
      const blob = canopies[i];
      ctx.fillStyle = blob[4];
      ctx.beginPath();
      ctx.ellipse(blob[0], blob[1], blob[2], blob[3], -0.12, 0, TAU);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(214,231,184,0.4)';
    ctx.beginPath();
    ctx.ellipse(-21 + sway, -206, 19, 10, -0.18, 0, TAU);
    ctx.ellipse(35 + sway, -220, 21, 9, 0.15, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = 'rgba(89,119,84,0.45)';
    ctx.lineWidth = 2;
    for (let drop = 0; drop < 5; drop += 1) {
      const hx = -48 + drop * 27 + sway;
      const hy = -164 + hash(drop * 3.2) * 16;
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.quadraticCurveTo(hx - 5, hy + 16, hx - 2, hy + 25);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawForestGround(ctx, w, h, ground, scroll, time) {
    const floor = ctx.createLinearGradient(0, ground, 0, h);
    floor.addColorStop(0, '#829f60');
    floor.addColorStop(0.25, '#6c8a51');
    floor.addColorStop(1, '#4e6840');
    ctx.fillStyle = floor;
    ctx.fillRect(0, ground, w, h - ground);

    ctx.fillStyle = '#b4c980';
    ctx.fillRect(0, ground, w, 3);
    ctx.fillStyle = 'rgba(56,78,44,0.4)';
    ctx.fillRect(0, ground + 3, w, 5);

    const path = ctx.createLinearGradient(0, ground + 8, 0, ground + 27);
    path.addColorStop(0, 'rgba(168,143,92,0.38)');
    path.addColorStop(1, 'rgba(118,96,58,0)');
    ctx.fillStyle = path;
    ctx.fillRect(0, ground + 8, w, 19);

    const gap = 85;
    const startIndex = Math.floor(scroll / gap) - 1;
    for (let i = -1; i <= w / gap + 3; i += 1) {
      const index = startIndex + i;
      const x = index * gap - scroll + hash(index * 2.7) * 52;
      if (x < -30 || x > w + 30) {
        continue;
      }

      const y = ground + 18 + hash(index * 6.2) * (h - ground - 35);
      const seed = hash(index * 4.7);

      if (seed < 0.45) {
        ctx.strokeStyle = 'rgba(58,83,45,0.56)';
        ctx.lineWidth = 1.8;
        ctx.lineCap = 'round';
        for (let blade = 0; blade < 5; blade += 1) {
          const lean = (hash(index * 7.2 + blade) - 0.5) * 14;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.quadraticCurveTo(x + lean * 0.2, y - 7, x + lean, y - 10 - hash(index + blade) * 7);
          ctx.stroke();
        }
      } else if (seed < 0.72) {
        ctx.fillStyle = 'rgba(70,97,52,0.55)';
        ellipsePath(ctx, x, y, 4 + hash(index) * 3.5, 2.4 + hash(index * 2.2) * 2, hash(index) * 3);
        ctx.fill();
      } else if (seed < 0.9) {
        ctx.fillStyle = 'rgba(224,193,133,0.4)';
        ellipsePath(ctx, x, y, 3.2, 2, -0.4);
        ctx.fill();
        ctx.strokeStyle = 'rgba(88,67,39,0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x - 2.5, y + 0.5);
        ctx.lineTo(x + 2.5, y - 0.5);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#f3e4b7';
        for (let petal = 0; petal < 5; petal += 1) {
          const angle = (petal / 5) * TAU;
          ellipsePath(ctx, x + Math.cos(angle) * 3.4, y + Math.sin(angle) * 3.4, 2.4, 1.5, angle);
          ctx.fill();
        }
        ctx.fillStyle = '#e3a74c';
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, TAU);
        ctx.fill();
      }
    }

    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = '#e9f2bd';
    for (let i = 0; i < 8; i += 1) {
      const x = mod(i * 143 + time * 4, w + 160) - 80;
      const y = ground + 35 + hash(i * 3.3) * (h - ground - 45);
      ctx.beginPath();
      ctx.ellipse(x, y, 24 + hash(i) * 30, 5 + hash(i * 2.1) * 8, 0.2, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawFern(ctx, x, base, scale, color) {
    ctx.save();
    ctx.translate(x, base);
    ctx.scale(scale, scale);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    for (let frond = 0; frond < 7; frond += 1) {
      const angle = -Math.PI * 0.86 + (frond / 6) * Math.PI * 0.72;
      const length = 28 + hash(frond + x) * 22;
      const endX = Math.cos(angle) * length;
      const endY = Math.sin(angle) * length;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(endX * 0.45, endY * 0.8, endX, endY);
      ctx.stroke();
      for (let leaf = 1; leaf <= 3; leaf += 1) {
        const t = leaf / 4;
        const lx = endX * t;
        const ly = endY * t;
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx + Math.cos(angle + 1.1) * 5, ly + Math.sin(angle + 1.1) * 5);
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx + Math.cos(angle - 1.1) * 5, ly + Math.sin(angle - 1.1) * 5);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawButterfly(ctx, x, y, size, angle, color, flap) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(size, size);
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.ellipse(-3.6, 0, 4.4 * flap, 3, -0.25, 0, TAU);
    ctx.ellipse(3.6, 0, 4.4 * flap, 3, 0.25, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.ellipse(-4, 0, 1.7 * flap, 1.2, 0, 0, TAU);
    ctx.ellipse(4, 0, 1.7 * flap, 1.2, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(60,45,50,0.75)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(0, -3);
    ctx.lineTo(0, 3);
    ctx.stroke();
    ctx.restore();
  }

  function sceneForest(ctx, w, h, ground, time, scroll) {
    paintSky(ctx, w, ground, [
      [0, '#67bfe2'],
      [0.45, '#a9dfe2'],
      [0.76, '#d9f0d4'],
      [1, '#f6f1c8']
    ]);

    drawClouds(ctx, w, ground, time, scroll, ['#ffffff', '#f0fbf7', '#e4f7f0']);
    drawSun(ctx, w * 0.8, ground * 0.24, Math.min(w * 0.125, 62), '#fffbe2', '#ffe8a6', '255,246,188', 0.34);

    drawHills(ctx, w, ground, scroll * 0.035, ground - 122, 88, '#7ea591', 360);
    drawHills(ctx, w, ground, scroll * 0.06, ground - 83, 69, '#5f8b78', 285);
    drawHills(ctx, w, ground, scroll * 0.085, ground - 52, 48, '#4f7764', 225);

    ctx.fillStyle = 'rgba(243,252,235,0.3)';
    for (let mist = 0; mist < 3; mist += 1) {
      const y = ground - 102 + mist * 25;
      ctx.beginPath();
      ctx.ellipse(w * (0.24 + mist * 0.28), y, w * 0.34, 9 + mist * 3, 0, 0, TAU);
      ctx.fill();
    }

    drawDistantGumLine(ctx, w, ground, scroll, 'rgba(58,94,73,0.58)');
    drawForestGround(ctx, w, h, ground, scroll, time);

    const treeGap = Math.max(205, w * 0.43);
    const startTree = Math.floor((scroll * 0.32) / treeGap) - 1;
    const treeOffset = (scroll * 0.32) % treeGap;
    for (let i = -1; i <= w / treeGap + 3; i += 1) {
      const index = startTree + i;
      const x = i * treeGap - treeOffset + hash(index * 4.4) * treeGap * 0.46;
      if (x < -140 || x > w + 160) {
        continue;
      }
      drawGumTree(ctx, x, ground + 12, 0.72 + hash(index * 2.8) * 0.52, time, 0.9);
    }

    ctx.save();
    ctx.globalAlpha = 0.06;
    ctx.fillStyle = '#fff4c2';
    ctx.beginPath();
    ctx.moveTo(w * 0.58, 0);
    ctx.lineTo(w * 0.78, 0);
    ctx.lineTo(w * 0.42, ground);
    ctx.lineTo(w * 0.24, ground);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(w * 0.83, 0);
    ctx.lineTo(w * 1.02, 0);
    ctx.lineTo(w * 0.73, ground);
    ctx.lineTo(w * 0.57, ground);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    drawFern(ctx, w * 0.04 + Math.sin(time * 0.5) * 2, ground + 12, 1.15, 'rgba(52,88,56,0.6)');
    drawFern(ctx, w * 0.96 + Math.sin(time * 0.4 + 2) * 2, ground + 14, 1.3, 'rgba(52,88,56,0.6)');

    for (let i = 0; i < 4; i += 1) {
      const x = mod(time * (18 + i * 4) + i * 210, w + 120) - 60;
      const y = ground * (0.58 + hash(i * 2.2) * 0.18) + Math.sin(time * 2 + i) * 18;
      drawButterfly(ctx, x, y, 0.7 + hash(i * 1.4) * 0.5, Math.sin(time * 3 + i) * 0.4, ['#f4c95d', '#f29c6b', '#f1e6a8'][i % 3], 0.5 + 0.5 * Math.abs(Math.sin(time * 9 + i)));
    }

    ctx.save();
    ctx.globalAlpha = 0.14;
    ctx.strokeStyle = '#35553a';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    for (let i = 0; i < 2; i += 1) {
      const baseX = i === 0 ? w * 0.03 : w * 0.97;
      for (let blade = 0; blade < 10; blade += 1) {
        const lean = (hash(i * 12 + blade * 2.4) - 0.5) * 55;
        const height = 26 + hash(i * 5 + blade * 3.8) * 62;
        ctx.beginPath();
        ctx.moveTo(baseX, h + 2);
        ctx.quadraticCurveTo(baseX + lean * 0.2, h - height * 0.6, baseX + lean, h - height);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawHeadland(ctx, x, horizon, scale, time) {
    ctx.save();
    ctx.translate(x, horizon);
    ctx.scale(scale, scale);

    const cliff = ctx.createLinearGradient(0, -120, 0, 100);
    cliff.addColorStop(0, '#67837a');
    cliff.addColorStop(0.7, '#4d6a62');
    cliff.addColorStop(1, '#3c5652');
    ctx.fillStyle = cliff;
    ctx.beginPath();
    ctx.moveTo(-160, 85);
    ctx.bezierCurveTo(-140, 12, -112, -35, -54, -52);
    ctx.bezierCurveTo(3, -69, 43, -42, 67, -7);
    ctx.bezierCurveTo(88, 26, 118, 44, 168, 85);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(223,240,220,0.3)';
    ctx.beginPath();
    ctx.ellipse(-20, -45, 78, 16, -0.05, 0, TAU);
    ctx.fill();

    ctx.fillStyle = '#f4f0de';
    ctx.beginPath();
    ctx.moveTo(-4, -53);
    ctx.lineTo(12, -53);
    ctx.lineTo(9, -118);
    ctx.lineTo(-1, -118);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#de6a5a';
    ctx.fillRect(-3, -106, 13, 12);
    ctx.fillRect(-2, -82, 12, 10);

    ctx.fillStyle = '#d8bd76';
    ctx.beginPath();
    ctx.moveTo(-7, -118);
    ctx.lineTo(3, -134);
    ctx.lineTo(15, -118);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(255,250,214,0.8)';
    ctx.beginPath();
    ctx.arc(8, -129, 2.2, 0, TAU);
    ctx.fill();

    ctx.restore();
  }

  function drawPandanus(ctx, x, base, scale, time) {
    ctx.save();
    ctx.translate(x, base);
    ctx.scale(scale, scale);

    ctx.strokeStyle = '#8a7352';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-12, -50, 4, -95);
    ctx.stroke();

    ctx.strokeStyle = '#7f9a68';
    ctx.lineWidth = 2.4;
    for (let leaf = 0; leaf < 9; leaf += 1) {
      const angle = -Math.PI * 0.88 + (leaf / 8) * Math.PI * 0.76 + Math.sin(time * 0.7 + leaf) * 0.025;
      const length = 35 + hash(leaf * 3.7 + x) * 27;
      const endX = Math.cos(angle) * length + 5;
      const endY = Math.sin(angle) * length - 95;
      ctx.beginPath();
      ctx.moveTo(4, -95);
      ctx.quadraticCurveTo(endX * 0.45, -95 + (endY + 95) * 0.35, endX, endY);
      ctx.stroke();
    }

    ctx.fillStyle = '#6f8d5d';
    ctx.beginPath();
    ctx.ellipse(3, -96, 8, 5, 0.2, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawBeachUmbrella(ctx, x, base, scale) {
    ctx.save();
    ctx.translate(x, base);
    ctx.scale(scale, scale);

    ctx.strokeStyle = '#7f6741';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -55);
    ctx.stroke();

    const colors = ['#f47a69', '#fff4d8'];
    for (let slice = 0; slice < 6; slice += 1) {
      ctx.fillStyle = colors[slice % 2];
      ctx.beginPath();
      ctx.moveTo(0, -55);
      ctx.arc(0, -55, 39, Math.PI + (slice / 6) * Math.PI, Math.PI + ((slice + 1) / 6) * Math.PI);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = '#f47a69';
    ctx.beginPath();
    ctx.arc(0, -95, 2.2, 0, TAU);
    ctx.fill();

    ctx.fillStyle = 'rgba(249,214,151,0.85)';
    ctx.beginPath();
    ctx.moveTo(18, 2);
    ctx.lineTo(58, 7);
    ctx.lineTo(60, 19);
    ctx.lineTo(20, 15);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(128,96,60,0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(20, 8);
    ctx.lineTo(58, 12);
    ctx.moveTo(21, 12);
    ctx.lineTo(59, 16);
    ctx.stroke();

    ctx.restore();
  }

  function drawShell(ctx, x, y, size, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, 6, Math.PI, TAU);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(134,99,68,0.35)';
    ctx.lineWidth = 0.8;
    for (let rib = -2; rib <= 2; rib += 1) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(rib * 2.4, -5.2 + Math.abs(rib) * 0.7);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawStarfish(ctx, x, y, size, color, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.scale(size, size);
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let point = 0; point < 10; point += 1) {
      const angle = (point / 10) * TAU - Math.PI / 2;
      const radius = point % 2 === 0 ? 9 : 4;
      const px = Math.cos(angle) * radius;
      const py = Math.sin(angle) * radius;
      if (point === 0) {
        ctx.moveTo(px, py);
      } else {
        ctx.lineTo(px, py);
      }
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (let dot = 0; dot < 5; dot += 1) {
      const angle = (dot / 5) * TAU - Math.PI / 2;
      ctx.beginPath();
      ctx.arc(Math.cos(angle) * 4, Math.sin(angle) * 4, 0.9, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBeachGround(ctx, w, h, ground, scroll, time) {
    const sand = ctx.createLinearGradient(0, ground, 0, h);
    sand.addColorStop(0, '#f4dba2');
    sand.addColorStop(0.22, '#ebcb8e');
    sand.addColorStop(1, '#d4ab71');
    ctx.fillStyle = sand;
    ctx.fillRect(0, ground, w, h - ground);

    ctx.fillStyle = '#fff1c9';
    ctx.fillRect(0, ground, w, 3);
    ctx.fillStyle = 'rgba(172,130,77,0.3)';
    ctx.fillRect(0, ground + 3, w, 6);

    const gap = 88;
    const startIndex = Math.floor(scroll / gap) - 1;
    for (let i = -1; i <= w / gap + 3; i += 1) {
      const index = startIndex + i;
      const x = index * gap - scroll + hash(index * 3.6) * 50;
      if (x < -40 || x > w + 40) {
        continue;
      }
      const y = ground + 18 + hash(index * 7.9) * (h - ground - 28);
      const seed = hash(index * 5.3);

      if (seed < 0.4) {
        ctx.fillStyle = 'rgba(168,124,72,0.22)';
        ellipsePath(ctx, x, y, 2.5 + hash(index) * 3, 1.4 + hash(index * 2.2) * 1.6, 0);
        ctx.fill();
      } else if (seed < 0.6) {
        drawShell(ctx, x, y, 0.8 + hash(index * 3.1) * 0.5, ['#f9e8cf', '#f2d9b8', '#e8c8a2'][index % 3]);
      } else if (seed < 0.76) {
        drawStarfish(ctx, x, y, 0.7 + hash(index * 4.7) * 0.4, '#e9896e', hash(index) * 2);
      } else if (seed < 0.9) {
        ctx.fillStyle = 'rgba(162,118,70,0.18)';
        ctx.beginPath();
        ctx.ellipse(x, y, 4.5, 2.4, -0.5, 0, TAU);
        ctx.ellipse(x + 7, y - 7, 4.5, 2.4, -0.5, 0, TAU);
        ctx.fill();
      } else {
        ctx.strokeStyle = 'rgba(186,142,89,0.3)';
        ctx.lineWidth = 1.4;
        ctx.lineCap = 'round';
        for (let blade = 0; blade < 4; blade += 1) {
          const lean = (hash(index + blade * 2.7) - 0.5) * 13;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.quadraticCurveTo(x + lean * 0.3, y - 7, x + lean, y - 13 - hash(index + blade) * 7);
          ctx.stroke();
        }
      }
    }

    ctx.save();
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = '#fff7d9';
    for (let glint = 0; glint < 7; glint += 1) {
      const x = mod(glint * 127 + time * 8, w + 100) - 50;
      const y = ground + 24 + hash(glint * 2.8) * (h - ground - 40);
      ctx.beginPath();
      ctx.ellipse(x, y, 20 + hash(glint) * 24, 2.4, 0.15, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawDolphin(ctx, x, y, time) {
    const bob = Math.sin(time * 2.2) * 4;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.fillStyle = '#4e7184';
    ctx.beginPath();
    ctx.moveTo(-18, 8);
    ctx.quadraticCurveTo(-7, -14, 4, -8);
    ctx.quadraticCurveTo(13, -3, 20, -13);
    ctx.quadraticCurveTo(17, 2, 7, 8);
    ctx.quadraticCurveTo(-5, 14, -18, 8);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-2, -5);
    ctx.lineTo(2, -16);
    ctx.lineTo(7, -4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 5, 10, 2.5, -0.1, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function sceneCoast(ctx, w, h, ground, time, scroll) {
    paintSky(ctx, w, ground, [
      [0, '#36aadb'],
      [0.43, '#7fd3e7'],
      [0.77, '#c9f0ed'],
      [1, '#f8f3d1']
    ]);

    drawClouds(ctx, w, ground, time, scroll, ['#ffffff', '#f2fdff', '#e1f8fb']);
    drawSun(ctx, w * 0.77, ground * 0.22, Math.min(w * 0.16, 78), '#fffbe0', '#ffe79d', '255,249,204', 0.42);
    drawBirdFlock(ctx, w, ground, time + 2, '#fdf8e8');

    const horizon = ground - 182;
    const oceanBottom = ground - 48;
    const ocean = ctx.createLinearGradient(0, horizon, 0, oceanBottom);
    ocean.addColorStop(0, '#277fa8');
    ocean.addColorStop(0.34, '#35a7bd');
    ocean.addColorStop(0.75, '#59c6c6');
    ocean.addColorStop(1, '#a3e5d7');
    ctx.fillStyle = ocean;
    ctx.fillRect(0, horizon, w, oceanBottom - horizon);

    const sunShine = ctx.createLinearGradient(0, horizon, 0, oceanBottom);
    sunShine.addColorStop(0, 'rgba(255,242,180,0.16)');
    sunShine.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sunShine;
    ctx.beginPath();
    ctx.moveTo(w * 0.68, horizon);
    ctx.lineTo(w * 0.78, horizon);
    ctx.lineTo(w * 0.86, oceanBottom);
    ctx.lineTo(w * 0.6, oceanBottom);
    ctx.closePath();
    ctx.fill();

    ctx.save();
    for (let band = 0; band < 7; band += 1) {
      const y = horizon + 18 + band * ((oceanBottom - horizon - 18) / 7);
      const amp = 1.5 + band * 0.6;
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.12 + band * 0.022) + ')';
      ctx.lineWidth = 1 + band * 0.35;
      ctx.beginPath();
      for (let x = -20; x <= w + 20; x += 20) {
        const wave = Math.sin(x * 0.03 + time * 1.25 + band * 1.7) * amp;
        if (x === -20) {
          ctx.moveTo(x, y + wave);
        } else {
          ctx.lineTo(x, y + wave);
        }
      }
      ctx.stroke();
    }
    ctx.restore();

    for (let glint = 0; glint < 16; glint += 1) {
      const x = mod(glint * 73 + time * 7, w + 60) - 30;
      const y = horizon + 12 + hash(glint * 3.9) * (oceanBottom - horizon - 22);
      ctx.fillStyle = 'rgba(255,255,232,' + (0.18 + hash(glint) * 0.3) + ')';
      ctx.fillRect(x, y, 4 + hash(glint * 2.1) * 8, 1.3);
    }

    drawHeadland(ctx, w * 0.18, horizon + 8, Math.min(w / 900, 0.9), time);
    drawDolphin(ctx, mod(time * 19 + 300, w + 260) - 130, horizon + 34, time);

    ctx.fillStyle = '#ead39a';
    ctx.beginPath();
    ctx.moveTo(0, oceanBottom + 16);
    ctx.quadraticCurveTo(w * 0.18, oceanBottom - 20, w * 0.38, oceanBottom + 2);
    ctx.quadraticCurveTo(w * 0.6, oceanBottom + 26, w * 0.8, oceanBottom - 5);
    ctx.quadraticCurveTo(w * 0.93, oceanBottom - 23, w, oceanBottom + 8);
    ctx.lineTo(w, ground + 6);
    ctx.lineTo(0, ground + 6);
    ctx.closePath();
    ctx.fill();

    ctx.save();
    ctx.strokeStyle = 'rgba(121,148,91,0.5)';
    ctx.lineWidth = 1.6;
    for (let dune = 0; dune < 16; dune += 1) {
      const x = mod(dune * 67 - scroll * 0.18, w + 80) - 40;
      const y = oceanBottom + 5 + hash(dune * 2.8) * 30;
      for (let blade = 0; blade < 4; blade += 1) {
        const lean = (hash(dune * 3.1 + blade) - 0.5) * 12;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + lean * 0.4, y - 8, x + lean, y - 15 - hash(dune + blade) * 8);
        ctx.stroke();
      }
    }
    ctx.restore();

    const propGap = Math.max(310, w * 0.48);
    const startProp = Math.floor((scroll * 0.36) / propGap) - 1;
    const propOffset = (scroll * 0.36) % propGap;
    for (let i = -1; i <= w / propGap + 3; i += 1) {
      const index = startProp + i;
      const x = i * propGap - propOffset + hash(index * 5.1) * propGap * 0.42;
      if (x < -80 || x > w + 100) {
        continue;
      }
      if (hash(index * 3.8) < 0.58) {
        drawPandanus(ctx, x, ground - 16, 0.72 + hash(index * 2.2) * 0.5, time);
      } else {
        drawBeachUmbrella(ctx, x, ground - 24, 0.75 + hash(index * 4.1) * 0.25);
      }
    }

    drawBeachGround(ctx, w, h, ground, scroll, time);

    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.strokeStyle = '#77684d';
    ctx.lineWidth = 1.8;
    for (let side = 0; side < 2; side += 1) {
      const baseX = side === 0 ? w * 0.035 : w * 0.965;
      for (let blade = 0; blade < 8; blade += 1) {
        const lean = (hash(side * 8 + blade * 3.1) - 0.5) * 45;
        const height = 25 + hash(side * 4 + blade * 2.7) * 46;
        ctx.beginPath();
        ctx.moveTo(baseX, h + 1);
        ctx.quadraticCurveTo(baseX + lean * 0.25, h - height * 0.6, baseX + lean, h - height);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawBackground(ctx, theme, w, h, ground, time, scroll) {
    if (theme === 'forest') {
      sceneForest(ctx, w, h, ground, time, scroll);
    } else if (theme === 'coast') {
      sceneCoast(ctx, w, h, ground, time, scroll);
    } else {
      sceneUluru(ctx, w, h, ground, time, scroll);
    }
  }

  function drawShadow(ctx, x, y, rx, ry, alpha) {
    ctx.save();
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, rx);
    gradient.addColorStop(0, 'rgba(33,22,41,' + (alpha * 0.6) + ')');
    gradient.addColorStop(0.55, 'rgba(33,22,41,' + (alpha * 0.44) + ')');
    gradient.addColorStop(1, 'rgba(33,22,41,0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function capsule(ctx, x1, y1, x2, y2, radius, fill, ink) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = ink;
    ctx.lineWidth = radius * 2 + 4;
    ctx.stroke();
    ctx.strokeStyle = fill;
    ctx.lineWidth = radius * 2;
    ctx.stroke();
    ctx.restore();
  }

  function drawKoalaEar(ctx, x, y, radius, tilt) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.fillStyle = '#aab4bc';
    ctx.strokeStyle = '#393244';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e8b3bb';
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.58, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(111,74,83,0.35)';
    ctx.lineWidth = 1.2;
    for (let fluff = 0; fluff < 4; fluff += 1) {
      const angle = -1.2 + fluff * 0.6;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * radius * 0.68, Math.sin(angle) * radius * 0.68);
      ctx.lineTo(Math.cos(angle) * radius * 0.95, Math.sin(angle) * radius * 0.95);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawKoalaLeg(ctx, hipX, angle, front) {
    ctx.save();
    ctx.translate(hipX, -18);
    ctx.rotate(angle);
    capsule(ctx, 0, 0, front ? 4 : -2, 16, 6.6, front ? '#94a0aa' : '#87939d', '#393244');
    ctx.fillStyle = front ? '#87939d' : '#7d8993';
    ctx.strokeStyle = '#393244';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(front ? 5 : -1, 18, 8.5, 4.8, 0.05, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawKoalaArm(ctx, shoulderX, shoulderY, angle, color) {
    ctx.save();
    ctx.translate(shoulderX, shoulderY);
    ctx.rotate(angle);
    capsule(ctx, 0, 0, 11, 15, 5.2, color, '#393244');
    ctx.fillStyle = color;
    ctx.strokeStyle = '#393244';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(12, 16, 5.2, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawScarfTail(ctx, flutter) {
    ctx.save();
    ctx.fillStyle = '#ff6f64';
    ctx.strokeStyle = '#393244';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -57);
    ctx.bezierCurveTo(-13, -58 + flutter, -27, -49 - flutter, -41, -53 + flutter * 0.7);
    ctx.lineTo(-39, -45 + flutter * 0.5);
    ctx.bezierCurveTo(-25, -42, -12, -48, -1, -49);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,230,199,0.7)';
    for (let dot = 0; dot < 3; dot += 1) {
      ctx.beginPath();
      ctx.arc(-9 - dot * 9, -52 + flutter * 0.5 + dot * 2, 1.4, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawKoala(ctx, options) {
    const x = options.x;
    const y = options.y;
    const scale = options.scale === undefined ? 1 : options.scale;
    const pose = options.pose || 'run';
    const run = options.run || 0;
    const time = options.time || 0;
    const vy = options.vy || 0;
    const blink = Boolean(options.blink);
    const ink = '#393244';

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    let bob = 0;
    let tilt = 0;
    if (pose === 'run') {
      bob = -Math.abs(Math.sin(run * 2)) * 2.7;
    } else if (pose === 'jump') {
      tilt = clamp(vy / 4600, -0.14, 0.14);
      bob = -2;
    } else if (pose === 'hurt') {
      tilt = 0.16;
    } else if (pose === 'celebrate') {
      bob = -Math.abs(Math.sin(time * 8.5)) * 7;
      tilt = Math.sin(time * 8.5) * 0.055;
    } else if (pose === 'title') {
      bob = Math.sin(time * 2.1) * 1.7;
      tilt = Math.sin(time * 1.3) * 0.018;
    }

    ctx.rotate(tilt);
    ctx.translate(0, bob);

    const legSwing = pose === 'run' ? Math.sin(run * 2) * 0.55 : 0;
    const armAngle = pose === 'run'
      ? Math.sin(run * 2 + Math.PI) * 0.4 - 0.15
      : pose === 'jump'
        ? -1.1
        : pose === 'celebrate'
          ? -1.9 + Math.sin(time * 8.5) * 0.25
          : pose === 'title'
            ? -2.1 + Math.sin(time * 4.2) * 0.28
            : 0.25;

    const flutter = Math.sin(time * 8 + run * 1.5) * 3.5 + (pose === 'jump' ? -5 : 0);

    drawScarfTail(ctx, flutter);

    drawKoalaLeg(ctx, -10, pose === 'jump' ? -0.85 : -legSwing, false);
    drawKoalaArm(ctx, -4, -46, pose === 'run' ? -legSwing * 0.7 : pose === 'jump' ? -0.4 : 0.2, '#95a1aa');

    ctx.fillStyle = '#aab4bc';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, -40, 26, 30, 0.04, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f2e6cf';
    ctx.beginPath();
    ctx.ellipse(7, -34, 15, 19, 0.08, 0, TAU);
    ctx.fill();

    drawKoalaLeg(ctx, 11, pose === 'jump' ? 0.7 : legSwing, true);

    ctx.save();
    ctx.strokeStyle = '#ff6f64';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-3, -58);
    ctx.quadraticCurveTo(7, -55, 21, -55);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,231,199,0.5)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -60);
    ctx.quadraticCurveTo(9, -57.5, 20, -57.7);
    ctx.stroke();
    ctx.restore();

    drawKoalaEar(ctx, -3, -96, 15, -0.15);
    drawKoalaEar(ctx, 28, -97, 15, 0.18);

    ctx.fillStyle = '#aab4bc';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(11, -76, 25, 23, -0.02, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e8e0d1';
    ctx.beginPath();
    ctx.ellipse(22, -68, 13, 11, -0.12, 0, TAU);
    ctx.fill();

    ctx.fillStyle = '#e9aeb5';
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.arc(1, -67, 4.5, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.fillStyle = '#322b3a';
    if (blink || pose === 'hurt') {
      ctx.strokeStyle = '#322b3a';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      if (pose === 'hurt') {
        ctx.beginPath();
        ctx.moveTo(2, -84);
        ctx.lineTo(8, -78);
        ctx.moveTo(8, -84);
        ctx.lineTo(2, -78);
        ctx.moveTo(15, -85);
        ctx.lineTo(21, -79);
        ctx.moveTo(21, -85);
        ctx.lineTo(15, -79);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(5, -81, 3.3, 0.15, Math.PI - 0.15);
        ctx.arc(18, -83, 3.3, 0.15, Math.PI - 0.15);
        ctx.stroke();
      }
    } else {
      ctx.beginPath();
      ctx.arc(5, -81, 3.4, 0, TAU);
      ctx.arc(18, -83, 3.4, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#fff8e9';
      ctx.beginPath();
      ctx.arc(6.1, -82.2, 1.15, 0, TAU);
      ctx.arc(19.1, -84.2, 1.15, 0, TAU);
      ctx.fill();
    }

    ctx.fillStyle = '#322b3a';
    ctx.save();
    ctx.translate(30.5, -70);
    ctx.rotate(-0.22);
    ctx.beginPath();
    ctx.ellipse(0, 0, 6.6, 5.6, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath();
    ctx.ellipse(-2, -2, 2.2, 1.2, -0.4, 0, TAU);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = '#5b4f55';
    ctx.lineWidth = 1.7;
    ctx.lineCap = 'round';
    if (pose === 'hurt') {
      ctx.beginPath();
      ctx.arc(24, -62, 4, 0.1, Math.PI - 0.1);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(22, -62);
      ctx.quadraticCurveTo(26, -59.5, 29, -61.5);
      ctx.stroke();
    }

    drawKoalaArm(ctx, 15, -51, armAngle, '#aab4bc');

    ctx.save();
    ctx.translate(24, -104);
    ctx.rotate(-0.52);
    ctx.fillStyle = '#5d9a64';
    ctx.strokeStyle = '#365c3d';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(-7, 0, 8, 3.6, -0.2, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(4, -2, 7, 3.1, 0.35, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#365c3d';
    ctx.beginPath();
    ctx.moveTo(-14, 2);
    ctx.lineTo(2, -3);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  function drawKangaroo(ctx, options) {
    const x = options.x;
    const y = options.y;
    const scale = options.scale === undefined ? 1 : options.scale;
    const phase = options.phase || 0;
    const variant = options.variant || 0;
    const level = options.level || 0;
    const ink = '#4b2c24';

    const palettes = level >= 2
      ? [
          { body: '#ad5d40', shade: '#88442f', chest: '#e4b998' },
          { body: '#9d5138', shade: '#7a3a29', chest: '#dcae8c' },
          { body: '#ba6a46', shade: '#925037', chest: '#e8c3a1' }
        ]
      : [
          { body: '#c8784b', shade: '#a55a37', chest: '#ecc8a2' },
          { body: '#b96c43', shade: '#94502f', chest: '#e5bc94' },
          { body: '#d08a58', shade: '#aa6840', chest: '#f0d0aa' }
        ];

    const palette = palettes[variant % palettes.length];
    const hop = Math.abs(Math.sin(phase));
    const squash = 1 + hop * 0.035;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.translate(0, -hop * 7);
    ctx.rotate(Math.sin(phase * 2) * 0.025 - 0.02);
    ctx.scale(1 / Math.sqrt(squash), squash);

    ctx.fillStyle = palette.shade;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(13, -34);
    ctx.bezierCurveTo(39, -40, 54, -23, 49, -5);
    ctx.quadraticCurveTo(44, 2, 38, -1);
    ctx.bezierCurveTo(36, -19, 25, -25, 8, -25);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = palette.shade;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(11, -21, 15, 19, 0.3, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = palette.shade;
    ctx.beginPath();
    ctx.ellipse(-2, -2, 20, 5.2, -0.08, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = palette.body;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, -38, 23, 27, -0.18, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = palette.chest;
    ctx.beginPath();
    ctx.ellipse(-8, -34, 10, 16, -0.2, 0, TAU);
    ctx.fill();

    ctx.save();
    ctx.translate(-11, -47);
    ctx.rotate(-0.25 + hop * 0.12);
    capsule(ctx, 0, 0, -11, 12, 4.3, palette.shade, ink);
    ctx.restore();

    ctx.save();
    ctx.translate(2, -53);
    ctx.rotate(0.1);
    capsule(ctx, 0, 0, 14, 7, 4.6, palette.shade, ink);
    ctx.restore();

    ctx.fillStyle = palette.body;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(-24, -59, 14, 12.5, -0.12, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.translate(-25, -67);
    ctx.rotate(-0.32);
    ctx.fillStyle = palette.body;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.bezierCurveTo(-6, -12, -2, -26, 3, -28);
    ctx.bezierCurveTo(8, -19, 8, -5, 5, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e9b6ab';
    ctx.beginPath();
    ctx.moveTo(2, 1);
    ctx.bezierCurveTo(-1.5, -10, 0.5, -19, 3, -21);
    ctx.bezierCurveTo(5.5, -14, 5.5, -4, 4, 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(-15, -65);
    ctx.rotate(0.24);
    ctx.fillStyle = palette.shade;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.bezierCurveTo(-4, -10, 2, -24, 7, -25);
    ctx.bezierCurveTo(10, -15, 8, -3, 5, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = palette.chest;
    ctx.beginPath();
    ctx.ellipse(-36, -55, 9, 7, -0.1, 0, TAU);
    ctx.fill();

    ctx.fillStyle = '#3a2620';
    ctx.beginPath();
    ctx.ellipse(-43, -56, 3.4, 2.6, -0.2, 0, TAU);
    ctx.fill();

    ctx.fillStyle = '#2f211d';
    ctx.beginPath();
    ctx.arc(-28, -62, 2.3, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#fff8e8';
    ctx.beginPath();
    ctx.arc(-27.3, -62.7, 0.8, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = 'rgba(73,43,31,0.75)';
    ctx.lineWidth = 1.3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-39, -50);
    ctx.quadraticCurveTo(-35, -48.5, -32, -50);
    ctx.stroke();

    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-4, -3);
    ctx.lineTo(3, -3);
    ctx.moveTo(27, -3);
    ctx.lineTo(33, -3);
    ctx.stroke();

    ctx.restore();
  }

  function drawWombat(ctx, options) {
    const x = options.x;
    const y = options.y;
    const scale = options.scale === undefined ? 1 : options.scale;
    const level = options.level || 0;
    const time = options.time || 0;
    const ink = '#3b2a22';
    const stomp = Math.abs(Math.sin(time * 8.5)) * 1.6;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.translate(0, -stomp);

    ctx.fillStyle = '#6f4d38';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(50, -28, 14, 12, -0.3, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#7b5540';
    ctx.beginPath();
    ctx.ellipse(-27, -10, 19, 8, 0.05, 0, TAU);
    ctx.ellipse(27, -10, 19, 8, -0.05, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#8a6248';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(0, -48, 52, 43, 0.02, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#c79a75';
    ctx.beginPath();
    ctx.ellipse(5, -42, 34, 29, 0.02, 0, TAU);
    ctx.fill();

    ctx.fillStyle = '#8a6248';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.6;
    for (let tuft = 0; tuft < 5; tuft += 1) {
      const tx = 22 + tuft * 8;
      const ty = -84 + hash(tuft * 4.1) * 8;
      ctx.beginPath();
      ctx.moveTo(tx - 5, ty + 8);
      ctx.lineTo(tx, ty - 3 - hash(tuft * 2.2) * 5);
      ctx.lineTo(tx + 5, ty + 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle = '#8a6248';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(-43, -58, 31, 27, -0.05, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#9f7353';
    ctx.beginPath();
    ctx.ellipse(-40, -84, 10, 8, -0.15, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-60, -80, 9, 7, 0.18, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#daa38d';
    ctx.beginPath();
    ctx.arc(-40, -84, 4.2, 0, TAU);
    ctx.arc(-60, -80, 3.8, 0, TAU);
    ctx.fill();

    ctx.fillStyle = '#b68a66';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(-64, -49, 21, 16, 0.1, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#35261f';
    ctx.beginPath();
    ctx.ellipse(-78, -54, 7, 5, -0.15, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath();
    ctx.ellipse(-79.5, -55.5, 2.4, 1.2, -0.2, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-64, -42);
    ctx.quadraticCurveTo(-58, -35, -51, -41);
    ctx.stroke();
    ctx.fillStyle = '#f4ead0';
    ctx.beginPath();
    ctx.moveTo(-61, -40);
    ctx.lineTo(-58, -30);
    ctx.lineTo(-55, -40);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(59,42,34,0.6)';
    ctx.lineWidth = 1;
    ctx.stroke();

    const angry = level >= 1;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    if (angry) {
      ctx.beginPath();
      ctx.moveTo(-56, -69);
      ctx.lineTo(-45, -64);
      ctx.moveTo(-33, -68);
      ctx.lineTo(-41, -64);
      ctx.stroke();
    }

    if (level >= 2) {
      ctx.save();
      ctx.shadowColor = 'rgba(255,66,52,0.9)';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#ff5f4c';
      ctx.beginPath();
      ctx.arc(-51, -62, 2.4, 0, TAU);
      ctx.arc(-38, -62, 2.2, 0, TAU);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle = '#2d201a';
      ctx.beginPath();
      ctx.arc(-51, -62, 2.2, 0, TAU);
      ctx.arc(-38, -62, 2, 0, TAU);
      ctx.fill();
    }

    ctx.fillStyle = '#8a6248';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.8;
    ctx.save();
    ctx.translate(-15, -48);
    ctx.rotate(0.55 + Math.sin(time * 8.5) * 0.06);
    capsule(ctx, 0, 0, -20, 22, 8, '#7b5540', ink);
    ctx.fillStyle = '#6a4834';
    ctx.beginPath();
    ctx.arc(-22, 24, 6, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = '#4d3527';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let claw = 0; claw < 3; claw += 1) {
      ctx.beginPath();
      ctx.moveTo(-26 + claw * 5, -3);
      ctx.lineTo(-29 + claw * 5, 6);
      ctx.stroke();
    }
    for (let claw = 0; claw < 3; claw += 1) {
      ctx.beginPath();
      ctx.moveTo(26 + claw * 4, -3);
      ctx.lineTo(29 + claw * 4, 6);
      ctx.stroke();
    }

    ctx.restore();
  }

  window.KoalaArt = {
    drawBackground: drawBackground,
    drawKoala: drawKoala,
    drawKangaroo: drawKangaroo,
    drawWombat: drawWombat,
    drawShadow: drawShadow,
    drawStarfish: drawStarfish,
    drawShell: drawShell
  };
})();
