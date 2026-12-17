/* ===================================================================
   쇼핑 DNA 테스트 — 캐릭터 아트 (Canvas 2D로 직접 그림, 외부 이미지 0개)
   =================================================================== */
(function () {
  'use strict';

  const FONT = '"NanumSquareRound", "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", system-ui, sans-serif';
  const INK = '#2B2438';

  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function star(ctx, x, y, s, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - s);
    ctx.quadraticCurveTo(x + s * 0.18, y - s * 0.18, x + s, y);
    ctx.quadraticCurveTo(x + s * 0.18, y + s * 0.18, x, y + s);
    ctx.quadraticCurveTo(x - s * 0.18, y + s * 0.18, x - s, y);
    ctx.quadraticCurveTo(x - s * 0.18, y - s * 0.18, x, y - s);
    ctx.fill();
    ctx.restore();
  }

  /* 소품: 캐릭터 머리 바깥쪽(오른쪽 위/아래)에 스티커처럼 붙입니다.
     unit 좌표(-1~1)로 그린 뒤 위치·크기를 곱해 배치합니다. */
  const ACCESSORY = {
    sniper: { angle: -58, rot: 0, draw: function (ctx) {
      ctx.beginPath(); ctx.arc(0, 0, 0.92, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 0.36, 0, Math.PI * 2); ctx.fillStyle = '#FF5A5F'; ctx.fill();
      ctx.strokeStyle = ctx.strokeStyle;
      ctx.beginPath();
      ctx.moveTo(-1.15, 0); ctx.lineTo(1.15, 0);
      ctx.moveTo(0, -1.15); ctx.lineTo(0, 1.15);
      ctx.stroke();
    } },
    collector: { angle: -30, rot: -12, draw: function (ctx) {
      ctx.beginPath();
      ctx.moveTo(-0.95, -0.55);
      ctx.lineTo(1.0, 0.1);
      ctx.lineTo(-0.15, 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-0.95, -0.55);
      ctx.lineTo(-0.15, 0.42);
      ctx.lineTo(-0.55, 0.95);
      ctx.closePath();
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = ctx.fillStyle;
      ctx.fill();
      ctx.globalAlpha = 1;
    } },
    cart: { angle: 52, rot: 0, draw: function (ctx) {
      ctx.beginPath();
      ctx.moveTo(-1.0, -0.75);
      ctx.lineTo(-0.65, -0.75);
      ctx.lineTo(-0.35, 0.32);
      ctx.lineTo(0.72, 0.32);
      ctx.lineTo(1.0, -0.4);
      ctx.lineTo(-0.5, -0.4);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(-0.28, 0.66, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0.62, 0.66, 0.2, 0, Math.PI * 2); ctx.fill();
    } },
    alchemist: { angle: -50, rot: 0, draw: function (ctx) {
      ctx.beginPath(); ctx.arc(0, 0, 0.88, 0, Math.PI * 2);
      ctx.fillStyle = '#FFD54A'; ctx.fill();
      ctx.strokeStyle = '#C08A00'; ctx.stroke();
      ctx.fillStyle = '#8A5B00';
      ctx.font = '700 1.0px ' + FONT;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('₩', 0, 0.04);
    } },
    dawn: { angle: -66, rot: 0, draw: function (ctx) {
      ctx.beginPath(); ctx.arc(0, 0.1, 0.72, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-0.42, -0.42); ctx.lineTo(-0.66, -0.78);
      ctx.moveTo(0.42, -0.42); ctx.lineTo(0.66, -0.78);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 0.1); ctx.lineTo(0, -0.38);
      ctx.moveTo(0, 0.1); ctx.lineTo(0.36, 0.34);
      ctx.stroke();
    } },
    squad: { angle: -8, rot: -10, draw: function (ctx) {
      ctx.beginPath();
      ctx.moveTo(-0.5, -0.3); ctx.lineTo(0.62, -0.72); ctx.lineTo(0.62, 0.72); ctx.lineTo(-0.5, 0.3);
      ctx.closePath(); ctx.fill();
      ctx.beginPath(); roundRect(ctx, -0.95, -0.34, 0.5, 0.68, 0.12); ctx.fill();
      ctx.globalAlpha = 0.6;
      ctx.beginPath(); ctx.arc(0.62, 0, 0.42, -0.7, 0.7); ctx.stroke();
      ctx.beginPath(); ctx.arc(0.62, 0, 0.78, -0.6, 0.6); ctx.stroke();
      ctx.globalAlpha = 1;
    } },
    monk: { angle: -90, rot: 0, dist: 1.02, draw: function (ctx) {
      ctx.fillStyle = '#4CAF50';
      ctx.beginPath();
      ctx.moveTo(0, 0.55);
      ctx.quadraticCurveTo(-0.95, -0.1, 0, -0.85);
      ctx.quadraticCurveTo(0.95, -0.1, 0, 0.55);
      ctx.fill();
      ctx.strokeStyle = '#2E7D32';
      ctx.beginPath(); ctx.moveTo(0, 0.5); ctx.lineTo(0, -0.7); ctx.stroke();
    } },
    appraiser: { angle: -40, rot: -18, draw: function (ctx) {
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.beginPath(); ctx.arc(0, 0, 0.7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 0, 0.7, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0.52, 0.52); ctx.lineTo(1.0, 1.0);
      ctx.stroke();
    } }
  };

  function drawAccessory(ctx, code, cx, cy, r, color) {
    const spec = ACCESSORY[code];
    if (!spec) return;
    const a = (spec.angle * Math.PI) / 180;
    const dist = r * (spec.dist || 1.32);
    const x = cx + Math.cos(a) * dist;
    const y = cy + Math.sin(a) * dist;
    const s = r * 0.34;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((spec.rot * Math.PI) / 180);
    ctx.scale(s, s);
    ctx.lineWidth = 0.17;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    spec.draw(ctx);
    ctx.restore();
  }

  /* 캐릭터 한 마리 그리기: 중심(cx, cy), 반지름 r */
  function drawCharacter(ctx, type, cx, cy, r) {
    const color = type.color || '#2E6BFF';
    const ink = type.ink || INK;

    ctx.save();
    // 그림자
    ctx.globalAlpha = 0.09;
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.ellipse(cx, cy + r * 1.12, r * 0.86, r * 0.13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // 귀
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(2, r * 0.07);
    [[-0.6, -0.78], [0.6, -0.78]].forEach(function (p) {
      ctx.beginPath();
      ctx.arc(cx + r * p[0], cy + r * p[1], r * 0.23, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // 몸통
    const g = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(1, type.tint || '#F4F6FF');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, cy, r, r * 0.96, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 볼
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = color;
    [[-0.62, 0.3], [0.62, 0.3]].forEach(function (p) {
      ctx.beginPath();
      ctx.ellipse(cx + r * p[0], cy + r * p[1], r * 0.15, r * 0.1, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // 눈
    ctx.fillStyle = ink;
    [[-0.33, 0], [0.33, 0]].forEach(function (p) {
      ctx.beginPath();
      ctx.ellipse(cx + r * p[0], cy + r * (p[1] - 0.02), r * 0.1, r * 0.135, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = '#FFFFFF';
    [[-0.33, 0], [0.33, 0]].forEach(function (p) {
      ctx.beginPath();
      ctx.arc(cx + r * p[0] + r * 0.03, cy - r * 0.08, r * 0.033, 0, Math.PI * 2);
      ctx.fill();
    });

    // 입
    ctx.strokeStyle = ink;
    ctx.lineWidth = Math.max(2, r * 0.05);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy + r * 0.16, r * 0.17, Math.PI * 0.18, Math.PI * 0.82);
    ctx.stroke();

    // 소품
    drawAccessory(ctx, type.code, cx, cy, r, color);

    // 반짝이
    star(ctx, cx - r * 1.02, cy - r * 0.72, r * 0.12, color);
    star(ctx, cx - r * 0.78, cy + r * 0.62, r * 0.08, color);
    ctx.restore();
  }

  window.SHOP_ART = {
    drawCharacter: drawCharacter,
    roundRect: roundRect,
    star: star,
    FONT: FONT,
    INK: INK
  };
})();
