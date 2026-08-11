# 项目架构深度

## 目录结构

```
yuanshitianzun/
├── src/                        # 源模块（12 个 JS 文件）
│   ├── 00_core.js              # Canvas、常量、工具函数、输入、音频
│   ├── 01_data.js              # 全局状态、升级池、商店数据、关卡定义
│   ├── 02_elements.js          # 波间宝箱、传送门、元素系统
│   ├── 03_player.js            # 玩家对象、英雄定义、武器进化
│   ├── 04_world.js             # 世界装饰、场景生成
│   ├── 05_champions.js         # 5 名英雄技能实现
│   ├── 06_enemies.js           # 敌人类型、AI、精英词缀、生成
│   ├── 07_update.js            # 主更新循环（物理、AI、碰撞）
│   ├── 08_gameflow.js          # 游戏流程、交互、开始/结束
│   ├── 09_render.js            # Canvas 绘制函数
│   ├── 10_ui.js                # HUD、菜单、商店 UI
│   └── 11_main.js              # 主循环、调试 API
├── mini-genshin.html           # 构建输出（单文件游戏）
├── build.py                    # 构建脚本（合并 src → HTML）
├── server.py                   # 本地 HTTP 服务器
├── GDD.md                      # 游戏设计文档
├── HANDOFF.md                  # 开发交接文档
├── README.md                   # 项目说明
└── research-群侠传幸存者.md     # 竞品研究报告
```

## 构建系统

`build.py` 的工作原理：

1. 读取 HTML 模板（含 `<style>` 和占位符 `{{SCRIPT}}`）
2. 按依赖顺序读取 `src/` 下 12 个 JS 文件
3. 每个文件包裹在 `/* --- src/XX_name.js (N lines) --- */` 注释中
4. 合并所有 JS 替换 `{{SCRIPT}}`
5. 写入 `mini-genshin.html`
6. 执行括号深度验证

**关键点**：
- 源文件是纯 JS 片段（无 `<script>` 标签），依赖全局变量通信
- 构建脚本只做简单拼接，不做任何转译或打包
- 构建输出可直接在浏览器打开（不依赖服务器，但推荐通过 HTTP 服务器以防跨域问题）

## 模块间通信

所有模块共享全局作用域，没有模块系统：

```js
// 00_core.js 声明全局
let W = 0, H = 0, DPR = 1;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

// 01_data.js 声明状态
let state = 'menu';
let score = 0, kills = 0, wave = 0;

// 03_player.js 声明玩家单例
const player = { x: ..., hp: ... };

// 其他模块直接使用上述全局变量
```

**新变量声明位置规则**：
- Canvas/输入/音频相关 → `00_core.js`
- 游戏状态/数据/配置 → `01_data.js`
- 实体定义 → 对应实体模块（`03_player.js`、`06_enemies.js`）
- UI 状态 → `10_ui.js`

## 渲染架构

Canvas 2D 渲染使用相机跟随系统：

```js
// 相机定义（00_core.js）
let cam = { x: WORLD_W / 2, y: WORLD_H / 2 };

// 更新中相机跟随玩家（07_update.js）
cam.x += (player.x - cam.x - W / 2) * 4 * dt;
cam.y += (player.y - cam.y - H / 2) * 4 * dt;

// 绘制时使用相机变换（09_render.js）
ctx.save();
ctx.translate(-cam.x, -cam.y);
// ... 绘制世界内容 ...
ctx.restore();
// ... 绘制 UI（屏幕空间）...
```

**DPR 适配**：Canvas 分辨率上限 2× devicePixelRatio，通过 `ctx.setTransform(DPR, 0, 0, DPR, 0, 0)` 统一缩放。

## 游戏状态机

```
menu ──→ play ──→ over ──→ menu
  ↑        ↕        ↑
  └── pause ────────┘
```

五个核心状态：
- `menu`：主菜单 / 角色选择 / 关卡选择
- `play`：游戏进行中
- `pause`：暂停（叠加商店/属性面板）
- `over`：游戏结束（结算界面）
- `loading`（隐式）：波间 loading 计时 + 技能升级选择

## 帧循环

```js
// 11_main.js
function tick(now) {
  requestAnimationFrame(tick);
  let dt = Math.min((now - last) / 1000, .05); // dt 上限 50ms
  last = now;
  time += dt;
  if (hitstop > 0) { hitstop -= dt; dt *= .18; } // 卡肉效果
  if (state === 'play') update(dt);
  draw();
}
```

**关键约束**：
- dt 上限 0.05s（最低 20FPS 保障）
- 无论 state 是什么，`draw()` 每帧都调用
- hitstop（卡肉）通过缩放 dt 实现，不是暂停更新
