/* ===================================================================
   쇼핑 DNA 테스트 — 결과 카드 이미지 (1080×1350 PNG)
   =================================================================== */
(function () {
  'use strict';

  const FONT = window.SHOP_ART.FONT;

  function font(size, weight) {
    return (weight || 700) + ' ' + size + 'px ' + FONT;
  }

  /* 한글 줄바꿈: 공백 우선, 한 단어가 너무 길면 글자 단위로 자름 */
  function wrap(ctx, text, maxWidth) {
    const words = String(text).split(' ');
    const lines = [];
    let line = '';
    words.forEach(function (word) {
      const next = line ? line + ' ' + word : word;
      if (ctx.measureText(next).width <= maxWidth) {
        line = next;
        return;
      }
      if (line) lines.push(line);
      if (ctx.measureText(word).width <= maxWidth) {
        line = word;
        return;
      }
      let chunk = '';
      for (const ch of word) {
        if (ctx.measureText(chunk + ch).width > maxWidth && chunk) {
          lines.push(chunk);
          chunk = ch;
        } else {
          chunk += ch;
        }
      }
      line = chunk;
    });
    if (line) lines.push(line);
    return lines;
  }

  function drawPill(ctx, text, x, y, size, fg, bg) {
    ctx.save();
    ctx.font = font(size, 700);
    const w = ctx.measureText(text).width + size * 1.1;
    const h = size * 1.95;
    ctx.fillStyle = bg;
    window.SHOP_ART.roundRect(ctx, x, y, w, h, h / 2);
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + w / 2, y + h / 2 + size * 0.04);
    ctx.restore();
    return { width: w, height: h };
  }

  function siteHost() {
    try {
      const cfg = window.SITE_CONFIG;
      if (cfg.siteUrl) return cfg.siteUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
      const host = location.hostname;
      if (host && host !== 'localhost' && host !== '127.0.0.1' && host !== '') return host;
    } catch (e) {}
    return '';
  }

  function render(canvas, code) {
    const data = window.SHOP_DNA;
    const type = data.types[code];
    if (!type) throw new Error('알 수 없는 유형: ' + code);

    const W = (window.SITE_CONFIG.card && window.SITE_CONFIG.card.width) || 1080;
    const H = (window.SITE_CONFIG.card && window.SITE_CONFIG.card.height) || 1350;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, W, H);

    // 배경
    const bg = ctx.createLinearGradient(0, 0, W * 0.35, H);
    bg.addColorStop(0, type.tint);
    bg.addColorStop(0.55, '#FFFFFF');
    bg.addColorStop(1, '#FFFFFF');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // 배경 장식
    ctx.save();
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = type.color;
    ctx.beginPath(); ctx.arc(W * 0.94, H * 0.06, 240, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(W * 0.04, H * 0.97, 200, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.07;
    ctx.beginPath(); ctx.arc(W * 0.1, H * 0.18, 90, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // 상단 라벨
    drawPill(ctx, '2026 쇼핑 DNA 테스트', 76, 84, 27, type.ink, 'rgba(255,255,255,0.85)');

    // 캐릭터 배지
    const cx = W / 2, cy = 372, br = 168;
    ctx.save();
    ctx.shadowColor = 'rgba(30,20,60,0.16)';
    ctx.shadowBlur = 44;
    ctx.shadowOffsetY = 18;
    const badgeG = ctx.createLinearGradient(cx - br, cy - br, cx + br * 0.6, cy + br);
    badgeG.addColorStop(0, '#FFFFFF');
    badgeG.addColorStop(1, type.tint);
    ctx.fillStyle = badgeG;
    ctx.beginPath(); ctx.arc(cx, cy, br, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = type.color;
    ctx.globalAlpha = 0.2;
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(cx, cy, br + 5, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    window.SHOP_ART.drawCharacter(ctx, Object.assign({ code: code }, type), cx, cy + 10, 112);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';

    // 나의 쇼핑 DNA
    ctx.font = font(30, 700);
    ctx.fillStyle = type.color;
    ctx.fillText('나의 쇼핑 DNA', cx, 604);

    // 유형 이름 (자동 크기·줄바꿈)
    let nameSize = 80;
    ctx.font = font(nameSize, 700);
    let lines = wrap(ctx, type.name, 920);
    if (lines.length > 2) {
      nameSize = 66;
      ctx.font = font(nameSize, 700);
      lines = wrap(ctx, type.name, 960);
    }
    ctx.fillStyle = '#221E2E';
    const lineH = nameSize * 1.22;
    let lastBaseline = lines.length === 1 ? 706 : 664;
    lines.forEach(function (l, i) {
      ctx.fillText(l, cx, lastBaseline + i * lineH);
    });
    lastBaseline += (lines.length - 1) * lineH;

    // 포인트 밑줄
    ctx.fillStyle = type.color;
    window.SHOP_ART.roundRect(ctx, cx - 46, lastBaseline + 22, 92, 9, 5);
    ctx.fill();

    // 한 줄 캐치프레이즈
    ctx.font = font(33, 400);
    ctx.fillStyle = 'rgba(34,30,46,0.72)';
    let ty = lastBaseline + 82;
    const tagLines = wrap(ctx, '“' + type.tagline + '”', 880);
    tagLines.forEach(function (l) {
      ctx.fillText(l, cx, ty);
      ty += 44;
    });

    // 특성 바
    const traitEntries = Object.entries(type.traits);
    const barTop = Math.min(Math.max(ty + 26, 884), 906);
    const barLeft = 110, barRight = W - 110;
    const labelW = 168, trackX = barLeft + labelW, trackW = barRight - trackX - 92;
    traitEntries.forEach(function (entry, i) {
      const y = barTop + i * 64;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = font(30, 700);
      ctx.fillStyle = 'rgba(34,30,46,0.8)';
      ctx.fillText(entry[0], barLeft, y);
      ctx.fillStyle = 'rgba(34,30,46,0.08)';
      window.SHOP_ART.roundRect(ctx, trackX, y - 9, trackW, 18, 9);
      ctx.fill();
      ctx.fillStyle = type.color;
      window.SHOP_ART.roundRect(ctx, trackX, y - 9, Math.max(24, trackW * (entry[1] / 100)), 18, 9);
      ctx.fill();
      ctx.textAlign = 'right';
      ctx.font = font(28, 700);
      ctx.fillStyle = type.ink;
      ctx.fillText(entry[1] + '%', W - 110, y);
    });

    // 구분선
    ctx.strokeStyle = 'rgba(34,30,46,0.09)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(110, 1128);
    ctx.lineTo(W - 110, 1128);
    ctx.stroke();

    // 궁합
    const compatY = 1178;
    ctx.textAlign = 'center';
    ctx.font = font(25, 700);
    ctx.fillStyle = 'rgba(34,30,46,0.42)';
    ctx.fillText('찰떡궁합', cx - 210, compatY);
    ctx.fillText('환장궁합', cx + 210, compatY);
    ctx.font = font(31, 700);
    ctx.fillStyle = type.ink;
    ctx.fillText(data.types[type.best.code].short, cx - 210, compatY + 44);
    ctx.fillStyle = 'rgba(34,30,46,0.6)';
    ctx.fillText(data.types[type.worst.code].short, cx + 210, compatY + 44);
    ctx.strokeStyle = 'rgba(34,30,46,0.12)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, compatY - 12);
    ctx.lineTo(cx, compatY + 52);
    ctx.stroke();

    // 푸터
    ctx.font = font(24, 400);
    ctx.fillStyle = 'rgba(34,30,46,0.42)';
    const host = siteHost();
    const footer = host
      ? window.SITE_CONFIG.brand + ' · ' + host
      : window.SITE_CONFIG.brand + ' · 쇼핑 DNA 테스트';
    ctx.fillText(footer, cx, H - 52);
    ctx.restore();

    return canvas;
  }

  function fileName(code) {
    const type = window.SHOP_DNA.types[code];
    return '쇼핑DNA_' + (type ? type.short.replace(/\s+/g, '') : code) + '.png';
  }

  function download(canvas, code) {
    return new Promise(function (resolve, reject) {
      let done = false;
      function save(url, revoke) {
        if (done) return;
        done = true;
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName(code);
        a.rel = 'noopener';
        document.body.appendChild(a);
        a.click();
        setTimeout(function () {
          a.remove();
          if (revoke) URL.revokeObjectURL(url);
          resolve(true);
        }, 60);
      }
      try {
        if (canvas.toBlob) {
          canvas.toBlob(function (blob) {
            if (!blob) return reject(new Error('이미지 생성 실패'));
            save(URL.createObjectURL(blob), true);
          }, 'image/png');
        } else {
          save(canvas.toDataURL('image/png'), false);
        }
      } catch (err) {
        reject(err);
      }
    });
  }

  window.SHOP_CARD = {
    render: render,
    download: download,
    fileName: fileName,
    wrap: wrap
  };
})();
