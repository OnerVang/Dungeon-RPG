// ===================== СТРОГИЙ ТЁМНЫЙ ФЭНТЕЗИ-РЕНДЕРЕР =====================
function drawUnit25D(key, px, py, size, isBoss = false, isElite = false) {
  const cx = px + size * 0.5;
  const cy = py + size * 0.5;
  const now = performance.now();

  // 1. ДВЕРЬ (дубовая с железной оковкой)
  if (key === 'door') {
    const pad = Math.floor(size * 0.14);
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.roundRect(px + pad, py + pad, size - pad * 2, size - pad * 2, 4);
    ctx.fill();

    // Железные поперечины и рамка
    ctx.strokeStyle = '#78716c';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#57534e';
    ctx.fillRect(px + pad + 2, py + size * 0.32, size - pad * 2 - 4, 3);
    ctx.fillRect(px + pad + 2, py + size * 0.65, size - pad * 2 - 4, 3);

    // Золотая ручка-кольцо
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(px + size * 0.68, py + size * 0.5, 2.5, 0, Math.PI * 2);
    ctx.stroke();
    return;
  }

  // 2. ПОРТАЛ В ПОДЗЕМЕЛЬЕ
  if (key === 'stairs') {
    const pulse = Math.sin(now / 280) * 2;
    const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, size * 0.42);
    grad.addColorStop(0, '#f3e8ff');
    grad.addColorStop(0.45, '#7e22ce');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.42, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#d8b4fe';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.25 + pulse, 0, Math.PI * 2);
    ctx.stroke();
    return;
  }

  // 3. СУНДУК / СКЛАД
  if (key === 'chest') {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(cx, py + size * 0.84, size * 0.34, size * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.roundRect(px + size * 0.18, py + size * 0.32, size * 0.64, size * 0.48, 4);
    ctx.fill();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(cx - 2.5, py + size * 0.5, 5, 6);
    return;
  }

  // 4. ЗЕЛЬЕ / РАСХОДНИК
  if (key === 'heal') {
    const g = ctx.createRadialGradient(cx - 2, cy - 2, 1, cx, cy + 2, size * 0.24);
    g.addColorStop(0, '#fca5a5');
    g.addColorStop(0.6, '#dc2626');
    g.addColorStop(1, '#450a0a');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy + 2, size * 0.23, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fca5a5';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#b45309';
    ctx.fillRect(cx - 2.5, cy - size * 0.25, 5, 4);
    return;
  }

  // 5. ТАКТИЧЕСКИЕ МЕДАЛЬОНЫ (ГЕРОИ, NPC, МОНСТРЫ, БОССЫ)
  const tokens = {
    hero_warrior: { bg1: '#1e3a8a', bg2: '#172554', rim: '#60a5fa', glyph: '⚔️' },
    hero_rogue:   { bg1: '#1e293b', bg2: '#090d16', rim: '#94a3b8', glyph: '🗡️' },
    hero_archer:  { bg1: '#14532d', bg2: '#052e16', rim: '#4ade80', glyph: '🏹' },
    hero_mage:    { bg1: '#312e81', bg2: '#1e1b4b', rim: '#818cf8', glyph: '🔮' },
    hero_priest:  { bg1: '#422006', bg2: '#1c1917', rim: '#facc15', glyph: '✨' },
    hero_buffer:  { bg1: '#581c87', bg2: '#2e1065', rim: '#e879f9', glyph: '📯' },
    hero:         { bg1: '#065f46', bg2: '#022c22', rim: '#34d399', glyph: '🛡️' },

    rat:          { bg1: '#27272a', bg2: '#09090b', rim: '#71717a', glyph: '🐀' },
    goblin:       { bg1: '#1a2e05', bg2: '#090d03', rim: '#65a30d', glyph: '👺' },
    skeleton:     { bg1: '#334155', bg2: '#0f172a', rim: '#cbd5e1', glyph: '💀' },
    orc:          { bg1: '#3f6212', bg2: '#1a2e05', rim: '#a3e635', glyph: '👹' },
    demon:        { bg1: '#7f1d1d', bg2: '#2a0404', rim: '#f87171', glyph: '👿' },
    boss:         { bg1: '#991b1b', bg2: '#1c0202', rim: '#fbbf24', glyph: '👑' },

    merchant:     { bg1: '#78350f', bg2: '#291203', rim: '#fbbf24', glyph: '💰' },
    tavern:       { bg1: '#4c1d95', bg2: '#1e0b40', rim: '#c084fc', glyph: '🍺' },
    smith:        { bg1: '#7c2d12', bg2: '#2b0d04', rim: '#fb923c', glyph: '⚒️' }
  };

  const tk = tokens[key] || tokens.hero;
  const scale = isBoss ? 1.15 : (isElite ? 1.06 : 1.0);
  const rad = size * 0.36 * scale;

  // Глубокая тень под фишкой
  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.beginPath();
  ctx.arc(cx, cy + 3, rad, 0, Math.PI * 2);
  ctx.fill();

  // Внешнее свечение для Элиток и Боссов
  if (isBoss || isElite) {
    ctx.save();
    ctx.strokeStyle = isBoss ? 'rgba(251, 191, 36, 0.55)' : 'rgba(192, 132, 252, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, rad + 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Объёмный металлический фон жетона
  const grad = ctx.createRadialGradient(cx - rad * 0.3, cy - rad * 0.3, 2, cx, cy, rad);
  grad.addColorStop(0, tk.bg1);
  grad.addColorStop(1, tk.bg2);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, rad, 0, Math.PI * 2);
  ctx.fill();

  // Окантовка жетона
  ctx.strokeStyle = isElite && !isBoss ? '#c084fc' : tk.rim;
  ctx.lineWidth = isBoss ? 2.5 : 1.8;
  ctx.stroke();

  // Внутреннее тонкое кольцо
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, rad - 2.5, 0, Math.PI * 2);
  ctx.stroke();

  // Чёткий символ класса / врага в центре жетона
  ctx.font = Math.floor(size * 0.44 * scale) + 'px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tk.glyph, cx, cy + 1);
}
