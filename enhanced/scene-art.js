(function () {
  'use strict';

  const TAU = Math.PI * 2;
  const Art = window.KoalaArt;

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function hash(value) {
    const result = Math.sin(value * 127.1 + 311.7) * 43758.5453;
    return result - Math.floor(result);
  }

  function sky(ctx, scene, w, h, ground, time) {
    const palette = scene.palette;
    const gradient = ctx.createLinearGradient(0, 0, 0, ground);
    gradient.addColorStop(0, palette.skyTop);
    gradient.addColorStop(1, palette.skyBottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);

    if (scene.night) {
      ctx.save();
      for (let i = 0; i < 70; i += 1) {
        const x = hash(i * 3.7) * w;
        const y = hash(i * 8.1) * ground * 0.72;
        const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(time * 1.4 + i * 1.1));
        ctx.globalAlpha = twinkle * 0.85;
        ctx.fillStyle = i % 7 === 0 ? '#ffe9b5' : '#e8f0ff';
        ctx.beginPath();
        ctx.arc(x, y, 0.7 + hash(i * 2.3) * 1.4, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }

    if (!scene.underwater) {
      const sunX = w * (0.22 + hash(scene.id.length * 4.3) * 0.56);
      const sunY = ground * (scene.night ? 0.2 : 0.26);
      const radius = Math.min(w * 0.09, 62);
      const glow = ctx.createRadialGradient(sunX, sunY, radius * 0.4, sunX, sunY, radius * 4.2);
      glow.addColorStop(0, palette.glow);
      glow.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.save();
      ctx.globalAlpha = scene.night ? 0.32 : 0.45;
      ctx.fillStyle = glow;
      ctx.fillRect(sunX - radius * 4.2, sunY - radius * 4.2, radius * 8.4, radius * 8.4);
      ctx.restore();
      ctx.fillStyle = palette.sun;
      ctx.beginPath();
      ctx.arc(sunX, sunY, radius, 0, TAU);
      ctx.fill();
      if (scene.night) {
        ctx.fillStyle = 'rgba(40,55,80,0.35)';
        ctx.beginPath();
        ctx.arc(sunX - radius * 0.28, sunY - radius * 0.2, radius * 0.9, 0, TAU);
        ctx.fill();
      }
    }

    if (scene.clouds && !scene.underwater) {
      ctx.save();
      for (let i = 0; i < 5; i += 1) {
        const cx = ((i * 0.27 + time * 0.004 + hash(i * 3.3)) % 1.2 - 0.1) * w;
        const cy = ground * (0.08 + hash(i * 5.7) * 0.22);
        const size = 22 + hash(i * 4.1) * 34;
        ctx.globalAlpha = scene.night ? 0.18 : 0.3;
        ctx.fillStyle = palette.cloud;
        ctx.beginPath();
        ctx.arc(cx, cy, size, 0, TAU);
        ctx.arc(cx + size * 0.9, cy + size * 0.2, size * 0.7, 0, TAU);
        ctx.arc(cx - size * 0.8, cy + size * 0.25, size * 0.6, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function hillBand(ctx, w, baseY, amplitude, color, wavelength, offset, seed) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, baseY + amplitude);
    for (let x = 0; x <= w + 20; x += 14) {
      const wave = Math.sin((x + offset) / wavelength + seed) * amplitude;
      const wave2 = Math.sin((x + offset) / (wavelength * 0.42) + seed * 2.1) * amplitude * 0.3;
      ctx.lineTo(x, baseY + wave + wave2);
    }
    ctx.lineTo(w, baseY + 260);
    ctx.lineTo(0, baseY + 260);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function dunes(ctx, w, ground, palette, scroll) {
    hillBand(ctx, w, ground - 92, 26, palette.far, 240, scroll * 0.03, 1.2);
    hillBand(ctx, w, ground - 54, 20, palette.mid, 180, scroll * 0.06, 2.4);
    hillBand(ctx, w, ground - 24, 14, palette.near, 130, scroll * 0.1, 0.8);
  }

  function mountains(ctx, w, ground, palette, scroll) {
    for (let layer = 0; layer < 3; layer += 1) {
      const base = ground - 120 + layer * 34;
      const color = layer === 0 ? palette.far : layer === 1 ? palette.mid : palette.near;
      ctx.save();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, base + 40);
      const step = 90 - layer * 12;
      const offset = (scroll * (0.03 + layer * 0.03)) % step;
      for (let x = -step; x < w + step; x += step) {
        const peak = base - 30 - hash(x * 0.02 + layer * 3.1) * (60 - layer * 12);
        ctx.lineTo(x + offset, base + 12);
        ctx.lineTo(x + offset + step * 0.5, peak);
        ctx.lineTo(x + offset + step, base + 12);
      }
      ctx.lineTo(w, base + 120);
      ctx.lineTo(0, base + 120);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  function mesas(ctx, w, ground, palette, scroll) {
    hillBand(ctx, w, ground - 96, 20, palette.far, 300, scroll * 0.02, 0.5);
    for (let i = 0; i < 4; i += 1) {
      const x = ((i * 0.33 + hash(i * 2.7)) * w - scroll * 0.035) % (w + 200) - 100;
      const width = 90 + hash(i * 4.2) * 90;
      const height = 38 + hash(i * 6.1) * 34;
      ctx.fillStyle = palette.mid;
      ctx.beginPath();
      ctx.moveTo(x - width / 2, ground - 48);
      ctx.lineTo(x - width * 0.42, ground - 48 - height);
      ctx.lineTo(x + width * 0.42, ground - 48 - height);
      ctx.lineTo(x + width / 2, ground - 48);
      ctx.closePath();
      ctx.fill();
    }
    hillBand(ctx, w, ground - 46, 12, palette.near, 190, scroll * 0.06, 1.7);
  }

  function cliffs(ctx, w, ground, palette, scroll) {
    hillBand(ctx, w, ground - 120, 24, palette.far, 260, scroll * 0.02, 1.1);
    ctx.save();
    for (let i = 0; i < 5; i += 1) {
      const x = ((i * 0.26 + hash(i * 3.9)) * w - scroll * 0.045) % (w + 240) - 120;
      const width = 70 + hash(i * 5.1) * 90;
      const height = 70 + hash(i * 7.3) * 60;
      ctx.fillStyle = i % 2 === 0 ? palette.mid : palette.near;
      ctx.beginPath();
      ctx.moveTo(x - width / 2, ground - 30);
      ctx.lineTo(x - width * 0.36, ground - 30 - height);
      ctx.lineTo(x + width * 0.2, ground - 30 - height * 1.05);
      ctx.lineTo(x + width / 2, ground - 30);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = palette.detail;
      ctx.fillRect(x - width * 0.28, ground - 30 - height * 0.8, width * 0.56, 5);
      ctx.fillRect(x - width * 0.22, ground - 30 - height * 0.55, width * 0.44, 4);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  function forestLine(ctx, w, ground, palette, scroll) {
    hillBand(ctx, w, ground - 84, 18, palette.far, 250, scroll * 0.02, 1.4);
    for (let i = 0; i < 16; i += 1) {
      const x = ((i * 0.075 + hash(i * 3.1)) * w - scroll * 0.06) % (w + 80) - 40;
      const height = 48 + hash(i * 4.7) * 48;
      ctx.fillStyle = i % 2 === 0 ? palette.mid : palette.near;
      ctx.fillRect(x - 1.5, ground - 34 - height, 3, height);
      ctx.beginPath();
      ctx.arc(x, ground - 34 - height, 10 + hash(i * 5.9) * 8, 0, TAU);
      ctx.fill();
    }
    hillBand(ctx, w, ground - 30, 10, palette.near, 160, scroll * 0.08, 2.2);
  }

  function rocks(ctx, w, ground, palette, scroll) {
    hillBand(ctx, w, ground - 80, 20, palette.far, 220, scroll * 0.02, 1.9);
    for (let i = 0; i < 7; i += 1) {
      const x = ((i * 0.18 + hash(i * 2.3)) * w - scroll * 0.05) % (w + 160) - 80;
      const size = 20 + hash(i * 4.9) * 40;
      ctx.fillStyle = i % 2 === 0 ? palette.mid : palette.near;
      ctx.beginPath();
      ctx.ellipse(x, ground - 28, size, size * 0.62, hash(i) * 0.6, 0, TAU);
      ctx.fill();
    }
    hillBand(ctx, w, ground - 24, 8, palette.near, 140, scroll * 0.09, 0.6);
  }

  function waves(ctx, w, ground, palette, scroll) {
    ctx.save();
    ctx.fillStyle = palette.water;
    ctx.beginPath();
    ctx.moveTo(0, ground - 96);
    for (let x = 0; x <= w; x += 20) {
      ctx.lineTo(x, ground - 96 + Math.sin((x + scroll * 0.1) / 90) * 5);
    }
    ctx.lineTo(w, ground - 20);
    ctx.lineTo(0, ground - 20);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 0.5;
    for (let i = 0; i < 8; i += 1) {
      const y = ground - 84 + i * 9;
      ctx.strokeStyle = i % 2 === 0 ? palette.waterLight : palette.detail;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 16) {
        const wy = y + Math.sin((x + scroll * 0.14 + i * 30) / 42) * 2.4;
        if (x === 0) {
          ctx.moveTo(x, wy);
        } else {
          ctx.lineTo(x, wy);
        }
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function seabed(ctx, w, ground, palette, scroll) {
    hillBand(ctx, w, ground - 70, 16, palette.far, 260, scroll * 0.02, 0.4);
    hillBand(ctx, w, ground - 40, 12, palette.mid, 180, scroll * 0.05, 1.6);
    hillBand(ctx, w, ground - 16, 8, palette.near, 130, scroll * 0.09, 2.8);
  }

  function flat(ctx, w, ground, palette, scroll) {
    hillBand(ctx, w, ground - 78, 16, palette.far, 300, scroll * 0.02, 1.3);
    hillBand(ctx, w, ground - 42, 10, palette.mid, 210, scroll * 0.05, 2.1);
    hillBand(ctx, w, ground - 18, 6, palette.near, 150, scroll * 0.08, 0.4);
  }

  function landform(ctx, scene, w, ground, scroll) {
    const palette = scene.palette;
    switch (scene.landform) {
      case 'dunes':
        dunes(ctx, w, ground, palette, scroll);
        break;
      case 'mountains':
        mountains(ctx, w, ground, palette, scroll);
        break;
      case 'mesas':
        mesas(ctx, w, ground, palette, scroll);
        break;
      case 'cliffs':
        cliffs(ctx, w, ground, palette, scroll);
        break;
      case 'forest':
        forestLine(ctx, w, ground, palette, scroll);
        break;
      case 'rocks':
        rocks(ctx, w, ground, palette, scroll);
        break;
      case 'waves':
        waves(ctx, w, ground, palette, scroll);
        break;
      case 'seabed':
        seabed(ctx, w, ground, palette, scroll);
        break;
      case 'gorge':
        cliffs(ctx, w, ground, palette, scroll);
        break;
      default:
        flat(ctx, w, ground, palette, scroll);
    }
  }

  function waterBand(ctx, scene, w, ground, time, scroll) {
    if (!scene.waterBand || scene.underwater) {
      return;
    }
    const palette = scene.palette;
    ctx.save();
    ctx.fillStyle = palette.water;
    ctx.globalAlpha = 0.82;
    ctx.beginPath();
    ctx.moveTo(0, ground - 64);
    for (let x = 0; x <= w; x += 18) {
      ctx.lineTo(x, ground - 64 + Math.sin((x + scroll * 0.12) / 54) * 3);
    }
    ctx.lineTo(w, ground);
    ctx.lineTo(0, ground);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = palette.waterLight;
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 10; i += 1) {
      const y = ground - 58 + i * 6;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 20) {
        const wy = y + Math.sin((x + scroll * 0.16 + time * 12 + i * 22) / 36) * 1.8;
        if (x === 0) {
          ctx.moveTo(x, wy);
        } else {
          ctx.lineTo(x, wy);
        }
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function groundFill(ctx, scene, w, h, ground, time) {
    const palette = scene.palette;
    const gradient = ctx.createLinearGradient(0, ground, 0, h);
    gradient.addColorStop(0, palette.ground);
    gradient.addColorStop(1, palette.groundDark);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, ground, w, h - ground);
    ctx.fillStyle = palette.detail;
    ctx.globalAlpha = 0.18;
    for (let i = 0; i < 90; i += 1) {
      const x = hash(i * 2.9) * w;
      const y = ground + 4 + hash(i * 7.1) * (h - ground);
      ctx.fillRect(x, y, 1.4, 1.4);
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = palette.detail;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, ground + 1);
    ctx.lineTo(w, ground + 1);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function drawGum(ctx, x, base, scale, color, trunk, time) {
    const sway = Math.sin(time * 0.7 + x * 0.02) * 2;
    ctx.strokeStyle = trunk;
    ctx.lineWidth = 4 * scale;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, base);
    ctx.quadraticCurveTo(x + sway, base - 34 * scale, x + sway * 1.4, base - 62 * scale);
    ctx.stroke();
    ctx.fillStyle = color;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.arc(x + sway + (i - 1.5) * 14 * scale, base - 64 * scale - (i % 2) * 9 * scale, 12 * scale, 0, TAU);
      ctx.fill();
    }
  }

  function drawPalm(ctx, x, base, scale, color, trunk) {
    ctx.strokeStyle = trunk;
    ctx.lineWidth = 4 * scale;
    ctx.beginPath();
    ctx.moveTo(x, base);
    ctx.quadraticCurveTo(x + 4 * scale, base - 28 * scale, x + 9 * scale, base - 52 * scale);
    ctx.stroke();
    ctx.fillStyle = color;
    for (let i = 0; i < 6; i += 1) {
      const angle = -0.2 + (i / 5) * 2.4;
      ctx.beginPath();
      ctx.ellipse(x + 9 * scale + Math.cos(angle) * 14 * scale, base - 52 * scale + Math.sin(angle) * 9 * scale, 14 * scale, 3.2 * scale, angle, 0, TAU);
      ctx.fill();
    }
  }

  function drawReed(ctx, x, base, scale, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.2 * scale;
    for (let i = 0; i < 4; i += 1) {
      const rx = x + (i - 1.5) * 6 * scale;
      ctx.beginPath();
      ctx.moveTo(rx, base);
      ctx.quadraticCurveTo(rx + 3 * scale, base - 22 * scale, rx + 7 * scale, base - 38 * scale);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(rx + 7 * scale, base - 40 * scale, 2.4 * scale, 5 * scale, 0.15, 0, TAU);
      ctx.fill();
    }
  }

  function drawSpinifex(ctx, x, base, scale, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2 * scale;
    for (let i = 0; i < 9; i += 1) {
      const angle = -1.2 + i * 0.3;
      ctx.beginPath();
      ctx.moveTo(x, base);
      ctx.quadraticCurveTo(x + Math.cos(angle) * 10 * scale, base - 12 * scale, x + Math.cos(angle) * 18 * scale, base - Math.sin(angle) * 18 * scale);
      ctx.stroke();
    }
  }

  function drawFern(ctx, x, base, scale, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8 * scale;
    for (let i = 0; i < 7; i += 1) {
      const angle = -2.5 + i * 0.4;
      ctx.beginPath();
      ctx.moveTo(x, base);
      ctx.quadraticCurveTo(x + Math.cos(angle) * 12 * scale, base - 12 * scale, x + Math.cos(angle) * 20 * scale, base - 22 * scale);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(angle) * 20 * scale, base - 22 * scale, 5 * scale, 2 * scale, angle, 0, TAU);
      ctx.fill();
    }
  }

  function drawRock(ctx, x, base, scale, color, detail) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - 16 * scale, base);
    ctx.lineTo(x - 12 * scale, base - 12 * scale);
    ctx.lineTo(x - 2 * scale, base - 18 * scale);
    ctx.lineTo(x + 12 * scale, base - 12 * scale);
    ctx.lineTo(x + 16 * scale, base);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = detail;
    ctx.globalAlpha = 0.28;
    ctx.beginPath();
    ctx.ellipse(x - 3 * scale, base - 9 * scale, 6 * scale, 3 * scale, -0.2, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function drawTermite(ctx, x, base, scale, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - 8 * scale, base);
    ctx.quadraticCurveTo(x - 6 * scale, base - 24 * scale, x, base - 34 * scale);
    ctx.quadraticCurveTo(x + 6 * scale, base - 24 * scale, x + 8 * scale, base);
    ctx.closePath();
    ctx.fill();
  }

  function drawCoral(ctx, x, base, scale, color, detail) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 3 * scale;
    ctx.lineCap = 'round';
    for (let i = 0; i < 4; i += 1) {
      const angle = -1.4 + i * 0.42;
      ctx.beginPath();
      ctx.moveTo(x, base);
      ctx.quadraticCurveTo(x + Math.cos(angle) * 8 * scale, base - 12 * scale, x + Math.cos(angle) * 14 * scale, base - 20 * scale);
      ctx.stroke();
    }
    ctx.fillStyle = detail;
    ctx.beginPath();
    ctx.arc(x + 6 * scale, base - 22 * scale, 3.4 * scale, 0, TAU);
    ctx.fill();
  }

  function drawKelp(ctx, x, base, scale, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 3 * scale;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i += 1) {
      const kx = x + (i - 1) * 6 * scale;
      ctx.beginPath();
      ctx.moveTo(kx, base);
      ctx.bezierCurveTo(kx - 6 * scale, base - 14 * scale, kx + 6 * scale, base - 28 * scale, kx - 2 * scale, base - 42 * scale);
      ctx.stroke();
    }
  }

  function drawSeagrass(ctx, x, base, scale, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2 * scale;
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + (i - 2) * 4 * scale, base);
      ctx.quadraticCurveTo(x + (i - 2) * 5 * scale, base - 12 * scale, x + (i - 2) * 6 * scale, base - 24 * scale);
      ctx.stroke();
    }
  }

  function drawSaltbush(ctx, x, base, scale, color) {
    ctx.fillStyle = color;
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.arc(x + (i - 2) * 5 * scale, base - 8 * scale - (i % 2) * 4 * scale, 6 * scale, 0, TAU);
      ctx.fill();
    }
  }

  function drawGrass(ctx, x, base, scale, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.6 * scale;
    for (let i = 0; i < 6; i += 1) {
      const angle = -1.5 + i * 0.28;
      ctx.beginPath();
      ctx.moveTo(x, base);
      ctx.quadraticCurveTo(x + Math.cos(angle) * 6 * scale, base - 8 * scale, x + Math.cos(angle) * 10 * scale, base - 16 * scale);
      ctx.stroke();
    }
  }

  function drawBurrow(ctx, x, base, scale, color, detail) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, base - 4 * scale, 22 * scale, 10 * scale, 0, Math.PI, TAU);
    ctx.fill();
    ctx.fillStyle = detail;
    ctx.beginPath();
    ctx.ellipse(x, base - 5 * scale, 9 * scale, 6 * scale, 0, Math.PI, TAU);
    ctx.fill();
  }

  function drawLog(ctx, x, base, scale, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, base - 4 * scale, 20 * scale, 6 * scale, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.ellipse(x - 4 * scale, base - 6 * scale, 7 * scale, 2 * scale, 0, 0, TAU);
    ctx.fill();
  }

  function drawLily(ctx, x, base, scale, color, detail) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, base - 2 * scale, 12 * scale, 5 * scale, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = detail;
    ctx.beginPath();
    ctx.arc(x + 3 * scale, base - 6 * scale, 3 * scale, 0, TAU);
    ctx.fill();
  }

  function drawFlower(ctx, x, base, scale, color) {
    ctx.strokeStyle = '#4c6a3a';
    ctx.lineWidth = 1.4 * scale;
    ctx.beginPath();
    ctx.moveTo(x, base);
    ctx.lineTo(x, base - 12 * scale);
    ctx.stroke();
    ctx.fillStyle = color;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(i * 1.6) * 4 * scale, base - 13 * scale + Math.sin(i * 1.6) * 3 * scale, 3.4 * scale, 2 * scale, i * 1.6, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#2f2a2a';
    ctx.beginPath();
    ctx.arc(x, base - 13 * scale, 1.5 * scale, 0, TAU);
    ctx.fill();
  }

  function drawWreck(ctx, x, base, scale, color, detail) {
    ctx.fillStyle = '#3e3328';
    ctx.strokeStyle = '#241d16';
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.moveTo(x - 30 * scale, base);
    ctx.quadraticCurveTo(x - 26 * scale, base - 22 * scale, x - 10 * scale, base - 26 * scale);
    ctx.lineTo(x + 24 * scale, base - 26 * scale);
    ctx.quadraticCurveTo(x + 34 * scale, base - 16 * scale, x + 30 * scale, base);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2 * scale;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x - 18 * scale + i * 12 * scale, base - 24 * scale);
      ctx.lineTo(x - 22 * scale + i * 13 * scale, base - 2 * scale);
      ctx.stroke();
    }
    ctx.strokeStyle = '#2c231b';
    ctx.lineWidth = 3 * scale;
    ctx.beginPath();
    ctx.moveTo(x + 2 * scale, base - 26 * scale);
    ctx.quadraticCurveTo(x + 18 * scale, base - 48 * scale, x + 30 * scale, base - 56 * scale);
    ctx.stroke();
    ctx.fillStyle = detail;
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.ellipse(x - 8 * scale, base - 10 * scale, 12 * scale, 4 * scale, 0.1, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function drawPaperbark(ctx, x, base, scale, color, trunk) {
    ctx.strokeStyle = trunk;
    ctx.lineWidth = 5 * scale;
    ctx.beginPath();
    ctx.moveTo(x, base);
    ctx.lineTo(x + 2 * scale, base - 44 * scale);
    ctx.stroke();
    ctx.fillStyle = color;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.ellipse(x + (i - 1.5) * 9 * scale, base - 46 * scale - (i % 2) * 6 * scale, 9 * scale, 4 * scale, 0.2, 0, TAU);
      ctx.fill();
    }
  }

  function drawCoralBommie(ctx, x, base, scale, palette, seed) {
    ctx.fillStyle = palette.mid;
    ctx.beginPath();
    ctx.ellipse(x, base - 8 * scale, 34 * scale, 20 * scale, 0, Math.PI, TAU);
    ctx.fill();
    ctx.fillStyle = palette.near;
    ctx.beginPath();
    ctx.ellipse(x - 12 * scale, base - 6 * scale, 18 * scale, 13 * scale, 0.2, Math.PI, TAU);
    ctx.ellipse(x + 14 * scale, base - 5 * scale, 16 * scale, 11 * scale, -0.2, Math.PI, TAU);
    ctx.fill();
    ctx.strokeStyle = palette.detail;
    ctx.lineWidth = 3 * scale;
    ctx.lineCap = 'round';
    for (let i = 0; i < 7; i += 1) {
      const angle = -1.4 + i * 0.34 + hash(seed + i) * 0.2;
      const length = (18 + hash(seed * 2 + i) * 22) * scale;
      ctx.beginPath();
      ctx.moveTo(x + (i - 3) * 6 * scale, base - 14 * scale);
      ctx.quadraticCurveTo(x + Math.cos(angle) * length * 0.5, base - 22 * scale, x + Math.cos(angle) * length, base - 18 * scale - Math.sin(angle) * length * 0.7);
      ctx.stroke();
    }
  }

  function drawKelpStalk(ctx, x, base, height, width, color, time, seed) {
    const sway = Math.sin(time * 1.1 + seed) * 10;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, base);
    ctx.bezierCurveTo(x - sway, base - height * 0.35, x + sway, base - height * 0.7, x + sway * 0.6, base - height);
    ctx.stroke();
    ctx.fillStyle = color;
    for (let i = 1; i < 5; i += 1) {
      const t = i / 5;
      const lx = x + Math.sin(time * 1.1 + seed + t * 2) * 8 * t;
      const ly = base - height * t;
      ctx.beginPath();
      ctx.ellipse(lx + 5, ly, 7, 3, 0.5, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(lx - 5, ly + 4, 6, 2.6, -0.5, 0, TAU);
      ctx.fill();
    }
  }

  function drawOceanLandmark(ctx, scene, w, ground, time, scroll) {
    const palette = scene.palette;
    if (scene.id === 'coral-sea-sunbeams') {
      for (let i = 0; i < 3; i += 1) {
        const x = modRange(i * w * 0.42 + 80 - scroll * 0.12, w + 220) - 110;
        drawCoralBommie(ctx, x, ground + 4, 1.5 + hash(i * 3.2) * 0.9, palette, i * 4.7);
      }
      for (let i = 0; i < 4; i += 1) {
        const x = modRange(hash(i * 5.1) * w - scroll * 0.3, w + 80) - 40;
        drawKelpStalk(ctx, x, ground + 8, 22 + hash(i) * 24, 2.5, palette.waterLight, time, i);
      }
    } else if (scene.id === 'kelp-forest-drift') {
      for (let i = 0; i < 8; i += 1) {
        const x = modRange(i * w * 0.19 + 30 - scroll * (0.12 + i * 0.01), w + 120) - 60;
        drawKelpStalk(ctx, x, ground + 6, 90 + hash(i * 4.1) * 90, 3.5 + hash(i) * 2, i % 2 === 0 ? '#3f7e5e' : palette.near, time, i * 2.3);
      }
    } else if (scene.id === 'open-ocean-blue') {
      for (let i = 0; i < 3; i += 1) {
        const x = modRange(i * w * 0.45 + 120 - scroll * 0.08, w + 260) - 130;
        ctx.fillStyle = i % 2 === 0 ? palette.mid : palette.near;
        ctx.beginPath();
        ctx.ellipse(x, ground - 4, 70 + hash(i) * 40, 22 + hash(i * 2) * 14, 0, Math.PI, TAU);
        ctx.fill();
      }
      drawKelpStalk(ctx, modRange(w * 0.72 - scroll * 0.22, w + 120) - 60, ground + 6, 60, 3, palette.waterLight, time, 5);
    } else if (scene.id === 'shipwreck-reef') {
      const x = modRange(w * 0.62 - scroll * 0.06, w + 320) - 160;
      drawWreck(ctx, x, ground + 4, 2.6, palette.detail, palette.detail);
      drawCoralBommie(ctx, modRange(w * 0.18 - scroll * 0.16, w + 180) - 90, ground + 4, 1.4, palette, 9.1);
      for (let i = 0; i < 3; i += 1) {
        drawKelpStalk(ctx, modRange(hash(i * 3.3) * w - scroll * 0.26, w + 80) - 40, ground + 8, 28 + hash(i) * 26, 2.4, palette.waterLight, time, i * 3.7);
      }
    } else if (scene.id === 'deep-blue-night') {
      for (let i = 0; i < 5; i += 1) {
        const x = modRange(hash(i * 2.7) * w + Math.sin(time * 0.4 + i) * 14 - scroll * 0.08, w + 80) - 40;
        const y = ground - 90 - hash(i * 4.2) * 130;
        const glow = 0.25 + 0.25 * Math.abs(Math.sin(time * 1.6 + i));
        ctx.save();
        ctx.globalAlpha = glow;
        ctx.fillStyle = i % 2 === 0 ? '#f0a8c8' : '#9fe8ff';
        ctx.beginPath();
        ctx.arc(x, y, 10 + hash(i) * 7, Math.PI, 0);
        ctx.quadraticCurveTo(x + 8, y + 8, x, y + 6);
        ctx.quadraticCurveTo(x - 8, y + 8, x - 10, y);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = i % 2 === 0 ? '#f0a8c8' : '#9fe8ff';
        ctx.lineWidth = 1.4;
        for (let t = 0; t < 4; t += 1) {
          ctx.beginPath();
          ctx.moveTo(x - 6 + t * 4, y + 6);
          ctx.quadraticCurveTo(x - 8 + t * 4 + Math.sin(time * 2 + t) * 4, y + 16, x - 5 + t * 4, y + 24);
          ctx.stroke();
        }
        ctx.restore();
      }
      drawKelpStalk(ctx, modRange(w * 0.3 - scroll * 0.18, w + 120) - 60, ground + 6, 70, 3, '#1d4a5a', time, 3);
    }
  }

  function propColor(scene, kind) {
    const palette = scene.palette;
    if (kind === 'trunk') {
      return scene.night ? '#3c3630' : '#6a5540';
    }
    if (kind === 'detail') {
      return palette.detail;
    }
    return scene.night ? palette.mid : palette.near;
  }

  function drawProp(ctx, scene, kind, x, base, scale, time, seed) {
    const color = kind === 'flower' ? '#e24b3f' : kind === 'coral' ? scene.palette.waterLight : propColor(scene, 'body');
    const trunk = propColor(scene, 'trunk');
    if (kind === 'gum' || kind === 'snowgum' || kind === 'mulga') {
      drawGum(ctx, x, base, scale, color, kind === 'snowgum' ? '#d9d5c5' : trunk, time);
    } else if (kind === 'palm') {
      drawPalm(ctx, x, base, scale, color, trunk);
    } else if (kind === 'reed' || kind === 'button') {
      drawReed(ctx, x, base, scale, color);
    } else if (kind === 'spinifex') {
      drawSpinifex(ctx, x, base, scale, color);
    } else if (kind === 'fern') {
      drawFern(ctx, x, base, scale, color);
    } else if (kind === 'rock' || kind === 'boulder') {
      drawRock(ctx, x, base, scale, color, scene.palette.detail);
    } else if (kind === 'termite') {
      drawTermite(ctx, x, base, scale, color);
    } else if (kind === 'coral') {
      drawCoral(ctx, x, base, scale, color, scene.palette.detail);
    } else if (kind === 'kelp') {
      drawKelp(ctx, x, base, scale, color);
    } else if (kind === 'seagrass') {
      drawSeagrass(ctx, x, base, scale, color);
    } else if (kind === 'saltbush') {
      drawSaltbush(ctx, x, base, scale, color);
    } else if (kind === 'grass') {
      drawGrass(ctx, x, base, scale, color);
    } else if (kind === 'burrow') {
      drawBurrow(ctx, x, base, scale, color, scene.palette.groundDark);
    } else if (kind === 'log') {
      drawLog(ctx, x, base, scale, trunk);
    } else if (kind === 'lily') {
      drawLily(ctx, x, base, scale, scene.palette.waterLight, '#f3d4d8');
    } else if (kind === 'flower') {
      drawFlower(ctx, x, base, scale, color);
    } else if (kind === 'paperbark') {
      drawPaperbark(ctx, x, base, scale, color, '#e3ddc9');
    } else if (kind === 'wreck') {
      drawWreck(ctx, x, base, scale, color, scene.palette.detail);
    } else {
      drawRock(ctx, x, base, scale, color, scene.palette.detail);
    }
  }

  function props(ctx, scene, w, ground, time, scroll) {
    const list = scene.props || [];
    const boost = scene.underwater ? 1.55 : 1;
    for (let layer = 0; layer < 2; layer += 1) {
      const count = scene.underwater ? (layer === 0 ? 10 : 6) : (layer === 0 ? 7 : 4);
      for (let i = 0; i < count; i += 1) {
        const kind = list[(i + layer * 3) % list.length];
        const speed = layer === 0 ? 0.22 : 0.52;
        const x = modRange(hash(i * 3.7 + layer * 9.2) * (w + 160) - scroll * speed, w + 160) - 80;
        const baseScale = layer === 0 ? 0.7 + hash(i * 2.1) * 0.35 : 1.05 + hash(i * 4.4) * 0.5;
        const scale = baseScale * boost;
        const base = layer === 0 ? ground - 6 : ground + 4;
        drawProp(ctx, scene, kind, x, base, scale, time, i);
      }
    }
  }

  function modRange(value, span) {
    return ((value % span) + span) % span;
  }

  function ambient(ctx, scene, w, ground, time) {
    const kinds = scene.particles || [];
    const count = scene.underwater ? 42 : 26;
    for (let i = 0; i < count; i += 1) {
      const kind = kinds[i % kinds.length];
      if (kind === 'stars') {
        continue;
      }
      const x = modRange(hash(i * 4.1) * w + time * (kind === 'rain' ? 2 : 6) - (kind === 'rain' ? 0 : Math.sin(time + i) * 4), w);
      const y = ground * hash(i * 7.3) + Math.sin(time * 0.8 + i) * 8;
      ctx.save();
      if (kind === 'dust' || kind === 'seeds') {
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = scene.palette.detail;
        ctx.beginPath();
        ctx.arc(x, y, 1.4, 0, TAU);
        ctx.fill();
      } else if (kind === 'snow') {
        ctx.globalAlpha = 0.75;
        ctx.fillStyle = '#f2f6f8';
        ctx.beginPath();
        ctx.arc(x, modRange(y + time * 16 + i * 9, ground), 1.6 + hash(i) * 1.4, 0, TAU);
        ctx.fill();
      } else if (kind === 'rain') {
        ctx.globalAlpha = 0.35;
        ctx.strokeStyle = '#d9e6ea';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, modRange(y + time * 90, ground));
        ctx.lineTo(x - 4, modRange(y + time * 90, ground) + 14);
        ctx.stroke();
      } else if (kind === 'fireflies' || kind === 'moths') {
        ctx.globalAlpha = 0.35 + 0.45 * Math.abs(Math.sin(time * 2 + i));
        ctx.fillStyle = kind === 'fireflies' ? '#ffe89a' : '#d9c9a8';
        ctx.beginPath();
        ctx.arc(x, y, 1.8, 0, TAU);
        ctx.fill();
      } else if (kind === 'bubbles') {
        ctx.globalAlpha = 0.4;
        ctx.strokeStyle = '#d8fff7';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(x, modRange(y - time * 12 + i * 7, ground), 2 + hash(i) * 2, 0, TAU);
        ctx.stroke();
      } else if (kind === 'fish') {
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = i % 2 === 0 ? '#ffd98a' : '#8fd8e8';
        ctx.beginPath();
        ctx.ellipse(x, y, 6, 2.6, 0, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x + 5, y);
        ctx.lineTo(x + 10, y - 3);
        ctx.lineTo(x + 10, y + 3);
        ctx.closePath();
        ctx.fill();
      } else if (kind === 'birds') {
        ctx.globalAlpha = 0.45;
        ctx.strokeStyle = scene.night ? '#a9b7c9' : '#3c3548';
        ctx.lineWidth = 1.4;
        const flap = Math.sin(time * 6 + i) * 3;
        ctx.beginPath();
        ctx.moveTo(x - 5, y + flap);
        ctx.lineTo(x, y);
        ctx.lineTo(x + 5, y + flap);
        ctx.stroke();
      } else if (kind === 'dragonflies' || kind === 'butterflies') {
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = kind === 'dragonflies' ? '#9fe8ef' : '#f4c95d';
        ctx.beginPath();
        ctx.ellipse(x - 2, y, 3, 1.4, 0.3, 0, TAU);
        ctx.ellipse(x + 2, y, 3, 1.4, -0.3, 0, TAU);
        ctx.fill();
      } else if (kind === 'spray') {
        ctx.globalAlpha = 0.4;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(x, y * 0.6 + ground * 0.3, 1.5, 0, TAU);
        ctx.fill();
      } else if (kind === 'leaves') {
        ctx.globalAlpha = 0.45;
        ctx.fillStyle = scene.palette.detail;
        ctx.beginPath();
        ctx.ellipse(x, y, 3.4, 1.5, Math.sin(time + i) * 0.5, 0, TAU);
        ctx.fill();
      } else if (kind === 'mist') {
        ctx.globalAlpha = 0.12;
        ctx.fillStyle = '#e9f2f1';
        ctx.beginPath();
        ctx.ellipse(x, ground * 0.5 + hash(i) * ground * 0.3, 70, 18, 0, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function underwater(ctx, scene, w, h, ground, time) {
    if (!scene.underwater && !scene.haze) {
      return;
    }
    ctx.save();
    if (scene.underwater) {
      const gradient = ctx.createLinearGradient(0, 0, 0, h);
      if (scene.night) {
        gradient.addColorStop(0, 'rgba(4,20,40,0.5)');
        gradient.addColorStop(1, 'rgba(2,12,24,0.6)');
      } else {
        gradient.addColorStop(0, 'rgba(60,160,170,0.22)');
        gradient.addColorStop(1, 'rgba(10,70,80,0.32)');
      }
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = '#d8fff7';
      for (let i = 0; i < 5; i += 1) {
        const x = ((i * 0.23 + time * 0.02) % 1.2 - 0.1) * w;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + 40, 0);
        ctx.lineTo(x + 110, ground);
        ctx.lineTo(x + 20, ground);
        ctx.closePath();
        ctx.fill();
      }
    } else if (scene.haze) {
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = scene.palette.waterLight;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }

  function drawScene(ctx, scene, w, h, ground, time, scroll) {
    if (scene.theme) {
      Art.drawBackground(ctx, scene.theme, w, h, ground, time, scroll);
      return;
    }
    sky(ctx, scene, w, h, ground, time);
    landform(ctx, scene, w, ground, scroll * 0.5);
    waterBand(ctx, scene, w, ground, time, scroll);
    if (scene.underwater) {
      drawOceanLandmark(ctx, scene, w, ground, time, scroll);
    }
    props(ctx, scene, w, ground, time, scroll);
    groundFill(ctx, scene, w, h, ground, time);
    groundProps(ctx, scene, w, h, ground, time, scroll);
    ambient(ctx, scene, w, ground, time);
    underwater(ctx, scene, w, h, ground, time);
  }

  function groundProps(ctx, scene, w, h, ground, time, scroll) {
    const list = scene.props || [];
    for (let i = 0; i < 5; i += 1) {
      const kind = list[i % list.length];
      const x = modRange(hash(i * 6.7 + 3.3) * (w + 120) - scroll * 0.85, w + 120) - 60;
      drawProp(ctx, scene, kind, x, ground + 6, 0.8 + hash(i * 3.1) * 0.35, time, i + 20);
    }
  }

  Art.drawScene = drawScene;
})();
