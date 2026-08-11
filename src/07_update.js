// ---------- 特效 ----------
function burst(x, y, color, n, speed) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, TAU), sp = rand(speed * .3, speed);
    particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: rand(.3, .7), max: .7, size: rand(2, 6), color, grav: 0 });
  }
}
function zap(x1, y1, x2, y2) {
  const steps = 8;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    particles.push({ x: lerp(x1, x2, t) + rand(-4, 4), y: lerp(y1, y2, t) + rand(-4, 4), vx: 0, vy: 0, life: .18, max: .18, size: rand(2, 4), color: '#ce93d8', grav: 0 });
  }
}
function addText(x, y, str, color, size, life) {
  texts.push({ x, y, vy: -55, life: life || .7, max: life || .7, str, color, size: size || 15 });
}

// ---------- 波次 ----------
function startWave() {
  TRACE('startWave');
  wave++;
  globalWave++; // ★ 累计波次（跨关卡推进剧情）
  challengeUsedThisWave = false; // ★ 重置每波挑战次数
  // ★ 每波自动刷新商店（后期不会无东西可买）
  pickShopDisplay();
  // 附魔波次递减
  if (player.enchant) { player.enchant.remaining--; if (player.enchant.remaining <= 0) player.enchant = null; }
  spawnQueue = Math.floor((4 + wave + Math.floor(wave / 2)) * STAGES[stage].spawnMult);
  spawnTimer = 0;
  waveTimer = 0;
  waveBanner = 2;
  burstFX = Math.max(burstFX, 0.15); shake = Math.max(shake, 4); // 波次开始震动
  SFX.wave();
  addText(player.x, player.y - 70, _('wave_start', {wave: wave}), '#ffe082', 26, 1.6);
  // ★ NPC 艾莉丝：每 3 波出现（用 globalWave 跨关卡追踪）
  if (globalWave % 3 === 0 && globalWave >= 3 && !aliceSpawnedWaves.includes(globalWave)) {
    spawnAlice();
  }
  // 精英：每 3 波
  if (wave % 3 === 0 && wave >= 3) { const et = SLIME_POOL[Math.floor(Math.random() * SLIME_POOL.length)]; spawnElite(et); }
  // Boss：每 6 波
  if (wave % 6 === 0 && wave >= 6) spawnBoss();
  // ★ 岩盔丘丘王：第 8 波起，每 4 波（8, 12, 16...）
  if (wave >= 8 && wave % 4 === 0 && caveSceneActive) {
    spawnElite('rock_helm_king');
  }
}
function updateWaves(dt) {
  if (spawnQueue > 0) {
    spawnTimer -= dt;
    if (spawnTimer <= 0 && slimes.length < 6 + wave) {
      spawnTimer = Math.max(.55, 1.5 - wave * .06);
      spawnQueue--;
      let type;
      if (caveSceneActive) {
        // ★ 洞窟 spawn 池：40%熔岩, 20%冰箭, 15%持盾, 10%萨满, 10%自爆, 5%蝙蝠
        type = CAVE_POOL[Math.floor(Math.random() * CAVE_POOL.length)];
      } else {
        // 草原 spawn 池（原有逻辑）
        let slimeCount = 0;
        for (let i = slimes.length - 1; i >= 0; i--) { if (SLIME_POOL.includes(slimes[i].type)) slimeCount++; }
        const totalAlive = slimes.length;
        const slimeRatio = totalAlive > 0 ? slimeCount / totalAlive : 0;
        const otherPool = [];
        if (wave >= 2) otherPool.push(...NEW_POOL_W4);
        if (wave >= 5) otherPool.push(...NEW_POOL_W7);
        if (otherPool.length > 0 && (slimeRatio > 0.25 || spawnQueue > (4 + wave + Math.floor(wave / 2)) * 0.6)) {
          type = otherPool[Math.floor(Math.random() * otherPool.length)];
        } else {
          const fullPool = SLIME_POOL.concat(otherPool.length > 0 ? otherPool : []);
          type = fullPool[Math.floor(Math.random() * fullPool.length)];
        }
      }
      if (wave >= 3 && Math.random() < 0.08) spawnSlime('big', null, null);
      else spawnSlime(type, null, null);
    }
  } else {
    waveTimer += dt;
    if (slimes.length === 0 && waveTimer > 1.2 && waveChests.length === 0 && !portal) {
      score += 200 + wave * 50;
      // ★ 成就感强化：巨大清场播报
      addText(player.x, player.y - 60, _('wave_clear', {wave: wave}), '#ffd54f', 28, 2.5);
      addText(player.x, player.y - 30, _('wave_clear_score', {score: 200 + wave * 50}), '#ffe082', 18, 1.8);
      burst(player.x, player.y, '#ffd54f', 25, 250);
      burstFX = Math.max(burstFX, 0.2); shake = Math.max(shake, 5);
      player.iframes = Math.max(player.iframes, 0.5); // 清场保护
      SFX.wave();
      if (wave >= 1) chests.push({ x: player.x + rand(-50, 50), y: player.y + rand(-50, 50), opened: false, seed: rand(0, 9999) });
      offerWaveChests();
      addText(player.x, player.y - 70, _('wave_open_shop'), '#ffd54f', 16, 3.5);
    } else if (waveTimer > 45 && waveChests.length === 0 && !portal) {
      spawnQueue = 0;
      for (const e of slimes.slice()) if (!e.dead) killSlime(e);
      slimes = slimes.filter(e => !e.dead);
      waveTimer = 0;
      addText(player.x, player.y - 46, _('wave_timeout'), '#ffcc80', 18, 1.2);
      offerWaveChests();
      addText(player.x, player.y - 70, _('wave_open_shop'), '#ffd54f', 16, 3.5);
    }
  }
}

// ---------- 精英 / Boss ----------
function spawnElite(type) {
  const e = spawnSlime(type, null, null);
  e.elite = true; e.maxHp *= 2.3; e.hp = e.maxHp; e.r *= 1.4; e.dmg *= 1.5; e.speed *= 0.8;
  e.score *= 3;
  // ★ 精英出场叙事
  const intro = ELITE_INTRO[Math.floor(Math.random() * ELITE_INTRO.length)];
  addText(e.x, e.y - e.r - 20, intro.text, '#ce93d8', 16, 1.8);
  if (type === 'rock_helm_king') {
    e._shieldHP *= 2.5; e._shieldMaxHP = e._shieldHP;
  }
}
function spawnBoss() {
  const intro = BOSS_INTRO[Math.floor(Math.random() * BOSS_INTRO.length)];
  addText(player.x, player.y - 70, intro.text, '#ff8a80', 20, 2.5);
  const mult = 1 + (wave - 1) * 0.4;
  const bossDmg = 22 * 1.6;
  const bossHp = 300 * mult;
  const e = {
    type: 'boss', x: null, y: null, boss: true, r: 64, speed: 70, dmg: bossDmg,
    hp: bossHp, maxHp: bossHp, score: 1000,
    hopT: rand(.3, 1.2), hopDur: 0, mvx: 0, mvy: 0,
    aura: null, hurtT: 0, dead: false, hitCd: 0, seed: Math.floor(rand(0, 9999)),
    orbitAngle: rand(0, TAU), shootCd: rand(1.5, 3.5), orbitR: rand(180, 300),
    zLayer: 0,
  };
  for (let i = 0; i < 10; i++) { e.x = rand(200, WORLD_W - 200); e.y = rand(200, WORLD_H - 200); if (dist(e.x, e.y, player.x, player.y) > 500) break; }
  slimes.push(e); addText(e.x, e.y - 40, _('wave_boss'), '#ff5252', 26, 2);
  return e;
}

