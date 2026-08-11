// ---------- 状态 ----------
let state = 'menu'; // menu | play | pause | over
function setState(s) { state = s; }
let stage = '1-1'; // 当前关卡
const STAGES = {
  '1-1': { name: _('stage_1_1_name'), fullName: _('stage_1_1_full'), color: '#81c784', hpMult: 1.0, dmgMult: 1.0, goldMult: 1.0, spawnMult: 1.0, maxWave: 5, desc: _('stage_1_1_desc'), icon: '🌿' },
  '1-2': { name: _('stage_1_2_name'), fullName: _('stage_1_2_full'), color: '#ff8f00', hpMult: 1.5, dmgMult: 1.4, goldMult: 1.3, spawnMult: 1.2, maxWave: 5, desc: _('stage_1_2_desc'), icon: '🔥' },
  '1-3': { name: _('stage_1_3_name'), fullName: _('stage_1_3_full'), color: '#ff5252', hpMult: 2.0, dmgMult: 1.8, goldMult: 1.6, spawnMult: 1.4, maxWave: 5, desc: _('stage_1_3_desc'), icon: '💎' },
  '1-4': { name: _('stage_1_4_name'), fullName: _('stage_1_4_full'), color: '#7c4dff', hpMult: 2.5, dmgMult: 2.2, goldMult: 2.0, spawnMult: 1.6, maxWave: 5, desc: _('stage_1_4_desc'), icon: '🔮' },
};
let dailySeed = 0;
let dailyModifier = null;

// ---------- 解锁系统 ----------
const LOCKED_HEROES = ['yasuo', 'lux', 'ekko'];
const HERO_UNLOCK = { yasuo: '1-1', lux: '1-2', ekko: '1-2' };
const STAGE_UNLOCK = { '1-2': '1-1', '1-3': '1-2', '1-4': '1-3' };

function getUnlocks() {
  try { return JSON.parse(localStorage.getItem('miniGenshinUnlocksV2') || '{"heroes":[],"stages":["1-1"]}'); }
  catch(e) { return { heroes: [], stages: ['1-1'] }; }
}
function saveUnlock(type, id) {
  const u = getUnlocks();
  if (type === 'hero' && !u.heroes.includes(id)) u.heroes.push(id);
  if (type === 'stage' && !u.stages.includes(id)) u.stages.push(id);
  try { localStorage.setItem('miniGenshinUnlocksV2', JSON.stringify(u)); } catch(e) {}
}
function isHeroUnlocked(name) {
  if (!LOCKED_HEROES.includes(name)) return true;
  return getUnlocks().heroes.includes(name);
}
function isStageUnlocked(s) {
  if (STAGES[s] && STAGES[s].locked) return false;
  return getUnlocks().stages.includes(s);
}
function checkUnlocksOnClear() {
  saveUnlock('stage', stage);
  for (const [hero, req] of Object.entries(HERO_UNLOCK)) {
    if (req === stage) saveUnlock('hero', hero);
  }
  if (stage === '1-1') saveUnlock('stage', '1-2');
  if (stage === '1-2') saveUnlock('stage', '1-3');
  if (stage === '1-3') saveUnlock('stage', '1-4');
}

