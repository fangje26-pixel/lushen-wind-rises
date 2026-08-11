// ---------- 玩家 ----------
const player = {
  x: WORLD_W / 2, y: WORLD_H / 2, hp: 100, maxHp: 100, energy: 0,
  vx: 0, vy: 0, facing: -Math.PI / 2, animT: 0,
  swingT: 0, swingCd: 0, eCd: 0, dashT: 0, dashCd: 0, iframes: 0,
  dashElapsed: 0,
  stats: defaultStats(),
  weaponLevels: { sword: 1, bow: 1 },
  enchant: null,
  barrierCd: 0,    // 护盾冷却计时
  lastStandUsed: false, // 绝境逢生是否已用
  zLayer: 0, // ★ 渲染层级（阶段2a）
  artifacts: [null, null, null, null, null], // 圣遗物5槽位
  _activeSetBonuses: [], // 当前激活的套装ID列表
};
// 加载持久化武器等级
try { Object.assign(player.weaponLevels, JSON.parse(localStorage.getItem('miniGenshinWeapons') || '{}')); } catch(e) {}

// ---------- 英雄系统 ----------
const CHAMPIONS = {
  ahri: { name: _('hero_ahri_name'),   icon: '🦊', color: '#ce93d8', desc: _('hero_ahri_desc') },
  jinx: { name: _('hero_jinx_name'), icon: '💥', color: '#ff4081', desc: _('hero_jinx_desc') },
  vi:   { name: _('hero_vi_name'),     icon: '👊', color: '#ff7043', desc: _('hero_vi_desc') },
  yasuo:{ name: _('hero_yasuo_name'),   icon: '🌪', color: '#81d4fa', desc: _('hero_yasuo_desc') },
  lux:  { name: _('hero_lux_name'), icon: '✨', color: '#fff176', desc: _('hero_lux_desc') },
  ekko: { name: _('hero_ekko_name'),   icon: '⏳', color: '#4dd0e1', desc: _('hero_ekko_desc') },
};