// ---------- 主更新 ----------
function update(dt) {
  TRACE('update');
  // 过场动画中暂停 gameplay
  if (cutscene) return;
  // ★ 场景过渡动画处理
  if (caveTransition > 0) {
    caveTransition -= dt;
    if (caveTransition <= 0) {
      caveTransition = 0;
      // 初始化洞窟场景
      initCaveScene();
      player.x = WORLD_W / 2; player.y = WORLD_H / 2;
      playerSkillPoints = 1;
      loadingTimer = 1.2; loadingWave = wave + 1;
    }
    return;
  }
  // 技能加点界面暂停游戏
  if (skillUpChoice) return;
  // Loading 转场倒计时
  if (loadingTimer > 0) { loadingTimer -= dt; if (loadingTimer <= 0) finishLoading(); return; }
  // Zhonya 无敌倒计时
  if (player._zhgActive > 0) { player._zhgActive -= dt; if (player._zhgActive < 0) player._zhgActive = 0; }
  elapsed += dt;
  shake *= Math.pow(.001, dt); if (shake < .3) shake = 0;
  if (!settings.shake) shake = 0;
  burstFX = Math.max(0, burstFX - dt);
  hurtFlash = Math.max(0, hurtFlash - dt);
  waveBanner = Math.max(0, waveBanner - dt);
  if (comboT > 0) { comboT -= dt; if (comboT <= 0) combo = 0; }

  // ---- 玩家移动 ----
  const p = player;
  p.animT += dt;
  p.swingT = Math.max(0, p.swingT - dt);
  p.swingCd = Math.max(0, p.swingCd - dt);
  p._qCd = Math.max(0, (p._qCd || 0) - dt);
  p._eCd = Math.max(0, (p._eCd || 0) - dt);
  p.iframes = Math.max(0, p.iframes - dt);
  p.dashCd = Math.max(0, p.dashCd - dt);
  p.energy = Math.min(100, p.energy + dt * 1.5);
  // ★ 元素连击衰减
  if (p._lastReactionTime && elapsed - p._lastReactionTime > 2) { p._reactionCombo = 0; }
  if (p._comboGlowT > 0) p._comboGlowT -= dt;
  rangeIndicator = Math.max(0, rangeIndicator - dt);
  bulletTime = Math.max(0, bulletTime - dt);
  perfectDodgeFlash = Math.max(0, perfectDodgeFlash - dt);
  dangerTimer = Math.max(0, dangerTimer - dt);
  if (dangerTimer <= 0) dodgeGuaranteed = false;
  // 艾克R：每0.5秒记录一次历史位置
  if (champion === 'ekko') {
    p._ekkoHistTimer = (p._ekkoHistTimer || 0) + dt;
    if (p._ekkoHistTimer > 0.5) { p._ekkoHistTimer = 0; p._ekkoHistoryX = p.x; p._ekkoHistoryY = p.y; }
  }
  // 元素护盾计时
  if (player.stats.barrier) {
    player.barrierCd = Math.max(0, player.barrierCd - dt);
    if (player.barrierCd <= 0) { player.barrierCd = 15; player._barrierActive = true; }
  }
  // 残影衰减
  for (const a of afterimages) { a.life -= dt; a.alpha = 0.5 * Math.max(0, a.life / 0.3); }
  afterimages = afterimages.filter(a => a.life > 0);

  let mx = (keys['a'] || keys['arrowleft'] ? -1 : 0) + (keys['d'] || keys['arrowright'] ? 1 : 0);
  let my = (keys['w'] || keys['arrowup'] ? -1 : 0) + (keys['s'] || keys['arrowdown'] ? 1 : 0);
  const ml = Math.hypot(mx, my);
  if (ml > 0) { mx /= ml; my /= ml; }

  if (p.dashT > 0) {
    p.dashT -= dt;
    p.dashElapsed += dt;
    p.x += p.dashVx * dt; p.y += p.dashVy * dt;
    const trailColor = perfectDodgeFlash > 0 ? 'rgba(255,255,255,.9)' : 'rgba(180,220,255,.7)';
    for (let i = 0; i < 4; i++) {
      particles.push({ x: p.x + rand(-8, 8), y: p.y + rand(-6, 12), vx: -p.dashVx * .3, vy: rand(-20, 20), life: .35, max: .35, size: rand(2, 5), color: trailColor, grav: 0 });
    }
  } else {
    let sp = ml > 0 ? 190 * player.stats.speed : 0;
    // ★ 远程角色移速惩罚（防止无脑拉扯）
    if (champion === 'jinx' || champion === 'lux') sp *= 0.85;
    p.x += mx * sp * dt; p.y += my * sp * dt;
    p.dashElapsed = 0;
  }
  if ((keys['shift']) && p.dashCd <= 0 && p.dashT <= 0 && ml > 0) {
    p.dashCd = 1.1 * player.stats.dashCd; p.dashT = .18; p.dashVx = mx * 560; p.dashVy = my * 560;
    p.iframes = Math.max(p.iframes, .22); p.dashElapsed = 0;
    if (dangerTimer > 0) { dodgeGuaranteed = true; }
    afterimages.push({ x: p.x, y: p.y, alpha: 0.5, life: 0.3, facing: p.facing });
    SFX.dash();
  }
  if (player.stats.regen) player.hp = Math.min(player.maxHp, player.hp + player.stats.regen * dt);
  // 每日挑战吸血鬼扣血
  if (player._dailyDrain) { player.hp -= player._dailyDrain * dt; if (player.hp <= 0 && player.iframes <= 0) { player.hp = 0; gameOver(); } }
  // === 英雄持续效果 ===
  if (player._ahriDashCd > 0) player._ahriDashCd -= dt;
  if (player._viCharging) {
    player._viChargeTime += dt;
    const chargeMult = 0.6;
    if (ml > 0) { p.x -= mx * 235 * player.stats.speed * (1 - chargeMult) * dt; p.y -= my * 235 * player.stats.speed * (1 - chargeMult) * dt; }
    if (Math.random() < dt * 8) particles.push({ x: p.x + rand(-10, 10), y: p.y + rand(-10, 10), vx: rand(-20, 20), vy: rand(-40, -10), life: .3, max: .3, size: rand(2, 4), color: '#ff7043', grav: 0 });
    if (player._viChargeTime > 2.0) { player._viChargeTime = 2.0; viQ(); }
  }
  // 魅惑效果
  for (const e of slimes) {
    if (!e.dead && e._charmed > 0) {
      e._charmed -= dt;
      e.x += Math.cos(e._charmDir) * 150 * dt;
      e.y += Math.sin(e._charmDir) * 150 * dt;
      if (Math.random() < dt * 5) particles.push({ x: e.x, y: e.y - e.r, vx: rand(-20, 20), vy: rand(-30, -10), life: .3, max: .3, size: 3, color: '#f48fb1', grav: 0 });
    }
  }
  if (player._shield > 0 && player.iframes <= 0) { player._shield -= dt * 5; if (player._shield < 0) player._shield = 0; }
  p.x = clamp(p.x, 30, WORLD_W - 30);
  p.y = clamp(p.y, 30, WORLD_H - 30);
  p.facing = Math.atan2(cam.y + mouse.y - p.y, cam.x + mouse.x - p.x);

  // ★ 洞窟碰撞检测：黑曜石柱阻挡玩家
  if (caveSceneActive) {
    for (const col of caveColliders) {
      if (col.kind === 'pillar') {
        const d = dist(p.x, p.y, col.x, col.y);
        if (d < col.r + 14) {
          const a = Math.atan2(p.y - col.y, p.x - col.x);
          p.x = col.x + Math.cos(a) * (col.r + 14);
          p.y = col.y + Math.sin(a) * (col.r + 14);
        }
      }
    }
  }

  // ---- 史莱姆 ----
  for (const e of slimes) {
    if (e.dead) continue;
    e.hurtT = Math.max(0, e.hurtT - dt);
    e.hitCd = Math.max(0, e.hitCd - dt);
    // ★ 冰箭减速效果衰减
    if (e._slowT > 0) { e._slowT -= dt; }
    // ★ Lux Q 禁锢
    if (e._rooted > 0) { e._rooted -= dt; continue; }
    // ★ 持盾丘丘人破盾恢复
    if (e.type === 'shield_hilichurl' && e._shieldBroken && e._shieldBreakT > 0) {
      e._shieldBreakT -= dt;
      if (e._shieldBreakT <= 0) e._shieldBroken = false;
    }
    // ★ 岩盔丘丘王：眩晕/盾再生
    if (e.type === 'rock_helm_king') {
      if (e._staggered && e._staggerT > 0) {
        e._staggerT -= dt;
        // 眩晕期间不动
        if (e._staggerT <= 0) e._staggered = false;
        continue; // 跳过移动
      }
      if (e._shieldHP <= 0 && !e._staggered) {
        e._shieldRegenCd -= dt;
        if (e._shieldRegenCd <= 0) {
          e._shieldHP = e._shieldMaxHP;
          addText(e.x, e.y - e.r - 20, _('fight_shield_regen'), '#a1887f', 14, 1);
          SFX.heal();
        }
      }
    }
    // 精英词缀效果
    if (e._affixes) {
    for (const a of e._affixes) {
      if (a.id === 'burn' && dist(e.x, e.y, player.x, player.y) < 80 && player.iframes <= 0) {
        player.hp -= 3 * dt; hurtFlash = Math.max(hurtFlash, .1);
      }
      if (a.id === 'vamp' && e.hurtT > 0) { e.hp = Math.min(e.maxHp, e.hp + e.dmg * 0.1); e.hurtT = 0; }
      if (a.id === 'frenzy' && e.hp < e.maxHp * 0.3) { e._frenzy = true; }
      if (a.id === 'link' && !e._linked) {
        for (const s of slimes) { if (!s.dead && s !== e && s._affixes && s._affixes.some(a2 => a2.id === 'link') && !s._linked && dist(e.x, e.y, s.x, s.y) < 200) { e._linked = s; s._linked = e; break; } }
      }
    }
    }
    if (e.aura) { e.aura.t -= dt; if (e.aura.t <= 0) e.aura = null; if (e.type === 'lava') e.aura.t = 999; } // 熔岩永久火附着

    // === 新敌人 AI ===
    const btMult = bulletTime > 0 ? 0.3 : 1;
    const slowMult = e._slowT > 0 ? 0.5 : 1; // ★ 冰箭减速

    // 持盾丘丘人：始终面向玩家
    if (e.type === 'shield_hilichurl' && !e._shieldBroken) { e.facing = Math.atan2(p.y - e.y, p.x - e.x); }
    // 岩盔丘丘王：始终面向玩家
    if (e.type === 'rock_helm_king' && !e._staggered) { e.facing = Math.atan2(p.y - e.y, p.x - e.x); }

    // ★ 自爆史莱姆：冲向玩家，近身预警倒计时
    if (e.type === 'bomb') {
      const dToPlayer = dist(e.x, e.y, p.x, p.y);
      if (dToPlayer < 60) {
        e.bombTimer += dt;
        // 蜂鸣音效
        if (e.bombTimer > 0.3 && Math.floor(e.bombTimer * 15) !== Math.floor((e.bombTimer - dt) * 15)) {
          SFX.buzz();
        }
        if (e.bombTimer > 1.5) {
          // 爆炸！
          burst(e.x, e.y, '#ff5252', 30, 350); SFX.boom(); shake = Math.max(shake, 14);
          if (dist(e.x, e.y, p.x, p.y) < 80) {
            let bdmg = e.dmg * (1 - Math.min(0.75, player.stats.guard || 0));
            if (player._barrierActive) { player._barrierActive = false; bdmg = 0; }
            if (player._zhgActive > 0) bdmg = 0;
            p.hp -= bdmg; if (bdmg > 0) { hurtFlash = .4; addText(p.x, p.y - 40, '-' + Math.round(bdmg), '#ff5252', 20); }
            if (p.hp <= 0 && player.stats.lastStand && !player.lastStandUsed) { p.hp = 1; player.lastStandUsed = true; addText(p.x, p.y - 60, _('fight_last_stand'), '#ff8a80', 22, 1.5); }
            if (p.hp <= 0) { p.hp = 0; gameOver(); }
          }
          for (const s of slimes) { if (!s.dead && s !== e && dist(e.x, e.y, s.x, s.y) < 80) { s.hp -= 25; s.hurtT = 0.12; } }
          e.hp = 0; killSlime(e); continue;
        }
      } else { e.bombTimer = Math.max(0, e.bombTimer - dt * 3); }
    }
    // ★ 弓箭丘丘人（冰箭）：保持距离射击 + 减速效果
    if (e.type === 'archer_hilichurl') {
      const dToPlayer2 = dist(e.x, e.y, p.x, p.y);
      e.shootCd -= dt * btMult;
      if (e.shootCd <= 0 && dToPlayer2 < 400) {
        e.shootCd = rand(2.5, 4);
        const predX = p.x + (p.dashT > 0 ? p.dashVx : 0) * .5;
        const predY = p.y + (p.dashT > 0 ? p.dashVy : 0) * .5;
        const sa = Math.atan2(predY - e.y, predX - e.x);
        slimeBalls.push({ x: e.x, y: e.y, vx: Math.cos(sa) * 250, vy: Math.sin(sa) * 250, r: 6, dmg: e.dmg, life: 2.5, elem: 'cryo', _iceArrow: true });
        SFX.dash();
      }
      if (dToPlayer2 < 150) { const aa = Math.atan2(e.y - p.y, e.x - p.x); e.x += Math.cos(aa) * 100 * dt * btMult * slowMult; e.y += Math.sin(aa) * 100 * dt * btMult * slowMult; }
    }
    // ★ 熔岩史莱姆：行走留下火地面（降低频率）
    if (e.type === 'lava' && !e.dead && Math.random() < dt * 2) {
      fxGrounds.push({ x: e.x + rand(-10, 10), y: e.y + rand(-10, 10), maxR: 30, t: 0, dur: 3, color: '#ff7043' });
    }
    // ★ 冰霜萨满：远程冰箭 + 治疗光环
    if (e.type === 'frost_shaman') {
      e.shootCd -= dt * btMult;
      if (e.shootCd <= 0 && dist(e.x, e.y, p.x, p.y) < 450) {
        e.shootCd = rand(2.5, 4);
        const predX = p.x + (p.dashT > 0 ? p.dashVx : 0) * .4;
        const predY = p.y + (p.dashT > 0 ? p.dashVy : 0) * .4;
        const sa2 = Math.atan2(predY - e.y, predX - e.x);
        slimeBalls.push({ x: e.x, y: e.y, vx: Math.cos(sa2) * 250, vy: Math.sin(sa2) * 250, r: 7, dmg: e.dmg, life: 2.5, elem: 'cryo', _iceArrow: true });
      }
      // 治疗光环（每 0.5s 一次，200px 内友军回血 3/s）
      e.healCd -= dt;
      if (e.healCd <= 0) { e.healCd = 0.5; for (const s of slimes) { if (!s.dead && s !== e && dist(e.x, e.y, s.x, s.y) < 200) { s.hp = Math.min(s.maxHp, s.hp + 1.5); } } }
    }
    // ★ 飞行蝙蝠：随机飞行 + 周期性俯冲
    if (e.type === 'bat') {
      const dToPlayer3 = dist(e.x, e.y, p.x, p.y);
      if (!e._batDiving) {
        // 正常飞行（zLayer=1，顶层）
        e.zLayer = 1;
        e._batDiveCd -= dt * btMult;
        if (e._batDiveCd <= 0 && dToPlayer3 < 350) {
          // 开始俯冲
          e._batDiving = true; e._batDiveT = 0;
          e.zLayer = 0; // 俯冲时降到正常层
          e._diveTargetX = p.x + rand(-30, 30);
          e._diveTargetY = p.y + rand(-30, 30);
          e._diveSpeed = rand(300, 450);
        }
        // 随机漂浮
        e.x += Math.sin(time * 3 + e.seed) * 60 * dt * btMult;
        e.y += Math.cos(time * 2.5 + e.seed) * 40 * dt * btMult;
      } else {
        // 俯冲中
        e._batDiveT += dt;
        const diveAng = Math.atan2(e._diveTargetY - e.y, e._diveTargetX - e.x);
        e.x += Math.cos(diveAng) * e._diveSpeed * dt * btMult;
        e.y += Math.sin(diveAng) * e._diveSpeed * dt * btMult;
        if (e._batDiveT > 1.5 || dist(e.x, e.y, e._diveTargetX, e._diveTargetY) < 20) {
          // 俯冲结束，拉起
          e._batDiving = false; e._batDiveCd = rand(2, 5);
          e.zLayer = 1;
        }
      }
    }
    // ★ 火焰法师 AI：保持距离 + 远程火球
    if (e.type === 'pyro_mage') {
      const dToPlayer = dist(e.x, e.y, p.x, p.y);
      e.shootCd -= dt * btMult;
      // 太近就后退
      if (dToPlayer < 180) {
        const awayA = Math.atan2(e.y - p.y, e.x - p.x);
        e.x += Math.cos(awayA) * 120 * dt * btMult * slowMult;
        e.y += Math.sin(awayA) * 120 * dt * btMult * slowMult;
      }
      // 远程射击
      if (e.shootCd <= 0 && dToPlayer < 500) {
        e.shootCd = rand(1.8, 3);
        const sa = Math.atan2(p.y - e.y, p.x - e.x);
        slimeBalls.push({ x: e.x, y: e.y, vx: Math.cos(sa) * 220, vy: Math.sin(sa) * 220, r: 8, dmg: e.dmg, life: 2.5, elem: 'pyro' });
        // 施法特效
        burst(e.x, e.y, '#ff7043', 6, 100);
      }
    }
    // ★ 岩盔丘丘王 AI：追逐玩家
    if (e.type === 'rock_helm_king' && !e._staggered) {
      // 使用标准移动 AI（下面统一处理）
    }
    // 击退衰减（所有敌人）
    if (e.kx || e.ky) {
      e.x += e.kx * dt * 6 * slowMult; e.y += e.ky * dt * 6 * slowMult;
      e.kx *= Math.pow(.0001, dt); e.ky *= Math.pow(.0001, dt);
      if (Math.abs(e.kx) < 1 && Math.abs(e.ky) < 1) e.kx = e.ky = 0;
    } else if (e.type !== 'bat' || e._batDiving) {
      // 非蝙蝠 或 蝙蝠俯冲中 使用标准移动
      if (e.hopDur > 0) {
        e.hopDur -= dt;
        const ease = Math.sin((1 - e.hopDur / .38) * Math.PI);
        e.x += e.mvx * e.speed * ease * dt * btMult * slowMult;
        e.y += e.mvy * e.speed * ease * dt * btMult * slowMult;
	      } else {
		        e.hopT -= dt * (bulletTime > 0 ? 0.3 : 1);
		        if (e.hopT <= 0) {
		          // ★ AI加强：攻击间隔随波次递减，最少 0.4s
		          const baseHop = 0.7 - wave * 0.03;
		          e.hopDur = .32; e.hopT = rand(Math.max(0.4, baseHop), Math.max(0.7, baseHop * 1.6)) * (e.type === 'anemo' ? .5 : 1);
		          if (e.elite || e.boss || e.type === 'rock_helm_king') { e.hopT *= 0.6; e.hopDur = .25; } // 精英更快
          // ★ 更智能包围：敌人越多越分散 + 预判走位
          const enemyCount = slimes.length;
		          const spreadAngle = enemyCount >= 3 ? rand(-2.0, 2.0) : enemyCount >= 2 ? rand(-1.8, 1.8) : rand(-0.6, 0.6);
		          // 预判玩家位置（考虑移动速度）
		          const predMult = 0.4 + wave * 0.03; // 波次越高预判越准
		          const predX = p.x + (keys['d'] ? 100 : keys['a'] ? -100 : 0) * predMult + (p.dashT > 0 ? p.dashVx * 0.4 : 0);
		          const predY = p.y + (keys['s'] ? 100 : keys['w'] ? -100 : 0) * predMult + (p.dashT > 0 ? p.dashVy * 0.4 : 0);
	          const a = Math.atan2(predY - e.y, predX - e.x) + spreadAngle;
	          e.mvx = Math.cos(a); e.mvy = Math.sin(a);
	          if (dist(e.x, e.y, p.x, p.y) < 220) dangerTimer = Math.max(dangerTimer, 0.5);
	          SFX.hop();
	        }
      }
    }
    e.x = clamp(e.x, 24, WORLD_W - 24); e.y = clamp(e.y, 24, WORLD_H - 24);

    // ★ 洞窟碰撞：黑曜石柱阻挡敌人
    if (caveSceneActive) {
      for (const col of caveColliders) {
        if (col.kind === 'pillar') {
          const d = dist(e.x, e.y, col.x, col.y);
          if (d < col.r + e.r) {
            const a = Math.atan2(e.y - col.y, e.x - col.x);
            e.x = col.x + Math.cos(a) * (col.r + e.r);
            e.y = col.y + Math.sin(a) * (col.r + e.r);
          }
        }
      }
    }

    // Boss AI：盘旋 + 发射史莱姆弹
    if (e.boss && !e.dead) {
      const btMult2 = bulletTime > 0 ? 0.3 : 1;
      e.orbitAngle += 0.8 * dt * btMult2;
      const tx = player.x + Math.cos(e.orbitAngle) * e.orbitR;
      const ty = player.y + Math.sin(e.orbitAngle) * e.orbitR;
      e.x = lerp(e.x, tx, 2 * dt * btMult2); e.y = lerp(e.y, ty, 2 * dt * btMult2);
      e.shootCd -= dt * btMult2;
      if (e.shootCd <= 0) {
        e.shootCd = rand(2.5, 5);
        const sa = Math.atan2(player.y - e.y, player.x - e.x);
        slimeBalls.push({ x: e.x, y: e.y, vx: Math.cos(sa) * 260, vy: Math.sin(sa) * 260, r: 12, dmg: 16, life: 3 });
        SFX.hop();
      }
    }
    // 接触伤害
    if (e.hitCd <= 0 && dist(e.x, e.y, p.x, p.y) < e.r + 17) {
      if (p.iframes <= 0) {
        let dmg = e.dmg * (1 - Math.min(0.75, (player.stats.guard || 0) * (1 - (player.stats.pen || 0))));
        if (player._zhgActive > 0) dmg = 0;
        if (player._barrierActive) { player._barrierActive = false; dmg = 0; addText(p.x, p.y - 30, _('fight_shield_block'), '#fff176', 14, 0.8); }
        if (dmg > 0 && player._shield > 0) { const abs = Math.min(dmg, player._shield); dmg -= abs; player._shield -= abs; }
        p.hp -= dmg; p.iframes = 1.2; hurtFlash = .5; shake = Math.max(shake, dmg > 0 ? 8 : 3);
        const a = Math.atan2(p.y - e.y, p.x - e.x);
        p.kx = Math.cos(a) * 320; p.ky = Math.sin(a) * 320;
        if (dmg > 0) { SFX.hurt(); addText(p.x, p.y - 40, '-' + Math.round(dmg), '#ff5252', 20); }
        if (p.hp <= 0 && player.stats.lastStand && !player.lastStandUsed) {
          p.hp = 1; player.lastStandUsed = true;
          addText(p.x, p.y - 60, _('fight_last_stand'), '#ff8a80', 22, 1.5);
        }
        if (p.hp <= 0) { p.hp = 0; gameOver(); }
      } else if (p.dashT > 0 && !bulletTime && (dodgeGuaranteed || p.dashElapsed <= 0.12)) {
        bulletTime = 0.6; perfectDodgeFlash = 0.5; dodgeGuaranteed = false;
        hitstop = Math.max(hitstop, 0.08);
        fxRings.push({ x: p.x, y: p.y, r: 10, maxR: 200, t: 0, dur: .25, color: '#ffffff', hit: new Set(), dmg: 0, elem: null, visual: true });
        addText(p.x, p.y - 50, _('fight_perfect_dodge'), '#ffffff', 24, 1.0);
        try { SFX.burst(); } catch(ignore) {}
      }
      e.hitCd = .9;
    }

    // ★ 岩浆池环境伤害（玩家和敌人，除了熔岩史莱姆）
    if (caveSceneActive) {
      for (const col of caveColliders) {
        if (col.kind === 'lava' && dist(e.x, e.y, col.x, col.y) < col.r) {
          if (e.type === 'lava') {
            // 熔岩史莱姆在岩浆中回血
            e.hp = Math.min(e.maxHp, e.hp + 3 * dt);
          } else {
            // ★ 其他敌人受岩浆伤害 4/s
            e.hp -= 4 * dt; e.hurtT = Math.max(e.hurtT, 0.1);
          }
        }
      }
    }
  }
  // ★ 岩浆池玩家伤害
  if (caveSceneActive && player.iframes <= 0) {
    for (const col of caveColliders) {
      if (col.kind === 'lava' && dist(player.x, player.y, col.x, col.y) < col.r) {
        let lavaDmg = 8 * dt;
        if (player._zhgActive > 0) lavaDmg = 0;
        if (player._barrierActive) { player._barrierActive = false; lavaDmg = 0; }
        player.hp -= lavaDmg;
        if (lavaDmg > 0 && Math.random() < dt * 4) {
          hurtFlash = Math.max(hurtFlash, 0.15);
          addText(player.x, player.y - 40, '🔥', '#ff7043', 16, 0.3);
        }
        if (player.hp <= 0 && player.stats.lastStand && !player.lastStandUsed) {
          player.hp = 1; player.lastStandUsed = true;
        }
        if (player.hp <= 0) { player.hp = 0; gameOver(); }
      }
    }
  }
  if (p.kx || p.ky) { p.x += p.kx * dt * 6; p.y += p.ky * dt * 6; p.kx *= Math.pow(.0001, dt); p.ky *= Math.pow(.0001, dt); if (Math.abs(p.kx) < 1 && Math.abs(p.ky) < 1) p.kx = p.ky = 0; }
  p.x = clamp(p.x, 30, WORLD_W - 30); p.y = clamp(p.y, 30, WORLD_H - 30);
  for (let i = slimes.length - 1; i >= 0; i--) { if (slimes[i].dead) slimes.splice(i, 1); }

  // ---- 元素扩散环 ----
  for (const f of fxRings) {
    f.t += dt;
    const prog = Math.min(1, f.t / f.dur);
    f.r = lerp(20, f.maxR, 1 - Math.pow(1 - prog, 3));
    if (f.dmg) {
      if (f.elem === 'anemo') {
        for (const e of slimes) {
          if (e.dead || f.hit.has(e)) continue;
          const d = dist(f.x, f.y, e.x, e.y);
          if (d < f.r + 60 && d > 1) {
            const a = Math.atan2(e.y - f.y, e.x - f.x);
            e.x -= Math.cos(a) * 200 * dt * (1 - prog);
            e.y -= Math.sin(a) * 200 * dt * (1 - prog);
          }
        }
      }
      for (const e of slimes) {
        if (!f.hit.has(e) && e.hp > 0) {
          const d = dist(f.x, f.y, e.x, e.y);
          if (Math.abs(d - f.r) < 34 + e.r) {
            f.hit.add(e);
            damageEnemy(e, f.dmg, f.elem, { knock: 260 });
            // Lux E 减速
            if (f._luxSlow) { e._slowT = 2; addText(e.x, e.y - 20, _('fight_slow_aura'), '#fff176', 12, 0.8); }
            if (player.stats.echoStrike && f.dmg && !e.dead) {
              const ed = f.dmg * 0.4, ee = f.elem, et = e;
              setTimeout(() => { try { if (!et.dead) damageEnemy(et, ed, ee, { knock: 80, noCrit: true }); } catch(ignore) {} }, 500);
            }
            player.energy = Math.min(100, player.energy + 5 * player.stats.energyGain);
          }
        }
      }
    }
    if (prog < 1) {
      for (let i = 0; i < 3; i++) {
        const a = time * 14 + rand(0, TAU);
        particles.push({ x: f.x + Math.cos(a) * f.r, y: f.y + Math.sin(a) * f.r, vx: -Math.sin(a) * 90, vy: Math.cos(a) * 90, life: .45, max: .45, size: rand(2, 4), color: f.color, grav: 0 });
      }
      if (Math.random() < .5) {
        particles.push({ x: f.x + rand(-f.r, f.r), y: f.y + rand(-f.r, f.r), vx: 0, vy: rand(-90, -30), life: .5, max: .5, size: rand(2, 4), color: '#e8f5e9', grav: 0 });
      }
    }
  }
  for (let i = fxRings.length - 1; i >= 0; i--) { if (fxRings[i].t >= fxRings[i].dur) fxRings.splice(i, 1); }

  // ---- 地面法阵 / 火焰柱 / 剑气 ----
  for (const g of fxGrounds) {
    g.t += dt;
    // Jinx 陷阱
    if (g._jinxTrap && g._armed > 0) { g._armed -= dt; if (g._armed <= 0 && Math.random() < 0.3) particles.push({ x: g.x, y: g.y, vx: 0, vy: -20, life: .5, max: .5, size: 5, color: '#ff5252', grav: 0 }); }
    if (g._jinxTrap && g._armed <= 0) {
      for (const e of slimes) {
        if (!e.dead && (!g._hit || !g._hit.has(e)) && dist(g.x, g.y, e.x, e.y) < g.maxR + e.r) {
          if (!g._hit) g._hit = new Set(); g._hit.add(e);
          damageEnemy(e, 15 * player.stats.skill, 'pyro', { knock: 50 });
          e.hopT = Math.max(e.hopT, 1.5);
          burst(g.x, g.y, '#ff5252', 10, 150);
          SFX.boom();
        }
      }
    }
    // ★ 熔岩史莱姆死亡火池对玩家伤害
    if (g._lavaPool && dist(g.x, g.y, player.x, player.y) < g.maxR + 14 && player.iframes <= 0) {
      let fireDmg = 5 * dt;
      if (player._zhgActive > 0) fireDmg = 0;
      player.hp -= fireDmg;
      if (fireDmg > 0 && Math.random() < dt * 4) {
        hurtFlash = Math.max(hurtFlash, 0.08);
      }
      if (player.hp <= 0 && player.stats.lastStand && !player.lastStandUsed) { player.hp = 1; player.lastStandUsed = true; }
      if (player.hp <= 0) { player.hp = 0; gameOver(); }
    }
    if (g._lavaPool && player.iframes <= 0 && player.hp > 0 && Math.random() < dt * 2) {
      // 熔岩史莱姆在火池中回血
      for (const e of slimes) {
        if (!e.dead && e.type === 'lava' && dist(g.x, g.y, e.x, e.y) < g.maxR + e.r) {
          e.hp = Math.min(e.maxHp, e.hp + 3 * dt);
        }
      }
    }
  }
  for (let i = fxGrounds.length - 1; i >= 0; i--) { if (fxGrounds[i].t >= fxGrounds[i].dur) fxGrounds.splice(i, 1); }
  if (fxGrounds.length > 60) fxGrounds.splice(0, fxGrounds.length - 60);
  for (const fp of fxPillars) fp.t += dt;
  for (let i = fxPillars.length - 1; i >= 0; i--) { if (fxPillars[i].t >= fxPillars[i].dur) fxPillars.splice(i, 1); }
  for (const q of swordQi) {
    q.t += dt;
    q.x += q.vx * dt; q.y += q.vy * dt;
    if (q._ahriOrb && !q._returning && q.t > 0.35) { q._returning = true; q.vx = -q.vx * 0.7; q.vy = -q.vy * 0.7; q.hit = new Set(); }
    if (q._ahriOrb && q._returning && dist(q.x, q.y, player.x, player.y) < 30) { q.dead = true; player._qCd = Math.max(0, player._qCd - 1.0); }
    if (q._ahriOrb && Math.random() < .6) particles.push({ x: q.x, y: q.y, vx: rand(-15, 15), vy: rand(-15, 15), life: .2, max: .2, size: rand(2, 4), color: '#ce93d8', grav: 0 });
    // 艾克Q: 到达最大距离后返回
    if (q._ekkoQ && !q._returning && dist(q.x, q.y, player.x, player.y) > q._maxDist) { q._returning = true; q.vx = -q.vx * 0.6; q.vy = -q.vy * 0.6; q.hit = new Set(); }
    if (q._ekkoQ && q._returning && dist(q.x, q.y, player.x, player.y) < 24) { q.dead = true; player._qCd = Math.max(0, player._qCd - 0.8); }
    if (q._ekkoQ && Math.random() < .5) particles.push({ x: q.x, y: q.y, vx: rand(-12, 12), vy: rand(-12, 12), life: .18, max: .18, size: rand(2, 3), color: '#4dd0e1', grav: 0 });
    // ★ 黑曜石柱阻挡剑气
    let blocked = false;
    if (caveSceneActive) {
      for (const col of caveColliders) {
        if (col.kind === 'pillar' && dist(q.x, q.y, col.x, col.y) < col.r + 10) { blocked = true; break; }
      }
    }
    if (blocked || q.x < 20 || q.x > WORLD_W - 20 || q.y < 20 || q.y > WORLD_H - 20) { q.dead = true; continue; }
    for (const e of slimes) {
      // ★ 阿狸宝珠碰撞体积增大（16→26）
      const hitR = (q._ahriOrb || q._ahriAA) ? 26 : 16;
      if (!e.dead && !q.hit.has(e) && dist(q.x, q.y, e.x, e.y) < e.r + hitR) {
        q.hit.add(e);
        damageEnemy(e, q.dmg, q.elem || null, { knock: 160 });
        // Lux Q 禁锢
	        if (q._root) { e._rooted = 2; addText(e.x, e.y - 20, _('fight_root'), '#fff176', 12, 0.8); }
      }
    }
    if (Math.random() < .4) particles.push({ x: q.x, y: q.y, vx: rand(-20, 20), vy: rand(-20, 20), life: .25, max: .25, size: 3, color: '#fff', grav: 0 });
  }
  for (let i = swordQi.length - 1; i >= 0; i--) { const q = swordQi[i]; if (q.dead || q.t >= 1.1) swordQi.splice(i, 1); }

  // ---- 箭头（弓） ----
  for (const a of arrows) {
    a.t += dt; a.x += a.vx * dt; a.y += a.vy * dt;
    // ★ 黑曜石柱阻挡箭矢
    let blocked2 = false;
    if (caveSceneActive) {
      for (const col of caveColliders) {
        if (col.kind === 'pillar' && dist(a.x, a.y, col.x, col.y) < col.r + 6) { blocked2 = true; break; }
      }
    }
    if (blocked2 || a.x < 20 || a.x > WORLD_W - 20 || a.y < 20 || a.y > WORLD_H - 20) { a.dead = true; continue; }
    for (const e of slimes) {
      if (!e.dead && dist(a.x, a.y, e.x, e.y) < e.r + 10) { damageEnemy(e, a.dmg, a.elem || null); player.energy = Math.min(100, player.energy + 10 * player.stats.energyGain); a.dead = true; break; }
    }
  }
  for (let i = arrows.length - 1; i >= 0; i--) { const a = arrows[i]; if (a.dead || a.t >= 2) arrows.splice(i, 1); }

  // ---- 史莱姆弹（Boss 弹幕 / 冰箭） ----
  for (const sb of slimeBalls) {
    const btMult2 = bulletTime > 0 ? 0.3 : 1;
    sb.life -= dt; sb.x += sb.vx * dt * btMult2; sb.y += sb.vy * dt * btMult2;
    // 金克斯R火箭
    if (sb._jinxR) {
      let exploded = false;
      if (sb.life <= 0 || sb.x < 20 || sb.x > WORLD_W - 20 || sb.y < 20 || sb.y > WORLD_H - 20) exploded = true;
      for (const e of slimes) {
        if (!e.dead && dist(sb.x, sb.y, e.x, e.y) < sb.r + e.r) {
          damageEnemy(e, sb.dmg, sb.elem, { knock: 300 });
          exploded = true;
        }
      }
      if (exploded) {
        burst(sb.x, sb.y, '#ff5252', 40, 400); burst(sb.x, sb.y, '#ff8f00', 25, 300);
        shake = Math.max(shake, 18); SFX.boom(); hitstop = Math.max(hitstop, 0.1);
        fxRings.push({ x: sb.x, y: sb.y, r: 10, maxR: 160, t: 0, dur: .35, color: '#ff5252', hit: new Set(), dmg: 0, elem: null, visual: true });
        for (const s of slimes) { if (!s.dead && dist(sb.x, sb.y, s.x, s.y) < 120) { damageEnemy(s, sb.dmg * 0.5, sb.elem, { knock: 200 }); } }
        addText(sb.x, sb.y - 30, '💥', '#ff5252', 32, 1.2);
        sb.life = 0;
        continue;
      }
    }
    // ★ 黑曜石柱阻挡弹幕
    let blocked3 = false;
    if (caveSceneActive) {
      for (const col of caveColliders) {
        if (col.kind === 'pillar' && dist(sb.x, sb.y, col.x, col.y) < col.r + sb.r) { blocked3 = true; break; }
      }
    }
    if (blocked3 || sb.x < 20 || sb.x > WORLD_W - 20 || sb.y < 20 || sb.y > WORLD_H - 20) sb.life = 0;
    if (dist(sb.x, sb.y, player.x, player.y) < 200) dangerTimer = Math.max(dangerTimer, 0.4);
    if (player.iframes <= 0 && !sb._jinxR && dist(sb.x, sb.y, player.x, player.y) < sb.r + 17) {
      let dmg2 = sb.dmg * (1 - Math.min(0.75, player.stats.guard || 0));
      if (player._barrierActive) { player._barrierActive = false; dmg2 = 0; addText(player.x, player.y - 30, _('fight_shield_block'), '#fff176', 14, 0.8); }
      if (player._zhgActive > 0) dmg2 = 0;
      player.hp -= dmg2; player.iframes = 1; hurtFlash = .4; shake = Math.max(shake, dmg2 > 0 ? 6 : 2);
      if (dmg2 > 0) {
        addText(player.x, player.y - 40, '-' + Math.round(dmg2), '#ff5252', 16);
        // ★ 冰箭命中减速
        if (sb._iceArrow) {
          player._slowT = 2; // 减速 50%，持续 2s
          addText(player.x, player.y - 55, _('fight_slow'), '#81d4fa', 14, 1.0);
        }
      }
      if (player.hp <= 0 && player.stats.lastStand && !player.lastStandUsed) {
        player.hp = 1; player.lastStandUsed = true;
        addText(player.x, player.y - 60, _('fight_last_stand'), '#ff8a80', 22, 1.5);
      }
      sb.life = 0;
      if (player.hp <= 0) { player.hp = 0; gameOver(); }
    } else if (player.dashT > 0 && !bulletTime && (dodgeGuaranteed || player.dashElapsed <= 0.12) && dist(sb.x, sb.y, player.x, player.y) < sb.r + 25) {
      bulletTime = Math.max(bulletTime, 0.6); perfectDodgeFlash = 0.5; dodgeGuaranteed = false;
      hitstop = Math.max(hitstop, 0.08);
      fxRings.push({ x: player.x, y: player.y, r: 10, maxR: 200, t: 0, dur: .25, color: '#ffffff', hit: new Set(), dmg: 0, elem: null, visual: true });
      addText(player.x, player.y - 50, _('fight_perfect_dodge'), '#ffffff', 24, 1.0);
      try { SFX.burst(); } catch(ignore) {}
      sb.life = 0;
    }
  }
  for (let i = slimeBalls.length - 1; i >= 0; i--) { if (slimeBalls[i].life <= 0) slimeBalls.splice(i, 1); }
  if (slimeBalls.length > 30) slimeBalls.splice(0, slimeBalls.length - 30);

  // ★ 玩家冰箭减速效果
  if (player._slowT > 0) player._slowT -= dt;
  const playerSlowMult = player._slowT > 0 ? 0.5 : 1;

  // ---- 传送门动画 ----
  if (portal) portal.t += dt;

  // ---- 波间宝箱过期（60 秒未选强制消失，自动进下一波） ----
  for (const c of waveChests) { if (!c.opened) c._t = (c._t || 0) + dt; }
  if (waveChests.length > 0 && !portal && waveChests[0]._t > 60) {
    openWaveChest(waveChests[1] || waveChests[0]);
  }

  // ---- 粒子 / 文字 / 掉落物 ----
  for (const pt of particles) {
    pt.life -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt;
    pt.vx *= Math.pow(.02, dt); pt.vy *= Math.pow(.02, dt);
    if (pt.grav) pt.vy += pt.grav * dt;
  }
  for (let i = particles.length - 1; i >= 0; i--) { if (particles[i].life <= 0) particles.splice(i, 1); }
  if (particles.length > 400) particles.splice(0, particles.length - 400);
  for (const t of texts) { t.life -= dt; t.y += t.vy * dt; t.vy *= Math.pow(.2, dt); }
  for (let i = texts.length - 1; i >= 0; i--) { if (texts[i].life <= 0) texts.splice(i, 1); }
  for (const g of pickups) {
    g.t += dt;
    if (g.kind === 'gem') { g.vx *= Math.pow(.05, dt); g.vy *= Math.pow(.05, dt); g.x += g.vx * dt; g.y += g.vy * dt; }
    const d = dist(g.x, g.y, p.x, p.y);
    if (d < 150 * player.stats.pickup) {
      const a = Math.atan2(p.y - g.y, p.x - g.x);
      g.x += Math.cos(a) * 420 * dt; g.y += Math.sin(a) * 420 * dt;
    }
    if (d < 26) {
      if (g.kind === 'gem') { score += 50; SFX.pickup(); }
      else if (g.kind === 'apple') { p.hp = Math.min(p.maxHp, p.hp + 25); addText(p.x, p.y - 40, '+25', '#69f0ae', 18); SFX.heal(); }
      g.dead = true;
    }
  }
  for (let i = pickups.length - 1; i >= 0; i--) { const g = pickups[i]; if (g.dead || g.y >= WORLD_H) pickups.splice(i, 1); }

  // 地面圣遗物拾取
  for (const ga of groundArtifacts) {
    ga.t += dt;
    const d = dist(ga.x, ga.y, p.x, p.y);
    if (d < 38) {
      const result = tryEquipArtifact(ga.art);
      const qInfo = ARTIFACT_QUALITY_INFO[ga.art.quality];
      const slotIcon = ARTIFACT_SLOT_ICONS[ga.art.slot];
      const setName = ARTIFACT_SETS[ga.art.set].name;
      if (result.action === 'equip') {
        addText(p.x, p.y - 50, _('chest_equip', {icon: slotIcon, set: setName, qual: qInfo.name}), qInfo.color, 16, 1.2);
        burst(p.x, p.y, qInfo.color, 10, 100);
      } else if (result.action.startsWith('replace')) {
        addText(p.x, p.y - 50, _('chest_replace', {icon: slotIcon, set: setName, qual: qInfo.name}), qInfo.color, 16, 1.2);
        burst(p.x, p.y, qInfo.color, 12, 120);
        if (result.soldGold > 0) {
          gold += result.soldGold;
          addText(p.x, p.y - 70, _('chest_sell_old', {gold: result.soldGold}), '#ffd54f', 11, 0.9);
        }
      } else if (result.action === 'sell') {
        gold += result.soldGold;
        addText(p.x, p.y - 50, _('chest_sell', {set: setName, gold: result.soldGold}), '#ffd54f', 14, 1.0);
      }
      SFX.pickup();
      ga.dead = true;
    }
  }
  for (let i = groundArtifacts.length - 1; i >= 0; i--) { if (groundArtifacts[i].dead) groundArtifacts.splice(i, 1); }

  // ---- NPC 交互 ----
  for (const npc of npcs) {
    npc.bubbleT = Math.max(0, npc.bubbleT - dt);
    const d = dist(npc.x, npc.y, p.x, p.y);
    if (d < 60 && npc.bubbleT <= 0) {
      npc.bubbleT = 4; // 显示对话 4 秒
      if (npc.wave === 9 && !npc.giftGiven) {
        // 赠送圣遗物
        npc.giftGiven = true;
        const art = generateArtifact('purple');
        const result = tryEquipArtifact(art);
        if (result.soldGold > 0) gold += result.soldGold;
        const qInfo = ARTIFACT_QUALITY_INFO['purple'];
        addText(npc.x, npc.y - 40, _('chest_artifact_pickup', {icon: ARTIFACT_SLOT_ICONS[art.slot], qual: qInfo.name}), qInfo.color, 18, 2);
        burst(npc.x, npc.y, '#ffd54f', 15, 180);
      }
    }
  }

  // ---- 危机事件 ----
  if (crisisCd > 0) crisisCd -= dt;
  if (crisisActive) {
    crisisActive.timer -= dt;
    if (crisisActive.data && crisisActive.data.update) crisisActive.data.update(dt);
    if (crisisActive.timer <= 0) {
      if (crisisActive.data && crisisActive.data.end) crisisActive.data.end();
      crisisActive = null; crisisCd = 15; // 危机后冷却 15s
    }
  }
  // 每波随机触发危机（波次越高概率越大，3 波后开始）
  if (!crisisActive && crisisCd <= 0 && wave >= 3 && slimes.length > 5 && Math.random() < (0.002 + wave * 0.0015) * dt * 60) {
    triggerCrisis();
  }

  updateWaves(dt);
}
