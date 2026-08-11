let menuUI = {}; // 菜单按钮命中区域
function drawHUD() {
  const pad = 16;
  // 面板（扩大以容纳等级和EXP）
  ctx.fillStyle = 'rgba(10,20,14,.55)';
  roundRect(pad, pad, 250, 128, 12); ctx.fill();
  // HP
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  ctx.font = '13px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'left';
	ctx.fillText(_('hud_hp'), pad + 12, pad + 18);
  bar(pad + 12, pad + 23, 226, 14, player.hp / player.maxHp, '#69f0ae', '#ff5252');
  // 能量
  ctx.fillStyle = 'rgba(255,255,255,.85)';
	ctx.fillText(_('hud_energy') + (player.energy >= 100 ? _('hud_energy_ready') : ''), pad + 12, pad + 46);
  bar(pad + 12, pad + 51, 226, 10, player.energy / 100, '#ffd54f', '#ff8f00');
  // 等级 + EXP
  ctx.fillStyle = 'rgba(255,255,255,.85)';
	ctx.fillText(_('hud_lv_exp', {level: playerLevel}), pad + 12, pad + 72);
  const expRatio = Math.min(1, playerExp / (EXP_PER_LEVEL * playerLevel));
  bar(pad + 12, pad + 77, 180, 8, expRatio, '#81d4fa', '#4fc3f7');
  // 金币
  ctx.fillText('💰 ' + gold, pad + 200, pad + 72);
  // 已获强化
  if (upgradesTaken.length) {
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    ctx.font = '12px "Microsoft YaHei", sans-serif';
	ctx.fillText(_('hud_upgrades') + upgradesTaken.map(id => { const u = UPGRADES.find(u => u.id === id); return u ? u.icon : ''; }).filter(Boolean).join(' '), pad + 12, pad + 92);
  }
  // 分数
  ctx.textAlign = 'right';
  ctx.font = 'bold 22px "Microsoft YaHei", sans-serif';
  ctx.fillStyle = '#ffe082';
  ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 6;
  ctx.fillText('' + score, W - pad, pad + 24);
  ctx.shadowBlur = 0;
  ctx.font = '13px "Microsoft YaHei", sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,.8)';
	const sceneLabel = caveSceneActive ? _('hud_scene_cave') : _('hud_scene_grass');
  const stageLabel = STAGES[stage] ? STAGES[stage].fullName : stage;
  const crisisLabel = crisisActive ? ' ⚠' + crisisActive.data.name : '';
	ctx.fillText(_('hud_waveinfo', {wave: wave, maxWave: (STAGES[stage] ? STAGES[stage].maxWave : '?'), kills: kills, stage: stageLabel, crisis: crisisLabel, remaining: slimes.length}), W - pad, pad + 44);
	ctx.fillText(_('hud_waveinfo_gold_weapon', {gold: gold, weapon: (weaponType === 'bow' ? _('hud_weapon_bow') : _('hud_weapon_sword'))}), W - pad, pad + 64);
  if (combo >= 2) {
    ctx.font = 'bold 15px "Microsoft YaHei", sans-serif';
    ctx.fillStyle = '#ff8a65';
	ctx.fillText(_('hud_combo', {combo: combo}), W - pad, pad + 84);
    bar(W - pad - 110, pad + 89, 110, 4, comboT / 3, '#ff8a65', '#ff5252');
  }
  if (waveBanner > 0) {
    ctx.textAlign = 'center';
    ctx.globalAlpha = Math.min(1, waveBanner);
    ctx.font = 'bold 30px "Microsoft YaHei", sans-serif';
    ctx.fillStyle = '#ffe082';
    ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 10;
	ctx.fillText(_('hud_wave_banner', {wave: wave}), W / 2, H * .28);
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  }
  if (!settings.sfx) {
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,.7)';
    ctx.font = '12px "Microsoft YaHei", sans-serif';
	ctx.fillText(_('hud_muted'), pad, H - pad);
  }
  // 小地图
  drawMinimap();
  // 技能图标
  drawSkillIcons();
}
function drawMinimap() {
  if (state !== 'play') return;
  const mx = W - 196, my = 106, mw = 180, mh = 120;
  ctx.fillStyle = 'rgba(0,0,0,.55)'; roundRect(mx, my, mw, mh, 8); ctx.fill();
  ctx.strokeStyle = '#555'; ctx.lineWidth = 1; roundRect(mx, my, mw, mh, 8); ctx.stroke();
  const sx = mw / WORLD_W, sy = mh / WORLD_H;
  // 玩家白点
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(mx + player.x * sx, my + player.y * sy, 3, 0, TAU); ctx.fill();
  // 敌人
  let minimapEnemyCount = 0;
  for (const e of slimes) {
    if (e.dead || minimapEnemyCount >= 50) continue;
    minimapEnemyCount++;
    ctx.fillStyle = e._minimapColor || '#f00';
    ctx.fillRect(mx + e.x * sx - 1.5, my + e.y * sy - 1.5, 3, 3);
  }
  // 宝箱
  for (const ch of waveChests) { if (!ch.opened) { ctx.fillStyle = '#ffd54f'; ctx.fillRect(mx + ch.x * sx - 1, my + ch.y * sy - 1, 3, 3); } }
  // 传送门
  if (portal) { ctx.fillStyle = caveSceneActive ? '#ff7043' : '#4fc3f7'; ctx.beginPath(); ctx.arc(mx + portal.x * sx, my + portal.y * sy, 2.5, 0, TAU); ctx.fill(); }
}
function drawSkillIcons() {
  const cx = W / 2 + 100, cy = H - 100;
  const r = 28, gap = 14;
  const qX = cx - r * 2 - gap * 2, eX = cx - r, rX = cx + r + gap;
  const qCd = player._qCd || 0;
  drawSkillIcon(qX, cy, r, 'Q', qCd > 0 ? qCd.toFixed(1) : 'Q', 0, '#4fc3f7', qCd <= 0 ? 0.4 + Math.sin(time * 8) * 0.2 : 0);
  const eCd2 = player._eCd || 0;
  drawSkillIcon(eX, cy, r, 'E', eCd2 > 0 ? eCd2.toFixed(1) : 'E', 0, '#8bc34a', eCd2 <= 0 ? 0.4 + Math.sin(time * 8) * 0.2 : 0);
  const rFill = player.energy / 100;
  const rGlow = player.energy >= 100 ? 0.5 + Math.sin(time * 6) * 0.3 : 0;
  drawSkillIcon(rX, cy, r, 'R', Math.floor(player.energy) + '%', rFill, '#ffd54f', rGlow);
}
function drawSkillIcon(cx, cy, r, label, sublabel, fillRatio, color, glowAlpha) {
  ctx.save();
  if (glowAlpha > 0.05) {
    ctx.globalAlpha = glowAlpha;
    const gGrad = ctx.createRadialGradient(cx, cy, r - 2, cx, cy, r + 12);
    gGrad.addColorStop(0, color); gGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gGrad;
    ctx.beginPath(); ctx.arc(cx, cy, r + 12, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = 'rgba(10,20,14,.75)';
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill();
  if (fillRatio > 0) {
    ctx.fillStyle = hexA(color, .55);
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + TAU * fillRatio);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = color; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke();
  if (glowAlpha < 0.05 && fillRatio < 0.99) {
    ctx.fillStyle = 'rgba(0,0,0,.4)';
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill();
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#c8e6c9'; ctx.font = '10px "Microsoft YaHei", sans-serif';
  ctx.fillText(label, cx, cy - r + 14);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 15px "Microsoft YaHei", sans-serif';
  ctx.fillText(sublabel, cx, cy + 5);
  ctx.restore();
}
function bar(x, y, w, h, p, c1, c2) {
  ctx.fillStyle = 'rgba(0,0,0,.45)';
  roundRect(x, y, w, h, h / 2); ctx.fill();
  if (p > 0) {
    const g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, c1); g.addColorStop(1, c2);
    ctx.fillStyle = g;
    roundRect(x, y, Math.max(h, w * p), h, h / 2); ctx.fill();
  }
}
function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) { ctx.roundRect(x, y, w, h, r); }
  else {
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}
function drawVignette() {
  // ★ 洞窟暗红 vignette
  const vignetteColor = caveSceneActive ? 'rgba(40,10,0,.48)' : 'rgba(0,20,8,.42)';
  const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .42, W / 2, H / 2, Math.max(W, H) * .75);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, vignetteColor);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (hurtFlash > 0) {
    const g2 = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .3, W / 2, H / 2, Math.max(W, H) * .7);
    g2.addColorStop(0, 'rgba(255,40,40,0)'); g2.addColorStop(1, 'rgba(255,40,40,' + (hurtFlash * .6).toFixed(2) + ')');
    ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);
  }
  if (burstFX > 0) {
    ctx.globalAlpha = clamp(burstFX / .55, 0, 1) * .3;
    ctx.fillStyle = champion === 'ahri' ? 'rgba(180,130,255,' + (burstFX * .5).toFixed(2) + ')' : champion === 'jinx' ? 'rgba(255,80,130,' + (burstFX * .5).toFixed(2) + ')' : champion === 'ekko' ? 'rgba(77,208,225,' + (burstFX * .5).toFixed(2) + ')' : 'rgba(255,110,70,' + (burstFX * .5).toFixed(2) + ')';
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
  }
  if (bulletTime > 0) {
    const btAlpha = Math.min(1, bulletTime / 0.3);
    ctx.fillStyle = 'rgba(20,20,30,' + (btAlpha * 0.35).toFixed(2) + ')';
    ctx.fillRect(0, 0, W, H);
    const borderAlpha = (0.4 + Math.sin(time * 15) * 0.25) * btAlpha;
    ctx.strokeStyle = 'rgba(100,180,255,' + borderAlpha.toFixed(2) + ')';
    ctx.lineWidth = 8; ctx.strokeRect(4, 4, W - 8, H - 8);
    if (perfectDodgeFlash > 0.3) {
      ctx.fillStyle = 'rgba(255,255,255,' + (perfectDodgeFlash * 0.6).toFixed(2) + ')';
      ctx.fillRect(0, 0, W, H);
    }
  }
  // ★ 元素连击屏幕光晕
  if (player._comboGlowT > 0 && player._comboGlowColor) {
    const glowAlpha = (player._comboGlowT / 0.6) * 0.25;
    ctx.fillStyle = hexA(player._comboGlowColor, glowAlpha);
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = hexA(player._comboGlowColor, glowAlpha * 1.2);
    ctx.lineWidth = 6; ctx.strokeRect(3, 3, W - 6, H - 6);
  }
}

