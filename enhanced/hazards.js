(function () {
  'use strict';

  const TAU = Math.PI * 2;
  const Art = window.KoalaArt;
  const baseKangaroo = Art.drawKangaroo;
  const INK = '#3a2d2a';

  function capsule(ctx, x1, y1, x2, y2, radius, fill, ink) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = ink;
    ctx.lineWidth = radius * 2 + 3;
    ctx.stroke();
    ctx.strokeStyle = fill;
    ctx.lineWidth = radius * 2;
    ctx.stroke();
    ctx.restore();
  }

  function drawEmuHazard(ctx, options) {
    const phase = options.phase || 0;
    const scale = options.scale || 1;
    const hop = Math.abs(Math.sin(phase));
    ctx.save();
    ctx.translate(options.x, options.y);
    ctx.scale(scale, scale);
    ctx.translate(0, -hop * 3);
    ctx.strokeStyle = '#6a5c4c';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -14);
    ctx.lineTo(-8, 0);
    ctx.moveTo(6, -14);
    ctx.lineTo(10, 0);
    ctx.stroke();
    ctx.fillStyle = '#8a7b68';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -26, 16, 18, 0.06, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#8a7b68';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(2, -38);
    ctx.quadraticCurveTo(6, -48, 5, -56);
    ctx.stroke();
    ctx.fillStyle = '#8a7b68';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(7, -59, 7, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3b332a';
    ctx.beginPath();
    ctx.moveTo(13, -60);
    ctx.lineTo(22, -58);
    ctx.lineTo(13, -56);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2e7c5';
    ctx.beginPath();
    ctx.arc(7, -61, 2.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#211d18';
    ctx.beginPath();
    ctx.arc(7, -61, 1.3, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawSnake(ctx, options) {
    const phase = options.phase || 0;
    const scale = options.scale || 1;
    const slither = Math.sin(phase * 2) * 4;
    ctx.save();
    ctx.translate(options.x, options.y);
    ctx.scale(scale, scale);
    ctx.strokeStyle = '#6a6a3a';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-22, 0);
    ctx.bezierCurveTo(-12, -18, 6, 2, 16, -10 + slither);
    ctx.stroke();
    ctx.strokeStyle = '#3f4a2c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-22, 0);
    ctx.bezierCurveTo(-12, -18, 6, 2, 16, -10 + slither);
    ctx.stroke();
    ctx.fillStyle = '#6a6a3a';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(18, -12 + slither, 8, 5.5, -0.2, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e8d36a';
    ctx.beginPath();
    ctx.arc(15, -14 + slither, 1.8, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#c24b3a';
    ctx.beginPath();
    ctx.moveTo(24, -10 + slither);
    ctx.lineTo(32, -8 + slither);
    ctx.lineTo(24, -14 + slither);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawGoanna(ctx, options) {
    const phase = options.phase || 0;
    const scale = options.scale || 1;
    const stride = Math.sin(phase * 3) * 4;
    ctx.save();
    ctx.translate(options.x, options.y);
    ctx.scale(scale, scale);
    ctx.strokeStyle = '#6f6a3d';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, -12);
    ctx.lineTo(-16 + stride, 0);
    ctx.moveTo(8, -12);
    ctx.lineTo(18 - stride, 0);
    ctx.stroke();
    ctx.fillStyle = '#8a7d4a';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-20, -16);
    ctx.quadraticCurveTo(0, -30, 22, -18);
    ctx.quadraticCurveTo(6, -8, -20, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-18, -17);
    ctx.quadraticCurveTo(-34, -14, -38, -22);
    ctx.quadraticCurveTo(-30, -24, -18, -21);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e8d36a';
    ctx.beginPath();
    ctx.arc(-32, -21, 1.8, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#5c6b3f';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-10 + i * 8, -25);
      ctx.lineTo(-6 + i * 8, -20);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawMagpie(ctx, options) {
    const phase = options.phase || 0;
    const scale = options.scale || 1;
    const flap = Math.sin(phase * 5) * 8;
    ctx.save();
    ctx.translate(options.x, options.y - 46 - Math.abs(Math.sin(phase * 2)) * 6);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#2b2b33';
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 10, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-2, -2);
    ctx.lineTo(-20, -16 - flap);
    ctx.lineTo(-6, 2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(2, -2);
    ctx.lineTo(20, -12 + flap);
    ctx.lineTo(8, 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f4f1e6';
    ctx.beginPath();
    ctx.ellipse(-6, 2, 8, 4, 0.1, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#e8d36a';
    ctx.beginPath();
    ctx.moveTo(-14, -2);
    ctx.lineTo(-26, 0);
    ctx.lineTo(-14, 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff8e8';
    ctx.beginPath();
    ctx.arc(-9, -3, 2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#1d1a1a';
    ctx.beginPath();
    ctx.arc(-9, -3, 1.1, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawCrab(ctx, options) {
    const phase = options.phase || 0;
    const scale = options.scale || 1;
    const click = Math.abs(Math.sin(phase * 4)) * 4;
    ctx.save();
    ctx.translate(options.x, options.y);
    ctx.scale(scale, scale);
    ctx.strokeStyle = '#a6402f';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-12 + i * 8, -10);
      ctx.lineTo(-22 + i * 14, 0);
      ctx.moveTo(12 - i * 8, -10);
      ctx.lineTo(22 - i * 14, 0);
      ctx.stroke();
    }
    ctx.fillStyle = '#d85a3e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -15, 18, 12, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f0b184';
    ctx.beginPath();
    ctx.arc(-6, -18, 2.4, 0, TAU);
    ctx.arc(6, -18, 2.4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#d85a3e';
    ctx.strokeStyle = INK;
    ctx.beginPath();
    ctx.ellipse(-22 - click * 0.4, -16, 7, 4, -0.4, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(22 + click * 0.4, -16, 7, 4, 0.4, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawPuffer(ctx, options) {
    const phase = options.phase || 0;
    const scale = options.scale || 1;
    const bob = Math.sin(phase * 2.4) * 3;
    ctx.save();
    ctx.translate(options.x, options.y - 24 + bob);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#d9a83f';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    for (let i = 0; i < 10; i += 1) {
      const angle = (i / 10) * TAU;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * 12, Math.sin(angle) * 12);
      ctx.lineTo(Math.cos(angle) * 19, Math.sin(angle) * 19);
      ctx.lineTo(Math.cos(angle + 0.3) * 12, Math.sin(angle + 0.3) * 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f4e2b0';
    ctx.beginPath();
    ctx.ellipse(3, 4, 8, 6, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#2b2622';
    ctx.beginPath();
    ctx.arc(-6, -3, 2.6, 0, TAU);
    ctx.arc(6, -3, 2.6, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-4, 3, 1.8, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawStingray(ctx, options) {
    const phase = options.phase || 0;
    const scale = options.scale || 1;
    const flap = Math.sin(phase * 2.6) * 4;
    ctx.save();
    ctx.translate(options.x, options.y - 10);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#7e8d92';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-30, 0);
    ctx.quadraticCurveTo(-14, -16 - flap, 0, -14);
    ctx.quadraticCurveTo(14, -16 + flap, 30, 0);
    ctx.quadraticCurveTo(12, 8, 0, 6);
    ctx.quadraticCurveTo(-12, 8, -30, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#5b686d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.quadraticCurveTo(-2, 14, -10, 20);
    ctx.stroke();
    ctx.fillStyle = '#3d474b';
    ctx.beginPath();
    ctx.arc(-20, -3, 1.8, 0, TAU);
    ctx.arc(20, -3, 1.8, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(233,245,244,0.25)';
    ctx.beginPath();
    ctx.ellipse(0, -1, 12, 5, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawJelly(ctx, options) {
    const phase = options.phase || 0;
    const scale = options.scale || 1;
    const bob = Math.sin(phase * 2) * 4;
    const pulse = 1 + Math.sin(phase * 3) * 0.06;
    ctx.save();
    ctx.translate(options.x, options.y - 34 + bob);
    ctx.scale(scale * pulse, scale);
    ctx.fillStyle = 'rgba(233,170,196,0.8)';
    ctx.strokeStyle = 'rgba(120,70,95,0.7)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 16, Math.PI, 0);
    ctx.quadraticCurveTo(12, 8, 0, 6);
    ctx.quadraticCurveTo(-12, 8, -16, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(233,170,196,0.75)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-9 + i * 6, 6);
      ctx.quadraticCurveTo(-12 + i * 6 + Math.sin(phase * 2 + i) * 3, 16, -8 + i * 6, 24);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHazard(ctx, type, options) {
    if (type === 'kangaroo') {
      baseKangaroo(ctx, options);
      return;
    }
    if (type === 'emu') {
      drawEmuHazard(ctx, options);
      return;
    }
    if (type === 'snake') {
      drawSnake(ctx, options);
      return;
    }
    if (type === 'goanna') {
      drawGoanna(ctx, options);
      return;
    }
    if (type === 'magpie') {
      drawMagpie(ctx, options);
      return;
    }
    if (type === 'crab') {
      drawCrab(ctx, options);
      return;
    }
    if (type === 'puffer') {
      drawPuffer(ctx, options);
      return;
    }
    if (type === 'stingray') {
      drawStingray(ctx, options);
      return;
    }
    if (type === 'jelly') {
      drawJelly(ctx, options);
      return;
    }
    baseKangaroo(ctx, options);
  }

  Art.drawHazard = drawHazard;
})();