// ---------- 全局游戏数据 ----------
let score = 0, kills = 0, wave = 0, combo = 0, comboT = 0;
let globalWave = 0; // 累计波次（跨 stage，用于剧情推进）
let gold = 0; // 金币
let weaponType = 'sword'; // 'sword' | 'bow'
let champion = 'ahri';
let playerLevel = 0, playerExp = 0, playerSkillPoints = 0;
let skillLevels = { q: 0, e: 0, r: 0 }; // 每个技能等级
let skillUpChoice = false; // 是否在选技能升级界面
let rangeIndicator = 0; // 技能范围指示器计时
const EXP_PER_LEVEL = 100; // 'ahri' | 'jinx' | 'vi'
let champSelect = false; // 是否在角色选择界面
let shake = 0, burstFX = 0, hurtFlash = 0, waveBanner = 0;
let bulletTime = 0, perfectDodgeFlash = 0;
let dangerTimer = 0, dodgeGuaranteed = false;
let slimes = [], particles = [], texts = [], pickups = [], fxRings = [];
let afterimages = []; // 闪避残影
let swordQi = [], fxGrounds = [], fxPillars = [];
let skillCards = [], chests = [], arrows = [], slimeBalls = [];
let spawnQueue = 0, spawnTimer = 0, waveTimer = 0, elapsed = 0;
let time = 0; // 全局时间（动画用）
let hitstop = 0; // 慢动作帧（技能命中瞬间）
let draggingVol = false; // 菜单音量滑杆拖拽中
let uiSettings = {}; // 设置面板各控件命中区域
let upgradesTaken = [];
let upgradeChoices = [];
let shopPurchased = []; // 已购买的商店物品 ID
let shopDisplay = []; // 当前展示的 6 件商品
const SHOP_ITEMS = [
  { id: 's_atk',   name: _('shopitem_atk_name'), desc: _('shopitem_atk_desc'),           cost: 500, icon: '⚔', apply() { player.stats.atk *= 1.7; } },
  { id: 's_cd',    name: _('shopitem_cd_name'), desc: _('shopitem_cd_desc'),           cost: 300, icon: '📖', apply() { player.stats.cd *= 0.65; } },
  { id: 's_hp',    name: _('shopitem_hp_name'), desc: _('shopitem_hp_desc'),          cost: 250, icon: '❤', apply() { player.maxHp += 70; player.hp = Math.min(player.maxHp, player.hp + 70); } },
  { id: 's_crit',  name: _('shopitem_crit_name'), desc: _('shopitem_crit_desc'),           cost: 400, icon: '💎', apply() { player.stats.crit += 0.20; } },
  { id: 's_skill', name: _('shopitem_skill_name'), desc: _('shopitem_skill_desc'),          cost: 350, icon: '🔮', apply() { player.stats.skill *= 1.7; } },
  { id: 's_guard', name: _('shopitem_guard_name'), desc: _('shopitem_guard_desc'),          cost: 300, icon: '🛡', apply() { player.stats.guard = (player.stats.guard || 0) + 0.30; } },
  // 低阶装备
  { id: 's_doransword', name: _('shopitem_doransword_name'), desc: _('shopitem_doransword_desc'),          cost: 150, icon: '⚔', apply() { player.stats.atk *= 1.18; } },
  { id: 's_longsword',  name: _('shopitem_longsword_name'), desc: _('shopitem_longsword_desc'),           cost: 100, icon: '🗡', apply() { player.stats.atk *= 1.10; } },
  { id: 's_ampbook',    name: _('shopitem_ampbook_name'), desc: _('shopitem_ampbook_desc'),         cost: 120, icon: '📘', apply() { player.stats.skill *= 1.15; } },
  { id: 's_rubycrystal',name: _('shopitem_rubycrystal_name'), desc: _('shopitem_rubycrystal_desc'),          cost: 100, icon: '💎', apply() { player.maxHp += 25; player.hp = Math.min(player.maxHp, player.hp + 25); } },
  { id: 's_clotharmor', name: _('shopitem_clotharmor_name'), desc: _('shopitem_clotharmor_desc'),            cost: 120, icon: '🛡', apply() { player.stats.guard = (player.stats.guard || 0) + 0.12; } },
  { id: 's_boots',      name: _('shopitem_boots_name'), desc: _('shopitem_boots_desc'),             cost: 100, icon: '👟', apply() { player.stats.speed *= 1.10; } },
  { id: 's_dagger',     name: _('shopitem_dagger_name'), desc: _('shopitem_dagger_desc'),            cost: 110, icon: '🔪', apply() { player._swingCdMult = (player._swingCdMult || 1) * 0.88; } },
  { id: 's_faerie',     name: _('shopitem_faerie_name'), desc: _('shopitem_faerie_desc'),      cost: 130, icon: '🧪', apply() { player.stats.regen += 0.6; } },
  // 异世界武器
  { id: 's_ie',    name: _('shopitem_ie_name'), desc: _('shopitem_ie_desc'),   cost: 800, icon: '🗡', apply() { player.stats.crit += 0.35; player.stats.critMult += 1.2; } },
  { id: 's_lw',    name: _('shopitem_lw_name'), desc: _('shopitem_lw_desc'),     cost: 600, icon: '🏹', apply() { player.stats.pen = (player.stats.pen || 0) + 0.35; } },
  { id: 's_zerker',name: _('shopitem_zerker_name'), desc: _('shopitem_zerker_desc'),            cost: 450, icon: '👢', apply() { player._swingCdMult = (player._swingCdMult || 1) * 0.70; } },
  { id: 's_ga',    name: _('shopitem_ga_name'), desc: _('shopitem_ga_desc'), cost: 1000, icon: '👼', apply() { player._gaActive = true; } },
  { id: 's_zhg',   name: _('shopitem_zhg_name'), desc: _('shopitem_zhg_desc'), cost: 700, icon: '⏳', apply() { player._zhgUses = (player._zhgUses || 0) + 1; } },
  // 传说装备
  { id: 's_sunder',  name: _('shopitem_sunder_name'), desc: _('shopitem_sunder_desc'), cost: 900, icon: '🔥', apply() { player.stats.sunder = 1; } },
  { id: 's_bc',      name: _('shopitem_bc_name'), desc: _('shopitem_bc_desc'), cost: 750, icon: '🪓', apply() { player.stats.bc = (player.stats.bc || 0) + 1; } },
  { id: 's_shadow',  name: _('shopitem_shadow_name'), desc: _('shopitem_shadow_desc'), cost: 700, icon: '🔥', apply() { player.stats.shadowflame = 1; } },
  { id: 's_dcap',    name: _('shopitem_dcap_name'), desc: _('shopitem_dcap_desc'),   cost: 1000, icon: '🎩', apply() { player.stats.skill *= 1.7; } },
  { id: 's_luden',   name: _('shopitem_luden_name'), desc: _('shopitem_luden_desc'), cost: 800, icon: '⚡', apply() { player.stats.luden = 1; } },
  { id: 's_kraken',  name: _('shopitem_kraken_name'), desc: _('shopitem_kraken_desc'), cost: 850, icon: '🔱', apply() { player.stats.kraken = 1; player._krakenCount = 0; } },
  { id: 's_storm',   name: _('shopitem_storm_name'), desc: _('shopitem_storm_desc'),     cost: 650, icon: '🌪', apply() { player.stats.stormrazor = 1; } },
  { id: 's_ds',      name: _('shopitem_ds_name'), desc: _('shopitem_ds_desc'), cost: 800, icon: '✨', apply() { player.stats.divine = 1; } },
  { id: 's_sterak',  name: _('shopitem_sterak_name'), desc: _('shopitem_sterak_desc'), cost: 850, icon: '🧤', apply() { player.stats.sterak = 1; } },
  // 吸血装备
	  { id: 's_vamp',     name: _('shopitem_vamp_name'), desc: _('shopitem_vamp_desc'),             cost: 350, icon: '🩸', apply() { player.stats.omnivamp += 0.10; } },
	  { id: 's_bt',       name: _('shopitem_bt_name'), desc: _('shopitem_bt_desc'),   cost: 700, icon: '🗡', apply() { player.stats.omnivamp += 0.18; player.stats.atk *= 1.10; } },
	  { id: 's_gunblade', name: _('shopitem_gunblade_name'), desc: _('shopitem_gunblade_desc'),   cost: 650, icon: '🔫', apply() { player.stats.omnivamp += 0.15; player.stats.skill *= 1.15; } },
	  { id: 's_ravenous', name: _('shopitem_ravenous_name'), desc: _('shopitem_ravenous_desc'),   cost: 750, icon: '🪓', apply() { player.stats.omnivamp += 0.12; player.stats.cleave = 1; } },
	  // 寻宝装备
	  { id: 's_luck',      name: _('shopitem_luck_name'), desc: _('shopitem_luck_desc'),          cost: 300, icon: '🪙', apply() { player.stats.artifactFind += 0.20; } },
	  { id: 's_goldring',  name: _('shopitem_goldring_name'), desc: _('shopitem_goldring_desc'),             cost: 350, icon: '💍', apply() { player.stats.goldMult += 0.35; } },
	  { id: 's_magfinder', name: _('shopitem_magfinder_name'), desc: _('shopitem_magfinder_desc'), cost: 500, icon: '🔍', apply() { player.stats.artifactFind += 0.30; player.stats.goldMult += 0.20; } },
	  // 圣遗物
	  { id: 's_artifact', name: _('shopitem_artifact_name'), desc: _('shopitem_artifact_desc'), cost: 500, icon: '💠', apply() { const art = generateArtifact('purple'); const result = tryEquipArtifact(art); if (result.soldGold > 0) gold += result.soldGold; } },
	  // ★ 后期装备（v3.3 新增）
	  { id: 's_bork',     name: _('shopitem_bork_name'), desc: _('shopitem_bork_desc'),         cost: 900, icon: '🗡', apply() { player.stats.atk *= 1.25; player.stats.omnivamp += 0.10; player.stats.bork = 1; } },
	  { id: 's_trinity',  name: _('shopitem_trinity_name'), desc: _('shopitem_trinity_desc'),   cost: 950, icon: '✨', apply() { player.stats.atk *= 1.20; player.stats.speed *= 1.15; player._swingCdMult = (player._swingCdMult || 1) * 0.85; } },
	  { id: 's_voidstaff',name: _('shopitem_voidstaff_name'), desc: _('shopitem_voidstaff_desc'), cost: 850, icon: '🔮', apply() { player.stats.skill *= 1.4; player.stats.pen = (player.stats.pen || 0) + 0.25; } },
	  { id: 's_morello',  name: _('shopitem_morello_name'), desc: _('shopitem_morello_desc'),   cost: 700, icon: '📗', apply() { player.stats.skill *= 1.3; player.maxHp += 40; player.hp = Math.min(player.maxHp, player.hp + 40); } },
	  { id: 's_rylai',    name: _('shopitem_rylai_name'), desc: _('shopitem_rylai_desc'),       cost: 750, icon: '💎', apply() { player.stats.skill *= 1.25; player.stats.rylai = 1; } },
	  { id: 's_thornmail',name: _('shopitem_thornmail_name'), desc: _('shopitem_thornmail_desc'), cost: 800, icon: '🛡', apply() { player.stats.guard = (player.stats.guard || 0) + 0.25; player.stats.thornmail = 1; } },
	  { id: 's_spirit',   name: _('shopitem_spirit_name'), desc: _('shopitem_spirit_desc'),     cost: 850, icon: '💚', apply() { player.maxHp += 80; player.hp = Math.min(player.maxHp, player.hp + 80); player.stats.regen += 3; player.stats.healAmp = (player.stats.healAmp || 0) + 0.25; } },
	  { id: 's_warmog',   name: _('shopitem_warmog_name'), desc: _('shopitem_warmog_desc'),     cost: 1000, icon: '❤', apply() { player.maxHp += 120; player.hp = Math.min(player.maxHp, player.hp + 120); player.stats.regen += 5; } },
	  { id: 's_phantom',  name: _('shopitem_phantom_name'), desc: _('shopitem_phantom_desc'),   cost: 750, icon: '💨', apply() { player.stats.crit += 0.15; player.stats.speed *= 1.12; player._swingCdMult = (player._swingCdMult || 1) * 0.80; } },
	  { id: 's_titanic',  name: _('shopitem_titanic_name'), desc: _('shopitem_titanic_desc'),   cost: 800, icon: '🪓', apply() { player.maxHp += 60; player.hp = Math.min(player.maxHp, player.hp + 60); player.stats.atk *= 1.15; player.stats.cleave = 1; } },
	  { id: 's_nashor',   name: _('shopitem_nashor_name'), desc: _('shopitem_nashor_desc'),     cost: 750, icon: '🗡', apply() { player._swingCdMult = (player._swingCdMult || 1) * 0.75; player.stats.skill *= 1.20; } },
	];
