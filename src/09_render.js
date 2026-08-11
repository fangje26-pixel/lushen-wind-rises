// ---------- 绘制 ----------
// ---- 玩家 ----
function drawPlayer() {
  const p = player;
  if (p.iframes > 0 && Math.floor(time * 14) % 2 === 0) return;
  ctx.save();
  ctx.translate(p.x, p.y);
  const sgn = Math.cos(p.facing) >= 0 ? 1 : -1;
  ctx.scale(sgn, 1);
  const moving = (keys['a'] || keys['d'] || keys['w'] || keys['s']) ? Math.sin(p.animT * 10) : 0;
  const bob = Math.sin(p.animT * (moving ? 11 : 3)) * (moving ? 2 : .6);
  // 阴影
  ctx.fillStyle = 'rgba(0,0,0,.18)';
  ctx.beginPath(); ctx.ellipse(0, 13, 17, 6, 0, 0, TAU); ctx.fill();

  if (champion === 'ahri') {
    // 九尾
    for (let i = -4; i <= 4; i++) {
      const tailA = i * 0.3 + Math.sin(time * 3 + i) * 0.3;
      ctx.fillStyle = '#ce93d8';
      ctx.beginPath(); ctx.ellipse(-8 + i * 3, 2 + Math.abs(i) * 2, 5, 9 + Math.abs(i) * 1.5, tailA, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(-8 + i * 3, -4 + Math.abs(i) * 2, 3, 5, tailA, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = '#f3e5f5'; ctx.beginPath(); ctx.ellipse(0, -6 + bob * .3, 11, 12, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ce93d8'; ctx.beginPath(); ctx.ellipse(0, -2 + bob * .3, 9, 4, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffe3c2'; ctx.beginPath(); ctx.arc(11, -2 + bob * .3, 3, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ce93d8'; ctx.beginPath(); ctx.arc(18, -6, 5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(18, -6, 2.5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffe3c2'; ctx.beginPath(); ctx.arc(0, -24 + bob, 11, 0, TAU); ctx.fill();
    ctx.fillStyle = '#f8bbd0'; ctx.beginPath(); ctx.arc(0, -26 + bob, 11, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#f8bbd0'; ctx.beginPath(); ctx.moveTo(-7, -32); ctx.lineTo(-4, -42); ctx.lineTo(-1, -32); ctx.fill();
    ctx.beginPath(); ctx.moveTo(7, -32); ctx.lineTo(4, -42); ctx.lineTo(1, -32); ctx.fill();
  } else if (champion === 'jinx') {
    ctx.fillStyle = '#d32f2f'; ctx.beginPath(); ctx.ellipse(0, -4 + bob * .3, 10, 11, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#333'; ctx.beginPath(); ctx.ellipse(0, 0 + bob * .3, 8, 3, 0, 0, TAU); ctx.fill();
    if (_jinxMode === 0) {
      ctx.fillStyle = '#555'; ctx.fillRect(10, -16, 4, 18); ctx.fillStyle = '#ffcc80'; ctx.beginPath(); ctx.arc(12, -14, 5, 0, TAU); ctx.fill();
    } else {
      ctx.fillStyle = '#555'; ctx.fillRect(10, -14, 6, 22); ctx.fillStyle = '#ff5252'; ctx.beginPath(); ctx.arc(13, -12, 7, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = '#ffe3c2'; ctx.beginPath(); ctx.arc(10, -2 + bob * .3, 3, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffe3c2'; ctx.beginPath(); ctx.arc(0, -22 + bob, 10, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2196f3'; ctx.beginPath(); ctx.arc(0, -24 + bob, 10, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#2196f3'; ctx.beginPath(); ctx.ellipse(-10, -22, 3, 12, -.3, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(10, -22, 3, 12, .3, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-3, -20 + bob, 2, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(3, -20 + bob, 2, 0, TAU); ctx.fill();
    ctx.fillStyle = '#334'; ctx.beginPath(); ctx.arc(-3, -20 + bob, 1, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(3, -20 + bob, 1, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#334'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, -15 + bob, 6, .2, Math.PI - .2); ctx.stroke();
  } else if (champion === 'vi') {
    ctx.fillStyle = '#4a148c'; ctx.beginPath(); ctx.ellipse(0, -4 + bob * .3, 12, 11, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ff7043'; ctx.beginPath(); ctx.ellipse(0, 0 + bob * .3, 9, 3, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ff7043'; ctx.beginPath(); ctx.arc(12, -6 + bob * .3, 8, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffab40'; ctx.beginPath(); ctx.arc(12, -6 + bob * .3, 5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffe3c2'; ctx.beginPath(); ctx.arc(11, -2 + bob * .3, 3.5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffe3c2'; ctx.beginPath(); ctx.arc(0, -24 + bob, 12, 0, TAU); ctx.fill();
    ctx.fillStyle = '#e91e63'; ctx.beginPath(); ctx.arc(0, -28 + bob, 12, Math.PI, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = '#e91e63'; ctx.fillRect(-12, -30 + bob, 24, 6);
    ctx.fillStyle = '#333'; roundRect(-8, -28 + bob, 16, 9, 4); ctx.fill();
    ctx.fillStyle = '#ffab40'; ctx.beginPath(); ctx.arc(-3, -24 + bob, 3, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(5, -24 + bob, 3, 0, TAU); ctx.fill();
  } else if (champion === 'yasuo') {
    // 亚索 — 蓝衣武士，长剑
    ctx.fillStyle = '#37474f'; ctx.beginPath(); ctx.ellipse(0, -2 + bob * .3, 10, 12, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#546e7a'; ctx.beginPath(); ctx.ellipse(0, 2 + bob * .3, 7, 3, 0, 0, TAU); ctx.fill();
    // 长剑
    ctx.strokeStyle = '#b0bec5'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(12, -14); ctx.lineTo(28, -22); ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(12, -14); ctx.lineTo(28, -22); ctx.stroke();
    ctx.fillStyle = '#78909c'; ctx.beginPath(); ctx.arc(10, -12, 4, 0, TAU); ctx.fill();
    // 头 + 蓝发
    ctx.fillStyle = '#ffe3c2'; ctx.beginPath(); ctx.arc(0, -22 + bob, 10, 0, TAU); ctx.fill();
    ctx.fillStyle = '#42a5f5'; ctx.beginPath(); ctx.arc(0, -26 + bob, 10, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#42a5f5'; ctx.beginPath(); ctx.ellipse(-9, -22, 4, 13, -.2, 0, TAU); ctx.fill();
    // 眼 + 嘴
    ctx.fillStyle = '#333'; ctx.beginPath(); ctx.arc(-3, -21 + bob, 1.5, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(3, -21 + bob, 1.5, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#666'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(0, -16 + bob, 5, .2, Math.PI - .2); ctx.stroke();
  } else if (champion === 'lux') {
    // 拉克丝 — 金白法袍，法杖
    ctx.fillStyle = '#fff9c4'; ctx.beginPath(); ctx.ellipse(0, -4 + bob * .3, 10, 12, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fdd835'; ctx.beginPath(); ctx.ellipse(0, 2 + bob * .3, 8, 3, 0, 0, TAU); ctx.fill();
    // 法杖
    ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(12, -8); ctx.lineTo(12, -32); ctx.stroke();
    ctx.fillStyle = '#fff176'; ctx.beginPath(); ctx.arc(12, -34, 6, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(12, -34, 3, 0, TAU); ctx.fill();
    // 头 + 金发
    ctx.fillStyle = '#ffe3c2'; ctx.beginPath(); ctx.arc(0, -22 + bob, 10, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffd54f'; ctx.beginPath(); ctx.arc(0, -26 + bob, 10, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#ffd54f'; ctx.beginPath(); ctx.ellipse(-9, -20, 4, 11, -.2, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(9, -20, 4, 11, .2, 0, TAU); ctx.fill();
    // 眼
    ctx.fillStyle = '#333'; ctx.beginPath(); ctx.arc(-3, -21 + bob, 1.5, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(3, -21 + bob, 1.5, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#e91e63'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(0, -15 + bob, 4, .2, Math.PI - .2); ctx.stroke();
  } else if (champion === 'ekko') {
    // 艾克 — 青蓝外套，时钟指针武器
    ctx.fillStyle = '#37474f'; ctx.beginPath(); ctx.ellipse(0, -2 + bob * .3, 10, 12, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#00838f'; ctx.beginPath(); ctx.ellipse(0, 2 + bob * .3, 8, 4, 0, 0, TAU); ctx.fill();
    // 时钟指针武器（Z型闪电/时针）
    ctx.strokeStyle = '#4dd0e1'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(14, -10); ctx.lineTo(24, -20); ctx.lineTo(18, -8); ctx.stroke();
    ctx.strokeStyle = '#b2ebf2'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(14, -10); ctx.lineTo(24, -20); ctx.lineTo(18, -8); ctx.stroke();
    ctx.fillStyle = '#4dd0e1'; ctx.beginPath(); ctx.arc(24, -20, 4, 0, TAU); ctx.fill();
    // 头 + 白发莫西干
    ctx.fillStyle = '#ffe3c2'; ctx.beginPath(); ctx.arc(0, -22 + bob, 10, 0, TAU); ctx.fill();
    ctx.fillStyle = '#f5f5f5'; ctx.beginPath(); ctx.arc(0, -26 + bob, 10, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#f5f5f5'; ctx.beginPath(); ctx.ellipse(-3, -30, 4, 10, 0, 0, TAU); ctx.fill();
    // 护目镜
    ctx.strokeStyle = '#4dd0e1'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(-4, -23 + bob, 5, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(4, -23 + bob, 5, 0, TAU); ctx.stroke();
    ctx.fillStyle = '#b2ebf2'; ctx.beginPath(); ctx.arc(-4, -23 + bob, 3, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(4, -23 + bob, 3, 0, TAU); ctx.fill();
    // 嘴
    ctx.strokeStyle = '#666'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(0, -16 + bob, 5, .2, Math.PI - .2); ctx.stroke();
  }
  ctx.restore();
  // 玩家增益效果显示
  let buffY = -50;
  if (player._shield > 0) {
    ctx.fillStyle = 'rgba(0,0,0,.5)'; roundRect(player.x - 25, player.y + buffY - 8, 50, 10, 3); ctx.fill();
    ctx.fillStyle = '#ffab40'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(_('buff_shield_hp', {hp: Math.round(player._shield)}), player.x, player.y + buffY);
    buffY -= 16;
  }
  if (player._barrierActive) {
    ctx.fillStyle = 'rgba(0,0,0,.5)'; roundRect(player.x - 25, player.y + buffY - 8, 50, 10, 3); ctx.fill();
    ctx.fillStyle = '#fff176'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(_('buff_shield_guard'), player.x, player.y + buffY);
    buffY -= 16;
  }
  if (player.enchant && player.enchant.remaining > 0) {
    ctx.fillStyle = 'rgba(0,0,0,.5)'; roundRect(player.x - 30, player.y + buffY - 8, 60, 10, 3); ctx.fill();
    ctx.fillStyle = ELEMS[player.enchant.elem].color; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(_('enchanted', {elem: ELEMS[player.enchant.elem].name, remaining: player.enchant.remaining}), player.x, player.y + buffY);
  }
  // ★ 玩家减速显示
  if (player._slowT > 0) {
    ctx.fillStyle = 'rgba(0,0,0,.5)'; roundRect(player.x - 25, player.y + buffY - 8, 50, 10, 3); ctx.fill();
    ctx.fillStyle = '#81d4fa'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(_('buff_slow', {time: player._slowT.toFixed(1)}), player.x, player.y + buffY);
    buffY -= 16;
  }
  // 攻击特效
  if (p.swingT > 0) {
    const prog = 1 - p.swingT / .22;
    ctx.save(); ctx.translate(p.x, p.y - 4); ctx.rotate(p.facing);
    ctx.globalAlpha = (1 - prog) * 0.5;
    if (champion === 'ahri') {
      ctx.strokeStyle = '#ce93d8'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, 50, -0.5 + prog, 0.5 + prog * 1.2); ctx.stroke();
    } else if (champion === 'jinx') {
      ctx.fillStyle = '#ff5252'; ctx.beginPath(); ctx.arc(20, -5, 10 * (1 - prog), 0, TAU); ctx.fill();
    } else if (champion === 'vi') {
      ctx.strokeStyle = '#ffab40'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, 0, 40, -0.3 + prog, 0.3 + prog * 1.5); ctx.stroke();
    } else if (champion === 'yasuo') {
      ctx.strokeStyle = '#81d4fa'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, 50, -0.4 + prog, 0.4 + prog * 1.3); ctx.stroke();
    } else if (champion === 'lux') {
      ctx.strokeStyle = '#fff176'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 55, -0.3 + prog, 0.3 + prog * 1.2); ctx.stroke();
    } else if (champion === 'ekko') {
      ctx.strokeStyle = '#4dd0e1'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, 50, -0.35 + prog, 0.35 + prog * 1.3); ctx.stroke();
    }
    ctx.globalAlpha = 1; ctx.restore();
  }
}

// ---- NPC ----
function drawNPC(npc) {
  ctx.save();
  ctx.translate(npc.x, npc.y);
  // 保护光环
  ctx.strokeStyle = 'rgba(255,215,0,0.3)';
  ctx.lineWidth = 2; ctx.setLineDash([6, 4]);
  ctx.beginPath(); ctx.arc(0, 0, 24, 0, TAU); ctx.stroke();
  ctx.setLineDash([]);
  // 身体
  ctx.fillStyle = '#f8bbd0'; // 粉色衣服
  ctx.beginPath(); ctx.ellipse(0, -8, 8, 10, 0, 0, TAU); ctx.fill();
  // 头
  ctx.fillStyle = '#ffcdd2';
  ctx.beginPath(); ctx.arc(0, -22, 8, 0, TAU); ctx.fill();
  // 粉色头发
  ctx.fillStyle = '#f48fb1';
  ctx.beginPath(); ctx.arc(0, -26, 7, Math.PI, TAU); ctx.fill();
  // 眼睛
  ctx.fillStyle = '#333';
  ctx.beginPath(); ctx.arc(-3, -22, 1.2, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(3, -22, 1.2, 0, TAU); ctx.fill();
  // 名字标签
  ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 10px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(npc.name, 0, -35);
  ctx.restore();
}

// ---- 史莱姆 ----
function drawSlime(e) {
  ctx.save();
  ctx.translate(e.x, e.y);
  // ★ 岩盔丘丘王特殊绘制
  if (e.type === 'rock_helm_king') {
    const r = e.r;
    // 阴影
    ctx.fillStyle = 'rgba(0,0,0,.2)';
    ctx.beginPath(); ctx.ellipse(0, r * .75, r, r * .3, 0, 0, TAU); ctx.fill();
    // 身体（大型岩石巨人）
    ctx.fillStyle = '#6d4c41';
    ctx.beginPath(); ctx.ellipse(0, -6, r * 1.1, r * .9, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#8d6e63';
    ctx.beginPath(); ctx.ellipse(2, -10, r * .8, r * .7, 0, 0, TAU); ctx.fill();
    // 岩盾（正面半透明岩石护盾）
    if (e._shieldHP > 0) {
      ctx.fillStyle = 'rgba(139,119,90,0.45)';
      ctx.beginPath(); ctx.arc(0, -8, r * 1.2, -1.6, 1.6); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#a1887f'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, -8, r * 1.2, -1.6, 1.6); ctx.stroke();
      // 盾血条
      const sw = r * 2.2;
      ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(-sw / 2, -r * 2.0, sw, 4);
      ctx.fillStyle = '#a1887f'; ctx.fillRect(-sw / 2, -r * 2.0, sw * clamp(e._shieldHP / e._shieldMaxHP, 0, 1), 4);
    }
    // 头
    ctx.fillStyle = '#5d4037';
    ctx.beginPath(); ctx.arc(0, -r * 1.2, r * .65, 0, TAU); ctx.fill();
    // 岩盔
    ctx.fillStyle = '#795548';
    ctx.beginPath(); ctx.arc(0, -r * 1.5, r * .7, Math.PI, 0); ctx.fill();
    // 角
    ctx.fillStyle = '#4e342e';
    ctx.beginPath(); ctx.moveTo(-r * .4, -r * 1.9); ctx.lineTo(-r * .7, -r * 2.5); ctx.lineTo(-r * .2, -r * 1.8); ctx.fill();
    ctx.beginPath(); ctx.moveTo(r * .4, -r * 1.9); ctx.lineTo(r * .7, -r * 2.5); ctx.lineTo(r * .2, -r * 1.8); ctx.fill();
    // 眩晕特效
    if (e._staggered && e._staggerT > 0) {
      ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(_('fight_staggered'), 0, -r * 2.7);
      // 星星粒子
      for (let i = 0; i < 3; i++) {
        const sa = time * 8 + i * TAU / 3;
        ctx.fillStyle = '#ffd54f';
        ctx.beginPath(); ctx.arc(Math.cos(sa) * r * 1.5, -r * 1.5 + Math.sin(sa) * r * 1.5, 3, 0, TAU); ctx.fill();
      }
    }
    // 受击闪 & 血条
    if (e.hurtT > 0) { ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(0, -6, r * 1.1, r * .9, 0, 0, TAU); ctx.fill(); }
    if (e.hp < e.maxHp) {
      const w = r * 2.2;
      ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(-w / 2, -r * 2.5, w, 5);
      ctx.fillStyle = '#ff8f00'; ctx.fillRect(-w / 2, -r * 2.5, w * clamp(e.hp / e.maxHp, 0, 1), 5);
    }
    ctx.restore();
    return;
  }
  // 人类敌人特殊绘制
  if (e.type === 'shield_hilichurl' || e.type === 'archer_hilichurl' || e.type === 'frost_shaman' || e.type === 'pyro_mage') {
    const r = e.r;
    ctx.fillStyle = 'rgba(0,0,0,.16)';
    ctx.beginPath(); ctx.ellipse(0, r * .8, r * .85, r * .28, 0, 0, TAU); ctx.fill();
    // 身体
    ctx.fillStyle = e.type === 'frost_shaman' ? '#37474f' : e.type === 'pyro_mage' ? '#bf360c' : '#5d4037';
    ctx.beginPath(); ctx.ellipse(0, -4, r * .8, r, 0, 0, TAU); ctx.fill();
    // 头
    ctx.fillStyle = '#ffcc80';
    ctx.beginPath(); ctx.arc(0, -r * 1.3, r * .55, 0, TAU); ctx.fill();
    // 面具/装饰
    if (e.type === 'shield_hilichurl') {
      // ★ 大木盾显性模型
      if (!e._shieldBroken) {
        const fx = Math.cos(e.facing), fy = Math.sin(e.facing);
        ctx.save();
        ctx.translate(fx * r * .6, fy * r * .6);
        ctx.fillStyle = '#8d6e63'; ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 2.5;
        roundRect(-r * .5, -r * .7, r, r * 1.4, 4); ctx.fill(); ctx.stroke();
        // 盾牌纹理
        ctx.strokeStyle = '#6d4c41'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, -r * .7); ctx.lineTo(0, r * .7); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-r * .5, 0); ctx.lineTo(r * .5, 0); ctx.stroke();
        ctx.restore();
      } else {
        // 破盾后木屑飞溅
        ctx.fillStyle = '#a1887f';
        for (let i = 0; i < 5; i++) {
          const sx = rand(-8, 8), sy = rand(-8, 8);
          ctx.beginPath(); ctx.arc(sx, sy, rand(2, 4), 0, TAU); ctx.fill();
        }
      }
      ctx.font = (r * .6) + 'px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(e._shieldBroken ? '' : '🛡', 0, -r * .7);
    } else if (e.type === 'archer_hilichurl') {
      ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(r * .5, -r * .5); ctx.lineTo(r, -r * 1.4); ctx.stroke();
    } else if (e.type === 'frost_shaman') {
      // ★ 绿色治疗光环 + 法杖
      ctx.fillStyle = 'rgba(76,175,80,0.25)';
      ctx.beginPath(); ctx.arc(0, -r * .5, r * 1.5, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#81d4fa'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -r * 1.6, r * .3, 0, TAU); ctx.fill(); ctx.stroke();
      // 法杖
      ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(r * .4, -r * .3); ctx.lineTo(r * .7, -r * 1.7); ctx.stroke();
    } else if (e.type === 'pyro_mage') {
      // ★ 火焰法师：红色法袍 + 燃烧法杖 + 火光
      ctx.fillStyle = 'rgba(255,87,34,0.3)';
      ctx.beginPath(); ctx.arc(0, -r * .5, r * 1.2, 0, TAU); ctx.fill();
      // 火焰光环粒子
      ctx.fillStyle = '#ff7043';
      for (let i = 0; i < 3; i++) {
        const fa = time * 5 + i * TAU / 3;
        ctx.beginPath(); ctx.arc(Math.cos(fa) * r * 1.1, -r * .5 + Math.sin(fa) * r * 1.1, 2.5, 0, TAU); ctx.fill();
      }
      // 法杖（顶部火焰）
      ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(r * .4, -r * .3); ctx.lineTo(r * .6, -r * 1.6); ctx.stroke();
      ctx.fillStyle = '#ff7043'; ctx.beginPath(); ctx.arc(r * .6, -r * 1.8, r * .3, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffab40'; ctx.beginPath(); ctx.arc(r * .6, -r * 1.8, r * .15, 0, TAU); ctx.fill();
    }
    // 受击闪
    if (e.hurtT > 0) { ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(0, -4, r * .8, r, 0, 0, TAU); ctx.fill(); }
    // 血条
    if (e.hp < e.maxHp) {
      const w = r * 1.8; ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(-w / 2, -r * 2.3, w, 4);
      ctx.fillStyle = '#69f0ae'; ctx.fillRect(-w / 2, -r * 2.3, w * clamp(e.hp / e.maxHp, 0, 1), 4);
    }
    // 自爆倒计时显示
    if (e.type === 'bomb' && e.bombTimer > 0) {
      ctx.fillStyle = '#ff5252'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(Math.ceil(1.5 - e.bombTimer), 0, -r * 2);
    }
    ctx.restore();
    return;
  }
  // ★ 飞行蝙蝠特殊绘制
  if (e.type === 'bat') {
    const r = e.r;
    // 翅膀拍动
    const wingFlap = Math.sin(time * 12 + e.seed) * 0.4;
    ctx.fillStyle = 'rgba(0,0,0,.25)';
    ctx.beginPath(); ctx.ellipse(0, r * .8, r, r * .3, 0, 0, TAU); ctx.fill();
    // 身体
    ctx.fillStyle = '#37474f';
    ctx.beginPath(); ctx.ellipse(0, 0, r * .6, r * .8, 0, 0, TAU); ctx.fill();
    // 翅膀
    ctx.fillStyle = '#546e7a';
    ctx.save();
    ctx.scale(1 + wingFlap, 1 - wingFlap);
    ctx.beginPath(); ctx.ellipse(-r * .8, -r * .2, r, r * .35, -.5, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(r * .8, -r * .2, r, r * .35, .5, 0, TAU); ctx.fill();
    ctx.restore();
    // 眼睛
    ctx.fillStyle = '#ff1744';
    ctx.beginPath(); ctx.arc(-r * .2, -r * .5, r * .15, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(r * .2, -r * .5, r * .15, 0, TAU); ctx.fill();
    // 受击闪 & 血条
    if (e.hurtT > 0) { ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(0, 0, r * .6, r * .8, 0, 0, TAU); ctx.fill(); }
    if (e.hp < e.maxHp) {
      const w = r * 1.5; ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(-w / 2, -r * 1.6, w, 3);
      ctx.fillStyle = '#69f0ae'; ctx.fillRect(-w / 2, -r * 1.6, w * clamp(e.hp / e.maxHp, 0, 1), 3);
    }
    ctx.restore();
    return;
  }
  // 史莱姆类绘制（原有逻辑）
  const hopProg = e.hopDur > 0 ? (1 - e.hopDur / .38) : 0;
  const h = Math.sin(hopProg * Math.PI);
  const sq = Math.sin(hopProg * Math.PI * 2);
  const r = e.r;
  ctx.fillStyle = 'rgba(0,0,0,.16)';
  ctx.beginPath(); ctx.ellipse(0, r * .8 + (1 - h) * 3, r * .85, r * .28, 0, 0, TAU); ctx.fill();
  ctx.translate(0, -h * r * .9);
  const main = e.type === 'big' ? '#b0a294' : e.type === 'bomb' ? '#ff5252' : e.type === 'lava' ? '#ff6d00' : (ELEMS[e.type] || ELEMS.pyro).color;
  const dark = e.type === 'big' ? '#8d8074' : e.type === 'bomb' ? '#d32f2f' : e.type === 'lava' ? '#bf360c' : (ELEMS[e.type] || ELEMS.pyro).dark;
  ctx.save();
  ctx.scale(1 + sq * .12, 1 - sq * .12);
  const grad = ctx.createRadialGradient(-r * .3, -r * .45, r * .2, 0, 0, r * 1.15);
  grad.addColorStop(0, lighten(main)); grad.addColorStop(1, dark);
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.ellipse(0, 0, r, r * .92, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  ctx.beginPath(); ctx.ellipse(-r * .3, -r * .45, r * .28, r * .18, -.6, 0, TAU); ctx.fill();
  if (e.hurtT > 0) {
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.beginPath(); ctx.ellipse(0, 0, r, r * .92, 0, 0, TAU); ctx.fill();
  }
  const da = Math.atan2(player.y - e.y, player.x - e.x);
  const ex = Math.cos(da) * r * .16, ey = Math.sin(da) * r * .16;
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(-r * .28 + ex, -r * .1 + ey, r * .16, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(r * .28 + ex, -r * .1 + ey, r * .16, 0, TAU); ctx.fill();
  ctx.fillStyle = '#2a2a33';
  ctx.beginPath(); ctx.arc(-r * .28 + ex + Math.cos(da) * 2, -r * .1 + ey + Math.sin(da) * 2, r * .07, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(r * .28 + ex + Math.cos(da) * 2, -r * .1 + ey + Math.sin(da) * 2, r * .07, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#2a2a33'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(ex, -r * .02 + ey, r * .13, .2, Math.PI - .2); ctx.stroke();
  ctx.restore();
  // 元素王冠
  if (ELEMS[e.type] && e.type !== 'big' && e.type !== 'boss' && e.type !== 'bomb' && e.type !== 'lava' && e.type !== 'bat') {
    ctx.fillStyle = ELEMS[e.type].color;
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.5); ctx.lineTo(r * .16, -r * 1.18); ctx.lineTo(-r * .16, -r * 1.18);
    ctx.closePath(); ctx.fill();
  }
  // 元素附着光环
  if (e.aura) {
    const c = ELEMS[e.aura.elem].color;
    ctx.strokeStyle = c; ctx.globalAlpha = .5 + Math.sin(time * 6) * .25;
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0, -h * r * .9, r + 8, 0, TAU); ctx.stroke();
    ctx.globalAlpha = 1;
    for (let i = 0; i < 2; i++) {
      const a = time * 3 + i * Math.PI;
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(Math.cos(a) * (r + 8), -h * r * .9 + Math.sin(a) * (r + 8), 2.6, 0, TAU); ctx.fill();
    }
  }
  // ★ 自爆史莱姆预警圈
  if (e.type === 'bomb' && e.bombTimer > 0) {
    const warnProg = e.bombTimer / 1.5;
    ctx.strokeStyle = '#ff5252'; ctx.globalAlpha = .5 + Math.sin(time * 10) * .3;
    ctx.lineWidth = 3; ctx.setLineDash([5, 3]);
    ctx.beginPath(); ctx.arc(0, -h * r * .9, 80 * warnProg + 10, 0, TAU); ctx.stroke();
    ctx.setLineDash([]); ctx.globalAlpha = 1;
    // 本体膨胀
    const scale = 1 + warnProg * 0.4;
    ctx.fillStyle = 'rgba(255,80,40,.35)';
    ctx.beginPath(); ctx.ellipse(0, -h * r * .9, r * scale, r * .92 * scale, 0, 0, TAU); ctx.fill();
    // 倒计时数字
    ctx.fillStyle = '#fff'; ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(Math.ceil(1.5 - e.bombTimer), 0, -r * 2.4);
  }
  // 词缀光环
  if (e._affixes && e._affixes.length) {
    ctx.globalAlpha = .35 + Math.sin(time * 4) * .15;
    ctx.strokeStyle = e._affixes[0].color; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, e.r + 10, 0, TAU); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // 血条
  if (e.hp < e.maxHp) {
    const w = r * 1.8;
    ctx.fillStyle = 'rgba(0,0,0,.5)';
    ctx.fillRect(-w / 2, -r * 2.1, w, 5);
    ctx.fillStyle = '#69f0ae';
    ctx.fillRect(-w / 2, -r * 2.1, w * clamp(e.hp / e.maxHp, 0, 1), 5);
  }
  ctx.restore();
  // 精英光环 / Boss王冠
  if (e.elite && !e.dead) {
    ctx.globalAlpha = .4 + Math.sin(time * 5) * .2;
    ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 14, 0, TAU); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.font = '22px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('👑', e.x - 12, e.y - e.r * 2.2);
  }
  if (e.boss) {
    ctx.globalAlpha = .3 + Math.sin(time * 4) * .25;
    ctx.fillStyle = '#ffab00';
    ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 18, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.font = '32px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('👑', e.x - 16, e.y - e.r * 2.6);
  }
}
function lighten(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = clamp((n >> 16) + 60, 0, 255), g = clamp(((n >> 8) & 255) + 60, 0, 255), b = clamp((n & 255) + 60, 0, 255);
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}

// ---- 世界装饰 ----
function drawDeco(d) {
  if (d.kind === 'patch') {
    ctx.fillStyle = 'rgba(90,150,80,.20)';
    ctx.beginPath(); ctx.ellipse(d.x, d.y, d.rx, d.ry, d.seed * 0.01, 0, TAU); ctx.fill();
    return;
  }
  if (d.kind === 'tree') {
    const s = d.s;
    ctx.fillStyle = 'rgba(0,0,0,.12)';
    ctx.beginPath(); ctx.ellipse(d.x, d.y + 4, 24 * s, 8 * s, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#8d6e63';
    ctx.fillRect(d.x - 6 * s, d.y - 46 * s, 12 * s, 46 * s);
    ctx.fillStyle = '#3e8e41';
    ctx.beginPath(); ctx.arc(d.x, d.y - 60 * s, 26 * s, 0, TAU); ctx.fill();
    ctx.fillStyle = '#4caf50';
    ctx.beginPath(); ctx.arc(d.x - 14 * s, d.y - 50 * s, 16 * s, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(d.x + 15 * s, d.y - 52 * s, 15 * s, 0, TAU); ctx.fill();
    ctx.fillStyle = '#66bb6a';
    ctx.beginPath(); ctx.arc(d.x + 2 * s, d.y - 72 * s, 14 * s, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.15)';
    ctx.beginPath(); ctx.arc(d.x - 8 * s, d.y - 66 * s, 7 * s, 0, TAU); ctx.fill();
    return;
  }
  if (d.kind === 'rock') {
    ctx.fillStyle = 'rgba(0,0,0,.12)';
    ctx.beginPath(); ctx.ellipse(d.x, d.y + 3, 20 * d.s, 7 * d.s, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#9e9e9e';
    ctx.beginPath(); ctx.ellipse(d.x, d.y, 20 * d.s, 13 * d.s, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#bdbdbd';
    ctx.beginPath(); ctx.ellipse(d.x - 6 * d.s, d.y - 4 * d.s, 11 * d.s, 7 * d.s, -.3, 0, TAU); ctx.fill();
    ctx.fillStyle = '#757575';
    ctx.beginPath(); ctx.ellipse(d.x + 8 * d.s, d.y + 6 * d.s, 7 * d.s, 4 * d.s, .4, 0, TAU); ctx.fill();
    return;
  }
  if (d.kind === 'bush') {
    ctx.fillStyle = 'rgba(0,0,0,.1)';
    ctx.beginPath(); ctx.ellipse(d.x, d.y + 2, 20 * d.s, 6 * d.s, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#4caf50';
    ctx.beginPath(); ctx.arc(d.x, d.y - 8 * d.s, 13 * d.s, 0, TAU); ctx.fill();
    ctx.fillStyle = '#66bb6a';
    ctx.beginPath(); ctx.arc(d.x - 9 * d.s, d.y - 4 * d.s, 9 * d.s, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(d.x + 10 * d.s, d.y - 6 * d.s, 10 * d.s, 0, TAU); ctx.fill();
    return;
  }
  if (d.kind === 'flower') {
    const n = 4 + (d.seed % 3) * 2;
    for (let i = 0; i < n; i++) {
      const a = d.seed * 3.7 + i * 2.1;
      const fx = d.x + Math.cos(a) * 7, fy = d.y + Math.sin(a) * 6;
      ctx.strokeStyle = '#558b2f'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy + 7); ctx.stroke();
      ctx.fillStyle = d.c;
      ctx.beginPath(); ctx.arc(fx, fy - 1, 3.2, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffe082';
      ctx.beginPath(); ctx.arc(fx, fy - 1, 1.3, 0, TAU); ctx.fill();
    }
    return;
  }
  // ★ 钟乳石绘制
  if (d.kind === 'stalactite') {
    ctx.fillStyle = '#4a2c2c';
    ctx.strokeStyle = '#5d3a3a'; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(d.x - d.width / 2, d.y);
    ctx.lineTo(d.x, d.y + d.length);
    ctx.lineTo(d.x + d.width / 2, d.y);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    return;
  }
  // ★ 硫磺结晶绘制
  if (d.kind === 'crystal') {
    const bob2 = Math.sin(time * 2 + d.seed) * 1.5;
    ctx.fillStyle = d.color;
    ctx.globalAlpha = .7 + Math.sin(time * 3 + d.seed) * .3;
    ctx.beginPath();
    const s = d.size;
    ctx.moveTo(d.x, d.y - s + bob2);
    ctx.lineTo(d.x + s * .5, d.y + s * .3 + bob2);
    ctx.lineTo(d.x - s * .3, d.y - s * .2 + bob2);
    ctx.lineTo(d.x - s * .6, d.y + s * .2 + bob2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(d.x, d.y - s * .5 + bob2, s * .2, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
    return;
  }
}

// ---- 主绘制 ----
const cam = { x: 0, y: 0 };
function draw() {
  TRACE('draw');
  const tx = clamp(player.x - W / 2, 0, WORLD_W - W);
  const ty = clamp(player.y - H / 2, 0, WORLD_H - H);
  cam.x = lerp(cam.x, tx, .12); cam.y = lerp(cam.y, ty, .12);
  const shx = shake ? rand(-shake, shake) : 0, shy = shake ? rand(-shake, shake) : 0;

  // ★ 洞窟场景用暗红底色
  ctx.fillStyle = caveSceneActive ? '#3e2525' : '#6fa95f';
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.translate(-Math.round(cam.x + shx), -Math.round(cam.y + shy));

  // 草地/洞窟地面
  const sx = Math.floor(cam.x / 220) * 220, sy = Math.floor(cam.y / 220) * 220;
  for (let x = sx; x < cam.x + W + 220; x += 220)
    for (let y = sy; y < cam.y + H + 220; y += 220)
      ctx.drawImage(caveSceneActive ? caveFloorCanvas : patchCanvas, x, y);

  // 世界边框
  const borderColor = caveSceneActive ? 'rgba(40,20,20,.45)' : 'rgba(40,70,45,.35)';
  ctx.fillStyle = borderColor;
  ctx.fillRect(0, 0, WORLD_W, 26); ctx.fillRect(0, WORLD_H - 26, WORLD_W, 26);
  ctx.fillRect(0, 0, 26, WORLD_H); ctx.fillRect(WORLD_W - 26, 0, 26, WORLD_H);

  // ★ 洞窟装饰（岩浆池、黑曜石柱）
  if (caveSceneActive) {
    for (const col of caveColliders) {
      if (col.kind === 'lava') {
        // 岩浆池发光
        const glow = ctx.createRadialGradient(col.x, col.y, col.r * .3, col.x, col.y, col.r);
        glow.addColorStop(0, 'rgba(255,140,30,0.5)');
        glow.addColorStop(0.7, 'rgba(255,80,20,0.2)');
        glow.addColorStop(1, 'rgba(255,40,10,0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(col.x, col.y, col.r, 0, TAU); ctx.fill();
        // 岩浆表面纹理
        ctx.fillStyle = 'rgba(255,200,50,0.3)';
        ctx.beginPath(); ctx.ellipse(col.x, col.y, col.r * .7, col.r * .4, col.animOffset + time * 0.5, 0, TAU); ctx.fill();
      } else if (col.kind === 'pillar') {
        // 黑曜石柱
        const grad2 = ctx.createLinearGradient(col.x - col.r, col.y, col.x + col.r, col.y);
        grad2.addColorStop(0, '#1a1a2e');
        grad2.addColorStop(0.4, '#2d2d3f');
        grad2.addColorStop(0.6, '#3d3d50');
        grad2.addColorStop(1, '#1a1a2e');
        ctx.fillStyle = grad2;
        ctx.beginPath(); ctx.ellipse(col.x, col.y, col.r, col.r * .7, 0, 0, TAU); ctx.fill();
        // 柱体高度感
        ctx.fillStyle = 'rgba(0,0,0,.3)';
        ctx.beginPath(); ctx.ellipse(col.x, col.y - col.height * .15, col.r * .9, col.r * .6, 0, 0, TAU); ctx.fill();
      }
    }
  }

  // 地面法阵
  for (const g of fxGrounds) {
    const a = 1 - Math.min(1, g.t / g.dur);
    // ★ 陨石预警圈
    if (g._meteor && g._warnT > 0) {
      const warnA = Math.min(1, g._warnT / 0.8);
      ctx.strokeStyle = 'rgba(255,112,67,' + (0.5 + Math.sin(time * 10) * 0.3).toFixed(2) + ')';
      ctx.lineWidth = 3; ctx.setLineDash([5, 3]);
      ctx.beginPath(); ctx.arc(g.x, g.y, g.maxR, 0, TAU); ctx.stroke();
      ctx.fillStyle = 'rgba(255,80,30,' + (0.15 + Math.sin(time * 8) * 0.08).toFixed(2) + ')';
      ctx.beginPath(); ctx.arc(g.x, g.y, g.maxR, 0, TAU); ctx.fill();
      ctx.setLineDash([]);
      // 危字
      ctx.fillStyle = '#ff5252'; ctx.font = 'bold 16px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(_('misc_danger'), g.x, g.y - g.maxR - 12);
      continue; // 不画正常地面光晕
    }
    if (g._luxBeam) {
      // Lux 终极闪光激光
      const fx = Math.cos(g._beamAngle), fy = Math.sin(g._beamAngle);
      ctx.strokeStyle = hexA(g.color, a * .9); ctx.lineWidth = 6 * a;
      ctx.beginPath(); ctx.moveTo(g.x, g.y); ctx.lineTo(g.x + fx * g.maxR, g.y + fy * g.maxR); ctx.stroke();
      ctx.strokeStyle = hexA('#ffffff', a * .6); ctx.lineWidth = 3 * a;
      ctx.beginPath(); ctx.moveTo(g.x, g.y); ctx.lineTo(g.x + fx * g.maxR, g.y + fy * g.maxR); ctx.stroke();
    } else {
      const r = g.maxR * (0.4 + 0.6 * Math.min(1, g.t / g.dur));
      const grad2 = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, r);
      grad2.addColorStop(0, hexA(g.color, 0.32 * a));
      grad2.addColorStop(1, hexA(g.color, 0));
      ctx.fillStyle = grad2;
      ctx.beginPath(); ctx.arc(g.x, g.y, r, 0, TAU); ctx.fill();
      ctx.strokeStyle = hexA(g.color, a * .8); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(g.x, g.y, r * .82, time * 3 % TAU, time * 3 % TAU + 4.4); ctx.stroke();
    }
  }

  // 技能范围指示器
  if (rangeIndicator > 0 && state === 'play') {
    const alpha = rangeIndicator / 0.8;
    let rangeR = 150;
    const t = player._indicatorType;
    if (champion === 'ahri') { rangeR = t === 'q' ? 500 : t === 'e' ? 240 : t === 'aa' ? 420 : 300; }
    else if (champion === 'jinx') { rangeR = t === 'q' ? 300 : t === 'e' ? 150 : t === 'aa' ? 400 : 450; }
    else if (champion === 'vi') { rangeR = t === 'q' ? 250 : t === 'e' ? 100 : t === 'aa' ? 120 : 600; }
    else if (champion === 'yasuo') { rangeR = t === 'q' ? 400 : t === 'e' ? 250 : t === 'aa' ? 110 : 250; }
    else if (champion === 'lux') { rangeR = t === 'q' ? 350 : t === 'e' ? 200 : t === 'aa' ? 450 : 800; }
    else if (champion === 'ekko') { rangeR = t === 'q' ? 350 : t === 'e' ? 160 : t === 'aa' ? 110 : 220; }
    ctx.strokeStyle = hexA('#ffffff', alpha * .5); ctx.lineWidth = 2; ctx.setLineDash([6, 4]);
    ctx.beginPath(); ctx.arc(player.x, player.y, rangeR, 0, TAU); ctx.stroke();
    ctx.setLineDash([]);
  }

  // ★ zLayer 排序：排序键 = zLayer * 10000 + y
  const drawables = [];
  if (caveSceneActive) {
    for (const d of caveDecorations) drawables.push({ zKey: 0 * 10000 + d.y, f: () => drawDeco(d) });
  } else {
    for (const d of decos) if (d.kind !== 'patch') drawables.push({ zKey: 0 * 10000 + d.y, f: () => drawDeco(d) });
  }
  for (const e of slimes) drawables.push({ zKey: (e.zLayer || 0) * 10000 + e.y, f: () => drawSlime(e) });
  for (const npc of npcs) drawables.push({ zKey: 0 * 10000 + npc.y, f: () => drawNPC(npc) });
  drawables.push({ zKey: player.zLayer * 10000 + player.y, f: drawPlayer });
  drawables.sort((a, b) => a.zKey - b.zKey);
  for (const d of drawables) d.f();

  // 闪避残影
  for (const a of afterimages) {
    ctx.save();
    ctx.globalAlpha = a.alpha * 0.4;
    ctx.translate(a.x, a.y);
    const sgn = Math.cos(a.facing) >= 0 ? 1 : -1;
    ctx.scale(sgn, 1);
    ctx.fillStyle = '#aaccff';
    ctx.beginPath(); ctx.ellipse(0, -6, 13, 11, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -24, 12.5, 0, TAU); ctx.fill();
    ctx.restore();
  }

  // 掉落物、粒子等（后续代码与原有逻辑一致，在 10_ui.js 中处理 UI 叠加层）
  for (const g of pickups) { /* 掉落物绘制 - 统一在下面处理 */ }
  // ... 实际掉落物/粒子绘制在原有逻辑中

  // 掉落物
  for (const g of pickups) {
    const bob = Math.sin(g.t * 4) * 3;
    if (g.kind === 'gem') {
      ctx.fillStyle = 'rgba(0,0,0,.15)';
      ctx.beginPath(); ctx.ellipse(g.x, g.y + 9, 7, 3, 0, 0, TAU); ctx.fill();
      ctx.save();
      ctx.translate(g.x, g.y + bob);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#4fc3f7'; ctx.strokeStyle = '#e1f5fe'; ctx.lineWidth = 2;
      const s = 7;
      ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s, 0); ctx.lineTo(0, s); ctx.lineTo(-s, 0); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    } else if (g.kind === 'weapon') {
      ctx.fillStyle = 'rgba(0,0,0,.15)';
      ctx.beginPath(); ctx.ellipse(g.x, g.y + 9, 9, 3.4, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fff597'; ctx.strokeStyle = '#ff8f00'; ctx.lineWidth = 2.5;
      ctx.save(); ctx.translate(g.x, g.y + bob - 2); ctx.rotate(Math.PI / 4);
      const s1 = 10; ctx.beginPath(); ctx.moveTo(0, -s1); ctx.lineTo(s1 * .6, 0); ctx.lineTo(0, s1 * .5); ctx.lineTo(-s1 * .6, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(g.x - 5, g.y + 12); ctx.lineTo(g.x + 5, g.y + 12); ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(0,0,0,.15)';
      ctx.beginPath(); ctx.ellipse(g.x, g.y + 9, 9, 3.4, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ef5350';
      ctx.beginPath(); ctx.arc(g.x, g.y + bob, 9, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ff8a80';
      ctx.beginPath(); ctx.arc(g.x - 3, g.y + bob - 3, 3, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#7a3b2e'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(g.x - 4, g.y + bob + 5); ctx.quadraticCurveTo(g.x, g.y + bob + 9, g.x + 3, g.y + bob + 5); ctx.stroke();
    }
  }
  // 地面圣遗物
  for (const ga of groundArtifacts) {
    const bob = Math.sin(ga.t * 3) * 2;
    const qInfo = ARTIFACT_QUALITY_INFO[ga.art.quality];
    const slotIcon = ARTIFACT_SLOT_ICONS[ga.art.slot];
    const cx = ga.x, cy = ga.y + bob;
    // 光晕
    ctx.fillStyle = qInfo.color.replace(')', ',0.25)').replace('rgb', 'rgba');
    if (qInfo.color.startsWith('#')) {
      const r = parseInt(qInfo.color.slice(1,3), 16), g = parseInt(qInfo.color.slice(3,5), 16), b = parseInt(qInfo.color.slice(5,7), 16);
      ctx.fillStyle = `rgba(${r},${g},${b},0.3)`;
    }
    ctx.beginPath(); ctx.arc(cx, cy, 14, 0, TAU); ctx.fill();
    // 底座阴影
    ctx.fillStyle = 'rgba(0,0,0,.2)';
    ctx.beginPath(); ctx.ellipse(cx, cy + 12, 10, 3.5, 0, 0, TAU); ctx.fill();
    // 主体菱形
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.PI / 4);
    ctx.fillStyle = qInfo.color; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
    const s = 8;
    ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s, 0); ctx.lineTo(0, s); ctx.lineTo(-s, 0); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
    // 图标文字
    ctx.fillStyle = '#fff'; ctx.font = 'bold 7px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(slotIcon, cx, cy + 3);
    // 品质星标
    ctx.fillStyle = '#fff'; ctx.font = '7px "Microsoft YaHei", sans-serif';
    ctx.fillText(qInfo.name, cx, cy - 12);
  }

  // 元素扩散环
  for (const f of fxRings) {
    const a = 1 - f.t / f.dur;
    ctx.strokeStyle = f.color; ctx.globalAlpha = a;
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, TAU); ctx.stroke();
    ctx.globalAlpha = a * .35; ctx.lineWidth = 16;
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, TAU); ctx.stroke();
    ctx.globalAlpha = a * .85; ctx.lineWidth = 2;
    ctx.setLineDash([10, 12]);
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r * .76, time * 6 % TAU, time * 6 % TAU + TAU); ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  }

  // 火焰柱
  for (const fp of fxPillars) {
    const p = Math.min(1, fp.t / fp.dur);
    const a = 1 - p;
    const h = 95 * p, w = 34 * (0.7 + 0.3 * Math.sin(fp.t * 30 + fp.seed));
    const grad3 = ctx.createLinearGradient(0, fp.y - h, 0, fp.y);
    grad3.addColorStop(0, 'rgba(255,160,60,0)');
    grad3.addColorStop(.6, hexA('#ff8f00', .8 * a));
    grad3.addColorStop(1, hexA('#ffd54f', .95 * a));
    ctx.fillStyle = grad3;
    ctx.beginPath();
    ctx.moveTo(fp.x - w / 2, fp.y);
    ctx.quadraticCurveTo(fp.x - w * .8, fp.y - h * .6, fp.x, fp.y - h);
    ctx.quadraticCurveTo(fp.x + w * .8, fp.y - h * .6, fp.x + w / 2, fp.y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = hexA('#ffe082', a);
    ctx.beginPath(); ctx.arc(fp.x, fp.y - h, 8 * (1 - p * .5), 0, TAU); ctx.fill();
  }

  // 波间宝箱
  for (const ch of waveChests) {
    if (ch.opened) continue;
    const bob = Math.sin(ch.seed * 2 + time * 3) * 3;
    // ★ 地面光晕
    const groundGlow = ctx.createRadialGradient(ch.x, ch.y + 4, 4, ch.x, ch.y + 4, 30);
    groundGlow.addColorStop(0, 'rgba(255,215,0,.25)');
    groundGlow.addColorStop(1, 'rgba(255,215,0,0)');
    ctx.fillStyle = groundGlow;
    ctx.beginPath(); ctx.arc(ch.x, ch.y + 4, 30, 0, TAU); ctx.fill();
    // ★ 稀有/传说光柱
    if (ch.upgrade.rarity === 'rare' || ch.upgrade.rarity === 'legend') {
      const glowColor = ch.upgrade.rarity === 'legend' ? 'rgba(255,138,128,' : 'rgba(206,147,216,';
      const glowAlpha = (0.2 + Math.sin(time * 3) * 0.1).toFixed(2);
      ctx.fillStyle = glowColor + glowAlpha + ')';
      ctx.beginPath(); ctx.ellipse(ch.x, ch.y - 15, 24, 60, 0, 0, TAU); ctx.fill();
      // 光柱粒子
      for (let j = 0; j < 3; j++) {
        const px2 = ch.x + Math.sin(ch.seed + j * 2.1) * 14;
        const py2 = ch.y - 20 - j * 18 + Math.sin(time * 5 + j) * 6;
        ctx.fillStyle = glowColor + (0.6 - j * 0.15).toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(px2, py2 + Math.sin(time * 5 + j) * 6, 2.5 - j * 0.5, 0, TAU); ctx.fill();
      }
    }
    // ★ 浮空星点
    for (let j = 0; j < 4; j++) {
      const sa = time * 2 + ch.seed + j * TAU / 4;
      const sr = 18 + Math.sin(time * 3 + j) * 6;
      ctx.fillStyle = 'rgba(255,215,0,' + (0.5 + Math.sin(time * 4 + j) * 0.3).toFixed(2) + ')';
      ctx.beginPath(); ctx.arc(ch.x + Math.cos(sa) * sr, ch.y - 8 + Math.sin(sa * 1.5) * sr * .4, 1.8, 0, TAU); ctx.fill();
    }
    ctx.save(); ctx.translate(ch.x, ch.y + bob);
    ctx.fillStyle = 'rgba(30,20,10,.9)';
    roundRect(-22, -12, 44, 24, 6); ctx.fill();
    ctx.strokeStyle = ch.upgrade.rarity === 'legend' ? '#ff8a80' : ch.upgrade.rarity === 'rare' ? '#ce93d8' : '#ffb300';
    ctx.lineWidth = 2.5;
    roundRect(-22, -12, 44, 24, 6); ctx.stroke();
    // ★ 宝箱金边发光
    ctx.strokeStyle = ch.upgrade.rarity === 'legend' ? 'rgba(255,138,128,.6)' : ch.upgrade.rarity === 'rare' ? 'rgba(206,147,216,.5)' : 'rgba(255,179,0,.4)';
    ctx.lineWidth = 5;
    roundRect(-22, -12, 44, 24, 6); ctx.stroke();
    ctx.fillStyle = ch.upgrade.rarity === 'legend' ? '#ff8a80' : '#ffb300';
    roundRect(-18, -18, 36, 8, 4); ctx.fill();
    ctx.font = '18px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(ch.upgrade.icon, 0, -22);
    ctx.restore();
    if (dist(ch.x, ch.y, player.x, player.y) < 48) {
      const tipText = _('interact_chest_label', {icon: ch.upgrade.icon, name: ch.upgrade.name, gold: ch.gold});
      const descText = ch.upgrade.desc || '';
      ctx.font = 'bold 12px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center';
      const nameW = ctx.measureText(tipText).width + 16;
      const descW = descText ? ctx.measureText(descText).width + 16 : 0;
      const tipW = Math.max(nameW, descW);
      const tipH = descText ? 40 : 22;
      ctx.fillStyle = 'rgba(0,0,0,.75)';
      roundRect(ch.x - tipW/2, ch.y - 58 - (descText ? 10 : 0), tipW, tipH, 6); ctx.fill();
      ctx.fillStyle = '#ffe082';
      ctx.fillText(tipText, ch.x, ch.y - 42 - (descText ? 10 : 0));
      if (descText) {
        ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.font = '11px "Microsoft YaHei", sans-serif';
        ctx.fillText(descText, ch.x, ch.y - 22);
      }
    }
  }

  // 传送门
  if (portal) {
    const px = portal.x, py = portal.y;
    ctx.save(); ctx.translate(px, py);
    const rot = portal.t * 3;
    const portalColor = caveSceneActive ? '#ff7043' : '#4fc3f7';
    const portalColor2 = caveSceneActive ? '#ffab91' : '#81d4fa';
    // ★ 外圈大光晕
    const bgGlow = ctx.createRadialGradient(0, 0, 8, 0, 0, 55);
    bgGlow.addColorStop(0, caveSceneActive ? 'rgba(255,112,67,.35)' : 'rgba(79,195,247,.35)');
    bgGlow.addColorStop(.5, caveSceneActive ? 'rgba(255,112,67,.1)' : 'rgba(79,195,247,.1)');
    bgGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bgGlow;
    ctx.beginPath(); ctx.arc(0, 0, 55, 0, TAU); ctx.fill();
    // ★ 脉冲环（向外扩散）
    for (let r2 = 0; r2 < 2; r2++) {
      const pulseR = 20 + ((portal.t * 80 + r2 * 50) % 80);
      const pulseA = (1 - pulseR / 80).toFixed(2);
      ctx.strokeStyle = portalColor2; ctx.lineWidth = 2; ctx.globalAlpha = pulseA * .5;
      ctx.beginPath(); ctx.arc(0, 0, pulseR, 0, TAU); ctx.stroke();
    }
    // 主环
    ctx.strokeStyle = portalColor; ctx.lineWidth = 3; ctx.globalAlpha = .8;
    ctx.beginPath(); ctx.arc(0, 0, 30, rot, rot + 4.5); ctx.stroke();
    ctx.strokeStyle = portalColor2; ctx.lineWidth = 6; ctx.globalAlpha = .4;
    ctx.beginPath(); ctx.arc(0, 0, 30, rot + 2, rot + 3.8); ctx.stroke();
    // ★ 内环反向旋转
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.globalAlpha = .5;
    ctx.beginPath(); ctx.arc(0, 0, 22, -rot * .7, -rot * .7 + 3); ctx.stroke();
    // 中心光球
    const glow = ctx.createRadialGradient(0, 0, 3, 0, 0, 26);
    glow.addColorStop(0, 'rgba(255,255,255,.95)');
    glow.addColorStop(.3, caveSceneActive ? 'rgba(255,152,100,.6)' : 'rgba(130,210,250,.6)');
    glow.addColorStop(1, caveSceneActive ? 'rgba(255,112,67,0)' : 'rgba(79,195,247,0)');
    ctx.fillStyle = glow; ctx.globalAlpha = .7 + Math.sin(portal.t * 5) * .25;
    ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.fill();
    // ★ 上升粒子
    for (let i = 0; i < 8; i++) {
      const a = portal.t * 2 + i * TAU / 8;
      const r = 16 + Math.sin(portal.t * 4 + i) * 10;
      ctx.fillStyle = '#e1f5fe'; ctx.globalAlpha = .6 + Math.sin(portal.t * 3 + i) * .3;
      ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r - (portal.t * 15 % 30), 2.5, 0, TAU); ctx.fill();
    }
    // ★ 中心向上喷射粒子
    for (let i = 0; i < 3; i++) {
      const pu = (portal.t * 30 + i * 20) % 50;
      const sx = Math.sin(i * 2.7 + portal.t) * 4;
      ctx.fillStyle = '#fff'; ctx.globalAlpha = (1 - pu / 50) * .6;
      ctx.beginPath(); ctx.arc(sx, -pu, 1.5 + (1 - pu / 50) * 2, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.restore();
    if (dist(px, py, player.x, player.y) < 40) {
      ctx.font = 'bold 13px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0,0,0,.7)';
      roundRect(px - 55, py - 44, 110, 20, 5); ctx.fill();
      ctx.fillStyle = portalColor;
      ctx.fillText(_('portal_enter', {wave: portal.wave}), px, py - 30);
    }
  }

  // 掉落宝箱
  for (const ch of chests) {
    const bob = Math.sin(ch.seed * 1.7 + time * 2) * 2;
    // ★ 奇遇宝箱金光
    if (ch._golden && !ch.opened) {
      ctx.fillStyle = 'rgba(255,215,0,' + (0.3 + Math.sin(time * 4) * 0.2).toFixed(2) + ')';
      ctx.beginPath(); ctx.arc(ch.x, ch.y + bob, 22, 0, TAU); ctx.fill();
      // 金色粒子
      for (let i = 0; i < 3; i++) {
        const pa = time * 3 + i * TAU / 3;
        ctx.fillStyle = '#ffd54f';
        ctx.beginPath(); ctx.arc(ch.x + Math.cos(pa) * 16, ch.y + bob + Math.sin(pa) * 16, 2, 0, TAU); ctx.fill();
      }
    }
    ctx.fillStyle = ch._golden ? '#b8860b' : '#8d6e63';
    roundRect(ch.x - 18, ch.y - 10 + bob, 36, 20, 4); ctx.fill();
    ctx.fillStyle = ch._golden ? '#ffd54f' : '#ffb300';
    ctx.strokeStyle = ch._golden ? '#ff8f00' : '#ff8f00'; ctx.lineWidth = ch._golden ? 3 : 2;
    roundRect(ch.x - 18, ch.y - 10 + bob, 36, 20, 4); ctx.stroke();
    if (!ch.opened) {
      ctx.fillStyle = ch._golden ? '#fff176' : '#ffe082';
      roundRect(ch.x - 14, ch.y - 14 + bob, 28, 6, 3); ctx.fill();
    }
    if (!ch.opened && dist(ch.x, ch.y, player.x, player.y) < 48) {
      ctx.font = '13px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = '#ffe082';
      ctx.fillText(ch._golden ? _('interact_golden_chest') : _('interact_chest'), ch.x, ch.y - 24);
    }
  }

  // 弓箭/史莱姆弹
  for (const a of arrows) {
    const ang = Math.atan2(a.vy, a.vx);
    ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(ang);
    ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-16, 0); ctx.stroke();
    ctx.fillStyle = a.elem === 'cryo' ? '#81d4fa' : '#bdbdbd';
    ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(0, -5); ctx.lineTo(0, 5); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  for (const sb of slimeBalls) {
    const ballColor = sb._iceArrow ? '#81d4fa' : '#ce93d8';
    ctx.fillStyle = hexA(ballColor, .9);
    ctx.beginPath(); ctx.arc(sb.x, sb.y, sb.r, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#f3e5f5'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(sb.x, sb.y, sb.r, 0, TAU); ctx.stroke();
  }

  // 剑气
  for (const q of swordQi) {
    const a = Math.atan2(q.vy, q.vx);
    ctx.save();
    ctx.translate(q.x, q.y); ctx.rotate(a);
    const s = 15;
    ctx.globalAlpha = Math.min(1, q.t * 6) * Math.max(0, 1 - q.t / 1.1);
    const g4 = ctx.createLinearGradient(-s, 0, s, 0);
    g4.addColorStop(0, 'rgba(255,255,255,0)'); g4.addColorStop(1, '#fff');
    ctx.fillStyle = g4;
    ctx.beginPath();
    ctx.moveTo(s, 0);
    ctx.quadraticCurveTo(s * .3, s * .6, -s * .4, s * .35);
    ctx.quadraticCurveTo(s * .15, 0, -s * .4, -s * .35);
    ctx.quadraticCurveTo(s * .3, -s * .6, s, 0);
    ctx.fill();
    ctx.restore();
  }

  // 粒子
  for (const pt of particles) {
    ctx.globalAlpha = clamp(pt.life / pt.max, 0, 1);
    ctx.fillStyle = pt.color;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size * (0.4 + .6 * pt.life / pt.max), 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 飘字
  for (const t of texts) {
    ctx.globalAlpha = clamp(t.life / t.max, 0, 1);
    ctx.fillStyle = t.color;
    ctx.font = 'bold ' + t.size + 'px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 3;
    ctx.strokeText(t.str, t.x, t.y);
    ctx.fillText(t.str, t.x, t.y);
  }
  ctx.globalAlpha = 1;

  // 危字预警
  if (dangerTimer > 0 && state === 'play') {
    const pulse = 1 + Math.sin(time * 12) * 0.2;
    ctx.save(); ctx.translate(player.x, player.y - 60); ctx.scale(pulse, pulse);
    ctx.font = 'bold 48px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = '#ff1744'; ctx.shadowColor = 'rgba(255,0,0,.8)'; ctx.shadowBlur = 18;
    ctx.fillText(_('misc_danger'), 0, 0); ctx.shadowBlur = 0;
    ctx.restore();
  }
  ctx.restore();

  // ---- NPC 对话气泡 ----
  for (const npc of npcs) {
    if (npc.bubbleT <= 0) continue;
    const sx = npc.x - camX, sy = npc.y - camY - 55;
    const lines = npc.dialogue;
    if (!lines || lines.length === 0) continue;
    const text = lines[0].text;
    ctx.font = '12px "Microsoft YaHei", sans-serif';
    const tw = ctx.measureText(text).width + 16;
    const th = 26;
    const bx = sx - tw / 2, by = sy - th;
    // 气泡背景
    ctx.fillStyle = 'rgba(0,0,0,.78)';
    roundRect(bx, by, tw, th, 8); ctx.fill();
    ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 1;
    roundRect(bx, by, tw, th, 8); ctx.stroke();
    // 气泡三角
    ctx.fillStyle = 'rgba(0,0,0,.78)';
    ctx.beginPath(); ctx.moveTo(sx - 6, sy); ctx.lineTo(sx + 6, sy); ctx.lineTo(sx, sy + 8); ctx.fill();
    // 文字
    ctx.fillStyle = '#fff'; ctx.font = '12px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(text, sx, sy - th / 2 + 4);
  }

  // ---- 过场动画 ----
  if (cutscene) {
    ctx.fillStyle = 'rgba(0,0,0,.82)';
    ctx.fillRect(0, 0, W, H);
    const lines = cutscene === 'stageEnd' ? DIALOGUES._stageEnding : DIALOGUES[cutscene];
    if (lines && cutsceneStep < lines.length) {
      const line = lines[cutsceneStep];
      // 角色名
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 22px "Microsoft YaHei", sans-serif';
	      ctx.fillText(line.speaker || _('speaker_alice'), W / 2, H * .62);
      // 对话文字
      ctx.fillStyle = '#fff'; ctx.font = '17px "Microsoft YaHei", sans-serif';
      ctx.fillText(line.text, W / 2, H * .62 + 38);
      // 提示
      ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.font = '13px "Microsoft YaHei", sans-serif';
      ctx.fillText(_('cutscene_continue'), W / 2, H * .62 + 80);
      // ★ 开场跳过提示
      if (cutscene === 'opening' && storySkipAllowed) {
        ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.font = '11px "Microsoft YaHei", sans-serif';
        ctx.fillText(_('cutscene_skip_opening'), W / 2, H * .62 + 105);
      }
    }
  }

  // ---- 屏幕空间 UI ----
  // ★ 场景过渡动画
  if (caveTransition > 0) {
    const fadeProg = 1 - caveTransition; // caveTransition 从 1 递减到 0
    let fadeAlpha = 0;
    // fadeOut: 0.5s → text: 1.5s → fadeIn: 0.5s
    if (fadeProg < 0.5) {
      // fadeOut phase
      fadeAlpha = fadeProg / 0.5;
      ctx.fillStyle = 'rgba(0,0,0,' + fadeAlpha.toFixed(2) + ')';
    } else if (fadeProg < 2.0) {
      // text phase
      fadeAlpha = 1;
      ctx.fillStyle = 'rgba(0,0,0,1)';
      ctx.fillRect(0, 0, W, H);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ff7043'; ctx.font = 'bold 48px "Microsoft YaHei", sans-serif';
      ctx.shadowColor = 'rgba(255,80,30,.8)'; ctx.shadowBlur = 20;
      ctx.fillText(_('cave_title'), W / 2, H / 2 - 10);
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ffab91'; ctx.font = '18px "Microsoft YaHei", sans-serif';
      ctx.fillText(_('cave_subtitle'), W / 2, H / 2 + 30);
      ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.font = '14px "Microsoft YaHei", sans-serif';
      ctx.fillText(_('cave_desc'), W / 2, H / 2 + 56);
      return;
    } else {
      // fadeIn phase
      fadeAlpha = 1 - (fadeProg - 2.0) / 0.5;
      ctx.fillStyle = 'rgba(0,0,0,' + Math.max(0, fadeAlpha).toFixed(2) + ')';
    }
    ctx.fillRect(0, 0, W, H);
    if (fadeProg >= 0.5 && fadeProg < 2.0) return; // text phase 已绘制
  }

  // Loading 转场界面
  if (loadingTimer > 0) {
    if (skillUpChoice) {
      ctx.fillStyle = 'rgba(0,0,0,.85)'; ctx.fillRect(0, 0, W, H);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 30px "Microsoft YaHei", sans-serif';
      ctx.fillText(_('load_skill_up', {points: playerSkillPoints}), W / 2, H * .2);
      const sks = [
        { key: 'q', lv: skillLevels.q },
        { key: 'e', lv: skillLevels.e },
        { key: 'r', lv: skillLevels.r },
      ];
      const bw2 = 220, bh2 = 160, gap3 = 30;
      const tx0 = (W - (bw2 * 3 + gap3 * 2)) / 2, ty0 = H * .32;
      for (let i = 0; i < 3; i++) {
        const sk = sks[i];
        const x = tx0 + i * (bw2 + gap3), y = ty0;
        ctx.fillStyle = 'rgba(22,32,24,.9)'; roundRect(x, y, bw2, bh2, 12); ctx.fill();
        ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 2; roundRect(x, y, bw2, bh2, 12); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 20px "Microsoft YaHei", sans-serif';
        ctx.fillText(sk.key.toUpperCase() + ' (Lv.' + sk.lv + ')', x + bw2 / 2, y + 36);
        ctx.fillStyle = '#aaa'; ctx.font = '14px "Microsoft YaHei", sans-serif';
        ctx.fillText(_('load_dmg', {dmg: Math.round(sk.lv * 15)}), x + bw2 / 2, y + 100);
        ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 14px "Microsoft YaHei", sans-serif';
        ctx.fillText(_('load_press', {num: i + 1}), x + bw2 / 2, y + bh2 - 18);
      }
      ctx.fillStyle = '#aaa'; ctx.font = '13px "Microsoft YaHei", sans-serif';
      ctx.fillText(_('load_auto', {wave: loadingWave}), W / 2, H * .72);
      drawVignette(); return;
    }
    // ★ 新版 Loading 界面
    ctx.fillStyle = 'rgba(0,0,0,' + Math.min(1, loadingTimer / 0.5).toFixed(2) + ')';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';

    // 角色名 + 描述
    const ch = CHAMPIONS[champion];
    ctx.fillStyle = ch.color; ctx.font = 'bold 42px "Microsoft YaHei", sans-serif';
    ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 14;
    ctx.fillText(ch.icon + ' ' + ch.name, W / 2, H / 2 - 55);
    ctx.shadowBlur = 0;

    // 波次信息
    ctx.fillStyle = '#ffe082'; ctx.font = 'bold 24px "Microsoft YaHei", sans-serif';
    const sceneName = STAGES[stage] ? STAGES[stage].desc : (caveSceneActive ? _('hud_scene_cave') : _('hud_scene_grass'));
    const maxWave = STAGES[stage] ? STAGES[stage].maxWave : '?';
    ctx.fillText(_('hud_waveinfo', {wave: loadingWave, maxWave: maxWave, kills: kills, stage: sceneName, crisis: '', remaining: slimes.length}), W / 2, H / 2 - 10);

    // 进度条（金色边框 + 渐变填充）
    const bx = W/2 - 140, by = H/2 + 18, bw3 = 280, bh3 = 10;
    const prog2 = 1 - loadingTimer / 1.2;
    ctx.fillStyle = 'rgba(0,0,0,.6)'; roundRect(bx - 2, by - 2, bw3 + 4, bh3 + 4, 7); ctx.fill();
    ctx.strokeStyle = '#ff8f00'; ctx.lineWidth = 2;
    roundRect(bx - 2, by - 2, bw3 + 4, bh3 + 4, 7); ctx.stroke();
    const barGrad = ctx.createLinearGradient(bx, 0, bx + bw3, 0);
    barGrad.addColorStop(0, '#ff8f00'); barGrad.addColorStop(1, '#ffd54f');
    ctx.fillStyle = barGrad;
    roundRect(bx, by, Math.max(bh3, bw3 * prog2), bh3, 5); ctx.fill();

    // ★ 剧情文本（替代原来的随机提示）
    const storyLine = STORY_LINES[loadingWave] || '';
    if (storyLine) {
      // 文本框（半透明黑底 + 金色边框）
      const boxW = Math.min(W - 80, 620), boxH = 90;
      const boxX = W / 2 - boxW / 2, boxY = H / 2 + 40;
      ctx.fillStyle = 'rgba(0,0,0,.72)'; roundRect(boxX, boxY, boxW, boxH, 10); ctx.fill();
      ctx.strokeStyle = 'rgba(255,215,0,.4)'; ctx.lineWidth = 1.5;
      roundRect(boxX, boxY, boxW, boxH, 10); ctx.stroke();
      // ★ 数据驱动的说话人
      const speaker = storyLine.speaker ? '—— ' + storyLine.speaker : '';
      ctx.fillStyle = 'rgba(255,215,0,.7)'; ctx.font = 'italic 13px "Microsoft YaHei", sans-serif';
      ctx.fillText(speaker, W / 2, boxY + boxH - 12);
      // 剧情文字（自动换行）
      ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.font = '14px "Microsoft YaHei", sans-serif';
      const words = storyLine.text.split('');
      let line = '', lines = [], maxW = boxW - 30;
      for (const ch2 of words) {
        const test = line + ch2;
        if (ctx.measureText(test).width > maxW && line.length > 0) { lines.push(line); line = ch2; }
        else line = test;
      }
      if (line) lines.push(line);
      lines.forEach((ln, i) => ctx.fillText(ln, W / 2, boxY + 22 + i * 20));
    }
    // 跳过提示
    if (storySkipAllowed) {
      ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.font = '12px "Microsoft YaHei", sans-serif';
      ctx.fillText(_('load_skip'), W / 2, H / 2 + 140);
    } else if (loadingWave >= 2) {
      ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.font = '11px "Microsoft YaHei", sans-serif';
      ctx.fillText(_('load_noskip'), W / 2, H / 2 + 140);
    }

    drawVignette();
    return;
  }
  drawHUD();
  // ★ 波间挑战提示（屏幕空间）
  if (waveChests.length > 0 && !portal && state === 'play') {
    ctx.font = 'bold 13px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center';
    const challengeText = challengeActive ? _('challenge_active') : _('challenge_btn');
    const tw = ctx.measureText(challengeText).width + 20;
    ctx.fillStyle = challengeActive ? 'rgba(255,87,34,.75)' : 'rgba(0,0,0,.65)';
    roundRect(W/2 - tw/2, H - 52, tw, 24, 6); ctx.fill();
    ctx.fillStyle = challengeActive ? '#ff8f00' : '#ffd54f';
    ctx.fillText(challengeText, W/2, H - 34);
  }
  if (state === 'menu' && champSelect) drawChampSelect();
  else if (state === 'menu') drawMenu();
  if (state === 'pause') drawPauseShop();
  if (state === 'over') drawGameOver();
  drawVignette();
}
