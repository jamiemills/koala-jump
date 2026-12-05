(function () {
  'use strict';

  const TAU = Math.PI * 2;
  const Art = window.KoalaArt;
  const baseKoala = Art.drawKoala;

  const INK = '#393244';

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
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

  function poseTransform(ctx, options) {
    const pose = options.pose || 'run';
    const run = options.run || 0;
    const time = options.time || 0;
    const vy = options.vy || 0;
    let bob = 0;
    let tilt = 0;
    if (pose === 'run') {
      bob = -Math.abs(Math.sin(run * 2)) * 2.6;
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
    return pose;
  }

  function limbAngles(pose, run, time) {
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
    return { legSwing: legSwing, armAngle: armAngle };
  }

  function drawEarRound(ctx, x, y, radius, outer, inner, tilt) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.fillStyle = outer;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = inner;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.55, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawEarLong(ctx, x, y, height, width, outer, inner, tilt) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.fillStyle = outer;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, -height / 2, width, height / 1.7, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = inner;
    ctx.beginPath();
    ctx.ellipse(0, -height / 2, width * 0.52, height / 2.3, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawEarPointy(ctx, x, y, height, width, outer, inner, tilt) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.fillStyle = outer;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-width, 4);
    ctx.lineTo(0, -height);
    ctx.lineTo(width, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = inner;
    ctx.beginPath();
    ctx.moveTo(-width * 0.45, 2);
    ctx.lineTo(0, -height * 0.66);
    ctx.lineTo(width * 0.45, 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawEye(ctx, x, y, blink, hurt) {
    if (hurt) {
      ctx.strokeStyle = '#2a232e';
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 3, y - 3);
      ctx.lineTo(x + 3, y + 3);
      ctx.moveTo(x + 3, y - 3);
      ctx.lineTo(x - 3, y + 3);
      ctx.stroke();
      return;
    }
    if (blink) {
      ctx.strokeStyle = '#2a232e';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(x, y, 3, 0.15, Math.PI - 0.15);
      ctx.stroke();
      return;
    }
    ctx.fillStyle = '#2a232e';
    ctx.beginPath();
    ctx.arc(x, y, 3.1, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#fff8e9';
    ctx.beginPath();
    ctx.arc(x + 1, y - 1.1, 1.05, 0, TAU);
    ctx.fill();
  }

  function drawMammal(ctx, options, species) {
    const pose = options.pose || 'run';
    const run = options.run || 0;
    const time = options.time || 0;
    const blink = Boolean(options.blink);
    const scale = options.scale === undefined ? 1 : options.scale;
    const angles = limbAngles(pose, run, time);
    const legSwing = angles.legSwing;
    const hurt = pose === 'hurt';
    const palette = species.colors;

    ctx.save();
    ctx.translate(options.x, options.y);
    ctx.scale(scale, scale);
    poseTransform(ctx, options);

    if (species.tail === 'kangaroo') {
      ctx.fillStyle = palette.shade;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-8, -28);
      ctx.bezierCurveTo(-34, -26, -44, -10, -46, -3);
      ctx.quadraticCurveTo(-30, -4, -20, -16);
      ctx.bezierCurveTo(-18, -22, -12, -26, -6, -26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (species.tail === 'flat') {
      ctx.fillStyle = palette.shade;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(-26, -20, 15, 6, 0.35, 0, TAU);
      ctx.fill();
      ctx.stroke();
    } else if (species.tail === 'thin') {
      ctx.strokeStyle = palette.body;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-12, -25);
      ctx.quadraticCurveTo(-30, -20, -36, -8);
      ctx.stroke();
    } else if (species.tail === 'stub') {
      ctx.fillStyle = palette.shade;
      ctx.beginPath();
      ctx.arc(-18, -24, 5.5, 0, TAU);
      ctx.fill();
    } else if (species.tail === 'bushy') {
      ctx.fillStyle = palette.shade;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(-20, -22, 13, 7, 0.5, 0, TAU);
      ctx.fill();
      ctx.stroke();
    } else if (species.tail === 'fluke') {
      ctx.fillStyle = palette.shade;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-18, -24);
      ctx.quadraticCurveTo(-32, -32, -42, -28);
      ctx.quadraticCurveTo(-34, -20, -18, -18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-18, -18);
      ctx.quadraticCurveTo(-32, -8, -40, -12);
      ctx.quadraticCurveTo(-32, -20, -18, -24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    capsule(ctx, -10, -18, -12 + Math.cos(-legSwing) * 4, 14, 6, palette.shade, INK);
    ctx.fillStyle = palette.shade;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-12 + Math.cos(-legSwing) * 4, 16, 8, 4.4, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();

    capsule(ctx, -4, -46, 2, -32, 5, palette.shade, INK);

    ctx.fillStyle = palette.body;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, -40, 24, 28, 0.04, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = palette.belly;
    ctx.beginPath();
    ctx.ellipse(7, -34, 13, 17, 0.08, 0, TAU);
    ctx.fill();

    capsule(ctx, 11, -18, 13 + Math.cos(legSwing) * 4, 14, 6, palette.body, INK);
    ctx.fillStyle = palette.shade;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(13 + Math.cos(legSwing) * 4, 16, 8, 4.4, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();

    if (species.quills) {
      ctx.fillStyle = species.quillColor || '#d9c6a0';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 9; i += 1) {
        const angle = -1.1 + i * 0.28;
        const qx = Math.cos(angle) * 22;
        const qy = -40 + Math.sin(angle) * 26;
        ctx.beginPath();
        ctx.moveTo(qx - 3, qy + 4);
        ctx.lineTo(qx, qy + 22);
        ctx.lineTo(qx + 3, qy + 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }

    if (species.stripe) {
      ctx.fillStyle = '#f1ead9';
      ctx.beginPath();
      ctx.moveTo(-14, -62);
      ctx.quadraticCurveTo(-4, -52, -10, -24);
      ctx.quadraticCurveTo(-16, -34, -20, -54);
      ctx.closePath();
      ctx.fill();
    }

    if (species.dorsal) {
      ctx.fillStyle = palette.shade;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-16, -60);
      ctx.quadraticCurveTo(-10, -82, 2, -70);
      ctx.quadraticCurveTo(-6, -62, -4, -56);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    if (species.ear === 'long') {
      drawEarLong(ctx, -6, -88, 26, 7, palette.body, palette.inner, -0.18);
      drawEarLong(ctx, 22, -90, 28, 7.5, palette.body, palette.inner, 0.16);
    } else if (species.ear === 'huge') {
      drawEarLong(ctx, -4, -90, 40, 8, palette.body, palette.inner, -0.2);
      drawEarLong(ctx, 24, -92, 42, 8.5, palette.body, palette.inner, 0.18);
    } else if (species.ear === 'pointy') {
      drawEarPointy(ctx, -2, -88, 18, 8, palette.body, palette.inner, -0.2);
      drawEarPointy(ctx, 24, -89, 19, 8, palette.body, palette.inner, 0.2);
    } else if (species.ear === 'small') {
      drawEarRound(ctx, -4, -86, 7, palette.body, palette.inner, -0.2);
      drawEarRound(ctx, 24, -88, 7, palette.body, palette.inner, 0.2);
    } else if (species.ear === 'round') {
      drawEarRound(ctx, -3, -90, 11, palette.body, palette.inner, -0.2);
      drawEarRound(ctx, 25, -91, 11, palette.body, palette.inner, 0.2);
    }

    ctx.fillStyle = palette.body;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(11, -74, 23, 21, -0.02, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = palette.muzzle;
    ctx.beginPath();
    ctx.ellipse(20, -67, 12, 10, -0.12, 0, TAU);
    ctx.fill();

    if (species.beak === 'platypus') {
      ctx.fillStyle = '#4f5560';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(33, -65, 14, 6, 0.06, 0, TAU);
      ctx.fill();
      ctx.stroke();
    } else if (species.beak === 'long') {
      ctx.fillStyle = palette.muzzle;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(36, -66, 14, 4.4, 0.04, 0, TAU);
      ctx.fill();
      ctx.stroke();
    } else if (species.beak === 'short') {
      ctx.fillStyle = '#3a2f2c';
      ctx.beginPath();
      ctx.ellipse(32, -66, 5.4, 4.2, -0.2, 0, TAU);
      ctx.fill();
    } else if (species.beak === 'dolphin') {
      ctx.fillStyle = palette.muzzle;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(28, -70);
      ctx.quadraticCurveTo(42, -68, 48, -64);
      ctx.quadraticCurveTo(40, -60, 28, -63);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#5b6872';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(43, -64);
      ctx.lineTo(47, -64);
      ctx.stroke();
    }

    if (species.smile) {
      ctx.strokeStyle = '#5b4f55';
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(22, -60);
      ctx.quadraticCurveTo(27, -57, 32, -59.5);
      ctx.stroke();
    }

    if (species.blush) {
      ctx.fillStyle = '#e9aeb5';
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.arc(1, -64, 4.2, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    drawEye(ctx, 5, -78, blink, hurt);
    drawEye(ctx, 18, -80, blink, hurt);

    capsule(ctx, 15, -50, 15 + Math.cos(angles.armAngle) * 14, -50 + Math.sin(angles.armAngle) * 14, 5, palette.body, INK);

    if (species.collar) {
      ctx.strokeStyle = species.collar;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-2, -55);
      ctx.quadraticCurveTo(9, -52, 20, -54);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawKookaburra(ctx, options) {
    const pose = options.pose || 'run';
    const run = options.run || 0;
    const time = options.time || 0;
    const blink = Boolean(options.blink);
    const scale = options.scale === undefined ? 1 : options.scale;
    const angles = limbAngles(pose, run, time);
    const hurt = pose === 'hurt';

    ctx.save();
    ctx.translate(options.x, options.y);
    ctx.scale(scale, scale);
    poseTransform(ctx, options);

    ctx.strokeStyle = '#6b5a44';
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-2, -18);
    ctx.lineTo(-4, 10);
    ctx.moveTo(6, -18);
    ctx.lineTo(8, 10);
    ctx.stroke();
    ctx.strokeStyle = '#3b2f26';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-9, 12);
    ctx.lineTo(-2, 12);
    ctx.moveTo(4, 12);
    ctx.lineTo(11, 12);
    ctx.stroke();

    ctx.fillStyle = '#7a5b3f';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(-12, -30, 20, 9, 0.16, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3d6f8d';
    ctx.beginPath();
    ctx.ellipse(-13, -32, 14, 5, 0.16, 0, TAU);
    ctx.fill();

    ctx.fillStyle = '#e8dcc2';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, -40, 20, 24, 0.05, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#c9a26a';
    ctx.beginPath();
    ctx.ellipse(-2, -32, 12, 15, 0.08, 0, TAU);
    ctx.fill();

    ctx.save();
    ctx.translate(10, -48);
    ctx.rotate(angles.armAngle * 0.7);
    ctx.fillStyle = '#7a5b3f';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(8, 0, 13, 7, 0.1, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#e8dcc2';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(9, -66, 19, 18, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#7a5b3f';
    ctx.beginPath();
    ctx.ellipse(8, -70, 16, 5.5, -0.08, 0, TAU);
    ctx.fill();

    ctx.fillStyle = '#d9c39a';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(24, -68);
    ctx.lineTo(44, -63);
    ctx.lineTo(25, -58);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#7a5b3f';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(25, -63);
    ctx.lineTo(41, -63);
    ctx.stroke();

    drawEye(ctx, 10, -72, blink, hurt);
    drawEye(ctx, 18, -73, blink, hurt);

    ctx.fillStyle = '#8f6c48';
    ctx.beginPath();
    ctx.ellipse(-20, -26, 9, 4, 0.3, 0, TAU);
    ctx.fill();

    ctx.restore();
  }

  function drawEmu(ctx, options) {
    const pose = options.pose || 'run';
    const run = options.run || 0;
    const time = options.time || 0;
    const blink = Boolean(options.blink);
    const scale = options.scale === undefined ? 1 : options.scale;
    const angles = limbAngles(pose, run, time);
    const legSwing = angles.legSwing;
    const hurt = pose === 'hurt';

    ctx.save();
    ctx.translate(options.x, options.y);
    ctx.scale(scale, scale);
    poseTransform(ctx, options);

    ctx.strokeStyle = '#7d6f5e';
    ctx.lineWidth = 4.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-2, -26);
    ctx.lineTo(-6 - legSwing * 8, 12);
    ctx.moveTo(5, -26);
    ctx.lineTo(10 + legSwing * 8, 12);
    ctx.stroke();
    ctx.strokeStyle = '#4b4137';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14 - legSwing * 8, 13);
    ctx.lineTo(-2 - legSwing * 8, 13);
    ctx.moveTo(4 + legSwing * 8, 13);
    ctx.lineTo(16 + legSwing * 8, 13);
    ctx.stroke();

    ctx.fillStyle = '#8a7b68';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(-4, -44, 22, 26, 0.08, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#a99a84';
    ctx.beginPath();
    ctx.ellipse(4, -38, 11, 16, 0.1, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = '#8a7b68';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(2, -62);
    ctx.quadraticCurveTo(8, -82, 8, -98);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(2, -62);
    ctx.quadraticCurveTo(8, -82, 8, -98);
    ctx.stroke();

    ctx.fillStyle = '#8a7b68';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(11, -104, 12, 11, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#4b4137';
    ctx.beginPath();
    ctx.moveTo(20, -105);
    ctx.lineTo(32, -102);
    ctx.lineTo(20, -99);
    ctx.closePath();
    ctx.fill();

    drawEye(ctx, 8, -107, blink, hurt);
    drawEye(ctx, 15, -108, blink, hurt);

    ctx.fillStyle = '#8a7b68';
    ctx.beginPath();
    ctx.ellipse(-18, -44, 10, 14, -0.2, 0, TAU);
    ctx.fill();

    ctx.restore();
  }

  function drawDolphin(ctx, options) {
    const pose = options.pose || 'run';
    const run = options.run || 0;
    const time = options.time || 0;
    const blink = Boolean(options.blink);
    const scale = options.scale === undefined ? 1 : options.scale;
    const hurt = pose === 'hurt';
    const swim = pose === 'run' ? Math.sin(run * 2.4) * 3 : 0;
    const tilt = pose === 'title' ? Math.sin(time * 1.8) * 0.03 : 0;

    ctx.save();
    ctx.translate(options.x, options.y);
    ctx.scale(scale * 1.16, scale * 1.16);
    poseTransform(ctx, options);
    ctx.translate(0, swim);
    ctx.rotate(tilt);

    ctx.fillStyle = '#5f93b0';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-28, -44);
    ctx.quadraticCurveTo(-42, -54, -50, -62);
    ctx.quadraticCurveTo(-44, -46, -30, -36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-28, -40);
    ctx.quadraticCurveTo(-44, -30, -50, -22);
    ctx.quadraticCurveTo(-40, -32, -24, -34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const body = ctx.createLinearGradient(0, -70, 0, -26);
    body.addColorStop(0, '#86bdd6');
    body.addColorStop(1, '#6398b4');
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.ellipse(-2, -48, 35, 21, -0.08, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e6f2f5';
    ctx.beginPath();
    ctx.ellipse(2, -38, 27, 11, -0.04, 0, TAU);
    ctx.fill();

    ctx.fillStyle = '#5f93b0';
    ctx.beginPath();
    ctx.moveTo(-8, -66);
    ctx.quadraticCurveTo(0, -84, 14, -64);
    ctx.quadraticCurveTo(4, -60, -8, -66);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(6, -32, 12, 5, 0.4, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#86bdd6';
    ctx.beginPath();
    ctx.ellipse(24, -54, 18, 15, 0.06, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#6fa5c0';
    ctx.beginPath();
    ctx.moveTo(34, -58);
    ctx.quadraticCurveTo(48, -57, 54, -53);
    ctx.quadraticCurveTo(46, -49, 33, -51);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#4f788d';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(49, -53);
    ctx.lineTo(53, -53);
    ctx.stroke();

    ctx.fillStyle = '#4f788d';
    ctx.beginPath();
    ctx.moveTo(18, -68);
    ctx.quadraticCurveTo(22, -76, 27, -67);
    ctx.closePath();
    ctx.fill();

    drawEye(ctx, 28, -58, blink, hurt);
    if (!hurt) {
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath();
      ctx.arc(30, -55, 1.2, 0, TAU);
      ctx.fill();
    }

    ctx.strokeStyle = 'rgba(79,120,141,0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(20, -44, 8, 0.2, Math.PI - 0.2);
    ctx.stroke();

    ctx.restore();
  }

  function drawHero(ctx, animalId, options) {
    if (animalId === 'koala') {
      baseKoala(ctx, options);
      return;
    }
    if (animalId === 'kookaburra') {
      drawKookaburra(ctx, options);
      return;
    }
    if (animalId === 'emu') {
      drawEmu(ctx, options);
      return;
    }
    if (animalId === 'dolphin') {
      drawDolphin(ctx, options);
      return;
    }
    const species = SPECIES[animalId];
    if (!species) {
      baseKoala(ctx, options);
      return;
    }
    drawMammal(ctx, options, species);
  }

  const SPECIES = {
    kangaroo: {
      colors: { body: '#c8784b', shade: '#a55a37', belly: '#ecc8a2', muzzle: '#e9c39d', inner: '#e9b6ab' },
      ear: 'long', tail: 'kangaroo', beak: 'long', quills: false, stripe: false, smile: false, blush: false
    },
    platypus: {
      colors: { body: '#8a6a4e', shade: '#73553d', belly: '#c9a982', muzzle: '#b08e68', inner: '#d8b59a' },
      ear: 'small', tail: 'flat', beak: 'platypus', quills: false, stripe: false, smile: false, blush: true
    },
    echidna: {
      colors: { body: '#7d6248', shade: '#65503b', belly: '#c7ab88', muzzle: '#b79a77', inner: '#d8b59a' },
      ear: 'small', tail: 'stub', beak: 'long', quills: true, quillColor: '#e0cfaa', stripe: false, smile: false, blush: false
    },
    'tasmanian-devil': {
      colors: { body: '#3d3439', shade: '#2c2529', belly: '#a89a8e', muzzle: '#d9cfc2', inner: '#b98d84' },
      ear: 'pointy', tail: 'thin', beak: 'short', quills: false, stripe: true, smile: false, blush: false
    },
    wombat: {
      colors: { body: '#a67756', shade: '#8a6248', belly: '#d9b28c', muzzle: '#c79a75', inner: '#d4a48d' },
      ear: 'small', tail: 'stub', beak: 'short', quills: false, stripe: false, smile: false, blush: false
    },
    quokka: {
      colors: { body: '#c99a62', shade: '#ab7f4b', belly: '#efd0a4', muzzle: '#e0b986', inner: '#e3a9a1' },
      ear: 'round', tail: 'thin', beak: 'short', quills: false, stripe: false, smile: true, blush: true
    },
    bilby: {
      colors: { body: '#9b8b7a', shade: '#7f7163', belly: '#d8cab8', muzzle: '#cbb8a2', inner: '#d9b8b0' },
      ear: 'huge', tail: 'thin', beak: 'long', quills: false, stripe: false, smile: false, blush: false
    },
    dolphin: {
      colors: { body: '#7fb3cf', shade: '#5f93b0', belly: '#e6f2f5', muzzle: '#6fa5c0', inner: '#c9e3ee' },
      ear: 'none', tail: 'fluke', beak: 'dolphin', quills: false, stripe: false, smile: true, blush: false, dorsal: true
    }
  };

  Art.drawHero = drawHero;
})();