// ---- 菜单 ----
function drawMenu() {
  ctx.fillStyle = 'rgba(6,14,10,.82)';
  ctx.fillRect(0, 0, W, H);
  const t = time;
  // 飘浮宝石 — 混入金红配色（撸神风格）
  for (let i = 0; i < 30; i++) {
    const x = (i * 137.5 + t * (14 + i % 5 * 6)) % (W + 40) - 20;
    const y = (i * 89.7 + Math.sin(t * .7 + i) * 30) % H;
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.8 + i);
    ctx.globalAlpha = .28 + Math.sin(t * 2 + i) * .08;
    const colors = ['#4fc3f7', '#ffd54f', '#ff5252', '#ce93d8', '#ff8f00'];
    const c = colors[i % colors.length];
    ctx.fillStyle = c; ctx.strokeStyle = c; ctx.lineWidth = 1.5;
    const s = 8 + (i % 3) * 3;
    ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s, 0); ctx.lineTo(0, s); ctx.lineTo(-s, 0); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';

  // 标题 "撸 神" — 金色渐变 + 红色外发光
  const titleY = H * .22 + Math.sin(t * 1.4) * 4;
  ctx.font = 'bold 76px "Microsoft YaHei", sans-serif';
  // 红色外发光
  ctx.shadowColor = 'rgba(255,50,30,.7)'; ctx.shadowBlur = 28;
  ctx.fillStyle = '#ff5252';
	ctx.fillText(_('menu_title'), W / 2 + 3, titleY + 3);
	// 金色主文字
	ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 12;
	const titleGrad = ctx.createLinearGradient(W / 2, titleY - 40, W / 2, titleY + 20);
	titleGrad.addColorStop(0, '#ffe082');
	titleGrad.addColorStop(0.5, '#ffd54f');
	titleGrad.addColorStop(1, '#ff8f00');
	ctx.fillStyle = titleGrad;
	ctx.fillText(_('menu_title'), W / 2, titleY);
  ctx.shadowBlur = 0;

  // 副标题
  ctx.font = '20px "Microsoft YaHei", sans-serif';
  ctx.fillStyle = '#c8e6c9';
	ctx.fillText(_('menu_subtitle'), W / 2, H * .22 + 48);

  // 关卡选择 + 每日挑战
  const diffY = H * .22 + 66;
  const stageKeys = ['1-1', '1-2', '1-3'];
  const stageLabels = stageKeys.map(k => STAGES[k].icon + ' ' + STAGES[k].fullName);
  const btnW = 130, btnH = 30, btnGap = 12;
  const stageTotalW = stageKeys.length * btnW + (stageKeys.length - 1) * btnGap;
  const diffX0 = W / 2 - stageTotalW / 2;
  ctx.font = 'bold 12px "Microsoft YaHei", sans-serif';
  for (let i = 0; i < stageKeys.length; i++) {
    const dx = diffX0 + i * (btnW + btnGap);
    const sel = stage === stageKeys[i];
    const unlocked = isStageUnlocked(stageKeys[i]);
    const locked = !unlocked;
    ctx.fillStyle = sel ? STAGES[stageKeys[i]].color.replace(')', ',.35)').replace('rgb','rgba') : 'rgba(30,40,30,.7)';
    if (STAGES[stageKeys[i]].color.startsWith('#')) {
      const r = parseInt(STAGES[stageKeys[i]].color.slice(1,3),16), g = parseInt(STAGES[stageKeys[i]].color.slice(3,5),16), b = parseInt(STAGES[stageKeys[i]].color.slice(5,7),16);
      ctx.fillStyle = sel ? `rgba(${r},${g},${b},.35)` : 'rgba(30,40,30,.7)';
    }
    roundRect(dx, diffY, btnW, btnH, 6); ctx.fill();
    ctx.strokeStyle = locked ? '#444' : sel ? STAGES[stageKeys[i]].color : '#555';
    ctx.lineWidth = sel ? 2 : 1;
    roundRect(dx, diffY, btnW, btnH, 6); ctx.stroke();
    ctx.fillStyle = locked ? '#555' : sel ? STAGES[stageKeys[i]].color : '#aaa';
    const label = locked ? '🔒 ???' : stageLabels[i];
    ctx.fillText(label, dx + btnW / 2, diffY + 20);
    if (locked) {
      const reqStage = STAGE_UNLOCK[stageKeys[i]];
      ctx.fillStyle = '#555'; ctx.font = '9px "Microsoft YaHei", sans-serif';
	      ctx.fillText(_('menu_stage_unlock', {stage: (STAGES[reqStage] ? STAGES[reqStage].name : '?')}), dx + btnW / 2, diffY + 34);
    }
	}
	// 1-4 关卡按钮
	const s4 = '1-4';
	const s4Unlocked = isStageUnlocked(s4);
	const s4X = diffX0 + stageKeys.length * (btnW + btnGap) + 8;
	const s4Sel = stage === s4;
	ctx.fillStyle = s4Sel ? 'rgba(124,77,255,.35)' : s4Unlocked ? 'rgba(30,40,30,.7)' : 'rgba(20,20,30,.7)';
	roundRect(s4X, diffY, btnW, btnH, 6); ctx.fill();
	ctx.strokeStyle = s4Unlocked ? (s4Sel ? '#7c4dff' : '#555') : '#444';
	ctx.lineWidth = s4Sel ? 2 : 1;
	roundRect(s4X, diffY, btnW, btnH, 6); ctx.stroke();
	ctx.fillStyle = s4Unlocked ? (s4Sel ? '#7c4dff' : '#aaa') : '#555';
	ctx.font = 'bold 12px "Microsoft YaHei", sans-serif';
	ctx.fillText(s4Unlocked ? STAGES[s4].icon + ' ' + STAGES[s4].fullName : '🔮 ' + _('stage_1_4_name'), s4X + btnW / 2, diffY + 20);
	if (!s4Unlocked) {
	  ctx.fillStyle = '#555'; ctx.font = '9px "Microsoft YaHei", sans-serif';
	  ctx.fillText(_('menu_stage_unlock', {stage: (STAGES['1-3'] ? STAGES['1-3'].name : '?')}), s4X + btnW / 2, diffY + 34);
	}
	// 每日挑战按钮
  const dailySeedVal = getDailySeed();
  const dailyMod = getDailyModifier();
	const dailyX = s4X + btnW + 14;
  const isDaily = dailySeed === dailySeedVal;
  ctx.fillStyle = isDaily ? 'rgba(255,180,0,.35)' : 'rgba(30,40,30,.7)';
  roundRect(dailyX, diffY, 130, btnH, 6); ctx.fill();
  ctx.strokeStyle = isDaily ? '#ffd54f' : '#555'; ctx.lineWidth = isDaily ? 2 : 1;
  roundRect(dailyX, diffY, 130, btnH, 6); ctx.stroke();
  ctx.fillStyle = isDaily ? '#ffd54f' : '#aaa'; ctx.font = 'bold 12px "Microsoft YaHei", sans-serif';
	ctx.fillText(_('menu_daily_btn'), dailyX + 65, diffY + 20);
  if (isDaily) {
    ctx.fillStyle = '#ff8f00'; ctx.font = '10px "Microsoft YaHei", sans-serif';
    ctx.fillText(dailyMod.icon + ' ' + dailyMod.name, dailyX + 65, diffY + 35);
  }
  menuUI.diffBtns = stageKeys.map((d, i) => ({ x: diffX0 + i * (btnW + btnGap), y: diffY, w: btnW, h: btnH }));
  menuUI.dailyBtn = { x: dailyX, y: diffY, w: 130, h: btnH };

  // 操作说明
  ctx.font = '14px "Microsoft YaHei", sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,.82)';
  const instY = diffY + 52;
	const lines = _a(I18N.zh.menu_instructions, I18N.en.menu_instructions);
  lines.forEach((ln, i) => ctx.fillText(ln, W / 2, instY + i * 24));

  // 点击提示
  ctx.font = 'bold 22px "Microsoft YaHei", sans-serif';
  const pulse = .5 + Math.sin(t * 2.6) * .5;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffd54f';
  ctx.shadowColor = 'rgba(255,180,0,.6)'; ctx.shadowBlur = 14;
	ctx.fillText(_('menu_start'), W / 2, instY + lines.length * 24 + 24);
  ctx.shadowBlur = 0;
  ctx.globalAlpha = 1;

  // 版本号 + 生涯统计
  ctx.font = '12px "Microsoft YaHei", sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,.35)';
	ctx.fillText(_('menu_version'), W / 2, H - 20);

  // ★ 技能树按钮
  const stData = getSkillTreeData();
  const stBtnX = W / 2 + 150, stBtnY = H - 52;
  ctx.fillStyle = 'rgba(255,215,0,.2)'; roundRect(stBtnX - 40, stBtnY - 12, 80, 28, 6); ctx.fill();
  ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 1.5;
  roundRect(stBtnX - 40, stBtnY - 12, 80, 28, 6); ctx.stroke();
  ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 14px "Microsoft YaHei", sans-serif';
	ctx.fillText(_('menu_skill_tree_btn'), stBtnX, stBtnY + 8);
	ctx.fillStyle = '#aaa'; ctx.font = '12px "Microsoft YaHei", sans-serif';
	ctx.fillText(_('menu_skill_tree_points', {points: stData.points}), stBtnX, H - 20);
  menuUI.skillTreeBtn = { x: stBtnX - 40, y: stBtnY - 12, w: 80, h: 28 };

  // ★ 技能树面板
  if (menuUI._showSkillTree) drawSkillTreePanel();

  // ★ 生涯统计
  const career = getCareerStats();
  if (career.totalKills > 0 || career.bestWave > 0) {
    ctx.fillStyle = 'rgba(255,255,255,.25)';
    ctx.font = '11px "Microsoft YaHei", sans-serif';
	ctx.fillText(_('menu_career', {kills: career.totalKills, wave: career.bestWave, time: formatPlayTime(career.totalTime)}), W / 2, H - 40);
  }

  drawSettingsPanel();
}