let shopRefreshCost = 100; // 刷新商店费用（首次100，每次+50）
function pickShopDisplay() {
  const avail = SHOP_ITEMS.filter(s => !shopPurchased.includes(s.id));
  const pool = avail.length >= 6 ? avail : SHOP_ITEMS;
  // 权重：低阶装备在前期更容易刷出，传说装备前期不出
  const weighted = [];
  for (const item of pool) {
    const isLow = item.cost <= 150;
    const isLegend = item.cost > 500;
    let w = 1;
    if (isLow && wave <= 5) w = 3;
    else if (isLow) w = 1;
    else if (isLegend && wave <= 3) w = 0;
    else if (isLegend) w = 1;
    else w = 2;
    for (let i = 0; i < w; i++) weighted.push(item);
  }
  const src = weighted.length >= 6 ? weighted : pool;
  const copy = src.slice(); shopDisplay.length = 0;
  for (let i = 0; i < 6 && copy.length; i++) {
    shopDisplay.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]);
  }
}
function refreshShop() {
  pickShopDisplay(); addText(player.x, player.y - 50, _('shopitem_shoprefreshed'), '#ffd54f', 18, 1.2); SFX.pickup();
}
pickShopDisplay(); // 初始化展示

// ---------- 肉鸽强化池 ----------
function defaultStats() {
	  return { atk: 1.0, skill: 1.0, cd: 1, speed: 1, dashCd: 1, crit: .12, critMult: 2.0, pickup: 1.0, energyGain: 1.0, lifesteal: 0, reaction: 1.0, swordQi: 0, regen: 0, guard: 0, goldMult: 1 };
}
const UPGRADES = [
  // === 普通（wave >= 1）===
  { id: 'atk',   name: _('upg_atk_name'),   desc: _('upg_atk_desc'),            color: '#e0e0e0', icon: '⚔', rarity: 'common', minWave: 1, apply() { player.stats.atk *= 1.40; } },
  { id: 'skill', name: _('upg_skill_name'), desc: _('upg_skill_desc'),      color: '#8bc34a', icon: '✦', rarity: 'common', minWave: 1, apply() { player.stats.skill *= 1.35; player.stats.reaction *= 1.35; } },
  { id: 'cd',    name: _('upg_cd_name'),    desc: _('upg_cd_desc'),        color: '#4fc3f7', icon: '⏱', rarity: 'common', minWave: 1, apply() { player.stats.cd *= 0.70; } },
  { id: 'speed', name: _('upg_speed_name'), desc: _('upg_speed_desc'),            color: '#a5d6a7', icon: '➤', rarity: 'common', minWave: 1, apply() { player.stats.speed *= 1.20; } },
  { id: 'dash',  name: _('upg_dash_name'),  desc: _('upg_dash_desc'),            color: '#b3e5fc', icon: '↯', rarity: 'common', minWave: 1, apply() { player.stats.dashCd *= 0.65; } },
  { id: 'hp',    name: _('upg_hp_name'),    desc: _('upg_hp_desc'),             color: '#ef9a9a', icon: '❤', rarity: 'common', minWave: 1, apply() { player.maxHp += 40; player.hp = Math.min(player.maxHp, player.hp + 40); } },
  { id: 'regen', name: _('upg_regen_name'), desc: _('upg_regen_desc'),      color: '#81c784', icon: '✚', rarity: 'common', minWave: 1, apply() { player.stats.regen += 1.5; } },
  { id: 'leech', name: _('upg_leech_name'), desc: _('upg_leech_desc'),       color: '#ef5350', icon: '♥', rarity: 'common', minWave: 1, apply() { player.stats.lifesteal += 10; } },
  { id: 'crit',  name: _('upg_crit_name'),  desc: _('upg_crit_desc'),              color: '#ffe082', icon: '◎', rarity: 'common', minWave: 1, apply() { player.stats.crit += 0.12; } },
  { id: 'critd', name: _('upg_critd_name'), desc: _('upg_critd_desc'),            color: '#ff8a65', icon: '✸', rarity: 'common', minWave: 1, apply() { player.stats.critMult += 0.7; } },
  { id: 'energy',name: _('upg_energy_name'),desc: _('upg_energy_desc'),            color: '#b388ff', icon: '⚡', rarity: 'common', minWave: 1, apply() { player.stats.energyGain *= 1.5; } },
  { id: 'magnet',name: _('upg_magnet_name'),desc: _('upg_magnet_desc'),            color: '#4dd0e1', icon: '◉', rarity: 'common', minWave: 1, apply() { player.stats.pickup *= 1.8; } },
  { id: 'qi',    name: _('upg_qi_name'),    desc: _('upg_qi_desc'),    color: '#f5f5f5', icon: '⌁', rarity: 'common', minWave: 1, apply() { player.stats.swordQi = 1; } },
  { id: 'greed', name: _('upg_greed_name'), desc: _('upg_greed_desc'),  color: '#ffd54f', icon: '💰', rarity: 'common', minWave: 1, apply() { player.stats.goldMult = (player.stats.goldMult || 1) * 1.7; player.stats.pickup *= 1.4; } },
  // === 稀有（wave >= 5）===
  { id: 'chain', name: _('upg_chain_name'), desc: _('upg_chain_desc'),  color: '#ce93d8', icon: '🔗', rarity: 'rare', minWave: 5, apply() { player.stats.chainReact = (player.stats.chainReact || 0) + 3; } },
  { id: 'echo',  name: _('upg_echo_name'), desc: _('upg_echo_desc'), color: '#80cbc4', icon: '🔔', rarity: 'rare', minWave: 5, apply() { player.stats.echoStrike = 1; } },
  { id: 'fury',  name: _('upg_fury_name'), desc: _('upg_fury_desc'),     color: '#ef5350', icon: '💢', rarity: 'rare', minWave: 5, apply() { player.stats.fury = 1; } },
  // === 稀有（wave >= 7）===
  { id: 'frost', name: _('upg_frost_name'), desc: _('upg_frost_desc'), color: '#81d4fa', icon: '❄', rarity: 'rare', minWave: 7, apply() { player.stats.frostEnchant = 1; } },
  { id: 'barrier',name: _('upg_barrier_name'), desc: _('upg_barrier_desc'),  color: '#fff176', icon: '🛡', rarity: 'rare', minWave: 7, apply() { player.stats.barrier = 1; } },
  // === 传说（wave >= 10）===
  { id: 'lastStand', name: _('upg_laststand_name'), desc: _('upg_laststand_desc'), color: '#ff8a80', icon: '⭐', rarity: 'legend', minWave: 10, apply() { player.stats.lastStand = 1; } },
  // === 寻宝系 ===
  { id: 'treasure',   name: _('upg_treasure_name'), desc: _('upg_treasure_desc'),      color: '#ffd54f', icon: '💎', rarity: 'common', minWave: 1, apply() { player.stats.artifactFind += 0.30; } },
  { id: 'lucky',      name: _('upg_lucky_name'), desc: _('upg_lucky_desc'),           color: '#ffd54f', icon: '🍀', rarity: 'common', minWave: 1, apply() { player.stats.goldMult += 0.30; } },
  { id: 'hoarder',    name: _('upg_hoarder_name'), desc: _('upg_hoarder_desc'), color: '#ff8f00', icon: '🏆', rarity: 'rare', minWave: 5, apply() { player.stats.artifactFind += 0.25; player.stats.goldMult += 0.25; } },
  { id: 'midas',      name: _('upg_midas_name'), desc: _('upg_midas_desc'), color: '#ff8f00', icon: '👑', rarity: 'legend', minWave: 8, apply() { player.stats.goldMult += 0.60; player.stats.artifactFind += 0.20; } },
  // === v3.3 后期传说（wave >= 10-12）===
  { id: 'colossus',    name: _('upg_colossus_name'), desc: _('upg_colossus_desc'),       color: '#ff8f00', icon: '🦍', rarity: 'legend', minWave: 10, apply() { player.maxHp += 80; player.hp = Math.min(player.maxHp, player.hp + 80); player.stats.guard = (player.stats.guard || 0) + 0.15; } },
  { id: 'sorcery',     name: _('upg_sorcery_name'), desc: _('upg_sorcery_desc'),         color: '#b388ff', icon: '🔮', rarity: 'legend', minWave: 10, apply() { player.stats.skill *= 1.50; player.stats.energyGain *= 1.30; } },
  { id: 'berserk',     name: _('upg_berserk_name'), desc: _('upg_berserk_desc'),         color: '#ef5350', icon: '💢', rarity: 'legend', minWave: 10, apply() { player._swingCdMult = (player._swingCdMult || 1) * 0.65; player.stats.crit += 0.10; } },
  { id: 'apocalypse',  name: _('upg_apocalypse_name'), desc: _('upg_apocalypse_desc'),   color: '#ff5252', icon: '💀', rarity: 'legend', minWave: 12, apply() { player.stats.atk *= 1.35; player.stats.skill *= 1.35; } },
  { id: 'immortal',    name: _('upg_immortal_name'), desc: _('upg_immortal_desc'),       color: '#ffd54f', icon: '✨', rarity: 'legend', minWave: 12, apply() { if (!player._gaActive) player._gaActive = true; else player.maxHp += 100; player.hp = Math.min(player.maxHp, player.hp + 100); } },
  { id: 'avarice',     name: _('upg_avarice_name'), desc: _('upg_avarice_desc'),         color: '#ffd54f', icon: '💰', rarity: 'legend', minWave: 12, apply() { player.stats.goldMult = (player.stats.goldMult || 1) * 3; } },
];
function offerUpgrades() {
  // 筛选：未选取 + 满足最低波次
  const available = UPGRADES.filter(u => u.minWave <= wave);
  const fresh = available.filter(u => !upgradesTaken.includes(u.id));
  const src = fresh.length >= 3 ? fresh : available;
  const copy = src.slice();
  upgradeChoices.length = 0;
  // 稀有度权重：传说 1×，稀有 2×，普通 3×
  const weighted = [];
  for (const u of copy) {
    const w = u.rarity === 'legend' ? 1 : u.rarity === 'rare' ? 2 : 3;
    for (let i = 0; i < w; i++) weighted.push(u);
  }
  while (upgradeChoices.length < 3 && weighted.length) {
    const idx = Math.floor(Math.random() * weighted.length);
    const pick = weighted[idx];
    upgradeChoices.push(pick);
    // 移除所有同类
    for (let i = weighted.length - 1; i >= 0; i--) { if (weighted[i].id === pick.id) weighted.splice(i, 1); }
  }
}

