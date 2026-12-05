(function () {
  'use strict';

  const TAU = Math.PI * 2;
  const Art = window.KoalaArt;
  const baseWombat = Art.drawWombat;
  const baseKangaroo = Art.drawKangaroo;

  const INK = '#3b2a26';

  function stomp(time) {
    return Math.abs(Math.sin(time * 8.5)) * 2;
  }

  function drawBirdBoss(ctx, options, kind) {
    const x = options.x;
    const y = options.y;
    const scale = options.scale === undefined ? 1 : options.scale;
    const time = options.time || 0;
    const bounce = stomp(time);
    const angry = kind !== 'emu';

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.translate(0, -bounce);

    if (kind === 'eagle') {
      ctx.fillStyle = '#5a4636';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(20, -58);
      ctx.bezierCurveTo(52, -92, 70, -60, 48, -36);
      ctx.bezierCurveTo(40, -28, 28, -34, 24, -44);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-6, -58);
      ctx.bezierCurveTo(-38, -96, -62, -62, -40, -36);
      ctx.bezierCurveTo(-30, -28, -16, -34, -12, -46);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.strokeStyle = kind === 'emu' ? '#6a5c4c' : '#5a4636';
    ctx.lineWidth = kind === 'emu' ? 5 : 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, -34);
    ctx.lineTo(-16, 0);
    ctx.moveTo(10, -34);
    ctx.lineTo(18, 0);
    ctx.stroke();
    ctx.strokeStyle = '#3b332a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-27, 1);
    ctx.lineTo(-8, 1);
    ctx.moveTo(9, 1);
    ctx.lineTo(28, 1);
    ctx.stroke();

    const bodyColor = kind === 'cassowary' ? '#2f4a4a' : kind === 'eagle' ? '#5a4636' : '#7d7568';
    const bellyColor = kind === 'cassowary' ? '#3d6261' : kind === 'eagle' ? '#8a7058' : '#a99a84';

    ctx.fillStyle = bodyColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(-2, -58, 34, 38, 0.05, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = bellyColor;
    ctx.beginPath();
    ctx.ellipse(8, -50, 18, 24, 0.1, 0, TAU);
    ctx.fill();

    if (kind === 'eagle') {
      ctx.fillStyle = '#7a5a3e';
      ctx.beginPath();
      ctx.moveTo(-22, -72);
      ctx.quadraticCurveTo(-4, -60, 18, -72);
      ctx.quadraticCurveTo(-2, -54, -22, -72);
      ctx.fill();
    }

    const neckColor = kind === 'cassowary' ? '#427a8a' : bodyColor;
    ctx.strokeStyle = neckColor;
    ctx.lineWidth = kind === 'emu' ? 15 : 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(2, -82);
    ctx.quadraticCurveTo(8, -102, 6, -118);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(2, -82);
    ctx.quadraticCurveTo(8, -102, 6, -118);
    ctx.stroke();

    ctx.fillStyle = kind === 'cassowary' ? '#427a8a' : bodyColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(8, -126, 16, 15, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();

    if (kind === 'cassowary') {
      ctx.fillStyle = '#b9c2b0';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(2, -140);
      ctx.quadraticCurveTo(6, -154, 12, -146);
      ctx.lineTo(16, -136);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#c7453e';
      ctx.beginPath();
      ctx.ellipse(16, -116, 5, 8, 0.2, 0, TAU);
      ctx.fill();
    }

    ctx.fillStyle = kind === 'emu' ? '#3b332a' : '#d9c08d';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(22, -128);
    ctx.lineTo(42, -122);
    ctx.lineTo(22, -116);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = kind === 'cassowary' ? '#e8e4c8' : '#f2e7c5';
    ctx.beginPath();
    ctx.arc(4, -132, 4.6, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#211d18';
    ctx.beginPath();
    ctx.arc(3, -132, 2.6, 0, TAU);
    ctx.fill();

    if (angry) {
      ctx.strokeStyle = '#211d18';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-3, -142);
      ctx.lineTo(9, -137);
      ctx.stroke();
    }

    ctx.fillStyle = kind === 'eagle' ? '#4f3d2c' : bodyColor;
    ctx.beginPath();
    ctx.ellipse(-26, -62, 14, 20, 0.3, 0, TAU);
    ctx.fill();

    ctx.restore();
  }

  function drawCrocodile(ctx, options) {
    const x = options.x;
    const y = options.y;
    const scale = options.scale === undefined ? 1 : options.scale;
    const time = options.time || 0;
    const sway = Math.sin(time * 7) * 3;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    ctx.fillStyle = '#4f6136';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(48, -22);
    ctx.quadraticCurveTo(80, -30, 96, -12);
    ctx.quadraticCurveTo(74, -8, 48, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(0, -26, 58, 20, 0.02, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#6f8047';
    ctx.beginPath();
    ctx.ellipse(0, -18, 50, 10, 0.02, 0, TAU);
    ctx.fill();

    ctx.fillStyle = '#4f6136';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-50, -26);
    ctx.lineTo(-96, -20 + sway);
    ctx.lineTo(-78, -36 + sway);
    ctx.lineTo(-44, -38);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e8e2cc';
    for (let i = 0; i < 8; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-88 + i * 5, -22 + sway);
      ctx.lineTo(-86 + i * 5, -16 + sway);
      ctx.lineTo(-84 + i * 5, -22 + sway);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = '#4f6136';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-18 + i * 15, -44);
      ctx.lineTo(-13 + i * 15, -54);
      ctx.lineTo(-8 + i * 15, -44);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle = '#f2e7c5';
    ctx.beginPath();
    ctx.arc(-58, -34, 4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#221e1a';
    ctx.beginPath();
    ctx.arc(-58, -34, 2.2, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = '#3f4a2c';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-44, -12);
    ctx.lineTo(-52, 0);
    ctx.moveTo(-20, -12);
    ctx.lineTo(-24, 0);
    ctx.moveTo(26, -12);
    ctx.lineTo(32, 0);
    ctx.stroke();

    ctx.restore();
  }

  function drawShark(ctx, options) {
    const x = options.x;
    const y = options.y;
    const scale = options.scale === undefined ? 1 : options.scale;
    const time = options.time || 0;
    const sway = Math.sin(time * 6) * 4;
    const tiger = Boolean(options.tiger);

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    ctx.fillStyle = tiger ? '#8a8a6a' : '#72828c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-66, -38);
    ctx.bezierCurveTo(-40, -66, 30, -66, 62, -34);
    ctx.quadraticCurveTo(78, -22, 96, -36 + sway);
    ctx.quadraticCurveTo(84, -12, 58, -14);
    ctx.bezierCurveTo(26, -4, -32, -8, -66, -30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e6e2d6';
    ctx.beginPath();
    ctx.moveTo(-58, -28);
    ctx.bezierCurveTo(-26, -14, 34, -14, 66, -24);
    ctx.quadraticCurveTo(30, -8, -30, -14);
    ctx.closePath();
    ctx.fill();

    if (tiger) {
      ctx.save();
      ctx.strokeStyle = 'rgba(58,62,50,0.7)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for (let i = 0; i < 6; i += 1) {
        const sx = -44 + i * 15;
        const top = -52 + Math.abs(i - 2.5) * 3;
        ctx.beginPath();
        ctx.moveTo(sx, top);
        ctx.quadraticCurveTo(sx + 3, -36, sx - 2, -22);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.fillStyle = tiger ? '#8a8a6a' : '#72828c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-6, -62);
    ctx.lineTo(10, -88);
    ctx.lineTo(26, -58);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(2, -18);
    ctx.lineTo(-8, 0);
    ctx.lineTo(18, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#2f3136';
    ctx.beginPath();
    ctx.ellipse(-52, -34, 10, 6, -0.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#f2e7c5';
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-58 + i * 4, -32);
      ctx.lineTo(-55 + i * 4, -26);
      ctx.lineTo(-52 + i * 4, -32);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = '#1f2226';
    ctx.beginPath();
    ctx.arc(-44, -42, 3, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = '#5a6a73';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.arc(-22 + i * 8, -38, 5, -0.5, 0.5);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawHammerhead(ctx, options) {
    const x = options.x;
    const y = options.y;
    const scale = options.scale === undefined ? 1 : options.scale;
    const time = options.time || 0;
    const sway = Math.sin(time * 7) * 4;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    ctx.fillStyle = '#78888f';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-58, -40);
    ctx.bezierCurveTo(-32, -66, 34, -66, 66, -36);
    ctx.quadraticCurveTo(82, -26, 96, -38 + sway);
    ctx.quadraticCurveTo(86, -14, 58, -16);
    ctx.bezierCurveTo(26, -6, -28, -10, -58, -32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e6e2d6';
    ctx.beginPath();
    ctx.moveTo(-52, -30);
    ctx.bezierCurveTo(-20, -16, 32, -16, 64, -26);
    ctx.quadraticCurveTo(28, -10, -26, -16);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#78888f';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-4, -62);
    ctx.lineTo(12, -88);
    ctx.lineTo(28, -58);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(2, -20);
    ctx.lineTo(-10, -2);
    ctx.lineTo(20, -18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#6f7f86';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-64, -44);
    ctx.quadraticCurveTo(-82, -56, -94, -48);
    ctx.quadraticCurveTo(-84, -32, -64, -36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-64, -40);
    ctx.quadraticCurveTo(-84, -32, -92, -24);
    ctx.quadraticCurveTo(-78, -38, -62, -44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f2e7c5';
    ctx.beginPath();
    ctx.arc(-88, -45, 4.4, 0, TAU);
    ctx.arc(-92, -34, 3.4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#1f262a';
    ctx.beginPath();
    ctx.arc(-88, -45, 2.4, 0, TAU);
    ctx.arc(-92, -34, 1.9, 0, TAU);
    ctx.fill();

    ctx.fillStyle = '#2f3136';
    ctx.beginPath();
    ctx.ellipse(-56, -34, 9, 5, -0.15, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#f2e7c5';
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-62 + i * 4, -32);
      ctx.lineTo(-59 + i * 4, -26);
      ctx.lineTo(-56 + i * 4, -32);
      ctx.closePath();
      ctx.fill();
    }

    ctx.strokeStyle = '#5a6a73';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.arc(-20 + i * 8, -38, 5, -0.5, 0.5);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawJellyBoss(ctx, options) {
    const x = options.x;
    const y = options.y;
    const scale = options.scale === undefined ? 1 : options.scale;
    const time = options.time || 0;
    const pulse = 1 + Math.sin(time * 3.4) * 0.07;
    const bob = Math.sin(time * 2.2) * 6;

    ctx.save();
    ctx.translate(x, y - 12 + bob);
    ctx.scale(scale * pulse, scale);

    ctx.strokeStyle = 'rgba(233,170,196,0.65)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let i = 0; i < 9; i += 1) {
      const px = -42 + i * 10;
      ctx.beginPath();
      ctx.moveTo(px, -58);
      ctx.bezierCurveTo(px - 10 + Math.sin(time * 3 + i) * 8, -30, px + 12 + Math.sin(time * 2.4 + i) * 9, -10, px - 2 + Math.sin(time * 3 + i) * 10, 6);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(226,138,172,0.82)';
    ctx.strokeStyle = 'rgba(109,62,89,0.75)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, -72, 58, 40, 0, Math.PI, TAU);
    ctx.quadraticCurveTo(48, -44, 28, -46);
    ctx.quadraticCurveTo(14, -38, 0, -46);
    ctx.quadraticCurveTo(-14, -38, -28, -46);
    ctx.quadraticCurveTo(-48, -44, -58, -72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(255,220,236,0.55)';
    ctx.beginPath();
    ctx.ellipse(-14, -84, 20, 13, -0.2, 0, TAU);
    ctx.fill();

    ctx.fillStyle = '#3a2131';
    ctx.beginPath();
    ctx.ellipse(-18, -68, 5, 6, -0.2, 0, TAU);
    ctx.ellipse(18, -68, 5, 6, 0.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#ffe6f1';
    ctx.beginPath();
    ctx.arc(-16.5, -70, 1.6, 0, TAU);
    ctx.arc(19.5, -70, 1.6, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = 'rgba(109,62,89,0.8)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, -60, 8, 0.15, Math.PI - 0.15);
    ctx.stroke();

    ctx.restore();
  }

  function drawWhale(ctx, options) {
    const x = options.x;
    const y = options.y;
    const scale = options.scale === undefined ? 1 : options.scale;
    const time = options.time || 0;
    const sway = Math.sin(time * 4) * 5;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    ctx.fillStyle = '#4f6a78';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(6, -46, 84, 42, 0.02, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#8ba1aa';
    ctx.beginPath();
    ctx.ellipse(10, -30, 66, 18, 0.02, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = '#3d5360';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-44 + i * 14, -20);
      ctx.quadraticCurveTo(-38 + i * 14, -10, -46 + i * 14, 0);
      ctx.stroke();
    }

    ctx.fillStyle = '#4f6a78';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(76, -46);
    ctx.quadraticCurveTo(106, -66, 96, -28 + sway);
    ctx.quadraticCurveTo(88, -40, 78, -34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-16, -84);
    ctx.quadraticCurveTo(6, -108, 28, -82);
    ctx.quadraticCurveTo(2, -72, -16, -84);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#d8e2e4';
    ctx.beginPath();
    ctx.arc(-54, -54, 4.6, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#1f262a';
    ctx.beginPath();
    ctx.arc(-54, -54, 2.6, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = '#2f414b';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-60, -38);
    ctx.quadraticCurveTo(-36, -28, -14, -36);
    ctx.stroke();

    ctx.fillStyle = 'rgba(216,240,244,0.7)';
    for (let i = 0; i < 5; i += 1) {
      const px = -30 + i * 8;
      const py = -100 - Math.sin(time * 3 + i) * 8;
      ctx.beginPath();
      ctx.arc(px, py, 3 + i * 0.6, 0, TAU);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawDolphin(ctx, options) {
    const x = options.x;
    const y = options.y;
    const scale = options.scale === undefined ? 1 : options.scale;
    const time = options.time || 0;
    const sway = Math.sin(time * 7) * 4;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    ctx.fillStyle = '#7f98a6';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-54, -38);
    ctx.bezierCurveTo(-30, -66, 34, -62, 58, -36);
    ctx.quadraticCurveTo(74, -30, 84, -36 + sway);
    ctx.quadraticCurveTo(74, -18, 54, -20);
    ctx.bezierCurveTo(24, -8, -26, -14, -54, -30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#d6e0e2';
    ctx.beginPath();
    ctx.moveTo(-48, -30);
    ctx.bezierCurveTo(-20, -20, 28, -18, 54, -26);
    ctx.quadraticCurveTo(24, -12, -28, -18);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#7f98a6';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-2, -58);
    ctx.lineTo(10, -78);
    ctx.lineTo(24, -56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-46, -32);
    ctx.quadraticCurveTo(-64, -44, -70, -30 + sway);
    ctx.quadraticCurveTo(-58, -22, -46, -24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f2e7c5';
    ctx.beginPath();
    ctx.arc(-40, -42, 4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#1f262a';
    ctx.beginPath();
    ctx.arc(-40, -42, 2.2, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = '#5c7280';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-52, -34);
    ctx.quadraticCurveTo(-30, -28, -12, -34);
    ctx.stroke();

    ctx.restore();
  }

  function drawDevil(ctx, options) {
    const x = options.x;
    const y = options.y;
    const scale = options.scale === undefined ? 1 : options.scale;
    const time = options.time || 0;
    const bounce = stomp(time);

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.translate(0, -bounce);

    ctx.fillStyle = '#2c2529';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(24, -30);
    ctx.bezierCurveTo(46, -34, 58, -22, 52, -14);
    ctx.quadraticCurveTo(44, -18, 34, -18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(0, -42, 38, 30, 0.02, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#efe7d6';
    ctx.beginPath();
    ctx.moveTo(-10, -66);
    ctx.quadraticCurveTo(2, -54, -4, -20);
    ctx.quadraticCurveTo(-12, -34, -16, -58);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#2c2529';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(-42, -58, 28, 25, -0.05, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#b98d84';
    ctx.beginPath();
    ctx.ellipse(-68, -50, 17, 8, 0.12, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#3a2a2c';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#2c2529';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-52, -74);
    ctx.lineTo(-58, -94);
    ctx.lineTo(-42, -80);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-32, -80);
    ctx.lineTo(-24, -96);
    ctx.lineTo(-20, -76);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e8e2d2';
    ctx.beginPath();
    ctx.arc(-52, -62, 4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#1d181a';
    ctx.beginPath();
    ctx.arc(-52, -62, 2.2, 0, TAU);
    ctx.fill();

    ctx.fillStyle = '#2c2529';
    ctx.beginPath();
    ctx.ellipse(-18, -18, 22, 8, 0.02, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#efe7d6';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-36, -50);
    ctx.quadraticCurveTo(-58, -42, -66, -30);
    ctx.stroke();

    ctx.restore();
  }

  function drawBoss(ctx, bossId, options) {
    if (bossId === 'wombat') {
      baseWombat(ctx, options);
      return;
    }
    if (bossId === 'kangaroo') {
      baseKangaroo(ctx, Object.assign({}, options, { level: 2, phase: options.time || 0 }));
      return;
    }
    if (bossId === 'emu' || bossId === 'cassowary' || bossId === 'wedge-tailed-eagle') {
      drawBirdBoss(ctx, options, bossId === 'wedge-tailed-eagle' ? 'eagle' : bossId);
      return;
    }
    if (bossId === 'saltwater-crocodile') {
      drawCrocodile(ctx, options);
      return;
    }
    if (bossId === 'great-white-shark') {
      drawShark(ctx, options);
      return;
    }
    if (bossId === 'tiger-shark') {
      drawShark(ctx, Object.assign({ tiger: true }, options));
      return;
    }
    if (bossId === 'humpback-whale') {
      drawWhale(ctx, options);
      return;
    }
    if (bossId === 'hammerhead-shark') {
      drawHammerhead(ctx, options);
      return;
    }
    if (bossId === 'jellyfish') {
      drawJellyBoss(ctx, options);
      return;
    }
    if (bossId === 'bottlenose-dolphin') {
      drawDolphin(ctx, options);
      return;
    }
    if (bossId === 'tasmanian-devil') {
      drawDevil(ctx, options);
      return;
    }
    baseWombat(ctx, options);
  }

  Art.drawBoss = drawBoss;
})();
