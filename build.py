"""
撸神 · 风起之地 — 构建脚本
将 src/ 目录下的 JS 模块合并为单文件 mini-genshin.html
用法: python build.py
"""
import os
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC_DIR = os.path.join(ROOT, 'src')
OUTPUT = os.path.join(ROOT, 'mini-genshin.html')

# HTML 模板（占位符 {{SCRIPT}} 会被替换为合并后的 JS）
HTML_TEMPLATE = '''<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>撸神 · 风起之地 / Lu Shen · Where Winds Rise</title>
<!-- v2026.08.11-lushen-ui -->
<style>
  html,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:#1a2b1f;}
  canvas{display:block;width:100vw;height:100vh;cursor:crosshair;}
</style>
</head>
<body>
<canvas id="game"></canvas>
<script>
'use strict';
/* ============================================================
   撸神 · 风起之地
   —— LOL × 原神 迷你开放世界动作 RPG（多文件源码 → 构建合并）
   操作：WASD 移动 / Shift 闪避 / 鼠标或 J 普攻
        Q / E 小技能　　R 大招（需100能量）
        P 暂停（商店/属性/刷新）
   元素反应：水火=蒸发(1.6倍) 火雷=超载(2倍+爆炸)
             水雷=感电(1.5倍+连锁) 风+任意元素=扩散(范围传播)
============================================================ */
{{SCRIPT}}
</script>
</body>
</html>
'''

# 源文件合并顺序（按依赖关系排列）
SOURCE_FILES = [
    '00_core.js',       # 画布、常量、工具函数、输入、设置、音频
    '12_i18n.js',       # 中英文切换系统（必须在数据文件之前加载）
    '01_data.js',       # 状态、升级池、商店、词缀
    '02_elements.js',   # 元素系统、反应、伤害函数
    '03_player.js',     # 玩家对象、英雄属性
    '04_world.js',      # 世界装饰、场景初始化
    '05_champions.js',  # 英雄技能（阿狸、金克斯、蔚）
    '06_enemies.js',    # 敌人类型、生成、AI、击杀
    '07_update.js',     # 主更新循环
    '08_gameflow.js',   # 游戏流程（startGame, gameOver, 交互）
    '09_render.js',     # 所有绘制函数
    '10_ui.js',         # HUD、菜单、暂停商店、结算
    '11_main.js',       # 主循环、调试API
]

def build():
    """合并所有源文件并写入输出"""
    script_parts = []
    total_lines = 0
    
    for fname in SOURCE_FILES:
        fpath = os.path.join(SRC_DIR, fname)
        if not os.path.isfile(fpath):
            print(f'❌ 错误: 缺少源文件 src/{fname}', file=sys.stderr)
            sys.exit(1)
        
        with open(fpath, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # 确保每个文件末尾有换行
        if content and not content.endswith('\n'):
            content += '\n'
        
        lines = content.count('\n')
        total_lines += lines
        script_parts.append(f'/* --- src/{fname} ({lines} lines) --- */\n')
        script_parts.append(content)
        script_parts.append('\n')
    
    # 合并所有 JS
    full_script = ''.join(script_parts)
    
    # 生成最终 HTML
    html = HTML_TEMPLATE.replace('{{SCRIPT}}', full_script)
    
    # 写入输出文件
    with open(OUTPUT, 'w', encoding='utf-8') as f:
        f.write(html)
    
    # 验证括号平衡
    depth = 0
    for ch in full_script:
        if ch == '{': depth += 1
        elif ch == '}': depth -= 1
    if depth != 0:
        print(f'⚠️  警告: 括号不平衡! 深度 = {depth} (应为 0)', file=sys.stderr)
    
    size_kb = os.path.getsize(OUTPUT) / 1024
    print(f'✅ 构建完成: {OUTPUT}')
    print(f'   {len(SOURCE_FILES)} 个源文件 → {total_lines} 行 JS → {size_kb:.0f} KB')
    print(f'   括号深度: {depth} ({"✅ 平衡" if depth == 0 else "❌ 不平衡!"})')

if __name__ == '__main__':
    build()