// ---------- 圣遗物系统 ----------
const ARTIFACT_SLOTS = ['flower', 'plume', 'sands', 'goblet', 'circlet'];
const ARTIFACT_SLOT_NAMES = { flower: _('artslot_flower'), plume: _('artslot_plume'), sands: _('artslot_sands'), goblet: _('artslot_goblet'), circlet: _('artslot_circlet') };
const ARTIFACT_SLOT_ICONS = { flower: '🌸', plume: '🪶', sands: '⏳', goblet: '🏆', circlet: '👑' };
const ARTIFACT_QUALITY_INFO = {
  green:  { name: _('artqual_green'),   color: '#81c784', mult: 1.0, value: 50 },
  blue:   { name: _('artqual_blue'),  color: '#64b5f6', mult: 1.3, value: 100 },
  purple: { name: _('artqual_purple'), color: '#ce93d8', mult: 1.6, value: 200 },
};
const ARTIFACT_QUALITY_ORDER = { green: 0, blue: 1, purple: 2 };
const MAIN_STAT_POOLS = {
  flower:  [{ type: 'hp', base: 20, label: _('artstat_hp') }],
  plume:   [{ type: 'atk', base: 3, label: _('artstat_atk') }],
  sands:   [{ type: 'hp%', base: 8, label: _('artstat_hp_pct') }, { type: 'atk%', base: 8, label: _('artstat_atk_pct') }, { type: 'energy%', base: 8, label: _('artstat_energy_pct') }],
  goblet:  [{ type: 'elem%', base: 8, label: _('artstat_elem_pct') }, { type: 'atk%', base: 8, label: _('artstat_atk_pct') }],
  circlet: [{ type: 'crit%', base: 5, label: _('artstat_crit_pct') }, { type: 'critd%', base: 20, label: _('artstat_critd_pct') }, { type: 'hp%', base: 12, label: _('artstat_hp_pct') }],
};
const ARTIFACT_SETS = {
  gladiator: { name: _('artset_gladiator_name'), icon: '⚔', bonus2: _('artset_gladiator_bonus'), apply(p) { p.stats.atk *= 1.18; }, unapply(p) { p.stats.atk /= 1.18; } },
  wanderer:  { name: _('artset_wanderer_name'), icon: '🎵', bonus2: _('artset_wanderer_bonus'), apply(p) { p.stats.reaction *= 1.25; }, unapply(p) { p.stats.reaction /= 1.25; } },
  blizzard:  { name: _('artset_blizzard_name'), icon: '❄', bonus2: _('artset_blizzard_bonus'), apply(p) { p.stats.crit += 0.12; }, unapply(p) { p.stats.crit -= 0.12; } },
  maiden:    { name: _('artset_maiden_name'), icon: '💖', bonus2: _('artset_maiden_bonus'), apply(p) { p.stats.omnivamp += 0.12; }, unapply(p) { p.stats.omnivamp -= 0.12; } },
  emblem:    { name: _('artset_emblem_name'), icon: '⚡', bonus2: _('artset_emblem_bonus'), apply(p) { p.stats.energyGain *= 1.4; }, unapply(p) { p.stats.energyGain /= 1.4; } },
};
let groundArtifacts = []; // { x, y, art, t }
let pauseTab = 'shop'; // 暂停界面标签: 'shop' | 'artifacts'