// ★ 生涯统计持久化
function getCareerStats() {
  try { return JSON.parse(localStorage.getItem('lushenCareer') || '{"totalKills":0,"bestWave":0,"totalTime":0}'); }
  catch(e) { return { totalKills: 0, bestWave: 0, totalTime: 0 }; }
}
function saveCareerStats(k, w, t) {
  const c = getCareerStats();
  c.totalKills += k;
  c.bestWave = Math.max(c.bestWave, w);
  c.totalTime += t;
  try { localStorage.setItem('lushenCareer', JSON.stringify(c)); } catch(e) {}
}
function formatPlayTime(sec) {
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60);
	return h > 0 ? h + 'h ' + m + 'm' : m + _('misc_minutes');
}

function drawSettingsPanel() {
	const px = 24, py = H - 240, pw = 316, ph = 216;
  uiSettings.panel = { x: px, y: py, w: pw, h: ph };
  ctx.fillStyle = 'rgba(14,26,18,.85)';
  roundRect(px, py, pw, ph, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 1.5;
  roundRect(px, py, pw, ph, 14); ctx.stroke();
  ctx.textAlign = 'left';
  ctx.font = 'bold 17px "Microsoft YaHei", sans-serif';
  ctx.fillStyle = '#c8e6c9';
	ctx.fillText(_('settings_title'), px + 16, py + 28);
	ctx.font = '14px "Microsoft YaHei", sans-serif';
	ctx.fillStyle = 'rgba(255,255,255,.85)';
	ctx.fillText(_('settings_volume'), px + 16, py + 62);
  const tx = px + 74, ty = py + 54, tw = 150, th = 10;
  uiSettings.volTrack = { x: tx, y: ty, w: tw, h: th };
  ctx.fillStyle = 'rgba(0,0,0,.5)';
  roundRect(tx, ty, tw, th, th / 2); ctx.fill();
  ctx.fillStyle = '#a5d6a7';
  roundRect(tx, ty, tw * settings.volume, th, th / 2); ctx.fill();
  ctx.fillStyle = '#e8f5e9';
  ctx.beginPath(); ctx.arc(tx + tw * settings.volume, ty + th / 2, 9, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  ctx.fillText(Math.round(settings.volume * 100) + '%', tx + tw + 16, py + 62);
  ctx.fillStyle = 'rgba(255,255,255,.85)';
	ctx.fillText(_('settings_sfx'), px + 16, py + 100);
  const bw = 64, bh = 24;
  uiSettings.btnSfx = { x: px + 74, y: py + 88, w: bw, h: bh };
  toggleBtn(uiSettings.btnSfx, settings.sfx);
  ctx.fillStyle = 'rgba(255,255,255,.85)';
	ctx.fillText(_('settings_shake'), px + 16, py + 140);
	uiSettings.btnShake = { x: px + 74, y: py + 128, w: bw, h: bh };
	toggleBtn(uiSettings.btnShake, settings.shake);
	// 语言切换
	ctx.fillStyle = 'rgba(255,255,255,.85)';
	ctx.fillText(_('settings_lang'), px + 16, py + 180);
	const lw = 64, lh = 24;
	uiSettings.btnLang = { x: px + 74, y: py + 168, w: lw, h: lh };
	ctx.fillStyle = LANG === 'zh' ? '#4caf50' : '#616161';
	roundRect(uiSettings.btnLang.x, uiSettings.btnLang.y, lw, lh, 6); ctx.fill();
	ctx.fillStyle = '#fff'; ctx.font = 'bold 12px "Microsoft YaHei", sans-serif';
	ctx.textAlign = 'center';
	ctx.fillText(LANG === 'zh' ? '中' : 'EN', uiSettings.btnLang.x + lw / 2, uiSettings.btnLang.y + 17);
	ctx.textAlign = 'left';
	ctx.fillStyle = 'rgba(255,255,255,.4)';
  ctx.font = '12px "Microsoft YaHei", sans-serif';
	ctx.fillText(_('settings_auto'), px + 16, py + ph - 12);
}
function toggleBtn(r, on) {
  ctx.fillStyle = on ? '#4caf50' : '#616161';
  roundRect(r.x, r.y, r.w, r.h, 6); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
	ctx.fillText(on ? _('settings_on') : _('settings_off'), r.x + r.w / 2, r.y + 17);
  ctx.textAlign = 'left';
}
function inRect(r, x, y) { return r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }
function menuClick(x, y) {
  // 技能树面板点击
  if (menuUI._showSkillTree) {
    if (menuUI._treeClose && inRect(menuUI._treeClose, x, y)) { menuUI._showSkillTree = false; return true; }
    if (menuUI._treeNodes) {
      for (const [nid, rect] of Object.entries(menuUI._treeNodes)) {
        if (inRect(rect, x, y)) {
          if (buyNode(nid)) SFX.pickup(); return true;
        }
      }
    }
    return true; // 点击面板外不关闭菜单
  }
  // 技能树按钮
  if (menuUI.skillTreeBtn && inRect(menuUI.skillTreeBtn, x, y)) {
    menuUI._showSkillTree = !menuUI._showSkillTree; SFX.pickup(); return true;
  }
  // 关卡选择按钮
  if (menuUI.diffBtns) {
    for (let i = 0; i < menuUI.diffBtns.length; i++) {
      if (inRect(menuUI.diffBtns[i], x, y)) {
	        const s = ['1-1','1-2','1-3','1-4'][i];
	        if (!isStageUnlocked(s)) return false;
        stage = s;
        dailySeed = 0;
        SFX.pickup(); return true;
      }
    }
  }
  // 每日挑战按钮
  if (menuUI.dailyBtn && inRect(menuUI.dailyBtn, x, y)) {
    stage = '1-1';
    dailySeed = getDailySeed();
    dailyModifier = getDailyModifier();
    SFX.pickup(); return true;
  }
  if (!inRect(uiSettings.panel, x, y)) return false;
  const v = uiSettings.volTrack;
  if (inRect({ x: v.x - 10, y: v.y - 12, w: v.w + 20, h: v.h + 24 }, x, y)) {
    draggingVol = true;
    setVolumeFromX(x);
  } else if (inRect(uiSettings.btnSfx, x, y)) {
    settings.sfx = !settings.sfx; applyVolume(); saveSettings();
    if (settings.sfx) SFX.pickup();
  } else if (inRect(uiSettings.btnShake, x, y)) {
	    settings.shake = !settings.shake; saveSettings();
	  } else if (uiSettings.btnLang && inRect(uiSettings.btnLang, x, y)) {
	    LANG = LANG === 'zh' ? 'en' : 'zh';
	    try { localStorage.setItem('miniGenshinLang', LANG); } catch(e) {}
	    pickShopDisplay();
	    return true;
	  }
  return true;
}
function setVolumeFromX(x) {
  if (!uiSettings.volTrack) return;
  settings.volume = clamp((x - uiSettings.volTrack.x) / uiSettings.volTrack.w, 0, 1);
  applyVolume(); saveSettings();
}

function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a.toFixed(3) + ')';
}
function drawPauseShop() {
  ctx.fillStyle = 'rgba(6,14,10,.78)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.font = 'bold 36px "Microsoft YaHei", sans-serif';
  ctx.fillStyle = '#ffe082';
	ctx.fillText(_('pause_title'), W / 2, 38);
	ctx.font = '15px "Microsoft YaHei", sans-serif';
	ctx.fillStyle = '#fff';
	ctx.fillText(_('pause_info', {gold: gold}), W / 2, 66);
  // 标签栏
  const tabW = 130, tabH = 36, tabY = 82;
	const tabs = [
	    { id: 'shop', label: _('pause_tab_shop') },
	    { id: 'artifacts', label: _('pause_tab_artifacts') },
	  ];
  const tabTotalW = tabs.length * tabW;
  const tabX0 = W / 2 - tabTotalW / 2;
  for (let i = 0; i < tabs.length; i++) {
    const tx = tabX0 + i * tabW;
    const active = pauseTab === tabs[i].id;
    ctx.fillStyle = active ? 'rgba(255,215,0,.3)' : 'rgba(22,32,24,.85)';
    roundRect(tx, tabY, tabW - 2, tabH, 8); ctx.fill();
    ctx.strokeStyle = active ? '#ffd54f' : '#555'; ctx.lineWidth = active ? 2 : 1;
    roundRect(tx, tabY, tabW - 2, tabH, 8); ctx.stroke();
    ctx.fillStyle = active ? '#ffd54f' : '#aaa'; ctx.font = 'bold 13px "Microsoft YaHei", sans-serif';
    ctx.fillText(tabs[i].label, tx + tabW / 2 - 1, tabY + 23);
  }
  if (pauseTab === 'shop') drawShopTab();
  else drawArtifactTab();
  // 右侧属性面板（两个标签共用）
  const sx = W - 220, sy = 40;
  ctx.fillStyle = 'rgba(22,32,24,.9)'; roundRect(sx - 10, sy, 210, 290, 10); ctx.fill();
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 16px "Microsoft YaHei", sans-serif';
	ctx.fillText(_('stats_title'), sx, sy + 20);
	ctx.font = '13px "Microsoft YaHei", sans-serif'; ctx.fillStyle = '#ccc';
	const s2 = player.stats;
	var wpName;
	if (champion === 'ahri') wpName = _('stats_weapon_ahri');
	else if (champion === 'jinx') wpName = _('stats_weapon_jinx');
	else if (champion === 'vi') wpName = _('stats_weapon_vi');
	else if (champion === 'yasuo') wpName = _('stats_weapon_yasuo');
	else if (champion === 'ekko') wpName = _('stats_weapon_ekko');
	else wpName = _('stats_weapon_lux');
	const lines2 = [
	    _('stats_atk', {val: s2.atk.toFixed(1)}),
	    _('stats_skill', {val: s2.skill.toFixed(1)}),
	    _('stats_crit', {rate: Math.round(s2.crit * 100), mult: s2.critMult.toFixed(1)}),
	    _('stats_hp', {hp: Math.round(player.hp), maxHp: player.maxHp}),
	    _('stats_guard', {val: Math.round((s2.guard || 0) * 100)}),
	    _('stats_energy', {val: Math.round(player.energy)}),
	    _('stats_gold', {val: (s2.goldMult || 1).toFixed(1)}),
	    _('stats_speed', {val: s2.speed.toFixed(1)}),
	    _('stats_cd', {val: (2.4 * s2.cd).toFixed(1)}),
	    _('stats_dash', {val: (1.1 * s2.dashCd).toFixed(1)}),
	    _('stats_vamp', {val: Math.round((s2.omnivamp || 0) * 100)}),
	    _('stats_find', {val: Math.round((s2.artifactFind || 0) * 100)}),
	    _('stats_weapon', {name: wpName, lv: (player.weaponLevels[weaponType] || 1)}),
	  ];
  lines2.forEach((ln, i) => ctx.fillText(ln, sx, sy + 44 + i * 21));
}

function drawShopTab() {
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.font = '13px "Microsoft YaHei", sans-serif';
	ctx.fillText(_('shop_refresh', {cost: shopRefreshCost}), W / 2, 130);
	if (upgradesTaken.length) {
	    ctx.fillText(_('shop_taken') + upgradesTaken.map(id => { const u = UPGRADES.find(u => u.id === id); return u ? u.name : ''; }).filter(Boolean).join(', '), W / 2, 148);
	}
	ctx.font = 'bold 22px "Microsoft YaHei", sans-serif';
	ctx.fillStyle = '#ffd54f';
	ctx.fillText(_('shop_title'), W / 2, 174);
  const cw = 180, ch = 135, gap = 14, cols = 3;
  const x0 = (W - (cw * cols + gap * (cols - 1))) / 2, y0 = 190;
  for (let i = 0; i < 6; i++) {
    const item = shopDisplay[i];
    if (!item) continue;
    const x = x0 + (i % cols) * (cw + gap), y = y0 + Math.floor(i / cols) * (ch + gap);
    const bought = shopPurchased.includes(item.id);
    const canBuy = !bought && gold >= item.cost;
    ctx.fillStyle = 'rgba(22,32,24,.92)';
    roundRect(x, y, cw, ch, 12); ctx.fill();
    ctx.strokeStyle = bought ? 'rgba(255,255,255,.2)' : canBuy ? '#ffd54f' : '#555';
    ctx.lineWidth = 2; roundRect(x, y, cw, ch, 12); ctx.stroke();
    ctx.font = '26px sans-serif'; ctx.fillText(item.icon, x + cw / 2, y + 36);
    ctx.font = 'bold 13px "Microsoft YaHei", sans-serif'; ctx.fillStyle = bought ? '#888' : '#fff';
    ctx.fillText(item.name, x + cw / 2, y + 58);
    ctx.font = '11px "Microsoft YaHei", sans-serif'; ctx.fillText(item.desc, x + cw / 2, y + 76);
    ctx.fillStyle = bought ? '#555' : canBuy ? '#ffd54f' : '#ff5252';
	ctx.fillText(bought ? _('shop_bought') : '💲' + item.cost, x + cw / 2, y + ch - 10);
  }
}

function drawArtifactTab() {
  ctx.textAlign = 'center';
  ctx.font = 'bold 20px "Microsoft YaHei", sans-serif';
  ctx.fillStyle = '#ce93d8';
	ctx.fillText(_('art_title'), W / 2, 130);
  const ax0 = W / 2 - 300, ay0 = 148, aw = 600, ah = 46, agap = 6;
  for (let i = 0; i < ARTIFACT_SLOTS.length; i++) {
    const slot = ARTIFACT_SLOTS[i];
    const art = player.artifacts[i];
    const y = ay0 + i * (ah + agap);
    ctx.fillStyle = 'rgba(22,32,24,.9)';
    roundRect(ax0, y, aw, ah, 8); ctx.fill();
    ctx.strokeStyle = art ? ARTIFACT_QUALITY_INFO[art.quality].color : '#444';
    ctx.lineWidth = art ? 2 : 1;
    roundRect(ax0, y, aw, ah, 8); ctx.stroke();
    // 图标 + 部位名
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fff'; ctx.font = '18px sans-serif';
    ctx.fillText(ARTIFACT_SLOT_ICONS[slot], ax0 + 12, y + 32);
    ctx.fillStyle = '#ccc'; ctx.font = 'bold 13px "Microsoft YaHei", sans-serif';
    ctx.fillText(ARTIFACT_SLOT_NAMES[slot], ax0 + 42, y + 22);
    if (art) {
      const qInfo = ARTIFACT_QUALITY_INFO[art.quality];
      const setInfo = ARTIFACT_SETS[art.set];
      ctx.fillStyle = qInfo.color; ctx.font = '11px "Microsoft YaHei", sans-serif';
      ctx.fillText(qInfo.name + ' ' + setInfo.name, ax0 + 42, y + 37);
      // 主属性
      const statLabel = MAIN_STAT_POOLS[slot].find(s => s.type === art.mainStat.type);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#fff'; ctx.font = 'bold 14px "Microsoft YaHei", sans-serif';
      ctx.fillText((statLabel ? statLabel.label : art.mainStat.type) + ' +' + art.mainStat.value, ax0 + aw - 16, y + 30);
    } else {
      ctx.textAlign = 'right';
      ctx.fillStyle = '#555'; ctx.font = '13px "Microsoft YaHei", sans-serif';
	ctx.fillText(_('art_empty'), ax0 + aw - 16, y + 30);
    }
  }
  // 套装效果
  ctx.textAlign = 'center';
  const setCount = {};
  for (const a of player.artifacts) { if (a) setCount[a.set] = (setCount[a.set] || 0) + 1; }
  const activeSets = [];
  for (const [setId, cnt] of Object.entries(setCount)) { if (cnt >= 2) activeSets.push(setId); }
  const setY = ay0 + ARTIFACT_SLOTS.length * (ah + agap) + 18;
  if (activeSets.length > 0) {
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 15px "Microsoft YaHei", sans-serif';
	ctx.fillText(_('art_set_active'), W / 2, setY);
    activeSets.forEach((setId, j) => {
      const si = ARTIFACT_SETS[setId];
      ctx.fillStyle = '#81c784'; ctx.font = '13px "Microsoft YaHei", sans-serif';
      ctx.fillText(si.icon + ' ' + si.name + ' (2件): ' + si.bonus2 + '  ✓', W / 2, setY + 24 + j * 22);
    });
  } else {
    ctx.fillStyle = '#666'; ctx.font = '13px "Microsoft YaHei", sans-serif';
	ctx.fillText(_('art_set_none'), W / 2, setY);
  }
  // 套装参考
  ctx.fillStyle = '#888'; ctx.font = '11px "Microsoft YaHei", sans-serif';
  const setKeys = Object.keys(ARTIFACT_SETS);
	ctx.fillText(_('art_set_list') + setKeys.map(k => { const s = ARTIFACT_SETS[k]; return s.icon + s.name + '(' + (setCount[k] || 0) + '/2)'; }).join('  '), W / 2, setY + 60);
}
function drawGameOver() {
	const isWin = globalWave >= 20;
  ctx.fillStyle = isWin ? 'rgba(10,30,10,.78)' : 'rgba(30,6,6,.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.font = 'bold 48px "Microsoft YaHei", sans-serif';
  ctx.fillStyle = isWin ? '#ffd54f' : '#ff8a80';
  ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 14;
	ctx.fillText(isWin ? _('over_win') : _('over_lose'), W / 2, H * .3);
	ctx.shadowBlur = 0;
	// ★ 差异化死亡提示
	if (!isWin) {
	    ctx.font = '16px "Microsoft YaHei", sans-serif';
	    ctx.fillStyle = 'rgba(255,255,255,.6)';
	    const waveHint = globalWave < 3 ? _('over_hint_early')
	      : globalWave < 8 ? _('over_hint_mid')
	      : _('over_hint_late');
	    ctx.fillText(waveHint, W / 2, H * .3 + 52);
	}
	ctx.font = '20px "Microsoft YaHei", sans-serif';
	ctx.fillStyle = '#fff';
	ctx.fillText(_('over_score') + '　' + score + '　　⭐ Lv.' + playerLevel, W / 2, H * .3 + 56);
	ctx.fillStyle = 'rgba(255,255,255,.85)';
	ctx.fillText(_('over_kills', {kills: kills, wave: wave, time: Math.floor(elapsed)}), W / 2, H * .3 + 86);
	ctx.font = 'bold 20px "Microsoft YaHei", sans-serif';
	ctx.fillStyle = '#ffe082';
	ctx.fillText(_('over_restart'), W / 2, H * .3 + 140);
	// 难度/每日标签
	const tag = dailySeed ? _('over_daily_tag', {name: (dailyModifier ? dailyModifier.name : '')}) : STAGES[stage] ? STAGES[stage].fullName : stage;
  ctx.fillStyle = STAGES[stage] ? STAGES[stage].color : '#fff'; ctx.font = '13px "Microsoft YaHei", sans-serif';
  ctx.fillText(tag, W / 2, H * .3 + 170);
  // 每日排行榜
  if (dailySeed) {
    const lb = getLeaderboard();
    if (lb.length > 0) {
      ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 14px "Microsoft YaHei", sans-serif';
	ctx.fillText(_('over_lb_title'), W / 2, H * .3 + 200);
      const top5 = lb.slice(0, 5);
      ctx.font = '11px "Microsoft YaHei", sans-serif';
      top5.forEach((e, i) => {
        const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : (i + 1) + '.';
        ctx.fillStyle = i === 0 ? '#ffd54f' : i === 1 ? '#bdbdbd' : i === 2 ? '#ff8f00' : '#aaa';
	        ctx.fillText(medal + ' ' + e.champion + ' ' + e.score + _('over_score') + ' (' + _('hud_wave_banner', {wave: e.wave}).replace('!','') + ')', W / 2, H * .3 + 220 + i * 18);
      });
    }
  }
}

function drawChampSelect() {
  ctx.fillStyle = 'rgba(8,18,12,.85)'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe082'; ctx.font = 'bold 36px "Microsoft YaHei", sans-serif';
	ctx.fillText(_('champ_title'), W / 2, H * .15);
	ctx.fillStyle = '#aaa'; ctx.font = '14px "Microsoft YaHei", sans-serif';
	ctx.fillText(_('champ_subtitle', {name: CHAMPIONS[champion].name}), W / 2, H * .15 + 36);
  const champs = ['ahri', 'jinx', 'vi', 'yasuo', 'lux', 'ekko'];
  const cw = 140, ch_h = 260, gap2 = 12;
  const totalW = cw * 6 + gap2 * 5, x0 = (W - totalW) / 2, y0 = H * .24;
  for (let i = 0; i < champs.length; i++) {
    const ch = CHAMPIONS[champs[i]];
    const x = x0 + i * (cw + gap2), y = y0;
    const sel = champion === champs[i];
    const unlocked = isHeroUnlocked(champs[i]);
    ctx.fillStyle = sel ? 'rgba(255,215,0,.25)' : unlocked ? 'rgba(20,30,20,.8)' : 'rgba(15,15,15,.85)';
    roundRect(x, y, cw, ch_h, 14); ctx.fill();
    ctx.strokeStyle = sel ? '#ffd54f' : '#555'; ctx.lineWidth = sel ? 3 : 1;
    roundRect(x, y, cw, ch_h, 14); ctx.stroke();
    ctx.font = '38px sans-serif'; ctx.fillText(ch.icon, x + cw / 2, y + 50);
    ctx.fillStyle = ch.color; ctx.font = 'bold 16px "Microsoft YaHei", sans-serif';
    ctx.fillText(ch.name, x + cw / 2, y + 80);
    ctx.fillStyle = '#ccc'; ctx.font = '10px "Microsoft YaHei", sans-serif';
    ctx.fillText(ch.desc, x + cw / 2, y + 100);
	const wpName = _('champ_weapon_prefix') + (champs[i] === 'ahri' ? _('hud_weapon_orb') : champs[i] === 'jinx' ? _('hud_weapon_fishbones') : champs[i] === 'vi' ? _('hud_weapon_gauntlet') : champs[i] === 'yasuo' ? _('hud_weapon_katana') : champs[i] === 'ekko' ? _('hud_weapon_clockblade') : _('hud_weapon_staff'));
	const skillInfo = champs[i] === 'ahri' ? [
	      { key:'Q', name:_('skill_ahri_q'), cd:_('skill_cd_cd', {val: '2.8s'}), desc:_('skill_ahri_q_desc') },
	      { key:'E', name:_('skill_ahri_e'), cd:_('skill_cd_cd', {val: '4.5s'}), desc:_('skill_ahri_e_desc') },
	      { key:'R', name:_('skill_ahri_r'), cd:_('skill_cd_energy'), desc:_('skill_ahri_r_desc') }
	    ] : champs[i] === 'jinx' ? [
	      { key:'Q', name:_('skill_jinx_q'), cd:_('skill_cd_cd', {val: '6.0s'}), desc:_('skill_jinx_q_desc') },
	      { key:'E', name:_('skill_jinx_e'), cd:_('skill_cd_cd', {val: '7.0s'}), desc:_('skill_jinx_e_desc') },
	      { key:'R', name:_('skill_jinx_r'), cd:_('skill_cd_energy'), desc:_('skill_jinx_r_desc') }
	    ] : champs[i] === 'vi' ? [
	      { key:'Q', name:_('skill_vi_q'), cd:_('skill_cd_cd', {val: '4.5s'}), desc:_('skill_vi_q_desc') },
	      { key:'E', name:_('skill_vi_e'), cd:_('skill_cd_cd', {val: '8.0s'}), desc:_('skill_vi_e_desc') },
	      { key:'R', name:_('skill_vi_r'), cd:_('skill_cd_energy'), desc:_('skill_vi_r_desc') }
	    ] : champs[i] === 'yasuo' ? [
	      { key:'Q', name:_('skill_yasuo_q'), cd:_('skill_cd_cd', {val: '2.2s'}), desc:_('skill_yasuo_q_desc') },
	      { key:'E', name:_('skill_yasuo_e'), cd:_('skill_cd_cd', {val: '1.6s'}), desc:_('skill_yasuo_e_desc') },
	      { key:'R', name:_('skill_yasuo_r'), cd:_('skill_cd_energy'), desc:_('skill_yasuo_r_desc') }
	    ] : champs[i] === 'ekko' ? [
	      { key:'Q', name:_('skill_ekko_q'), cd:_('skill_cd_cd', {val: '3.0s'}), desc:_('skill_ekko_q_desc') },
	      { key:'E', name:_('skill_ekko_e'), cd:_('skill_cd_cd', {val: '4.0s'}), desc:_('skill_ekko_e_desc') },
	      { key:'R', name:_('skill_ekko_r'), cd:_('skill_cd_energy'), desc:_('skill_ekko_r_desc') }
	    ] : [
	      { key:'Q', name:_('skill_lux_q'), cd:_('skill_cd_cd', {val: '5.0s'}), desc:_('skill_lux_q_desc') },
	      { key:'E', name:_('skill_lux_e'), cd:_('skill_cd_cd', {val: '4.0s'}), desc:_('skill_lux_e_desc') },
	      { key:'R', name:_('skill_lux_r'), cd:_('skill_cd_energy'), desc:_('skill_lux_r_desc') }
	    ];
    skillInfo.forEach((sk, j) => {
      ctx.fillStyle = sk.key === 'R' ? '#ffd54f' : '#4fc3f7';
      ctx.font = 'bold 11px "Microsoft YaHei", sans-serif';
      ctx.fillText(sk.key + ' ' + sk.name, x + cw / 2, y + 158 + j * 30);
      ctx.fillStyle = '#999'; ctx.font = '10px "Microsoft YaHei", sans-serif';
      ctx.fillText(sk.cd + ' | ' + sk.desc, x + cw / 2, y + 172 + j * 30);
    });
    ctx.fillStyle = '#888'; ctx.font = '10px "Microsoft YaHei", sans-serif';
    ctx.fillText(wpName, x + cw / 2, y + ch_h - 30);
    if (!unlocked) {
      // 锁定覆盖层
      ctx.fillStyle = 'rgba(0,0,0,.55)'; roundRect(x, y, cw, ch_h, 14); ctx.fill();
      ctx.fillStyle = '#888'; ctx.font = '36px sans-serif';
      ctx.fillText('🔒', x + cw / 2, y + ch_h / 2);
      ctx.fillStyle = '#999'; ctx.font = 'bold 11px "Microsoft YaHei", sans-serif';
      const reqStage = HERO_UNLOCK[champs[i]];
	      ctx.fillText(_('champ_locked', {stage: (STAGES[reqStage] ? STAGES[reqStage].fullName : '?')}), x + cw / 2, y + ch_h / 2 + 25);
	    } else {
	      ctx.fillStyle = sel ? '#ffd54f' : '#666'; ctx.font = 'bold 13px "Microsoft YaHei", sans-serif';
	      ctx.fillText(sel ? _('champ_selected') : _('champ_click'), x + cw / 2, y + ch_h - 18);
    }
  }
  ctx.fillStyle = '#ffe082'; ctx.font = 'bold 18px "Microsoft YaHei", sans-serif';
	ctx.fillText(_('champ_start_hint'), W / 2, H * .88);
}
function chooseChamp(name) { champion = name; }
function champSelectClick(mx, my) {
  const champs = ['ahri', 'jinx', 'vi', 'yasuo', 'lux', 'ekko'];
  const cw = 140, ch_h = 260, gap2 = 12;
  const totalW = cw * 6 + gap2 * 5, x0 = (W - totalW) / 2, y0 = H * .24;
  for (let i = 0; i < champs.length; i++) {
    const x = x0 + i * (cw + gap2), y = y0;
    if (mx >= x && mx <= x + cw && my >= y && my <= y + ch_h) {
      if (!isHeroUnlocked(champs[i])) return false; // 锁定不可选
      champion = champs[i]; SFX.pickup(); return true;
    }
  }
  if (champion) startGame();
}

// ====== 技能树面板 ======
function drawSkillTreePanel() {
  const data = getSkillTreeData();
  // 半透明遮罩 + 面板
  ctx.fillStyle = 'rgba(0,0,0,.75)'; ctx.fillRect(0, 0, W, H);
  const pw = 580, ph = 420, px = W/2 - pw/2, py = H/2 - ph/2;
  ctx.fillStyle = 'rgba(10,20,14,.95)'; roundRect(px, py, pw, ph, 14); ctx.fill();
  ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 2;
  roundRect(px, py, pw, ph, 14); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 24px "Microsoft YaHei", sans-serif';
	ctx.fillText(_('tree_title'), W/2, py + 32);
	ctx.fillStyle = '#ccc'; ctx.font = '14px "Microsoft YaHei", sans-serif';
	ctx.fillText(_('tree_points', {points: data.points}), W/2, py + 54);

  // 绘制节点
  const tiers = [[], [], [], [], []]; // tier 0-4
  for (const n of SKILL_TREE) tiers[n.tier].push(n);
  const nodeR = 22, tierGap = 110;
  for (let ti = 0; ti < tiers.length; ti++) {
    const nodesInTier = tiers[ti];
    if (nodesInTier.length === 0) continue;
    const tx = px + 40 + ti * tierGap;
    const startY = py + 90;
    const gapY = (ph - 140) / Math.max(1, nodesInTier.length - 1);
    for (let ni = 0; ni < nodesInTier.length; ni++) {
      const n = nodesInTier[ni];
      const ty = startY + ni * gapY;
      const lv = data.nodes[n.id] || 0;
      const canBuy = canBuyNode(n.id);
      const maxed = lv >= n.maxLv;
      // 连线到前置
      for (const depId of n.deps) {
        const depNode = SKILL_TREE.find(dn => dn.id === depId);
        if (!depNode) continue;
        const dti = depNode.tier; const dni = tiers[dti].indexOf(depNode);
        const dtx = px + 40 + dti * tierGap;
        const dty = startY + dni * gapY;
        ctx.strokeStyle = lv > 0 ? 'rgba(255,215,0,.5)' : 'rgba(255,255,255,.15)';
        ctx.lineWidth = lv > 0 ? 2 : 1;
        ctx.beginPath(); ctx.moveTo(dtx + nodeR, dty); ctx.lineTo(tx - nodeR, ty); ctx.stroke();
      }
      // 节点圆
      const grad = ctx.createRadialGradient(tx-3, ty-3, 2, tx, ty, nodeR);
      grad.addColorStop(0, maxed ? '#ffd54f' : canBuy ? '#81c784' : '#555');
      grad.addColorStop(1, maxed ? '#ff8f00' : canBuy ? '#388e3c' : '#333');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(tx, ty, nodeR, 0, TAU); ctx.fill();
      ctx.strokeStyle = maxed ? '#ffd54f' : canBuy ? '#81c784' : '#555';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(tx, ty, nodeR, 0, TAU); ctx.stroke();
      // 图标
      ctx.fillStyle = '#fff'; ctx.font = '16px sans-serif';
      ctx.fillText(n.icon, tx, ty + 6);
      // 等级
      if (lv > 0) {
        ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 10px "Microsoft YaHei", sans-serif';
        ctx.fillText('Lv' + lv, tx, ty + nodeR + 14);
      }
      // 名称+描述+价格
      ctx.fillStyle = maxed ? '#ffd54f' : '#fff'; ctx.font = 'bold 12px "Microsoft YaHei", sans-serif';
      ctx.fillText(n.name, tx, ty + nodeR + 28);
      ctx.fillStyle = '#aaa'; ctx.font = '10px "Microsoft YaHei", sans-serif';
      ctx.fillText(n.desc + ' (×' + n.maxLv + ')', tx, ty + nodeR + 42);
      if (!maxed) {
        ctx.fillStyle = canBuy ? '#81c784' : '#ff5252';
	ctx.fillText(canBuy ? _('tree_buy', {cost: n.cost}) : _('tree_need', {cost: n.cost}), tx, ty + nodeR + 56);
	      } else {
	        ctx.fillStyle = '#ffd54f'; ctx.fillText(_('tree_maxed'), tx, ty + nodeR + 56);
      }
      // 点击区
      if (!menuUI._treeNodes) menuUI._treeNodes = {};
      menuUI._treeNodes[n.id] = { x: tx - nodeR, y: ty - nodeR, w: nodeR*2, h: nodeR*2 };
    }
  }
  // 关闭按钮
  ctx.fillStyle = '#ff5252'; ctx.font = 'bold 16px "Microsoft YaHei", sans-serif';
	ctx.fillText(_('tree_close'), px + pw - 50, py + 28);
  menuUI._treeClose = { x: px + pw - 80, y: py + 10, w: 70, h: 28 };
}