function generateArtifact(quality) {
  const slot = ARTIFACT_SLOTS[Math.floor(Math.random() * ARTIFACT_SLOTS.length)];
  const setKeys = Object.keys(ARTIFACT_SETS);
  const set = setKeys[Math.floor(Math.random() * setKeys.length)];
  const pool = MAIN_STAT_POOLS[slot];
  const statDef = pool[Math.floor(Math.random() * pool.length)];
  const qInfo = ARTIFACT_QUALITY_INFO[quality];
  return { slot, set, quality, mainStat: { type: statDef.type, value: Math.round(statDef.base * qInfo.mult) } };
}

function dropArtifact(x, y, quality) {
  const art = generateArtifact(quality);
  groundArtifacts.push({ x, y, art, t: 0 });
  return art;
}

function tryEquipArtifact(art) {
  const slotIdx = ARTIFACT_SLOTS.indexOf(art.slot);
  const current = player.artifacts[slotIdx];
  const qInfo = ARTIFACT_QUALITY_INFO;
  if (!current) {
    player.artifacts[slotIdx] = art;
    recalcSetBonuses();
    return { action: 'equip', sold: null, soldGold: 0 };
  }
  const newQ = ARTIFACT_QUALITY_ORDER[art.quality];
  const oldQ = ARTIFACT_QUALITY_ORDER[current.quality];
  if (newQ > oldQ) {
    const soldGold = Math.floor(qInfo[current.quality].value * 0.5);
    player.artifacts[slotIdx] = art;
    recalcSetBonuses();
    return { action: 'replace', sold: current, soldGold };
  }
  if (newQ === oldQ) {
    const newMakesSet = _wouldMakeSet(art, slotIdx);
    const oldMakesSet = _wouldLoseSet(slotIdx);
    if (newMakesSet && !oldMakesSet) {
      const soldGold = Math.floor(qInfo[current.quality].value * 0.5);
      player.artifacts[slotIdx] = art;
      recalcSetBonuses();
      return { action: 'replace_set', sold: current, soldGold };
    }
    if (!newMakesSet && oldMakesSet) {
      const soldGold = Math.floor(qInfo[art.quality].value * 0.5);
      return { action: 'sell', sold: art, soldGold };
    }
    if (art.mainStat.value > current.mainStat.value) {
      const soldGold = Math.floor(qInfo[current.quality].value * 0.5);
      player.artifacts[slotIdx] = art;
      recalcSetBonuses();
      return { action: 'replace_stat', sold: current, soldGold };
    } else {
      const soldGold = Math.floor(qInfo[art.quality].value * 0.5);
      return { action: 'sell', sold: art, soldGold };
    }
  }
  const soldGold = Math.floor(qInfo[art.quality].value * 0.5);
  return { action: 'sell', sold: art, soldGold };
}

function _wouldMakeSet(art, skipIdx) {
  const count = {};
  for (let i = 0; i < player.artifacts.length; i++) {
    if (i === skipIdx) continue;
    const a = player.artifacts[i];
    if (a) count[a.set] = (count[a.set] || 0) + 1;
  }
  count[art.set] = (count[art.set] || 0) + 1;
  return count[art.set] >= 2;
}

function _wouldLoseSet(slotIdx) {
  const current = player.artifacts[slotIdx];
  if (!current) return false;
  const count = {};
  for (let i = 0; i < player.artifacts.length; i++) {
    const a = player.artifacts[i];
    if (a) count[a.set] = (count[a.set] || 0) + 1;
  }
  return (count[current.set] || 0) >= 2 && (count[current.set] || 0) - 1 < 2;
}

function recalcSetBonuses() {
  if (player._activeSetBonuses) {
    for (const setId of player._activeSetBonuses) {
      if (ARTIFACT_SETS[setId]) ARTIFACT_SETS[setId].unapply(player);
    }
  }
  const count = {};
  for (const a of player.artifacts) {
    if (a) count[a.set] = (count[a.set] || 0) + 1;
  }
  const prev = player._activeSetBonuses || [];
  player._activeSetBonuses = [];
  for (const [setId, cnt] of Object.entries(count)) {
    if (cnt >= 2) {
      ARTIFACT_SETS[setId].apply(player);
      player._activeSetBonuses.push(setId);
      // ★ 新激活套装 → 庆典特效
      if (!prev.includes(setId)) {
        const set = ARTIFACT_SETS[setId];
        addText(player.x, player.y - 60, _('artset_activated', {icon: set.icon, name: set.name}), '#ffd54f', 22, 2.5);
        burst(player.x, player.y, '#ffd54f', 25, 280);
        burst(player.x, player.y, '#fff', 15, 200);
        burstFX = Math.max(burstFX, 0.3); shake = Math.max(shake, 8);
        SFX.chest();
      }
    }
  }
}

// ---------- 剧情 & NPC 系统 ----------
let cutscene = null; // null | 'opening' | 'ending'
let cutsceneStep = 0;
let cutsceneTimer = 0;
let npcs = []; // { x, y, name, dialogue, giftGiven, bubbleT }
let aliceSpawnedWaves = []; // 已触发过的波次

const DIALOGUES = {
  opening: [
    { speaker: _('speaker_unknown'), text: _('story_open_0') },
    { speaker: _('speaker_unknown'), text: _('story_open_1') },
    { speaker: _('speaker_paimon'), text: _('story_open_2') },
    { speaker: _('speaker_paimon'), text: _('story_open_3') },
  ],
  alice: {
    1: [{ text: _('story_alice_1') }],
    2: [{ text: _('story_alice_2') }],
    3: [{ text: _('story_alice_3') }],
    4: [{ text: _('story_alice_4') }],
    5: [{ text: _('story_alice_5') }],
    6: [{ text: _('story_alice_6') }],
  },
  ending: [
    { speaker: _('speaker_narrator'), text: _('story_end_0') },
    { speaker: _('speaker_ahri'), text: _('story_end_1') },
    { speaker: _('speaker_jinx'), text: _('story_end_2') },
    { speaker: _('speaker_vi'), text: _('story_end_3') },
    { speaker: _('speaker_yasuo'), text: _('story_end_4') },
    { speaker: _('speaker_lux'), text: _('story_end_5') },
    { speaker: _('speaker_narrator'), text: _('story_end_6') },
    { speaker: _('speaker_lumine'), text: _('story_end_7') },
  ],
};

function startCutscene(type) {
  cutscene = type; cutsceneStep = 0; cutsceneTimer = 0;
}
function advanceCutscene() {
  let lines;
  if (cutscene === 'stageEnd') { lines = DIALOGUES._stageEnding; }
  else { lines = DIALOGUES[cutscene]; }
  if (!lines) { cutscene = null; return; }
  cutsceneStep++;
  if (cutsceneStep >= lines.length) {
    if (cutscene === 'opening') { cutscene = null; startGameAfterCutscene(); }
    else if (cutscene === 'ending') { cutscene = null; setState('over'); }
    else if (cutscene === 'stageEnd') {
      cutscene = null;
      // ★ 关卡过渡逻辑
      if (stage === '1-1') {
        wave = 0; // 重置每关波次计数
        caveTransition = 1; caveSceneActive = true;
        stage = '1-2';
	      } else if (stage === '1-2') {
	        wave = 0; // 重置每关波次计数
	        stage = '1-3';
	        // 1-3 开始：直接进下一波加载
	        playerSkillPoints = 1; loadingTimer = 1.2; loadingWave = globalWave + 1;
	        setState('play');
	      } else if (stage === '1-3') {
	        wave = 0;
	        caveSceneActive = true; // 1-4 继续洞窟场景
	        stage = '1-4';
	        playerSkillPoints = 1; loadingTimer = 1.2; loadingWave = globalWave + 1;
	        setState('play');
	      }
    }
    else cutscene = null;
  }
}

function spawnAlice() {
  let ax, ay;
  for (let i = 0; i < 20; i++) {
    ax = player.x + rand(-300, 300); ay = player.y + rand(-250, 250);
    if (ax > 60 && ax < WORLD_W - 60 && ay > 60 && ay < WORLD_H - 60) break;
  }
  const visitNum = aliceSpawnedWaves.length + 1; // 第几次见面
  npcs.push({ x: ax, y: ay, name: _('npc_alice'), wave: visitNum, dialogue: DIALOGUES.alice[visitNum] || [], giftGiven: false, bubbleT: 0 });
  aliceSpawnedWaves.push(globalWave); // ★ 用 globalWave 追踪，避免跨关卡重复
}

// ---------- 剧情系统（Loading 界面）----------
let storySkipAllowed = false; // 是否允许跳过（首次玩不允许）
try { storySkipAllowed = localStorage.getItem('miniGenshinStorySeen') === '1'; } catch(e) {}

const STORY_LINES = [
  '',
  { speaker: _('speaker_narrator'), text: _('story_load_1') },
  { speaker: _('speaker_paimon'), text: _('story_load_2') },
  { speaker: _('speaker_paimon'), text: _('story_load_3') },
  { speaker: _('speaker_paimon'), text: _('story_load_4') },
  { speaker: _('speaker_narrator'), text: _('story_load_5') },
  { speaker: _('speaker_narrator'), text: _('story_load_6') },
  { speaker: _('speaker_paimon'), text: _('story_load_7') },
  { speaker: _('speaker_paimon'), text: _('story_load_8') },
  { speaker: _('speaker_paimon'), text: _('story_load_9') },
  { speaker: _('speaker_narrator'), text: _('story_load_10') },
  { speaker: _('speaker_lumine'), text: _('story_load_11') },
  { speaker: _('speaker_lumine'), text: _('story_load_12') },
  { speaker: _('speaker_lumine'), text: _('story_load_13') },
  { speaker: _('speaker_narrator'), text: _('story_load_14') },
  { speaker: _('speaker_narrator'), text: _('story_load_15') },
];

function markStorySeen() {
  try { localStorage.setItem('miniGenshinStorySeen', '1'); storySkipAllowed = true; } catch(e) {}
}

// ---------- 每日挑战 ----------
const DAILY_MODIFIERS = [
  { id: 'glass',    name: _('daily_glass_name'), desc: _('daily_glass_desc'), icon: '💥', apply() { player.stats.atk *= 1.5; player.stats.skill *= 1.7; player.maxHp = Math.floor(player.maxHp * 0.6); player.hp = Math.min(player.hp, player.maxHp); } },
  { id: 'rich',     name: _('daily_rich_name'),   desc: _('daily_rich_desc'), icon: '💰', apply() { player.stats.goldMult = (player.stats.goldMult || 1) * 2; } },
  { id: 'swift',    name: _('daily_swift_name'),     desc: _('daily_swift_desc'), icon: '💨', apply() { player.stats.speed *= 1.3; player.stats.dashCd *= 0.6; } },
  { id: 'lethal',   name: _('daily_lethal_name'), desc: _('daily_lethal_desc'), icon: '💢', apply() { player.stats.crit += 0.2; player.stats.critMult += 1.0; } },
  { id: 'tank',     name: _('daily_tank_name'), desc: _('daily_tank_desc'), icon: '🛡', apply() { player.maxHp += 70; player.hp += 60; player.stats.guard = (player.stats.guard || 0) + 0.2; player.stats.atk *= 0.8; player.stats.skill *= 0.8; } },
  { id: 'vampire',  name: _('daily_vampire_name'),   desc: _('daily_vampire_desc'), icon: '🧛', apply() { player.stats.lifesteal += 15; player._dailyDrain = 1; } },
];

function getDailySeed() {
  const d = new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}

function getDailyModifier() {
  const seed = getDailySeed();
  const idx = seed % DAILY_MODIFIERS.length;
  return DAILY_MODIFIERS[idx];
}

function getLeaderboard() {
  try { return JSON.parse(localStorage.getItem('miniGenshinLeaderboard') || '[]'); } catch(e) { return []; }
}

function saveToLeaderboard(entry) {
  const lb = getLeaderboard();
  lb.push(entry);
  lb.sort((a, b) => b.score - a.score);
  if (lb.length > 10) lb.length = 10;
  try { localStorage.setItem('miniGenshinLeaderboard', JSON.stringify(lb)); } catch(e) {}
}

// ---------- 危机事件系统 ----------
let crisisActive = null; // { type, timer, data }
let crisisCd = 0; // 危机冷却
const CRISIS_EVENTS = [
  { id: 'surge',  name: _('crisis_surge_name'), color: '#ff5252', icon: '⚠', dur: 8,
    start() { spawnQueue += 6 + wave * 2; addText(player.x, player.y - 80, _('crisis_surge_text'), '#ff5252', 26, 2.5); SFX.wave(); shake = Math.max(shake, 8); },
    update(dt) {}, end() {} },
  { id: 'frenzy', name: _('crisis_frenzy_name'), color: '#ff8f00', icon: '💢', dur: 6,
    start() { for (const e of slimes) { if (!e.dead) { e.speed *= 1.4; e.dmg *= 1.3; e._frenzied = true; } } addText(player.x, player.y - 80, _('crisis_frenzy_text'), '#ff8f00', 26, 2.5); SFX.buzz(); },
    update(dt) {}, end() { for (const e of slimes) { if (!e.dead && e._frenzied) { e.speed /= 1.4; e.dmg /= 1.3; delete e._frenzied; } } } },
  { id: 'meteor', name: _('crisis_meteor_name'), color: '#ff7043', icon: '☄', dur: 5,
    start() {
      addText(player.x, player.y - 80, _('crisis_meteor_text'), '#ff7043', 26, 2.5); SFX.boom(); shake = Math.max(shake, 10);
      for (let i = 0; i < 5; i++) {
        const mx = player.x + rand(-250, 250), my = player.y + rand(-200, 200);
        fxGrounds.push({ x: mx, y: my, maxR: 30, t: 0, dur: 1.2, color: '#ff7043', _meteor: true, _warnT: 0.8 });
      }
    },
    update(dt) {
      for (const g of fxGrounds) {
        if (!g._meteor) continue;
        g._warnT -= dt;
        if (g._warnT <= 0 && !g._exploded) {
          g._exploded = true;
          burst(g.x, g.y, '#ff7043', 20, 200);
          for (const e of slimes) { if (!e.dead && dist(g.x, g.y, e.x, e.y) < 50) damageEnemy(e, 25, 'pyro', { knock: 200 }); }
          if (dist(g.x, g.y, player.x, player.y) < 50 && player.iframes <= 0) { player.hp -= 15; hurtFlash = 0.3; }
        }
      }
    },
    end() {} },
  { id: 'darkness', name: _('crisis_darkness_name'), color: '#7c4dff', icon: '👁', dur: 7,
    start() { addText(player.x, player.y - 80, _('crisis_darkness_text'), '#7c4dff', 26, 2.5); SFX.burst(); player.energy = Math.max(0, player.energy - 30); },
    update(dt) {}, end() {} },
];
function triggerCrisis() {
  if (crisisActive || crisisCd > 0) return;
  const avail = CRISIS_EVENTS.filter(c => {
    if (c.id === 'surge' && wave < 3) return false;
    if (c.id === 'meteor' && !caveSceneActive) return false;
    return true;
  });
  const c = avail[Math.floor(Math.random() * avail.length)];
  crisisActive = { type: c.id, timer: c.dur, data: c };
  c.start();
}

// ---------- 新英雄 ----------
// 英雄技能已在 05_champions.js 中实现

// ---------- 英雄语音 ----------
const CHAMP_VOICE = {
  ahri: {
    q: _a(['魅惑吧！', '宝珠，去！', '尝尝这个！'], ['Charm them!', 'Orb, go!', 'Taste this!']),
    e: _a(['看着我的眼睛~', '别眨眼！', '你跑不掉的~'], ['Look into my eyes~', 'Don\'t blink!', 'You can\'t escape~']),
    r: _a(['该认真了！', '灵魄突袭！', '游戏结束了！'], ['Time to get serious!', 'Spirit Rush!', 'Game over!']),
    aa: _a(['哈！', '呀！'], ['Hah!', 'Yah!']),
    wave: _a(['一群杂鱼而已~', '还不够热身呢。', '下一波，快点。'], ['Just small fry~', 'Not even a warm-up.', 'Next wave, hurry.']),
  },
  jinx: {
    q: _a(['切换鱼骨头！', '火力全开！', '轰轰轰！'], ['Switching to Fishbones!', 'Full firepower!', 'Boom boom boom!']),
    e: _a(['小心手雷！', '惊喜！', '踩到可是会疼的哦~'], ['Watch the grenades!', 'Surprise!', 'That\'s gonna hurt~']),
    r: _a(['超级死亡火箭来啦！', '让我说再见！', '飞吧！'], ['Super Mega Death Rocket!', 'Let me say goodbye!', 'Fly!']),
    aa: _a(['砰！', '啪！'], ['Bang!', 'Pop!']),
    wave: _a(['就这？我还没玩够！', '太简单啦！', '下一个！'], ['That\'s it? I\'m not done!', 'Too easy!', 'Next!']),
  },
  vi: {
    q: _a(['冲啊！', '让开！', '谁也挡不住我！'], ['Charge!', 'Out of my way!', 'Nothing stops me!']),
    e: _a(['给我破！', '爆裂！', '吃我一拳！'], ['Break!', 'Shatter!', 'Take this!']),
    r: _a(['天霸横空烈轰！', '该结束了！', '你跑不掉的！'], ['Assault & Battery!', 'Time to end this!', 'You can\'t run!']),
    aa: _a(['哈！', '砰！'], ['Hah!', 'Bam!']),
    wave: _a(['皮城执法官，任务完成。', '就这点能耐？', '下一波放马过来！'], ['Piltover Enforcer, mission complete.', 'Is that all you\'ve got?', 'Bring on the next wave!']),
  },
  yasuo: {
    q: _a(['哈撒给！', '斩！', '风之障壁！'], ['Hasagi!', 'Slash!', 'Wind Wall!']),
    e: _a(['速！', '一闪！', '踏前斩！'], ['Swift!', 'Flash!', 'Sweeping Blade!']),
    r: _a(['狂风绝息斩！', '面对疾风吧！', '一决胜负！'], ['Last Breath!', 'Face the wind!', 'Settle this!']),
    aa: _a(['切！', '飒！'], ['Tch!', 'Sah!']),
    wave: _a(['死亡如风，常伴吾身。', '还有谁？', '不值得我拔第二把剑。'], ['Death is like the wind, always by my side.', 'Who\'s next?', 'Not worth drawing my second sword.']),
  },
  lux: {
    q: _a(['束缚！', '别动！', '光影交织！'], ['Binding!', 'Don\'t move!', 'Light and shadow!']),
    e: _a(['照亮他们！', '透光奇点！', '感受光芒！'], ['Illuminate them!', 'Lucent Singularity!', 'Feel the light!']),
    r: _a(['终极闪光！', '德玛西亚！', '消失在光中吧！'], ['Final Spark!', 'Demacia!', 'Vanish in the light!']),
    aa: _a(['光弹！', '嘿！'], ['Light bolt!', 'Hey!']),
    wave: _a(['光明照耀前路。', '为了德玛西亚！', '光芒永不熄灭。'], ['Light guides the way.', 'For Demacia!', 'The light never fades.']),
  },
  ekko: {
    q: _a(['时光扭转！', '接住这个！', '时之砂！'], ['Timewinder!', 'Catch this!', 'Sands of time!']),
    e: _a(['相位俯冲！', '别想跑！', '一闪！'], ['Phase Dive!', 'Don\'t run!', 'Flash!']),
    r: _a(['时空断裂！', '回到过去！', '再来一次！'], ['Chronobreak!', 'Back to the past!', 'One more time!']),
    aa: _a(['砰！', '哈！'], ['Bang!', 'Hah!']),
    wave: _a(['时间站在我这边。', '过去的我更强！', '还能回溯几波？'], ['Time is on my side.', 'Past me was stronger!', 'How many more waves can I rewind?']),
  },
};

// ---------- 敌人遗言 ----------
const ENEMY_DEATH_LINES = _a([
  '呃啊……', '不可能……', '我还会回来的…', '裂隙……在呼唤我……',
  '这不可能……', '区区人类……', '我记住你了…', '好痛……',
  '主人……对不起……', '终于……结束了……', '自由了……', '可…恶……',
], [
  'Ugh...', 'Impossible...', 'I\'ll be back...', 'The rift... calls me...',
  'This can\'t be...', 'A mere human...', 'I\'ll remember you...', 'It hurts...',
  'Master... forgive me...', 'Finally... it\'s over...', 'Free... at last...', 'Damn... you...',
]);

// ---------- Boss/精英出场叙事 ----------
const BOSS_INTRO = [
  { text: _('boss_intro_1'), speaker: _('speaker_narrator') },
  { text: _('boss_intro_2'), speaker: _('speaker_narrator') },
  { text: _('boss_intro_3'), speaker: _('speaker_narrator') },
];
const ELITE_INTRO = [
  { text: _('elite_intro_1'), speaker: _('speaker_narrator') },
  { text: _('elite_intro_2'), speaker: _('speaker_narrator') },
];

// ---------- 全能吸血 ----------
// 在 defaultStats 中加入 omnivamp + artifactFind
const _origDefaultStats = defaultStats;
defaultStats = function() {
  const s = _origDefaultStats();
  s.omnivamp = 0; // 全能吸血
  s.artifactFind = 0; // 圣遗物掉落率加成
	return s;
};

// ---------- 技能树系统 ----------
const SKILL_TREE = [
  { id: 'root', name: _('sknode_root'), icon: '⭐', cost: 0, desc: _('sknode_root_desc'), tier: 0, deps: [], apply(s) {}, maxLv: 1 },
  { id: 't1_hp',     name: _('sknode_hp'),   icon: '❤', cost: 1, desc: _('sknode_hp_desc'),            tier: 1, deps: ['root'], apply(s) { s.maxHp += 8; s.hp += 8; }, maxLv: 5 },
  { id: 't1_atk',    name: _('sknode_atk'), icon: '⚔', cost: 1, desc: _('sknode_atk_desc'),        tier: 1, deps: ['root'], apply(s) { s.atk *= 1.04; }, maxLv: 5 },
  { id: 't1_spd',    name: _('sknode_spd'),     icon: '➤', cost: 1, desc: _('sknode_spd_desc'),          tier: 1, deps: ['root'], apply(s) { s.speed *= 1.03; }, maxLv: 5 },
  { id: 't2_skill',  name: _('sknode_skill'), icon: '✦', cost: 2, desc: _('sknode_skill_desc'),      tier: 2, deps: ['t1_atk'], apply(s) { s.skill *= 1.05; }, maxLv: 4 },
  { id: 't2_crit',   name: _('sknode_crit'),     icon: '◎', cost: 2, desc: _('sknode_crit_desc'),        tier: 2, deps: ['t1_atk'], apply(s) { s.crit += 0.02; }, maxLv: 4 },
  { id: 't2_pickup', name: _('sknode_pickup'),   icon: '◉', cost: 2, desc: _('sknode_pickup_desc'),      tier: 2, deps: ['t1_spd'], apply(s) { s.pickup *= 1.08; }, maxLv: 3 },
  { id: 't3_hp2',    name: _('sknode_hp2'), icon: '💪', cost: 3, desc: _('sknode_hp2_desc'),           tier: 3, deps: ['t1_hp'], apply(s) { s.maxHp += 15; s.hp += 15; }, maxLv: 3 },
  { id: 't3_omnivamp',name:_('sknode_omnivamp'), icon: '🩸', cost: 3, desc: _('sknode_omnivamp_desc'),     tier: 3, deps: ['t2_skill'], apply(s) { s.omnivamp += 0.02; }, maxLv: 3 },
  { id: 't3_energy', name: _('sknode_energy'), icon: '⚡', cost: 3, desc: _('sknode_energy_desc'),      tier: 3, deps: ['t2_skill'], apply(s) { s.energyGain *= 1.06; }, maxLv: 3 },
  { id: 't4_critd',  name: _('sknode_critd'), icon: '💥', cost: 4, desc: _('sknode_critd_desc'),    tier: 4, deps: ['t2_crit'], apply(s) { s.critMult += 0.15; }, maxLv: 3 },
  { id: 't4_cd',     name: _('sknode_cd'),     icon: '⏱', cost: 4, desc: _('sknode_cd_desc'),      tier: 4, deps: ['t3_energy'], apply(s) { s.cd *= 0.95; }, maxLv: 3 },
];

function getSkillTreeData() {
  try { return JSON.parse(localStorage.getItem('miniGenshinSkillTree') || '{"points":0,"nodes":{}}'); }
  catch(e) { return { points: 0, nodes: {} }; }
}
function saveSkillTreeData(data) {
  try { localStorage.setItem('miniGenshinSkillTree', JSON.stringify(data)); } catch(e) {}
}
function getNodeLevel(nodeId) {
  return getSkillTreeData().nodes[nodeId] || 0;
}
function canBuyNode(nodeId) {
  const data = getSkillTreeData();
  const node = SKILL_TREE.find(n => n.id === nodeId);
  if (!node) return false;
  const currentLv = data.nodes[nodeId] || 0;
  if (currentLv >= node.maxLv) return false;
  if (data.points < node.cost) return false;
  // 检查前置节点
  for (const depId of node.deps) {
    const depNode = SKILL_TREE.find(n => n.id === depId);
    if (!depNode) continue;
    if ((data.nodes[depId] || 0) < 1) return false;
  }
  return true;
}
function buyNode(nodeId) {
  const data = getSkillTreeData();
  const node = SKILL_TREE.find(n => n.id === nodeId);
  if (!canBuyNode(nodeId)) return false;
  data.points -= node.cost;
  data.nodes[nodeId] = (data.nodes[nodeId] || 0) + 1;
  saveSkillTreeData(data);
  return true;
}
function applySkillTree(player) {
  const data = getSkillTreeData();
  for (const node of SKILL_TREE) {
    const lv = data.nodes[node.id] || 0;
    for (let i = 0; i < lv; i++) {
      node.apply(player);
    }
  }
}
