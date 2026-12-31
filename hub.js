/* MAKER® Hub-and-Spoke Index Engine
   纯静态数据驱动：新增项目 / 游戏 / 图库 / 文章 / 播客只需往下方数组追加条目。 */
'use strict';

(function () {
  const HUB_WORKS = [
    {
      id: 'wild-pixel',
      num: '00',
      title: '荒野像素狂潮 · WILD PIXEL RUSH',
      subtitle: '幸存者刷怪：走位、升级、每 5 波迎战首领的像素荒野生存战',
      meta: 'SURVIVOR ROGUELITE // PHASER HTML5',
      cat: 'game',
      catLabel: 'GAMES',
      featured: true,
      url: 'game/wild-pixel/',
      date: '2026-12-31',
      year: '2026-12-31',
      svg: 'grid'
    },
    {
      id: 'neon-table',
      num: '00',
      title: '霓虹牌桌 · NEON TABLE TACTICS',
      subtitle: '复古卡牌肉鸽：组牌、盲注、牌桌博弈',
      meta: 'CARD ROGUELIKE // PHASER HTML5',
      cat: 'game',
      catLabel: 'GAMES',
      featured: true,
      url: 'game/neon-table/',
      date: '2026-12-31',
      year: '2026-12-31',
      svg: 'grid'
    },
    {
      id: 'dew-farm',
      num: '00',
      title: '晨露小农庄 · DEW FARM',
      subtitle: '翻土播种浇水收获，12 种作物与任务告示板的像素农场',
      meta: 'PIXEL FARMING // PHASER HTML5',
      cat: 'game',
      catLabel: 'GAMES',
      featured: true,
      url: 'game/dew-farm/',
      date: '2026-12-31',
      year: '2026-12-31',
      svg: 'grid'
    },
    {
      id: 'pixel-summit',
      num: '00',
      title: '像素山顶大冒险 · PIXEL SUMMIT',
      subtitle: '青色兜帽小剑士登山顶，3 颗心与检查点重生的像素平台跳跃',
      meta: 'PLATFORMER // PHASER HTML5',
      cat: 'game',
      catLabel: 'GAMES',
      featured: true,
      url: 'game/pixel-summit/',
      date: '2026-12-31',
      year: '2026-12-31',
      svg: 'grid'
    },
    {
      id: 'tide-lighthouse',
      num: '00',
      title: '潮汐灯塔 · TIDELIGHT',
      subtitle: '旋转部署折光镜片引导圣光，守卫四座失落群岛击退噬光兽与深渊首领的光路塔防',
      meta: 'LIGHT-PATH TOWER DEFENSE // PHASER HTML5',
      cat: 'game',
      catLabel: 'GAMES',
      featured: true,
      url: 'game/tide-lighthouse/',
      date: '2026-12-31',
      year: '2026-12-31',
      svg: 'grid'
    },
    {
      id: 'yunling-archery-quest',
      num: '00',
      title: '三消英雄传 · 云岭守门',
      subtitle: '消除五色宝石充能英雄元素绝技，杀怪赚金币升级山门守军的三消技能塔防',
      meta: 'MATCH-3 HERO TOWER DEFENSE // HTML5',
      cat: 'game',
      catLabel: 'GAMES',
      featured: true,
      url: 'game/yunling-archery-quest/',
      date: '2026-12-31',
      year: '2026-12-31',
      svg: 'grid'
    },
    {
      id: 'macaron-snake-escape',
      num: '00',
      title: '蛇蛇大逃亡 · MACARON SNAKE ESCAPE',
      subtitle: '点击小蛇沿朝向滑出棋盘的 100% 可解谜题，奶油甜品屋主题与皮肤收集',
      meta: 'SLIDING SNAKE PUZZLE // PHASER HTML5',
      cat: 'game',
      catLabel: 'GAMES',
      featured: true,
      url: 'game/macaron-snake-escape/',
      date: '2026-12-31',
      year: '2026-12-31',
      svg: 'grid'
    },
    {
      id: 'works-before-after-lab',
      num: '00',
      title: '同提示词重制对比实验室 · BEFORE/AFTER LAB',
      subtitle: '线上历史原版 vs 同提示词零依赖新版实时分屏可玩对比 · 收录流光谷盒、暴力摩托 95、苍翠瀑谷',
      meta: 'BEFORE/AFTER PLAYABLE BENCHMARK // HTML5 CANVAS',
      cat: 'game',
      catLabel: 'GAMES',
      featured: true,
      url: 'game/works_before_after_lab.html',
      date: '2026-12-27',
      year: '2026-12-27',
      svg: 'grid'
    },
    {
      id: 'match3-motion-lab',
      num: '00',
      title: '三消动效与物理抛物线实验室 · MOTION LAB',
      subtitle: '迪士尼十二法则预备动作、挤压拉伸、邻格涟漪与物理抛物线交互参数调校台',
      meta: 'GAME FEEL MOTION LAB // INTERACTIVE HTML5',
      cat: 'game',
      catLabel: 'GAMES',
      url: 'game/match3_motion_lab.html',
      date: '2026-12-22',
      year: '2026-12-22',
      svg: 'grid'
    },
    {
      id: 'voice-h5-studio',
      num: '00',
      title: '语音交互演示工坊 · VOICE H5 STUDIO',
      subtitle: '一镜到底语音交互 H5 录屏工坊 · 内置 BestPFP 8 幕卡点转场与双态光球，支持导入任意本地/线上 H5 实时渲染',
      meta: 'STANDALONE WEB TOOL // LIVE H5 STAGE + VOICE ORB',
      cat: 'tool',
      catLabel: 'TOOLS',
      featured: true,
      url: 'https://bestpfp.com/sites/voice-h5-studio/',
      date: '2026-12-23',
      year: '2026-12-23',
      svg: 'grid'
    },
  {
      id: 'inkblade-duel',
      num: '00',
      title: '墨影双锋 · INKBLADE DUEL V5',
      subtitle: 'Demo2Game 十项全链路重制 · 金红双色弹反拼刀、破防墨斩处决、可斩墨竹×朱砂灼墨灯笼与枯笔飞白刀光',
      meta: 'MANGA LINEART ACTION // DEMO2GAME V5 HTML5',
      cat: 'game',
      catLabel: 'GAMES',
      featured: true,
      url: 'https://bestpfp.com/sites/inkblade-duel/',
      date: '2026-12-27',
      year: '2026-12-27',
      svg: 'grid'
    },
    {
      id: 'truescale-iphone-wallpaper-studio',
      num: '00',
      title: 'TRUESCALE IPHONE 壁纸挖孔工坊',
      subtitle: '1:1 毫米级 iPhone 全系坐标与 Air 下移灵动岛校准 · 智能吸色发光壁纸与多机型样机批量导出',
      meta: 'STANDALONE WEB TOOL // 10 MODELS + ZERO-CDN ZIP',
      cat: 'tool',
      catLabel: 'TOOLS',
      featured: true,
      url: 'https://bestpfp.com/sites/iphone-wallpaper-studio/',
      date: '2026-12-18',
      year: '2026-12-18',
      svg: 'grid'
    },
    {
      id: 'wild-pixel-rush',
      num: '01',
      title: '荒野像素狂潮 · DEMO2GAME',
      subtitle: '四元素化学反应、动态远古祭坛悬赏、巨兽红条破招与稳态防晕镜头像素肉鸽',
      meta: 'PIXEL ROGUELIKE // 331 KB ZERO-CDN HTML5',
      cat: 'game',
      catLabel: 'GAMES',
      featured: true,
      url: 'https://bestpfp.com/sites/wild-pixel-rush/',
      date: '2026-12-15',
      year: '2026-12-15',
      svg: 'grid'
    },
    {
      id: 'emerald-cascade',
      num: '02',
      title: '苍翠瀑谷：齿轮与炉火 · V15',
      subtitle: '蒸汽奇幻策略三消塔防 · Demo2Game 十维全链路重制版',
      meta: 'MATCH-3 TOWER DEFENSE // SELF-CONTAINED HTML5',
      cat: 'game',
      catLabel: 'GAMES',
      url: 'https://bestpfp.com/sites/emerald-cascade/',
      date: '2026-12-14',
      year: '2026-12-14',
      svg: 'dial'
    },
    {
      id: 'demo2game-skill',
      num: '03',
      title: 'DEMO2GAME · 开源游戏工作流',
      subtitle: '把 AI 玩具 Demo 锻造成可发布游戏的十维工程规范与蒙特卡洛仿真脚本库',
      meta: 'OPEN-SOURCE AGENT SKILL // GITHUB ZQINGDUT/DEMO2GAME',
      cat: 'tool',
      catLabel: 'TOOLS',
      url: 'https://github.com/zqingdut/Demo2Game',
      date: '2026-12-14',
      year: '2026-12-14',
      svg: 'doc'
    },
    {
      id: 'article-wild-pixel-rush',
      num: '04',
      title: '荒野像素狂潮 · Demo2Game 全链路重制复盘',
      subtitle: '从 21.7 MB 易白屏原型到 331 KB 秒开成品，含 5 张高清前后对比图',
      meta: 'ILLUSTRATED TECH POST // 2026-12-14',
      cat: 'article',
      catLabel: 'ARTICLES',
      url: 'articles/2026-12-14-wild-pixel-rush-demo2game.html',
      date: '2026-12-14',
      year: '2026-12-14',
      svg: 'doc'
    },
    {
      id: 'article-emerald-cascade',
      num: '05',
      title: '苍翠瀑谷 · 视觉、化学反应与手感重制复盘',
      subtitle: '手绘风格锚定、序列帧去抖、Boss 破招与蒙特卡洛数值实测记录',
      meta: 'ILLUSTRATED TECH POST // 2026-12-14',
      cat: 'article',
      catLabel: 'ARTICLES',
      url: 'articles/2026-12-14-emerald-cascade-demo2game.html',
      date: '2026-12-14',
      year: '2026-12-14',
      svg: 'doc'
    },
    {
      id: 'atelier-guzi',
      num: '06',
      title: 'ATELIER GUZI',
      subtitle: '高定谷子暗房品相鉴定工坊 · 3D 全息与流沙物理引擎',
      meta: '3D HOLOGRAPHIC CRAFT APP // INTERACTIVE PROTOTYPE',
      cat: 'visual',
      catLabel: '3D & VISUAL',
      url: 'https://bestpfp.com/sites/atelier_guzi/',
      date: '2026-12-08',
      year: '2026-12-08',
      svg: 'crystal'
    },
    {
      id: 'cangyuan-gubiao',
      num: '07',
      title: '苍原古表',
      subtitle: '交互式古表与动态时间视觉装置',
      meta: 'INTERACTIVE HOROLOGY // WEB CANVAS',
      cat: 'visual',
      catLabel: '3D & VISUAL',
      url: 'https://bestpfp.com/sites/cangyuan_gubiao/',
      date: '2026-12-06',
      year: '2026-12-06',
      svg: 'dial'
    },
    {
      id: 'sanxiao-hero',
      num: '08',
      title: 'SANXIAO HERO · 三消英雄',
      subtitle: '轻量 H5 策略三消小游戏',
      meta: 'HTML5 MATCH-3 PROTOTYPE',
      cat: 'game',
      catLabel: 'GAMES',
      url: 'https://bestpfp.com/sites/sanxiao-hero/',
      date: '2026-12-04',
      year: '2026-12-04',
      svg: 'grid'
    },
    {
      id: 'holo-parallax-card',
      num: '09',
      title: '9:16 2.5D 全息视差卡',
      subtitle: '四层景深视差卡片预览与 WebM/MP4 录制器',
      meta: 'THREE.JS 2.5D PARALLAX // GAME & INTERACTIVE',
      cat: 'game',
      catLabel: 'GAMES',
      url: 'game/9_16_2_5d.html',
      date: '2026-12-02',
      year: '2026-12-02',
      svg: 'frame'
    },
    {
      id: 'vivid-vellum',
      num: '10',
      title: 'VIVID VELLUM',
      subtitle: '手绘过程记录与笔触回放画室',
      meta: 'VECTOR & BRUSH STUDIO',
      cat: 'visual',
      catLabel: '3D & VISUAL',
      url: 'https://bestpfp.com/sites/vivid-vellum/',
      date: '2026-11-26',
      year: '2026-11-26',
      svg: 'curve'
    },
    {
      id: 'road-rash-95',
      num: '11',
      title: 'ROAD RASH 95',
      subtitle: '复古 3D 公路飙车网页游戏复刻',
      meta: 'RETRO WEB GAME // 1995 ARCHIVE',
      cat: 'game',
      catLabel: 'GAMES',
      url: 'https://bestpfp.com/sites/road_rash_95/',
      date: '2026-11-22',
      year: '2026-11-22',
      svg: 'road'
    },
    {
      id: 'still-gallery',
      num: '12',
      title: 'STILL GALLERY · 壁纸图库',
      subtitle: '低噪点审美壁纸与视觉定格陈列室',
      meta: 'CURATED WALLPAPER ARCHIVE // BESTPFP.COM',
      cat: 'visual',
      catLabel: '3D & VISUAL',
      url: 'https://fish.bestpfp.com/',
      date: '2026-11-18',
      year: '2026-11-18',
      svg: 'frame'
    },
    {
      id: 'md-workbench',
      num: '13',
      title: 'MD WORKBENCH',
      subtitle: '图片转 Markdown 与排版工作台',
      meta: 'IMAGE-TO-MARKDOWN TOOL',
      cat: 'tool',
      catLabel: 'TOOLS',
      url: 'tools/md-workbench.html',
      date: '2026-11-15',
      year: '2026-11-15',
      svg: 'doc'
    },
    {
      id: 'article-extractor',
      num: '14',
      title: '文章提取 · EXTRACTOR',
      subtitle: '从长截图智能还原标题与正文结构',
      meta: 'OCR & ARTICLE STRUCTURING TOOL',
      cat: 'tool',
      catLabel: 'TOOLS',
      url: 'tools/article-extractor.html',
      date: '2026-11-12',
      year: '2026-11-12',
      svg: 'scan'
    }
  ];

  const HUB_ESSAYS = [
    {
      id: 'essay-wpr-demo2game',
      num: '01',
      title: '荒野像素狂潮 · Demo2Game 十维全链路重制复盘',
      date: '2026-12-14',
      read: '8 MIN READ',
      summary: '把 21.7 MB 易白屏的 Phaser 4 原型打磨成 331 KB 零外链成品：手绘 12 枚像素图标、足部锚定去抖、四元素化学反应、动态悬赏与 Boss 红条破招全记录。',
      paragraphs: [
        '很多人做完一个 H5 小游戏原型，跑通了基础移动和自动射击，就以为大功告成了。但真正丢给玩家试玩，往往撑不过两分钟。',
        '这次用开源技能 Demo2Game 对《荒野像素狂潮》做了全链路重制：12 枚手绘 16-bit 像素图标替代扁平弹窗，21.7 MB 资源压至 129 KB，蒙特卡洛 300 轮仿真校准六波次难度墙，并补齐四元素化学反应、远古祭坛悬赏与 Boss 蓄力打断。',
        '点击下方「查看全文 ↗」可阅读含 5 张高清前后对比图的完整图文页面。'
      ],
      url: 'articles/2026-12-14-wild-pixel-rush-demo2game.html'
    },
    {
      id: 'essay-ec-demo2game',
      num: '02',
      title: '苍翠瀑谷：齿轮与炉火 · 策略三消塔防重制实录',
      date: '2026-12-14',
      read: '6 MIN READ',
      summary: '记录如何用 Demo2Game 工作流重构三消塔防的视觉质感、精灵图切分、元素联动与 Boss 战术墙体验，附 4 张高清前后对比图。',
      paragraphs: [
        '把原版扁平三消塔防原型升级至 V15 独立单文件成品，重点解决了新手引导冗余、美术风格割裂与 Boss 战缺乏交互破招的问题。',
        '点击下方「查看全文 ↗」可查看完整对比图文与数值报告。'
      ],
      url: 'articles/2026-12-14-emerald-cascade-demo2game.html'
    },
    {
      id: 'essay-01',
      num: '03',
      title: '交互的建筑学：为什么高信噪比界面更耐看',
      date: '2026-12-08',
      read: '5 MIN READ',
      summary: '从视觉皮层的处理流畅度出发，拆解如何通过 75% 留白、1px 发丝秩序与克制的单点焦色消除数字疲劳。',
      paragraphs: [
        '我们在刷网页或做个人作品集时，最容易陷入的误区是把所有信息用同等权重铺满屏幕。视觉神经系统在面对过多高对比边框和霓虹渐变时，会迅速触发重复抑制，也就是俗称的“审美疲劳”。',
        '好的个人主页更像一座安静的策展陈列馆：首屏只放一个最具记忆点的锚点，其余作品以统一的编号与留白秩序排布在第二屏。当宏观结构的解码成本降到最低，微观处的纸张颗粒、光学折光和弹簧阻尼才真正能被看见。',
        '这也是 bestpfp.com 采用「主站策展台 + 卫星微应用」架构的原因——让主站保持极简与恒定，把实验性留给每一个独立的 `/sites/` 作品。'
      ],
      url: 'https://github.com/zqingdut'
    },
    {
      id: 'essay-02',
      num: '04',
      title: '在单文件 H5 里手搓 12mm 亚克力流沙光学',
      date: '2026-12-03',
      read: '7 MIN READ',
      summary: '记录 ATELIER GUZI 从薄膜干涉着色器、IOR 景深视差到 WebAudio 物理声学合成的工程实践。',
      paragraphs: [
        '想在移动端浏览器里做出真实“谷子”的质感，核心不在于堆多边形，而在于还原光线穿过 12mm 厚亚克力时的折射视差、云母微粒的法线翻转，以及浅色底纸防过曝的能量守恒。',
        '通过端侧 Canvas 实时解算人物保护通道与烫金高光掩码，再加上一层阻尼弹簧驱动的油面惯性晃动，即便不依赖任何后端服务，也能让用户上传的任意壁纸立刻拥有实物把玩的触感。'
      ],
      url: 'https://bestpfp.com/sites/atelier_guzi/'
    },
    {
      id: 'essay-03',
      num: '05',
      title: '把个人网站当作长期演进的超媒体档案',
      date: '2026-11-28',
      read: '4 MIN READ',
      summary: '拒绝平台算法裹挟，用零依赖静态站点 + 自动化部署工作流沉淀游戏、图库、工具与声音记录。',
      paragraphs: [
        '社交媒体适合分发，但不适合沉淀。把所有实验性质的 H5 游戏、小工具、壁纸图库、深度长文和播客都收束到自己的域名下，每一条记录都拥有稳定的编号与长期可访问的地址。',
        '未来无论是继续用纯静态 JSON 驱动，还是平滑接入 Markdown / Astro 生成文章与播客 RSS，这套档案索引骨架都能无缝承接。'
      ],
      url: 'https://github.com/zqingdut/Maker'
    }
  ];

  const HUB_PODCASTS = [
    { ep: 'EP.04', title: '从图形渲染到独立创作者的下半场', durationSec: 754, freq: 220 },
    { ep: 'EP.03', title: '为什么我开始用 AI Agent 搭自己的工具链', durationSec: 912, freq: 196 },
    { ep: 'EP.02', title: '做一款让人停下来的 H5 视觉玩具', durationSec: 648, freq: 246.94 },
    { ep: 'EP.01', title: '重构下半场 · 发刊词与创作笔记', durationSec: 505, freq: 174.61 }
  ];

  function schematicSVG(type) {
    if (type === 'crystal') {
      return `<svg viewBox="0 0 360 190" fill="none" class="card-svg dark-svg" aria-hidden="true">
        <g stroke="rgba(255,255,255,0.12)" stroke-width="0.8">
          <path d="M180 28 L312 104 L180 180 L48 104 Z"/>
          <path d="M180 46 L282 104 L180 162 L78 104 Z"/>
          <line x1="180" y1="16" x2="180" y2="178"/>
          <line x1="86" y1="154" x2="274" y2="54"/>
          <line x1="86" y1="54" x2="274" y2="154"/>
        </g>
        <g stroke="rgba(232,213,181,0.72)" stroke-width="1.1">
          <polygon points="180,42 224,68 224,120 180,146 136,120 136,68"/>
          <polygon points="180,58 210,76 210,112 180,130 150,112 150,76" stroke-opacity="0.45"/>
          <line x1="180" y1="42" x2="180" y2="146" stroke-opacity="0.4"/>
          <line x1="136" y1="68" x2="224" y2="120" stroke-opacity="0.35"/>
          <line x1="224" y1="68" x2="136" y2="120" stroke-opacity="0.35"/>
        </g>
        <circle cx="180" cy="42" r="2.5" fill="#e8d5b5"/>
        <circle cx="224" cy="120" r="2" fill="#C84B31"/>
      </svg>`;
    }
    if (type === 'curve') {
      return `<svg viewBox="0 0 220 92" fill="none" class="card-svg" aria-hidden="true">
        <path d="M10 16 H210 M10 46 H210 M10 76 H210 M60 8 V84 M110 8 V84 M160 8 V84" stroke="rgba(17,17,17,0.09)" stroke-width="0.8"/>
        <path d="M12 72 C52 72, 66 18, 114 42 C156 64, 174 26, 208 18" stroke="#141414" stroke-width="1.5"/>
        <line x1="64" y1="22" x2="164" y2="56" stroke="rgba(17,17,17,0.35)" stroke-dasharray="2 3"/>
        <circle cx="114" cy="42" r="3.2" fill="#141414"/>
        <circle cx="164" cy="56" r="2.6" fill="#C84B31"/>
      </svg>`;
    }
    if (type === 'road') {
      return `<svg viewBox="0 0 220 92" fill="none" class="card-svg" aria-hidden="true">
        <line x1="8" y1="34" x2="212" y2="34" stroke="rgba(17,17,17,0.22)" stroke-width="1"/>
        <path d="M96 34 L28 86 M124 34 L192 86" stroke="#141414" stroke-width="1.3"/>
        <line x1="110" y1="36" x2="110" y2="86" stroke="#141414" stroke-width="1.2" stroke-dasharray="4 5"/>
        <rect x="94" y="64" width="32" height="14" rx="3" stroke="#141414" stroke-width="1.2" fill="#F2F1EE"/>
        <circle cx="110" cy="34" r="2.5" fill="#C84B31"/>
      </svg>`;
    }
    if (type === 'frame') {
      return `<svg viewBox="0 0 220 92" fill="none" class="card-svg" aria-hidden="true">
        <rect x="24" y="14" width="76" height="64" stroke="#141414" stroke-width="1.1"/>
        <rect x="114" y="14" width="82" height="36" stroke="rgba(17,17,17,0.45)" stroke-width="1"/>
        <rect x="114" y="58" width="82" height="20" stroke="rgba(17,17,17,0.25)" stroke-width="1" stroke-dasharray="3 3"/>
        <circle cx="62" cy="46" r="14" stroke="#141414" stroke-width="1"/>
        <circle cx="186" cy="24" r="2.4" fill="#C84B31"/>
      </svg>`;
    }
    if (type === 'dial') {
      return `<svg viewBox="0 0 220 92" fill="none" class="card-svg" aria-hidden="true">
        <circle cx="110" cy="46" r="32" stroke="#141414" stroke-width="1.1"/>
        <circle cx="110" cy="46" r="22" stroke="rgba(17,17,17,0.3)" stroke-dasharray="2 4"/>
        <line x1="110" y1="46" x2="110" y2="24" stroke="#141414" stroke-width="1.4"/>
        <line x1="110" y1="46" x2="128" y2="54" stroke="#C84B31" stroke-width="1.4"/>
        <circle cx="110" cy="46" r="2.6" fill="#141414"/>
      </svg>`;
    }
    if (type === 'grid') {
      return `<svg viewBox="0 0 220 92" fill="none" class="card-svg" aria-hidden="true">
        <g stroke="#141414" stroke-width="1">
          <rect x="64" y="14" width="24" height="24" rx="4"/>
          <rect x="98" y="14" width="24" height="24" rx="4" fill="#141414"/>
          <rect x="132" y="14" width="24" height="24" rx="4"/>
          <rect x="64" y="48" width="24" height="24" rx="4"/>
          <rect x="98" y="48" width="24" height="24" rx="4" stroke="#C84B31"/>
          <rect x="132" y="48" width="24" height="24" rx="4" stroke-dasharray="3 2"/>
        </g>
      </svg>`;
    }
    return `<svg viewBox="0 0 220 92" fill="none" class="card-svg" aria-hidden="true">
      <rect x="36" y="14" width="148" height="64" rx="3" stroke="#141414" stroke-width="1.1"/>
      <line x1="52" y1="32" x2="126" y2="32" stroke="#141414" stroke-width="1.5"/>
      <line x1="52" y1="48" x2="168" y2="48" stroke="rgba(17,17,17,0.35)" stroke-width="1"/>
      <line x1="52" y1="60" x2="148" y2="60" stroke="rgba(17,17,17,0.35)" stroke-width="1"/>
      <circle cx="164" cy="32" r="2.6" fill="#C84B31"/>
    </svg>`;
  }

  const leadEl = document.getElementById('hubLead');
  const worksEl = document.getElementById('hubWorks');
  const essayListEl = document.getElementById('essayList');
  const essaysBlockEl = document.getElementById('essaysBlock');
  const podcastEl = document.getElementById('podcastPlayer');
  const tabsEl = document.getElementById('hubTabs');
  const countEl = document.getElementById('hubCount');
  const gridEl = document.getElementById('hubGrid');
  const dateViewEl = document.getElementById('hubDateView');

  if (!leadEl || !worksEl || !essayListEl) return;

  let activeCat = 'all';
  let activeDateFilter = 'all';

  function renderDateArchive(selectedDate) {
    if (!dateViewEl) return;
    activeDateFilter = selectedDate || 'all';
    const allItems = HUB_WORKS.map((w) => ({
      date: w.date || w.year || '2026-12-01',
      title: w.title,
      subtitle: w.subtitle,
      cat: w.cat,
      catLabel: w.catLabel,
      url: w.url
    }));
    // Include essays that are not already represented in HUB_WORKS by URL
    const existingUrls = new Set(allItems.map((i) => i.url));
    HUB_ESSAYS.forEach((e) => {
      if (!existingUrls.has(e.url)) {
        allItems.push({
          date: e.date || '2026-11-28',
          title: e.title,
          subtitle: e.summary,
          cat: 'article',
          catLabel: 'ESSAYS',
          url: e.url
        });
      }
    });
    allItems.sort((a, b) => b.date.localeCompare(a.date));
    const uniqueDates = Array.from(new Set(allItems.map((i) => i.date)));
    const visible = activeDateFilter === 'all'
      ? allItems
      : allItems.filter((i) => i.date === activeDateFilter);

    const pillsHtml = [
      `<button class="date-pill${activeDateFilter === 'all' ? ' active' : ''}" data-date="all" type="button">ALL DATES (${allItems.length})</button>`,
      ...uniqueDates.map((d) => `<button class="date-pill${activeDateFilter === d ? ' active' : ''}" data-date="${d}" type="button">${d}</button>`)
    ].join('');

    const grouped = new Map();
    visible.forEach((item) => {
      if (!grouped.has(item.date)) grouped.set(item.date, []);
      grouped.get(item.date).push(item);
    });

    const groupsHtml = Array.from(grouped.entries()).map(([day, items]) => {
      const rows = items.map((it) => {
        const ext = isExternal(it.url) ? ' target="_blank" rel="noopener"' : '';
        return `
          <a class="date-item-row" href="${it.url}"${ext}>
            <span class="date-item-cat cat-${it.cat}">${it.catLabel}</span>
            <div>
              <div class="date-item-title">${it.title}</div>
              <div class="date-item-sub">${it.subtitle}</div>
            </div>
            <span class="date-item-arrow">OPEN ↗</span>
          </a>
        `;
      }).join('');
      return `
        <div class="date-group">
          <div class="date-group-head">
            <span class="date-group-day">${day}</span>
            <span class="date-group-cnt">${String(items.length).padStart(2, '0')} ITEMS</span>
          </div>
          <div class="date-item-list">${rows}</div>
        </div>
      `;
    }).join('');

    dateViewEl.innerHTML = `<div class="date-filter-bar">${pillsHtml}</div>${groupsHtml}`;
    countEl.textContent = `${String(visible.length).padStart(2, '0')} ITEMS · ${String(uniqueDates.length).padStart(2, '0')} DATES`;
  }

  if (dateViewEl) {
    dateViewEl.addEventListener('click', (e) => {
      const pill = e.target.closest('.date-pill');
      if (!pill) return;
      renderDateArchive(pill.dataset.date || 'all');
    });
  }

  function isExternal(url) {
    return /^https?:\/\//i.test(url);
  }

  function renderLeadCard(item) {
    const ext = isExternal(item.url) ? ' target="_blank" rel="noopener"' : '';
    return `
      <div class="work-kicker"><span>${item.num} · ${item.title}</span><span class="work-year">${item.year}</span></div>
      <a class="lead-card" href="${item.url}"${ext}>
        <div class="lead-canvas">${schematicSVG(item.svg)}</div>
        <div class="lead-meta">
          <div class="lead-title">${item.num} · ${item.title} — ${item.subtitle}</div>
          <div class="lead-sub">${item.meta} <span class="lead-arrow">↗</span></div>
        </div>
      </a>
    `;
  }

  function renderWorkCard(item) {
    const ext = isExternal(item.url) ? ' target="_blank" rel="noopener"' : '';
    return `
      <a class="work-card" href="${item.url}"${ext}>
        <div class="work-card-head">
          <span class="work-card-title">${item.num} · ${item.title}</span>
          <span class="work-card-tag">${item.date || item.year} · ${item.catLabel} ↗</span>
        </div>
        <div class="work-card-body">
          <div class="work-card-copy">
            <div class="work-card-sub">${item.subtitle}</div>
            <div class="work-card-meta">${item.meta}</div>
          </div>
          <div class="work-card-art">${schematicSVG(item.svg)}</div>
        </div>
      </a>
    `;
  }

  function renderEssays() {
    essayListEl.innerHTML = HUB_ESSAYS.map((e) => `
      <button class="essay-row" type="button" data-essay="${e.id}">
        <div class="essay-row-top">
          <span class="essay-title">${e.num} · ${e.title}</span>
          <span class="essay-date">${e.date} · ${e.read}</span>
        </div>
        <div class="essay-summary">${e.summary}</div>
      </button>
    `).join('');
  }

  function renderHub(cat) {
    activeCat = cat;
    if (cat === 'date' && dateViewEl) {
      gridEl.style.display = 'none';
      dateViewEl.style.display = 'block';
      renderDateArchive(activeDateFilter);
      return;
    }
    if (dateViewEl) dateViewEl.style.display = 'none';
    gridEl.style.display = '';
    const showEssays = cat === 'all' || cat === 'article';
    const showPodcast = cat === 'all' || cat === 'podcast';
    const filteredWorks = cat === 'all'
      ? HUB_WORKS
      : cat === 'podcast'
        ? []
        : HUB_WORKS.filter((w) => w.cat === cat);

    gridEl.classList.toggle('single-focus', cat === 'article' || cat === 'podcast');

    if (filteredWorks.length > 0) {
      const lead = filteredWorks[0];
      const rest = filteredWorks.slice(1);
      leadEl.style.display = '';
      leadEl.innerHTML = renderLeadCard(lead);
      worksEl.style.display = rest.length > 0 ? '' : 'none';
      worksEl.innerHTML = rest.map(renderWorkCard).join('');
    } else {
      leadEl.style.display = 'none';
      worksEl.style.display = 'none';
    }

    essaysBlockEl.style.display = showEssays ? '' : 'none';
    podcastEl.style.display = showPodcast ? '' : 'none';

    const wStr = String(filteredWorks.length).padStart(2, '0');
    const eStr = String(showEssays ? HUB_ESSAYS.length : 0).padStart(2, '0');
    countEl.textContent = cat === 'podcast'
      ? `${String(HUB_PODCASTS.length).padStart(2, '0')} EPISODES`
      : `${wStr} WORKS · ${eStr} ESSAYS`;
  }

  tabsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.hub-tab');
    if (!btn) return;
    tabsEl.querySelectorAll('.hub-tab').forEach((t) => {
      const on = t === btn;
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    renderHub(btn.dataset.cat || 'all');
  });

  // 文章阅读抽屉
  const readerBackdrop = document.getElementById('readerBackdrop');
  const readerMeta = document.getElementById('readerMeta');
  const readerTitle = document.getElementById('readerTitle');
  const readerBody = document.getElementById('readerBody');
  const readerExt = document.getElementById('readerExt');
  const readerClose = document.getElementById('readerClose');

  function openEssay(id) {
    const item = HUB_ESSAYS.find((e) => e.id === id);
    if (!item) return;
    readerMeta.textContent = `ESSAY ${item.num} · ${item.date} · ${item.read}`;
    readerTitle.textContent = item.title;
    readerBody.innerHTML = item.paragraphs.map((p) => `<p>${p}</p>`).join('');
    readerExt.href = item.url;
    readerBackdrop.classList.add('open');
    readerBackdrop.setAttribute('aria-hidden', 'false');
  }

  function closeEssay() {
    readerBackdrop.classList.remove('open');
    readerBackdrop.setAttribute('aria-hidden', 'true');
  }

  essayListEl.addEventListener('click', (e) => {
    const row = e.target.closest('.essay-row');
    if (row) openEssay(row.dataset.essay);
  });
  readerClose.addEventListener('click', closeEssay);
  readerBackdrop.addEventListener('click', (e) => {
    if (e.target === readerBackdrop) closeEssay();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && readerBackdrop.classList.contains('open')) closeEssay();
  });

  // 热敏小票式迷你播客播放器（内置柔和 WebAudio 环境演示音，后续可直接替换真实 MP3/M4A）
  const podEpEl = document.getElementById('podEp');
  const podTimeEl = document.getElementById('podTime');
  const podTitleEl = document.getElementById('podTitle');
  const podWaveEl = document.getElementById('podWave');
  const podPlayBtn = document.getElementById('podPlay');
  const podPrevBtn = document.getElementById('podPrev');
  const podNextBtn = document.getElementById('podNext');
  const podDotEl = document.getElementById('podDot');

  const BAR_COUNT = 34;
  const waveHeights = Array.from({ length: BAR_COUNT }, (_, i) =>
    22 + Math.round((Math.sin(i * 0.72) * 0.5 + 0.5) * 52 + ((i * 19) % 24))
  );
  podWaveEl.innerHTML = waveHeights.map((h) => `<i style="height:${h}%"></i>`).join('');
  const waveBars = Array.from(podWaveEl.querySelectorAll('i'));

  let podIdx = 0;
  let podPlaying = false;
  let podProgress = 0.28;
  let podTimer = null;
  let audioCtx = null;
  let oscNode = null;
  let gainNode = null;

  function fmtTime(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(Math.floor(sec % 60)).padStart(2, '0');
    return `${m}:${s}`;
  }

  function updatePodUI() {
    const ep = HUB_PODCASTS[podIdx];
    podEpEl.textContent = ep.ep;
    podTitleEl.textContent = ep.title;
    podTimeEl.textContent = `${fmtTime(ep.durationSec * podProgress)} / ${fmtTime(ep.durationSec)}`;
    podPlayBtn.textContent = podPlaying ? '❚❚' : '▶';
    podDotEl.classList.toggle('live', podPlaying);
    const activeBars = Math.round(podProgress * BAR_COUNT);
    waveBars.forEach((b, idx) => b.classList.toggle('played', idx < activeBars));
    podWaveEl.setAttribute('aria-valuenow', String(Math.round(podProgress * 100)));
  }

  function stopAmbient() {
    if (gainNode && audioCtx) {
      gainNode.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.06);
    }
    if (oscNode) {
      try { oscNode.stop(audioCtx.currentTime + 0.12); } catch (_) {}
      oscNode = null;
    }
  }

  function startAmbient(freq) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      stopAmbient();
      oscNode = audioCtx.createOscillator();
      const filter = audioCtx.createBiquadFilter();
      gainNode = audioCtx.createGain();
      oscNode.type = 'sine';
      oscNode.frequency.setValueAtTime(freq, audioCtx.currentTime);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520, audioCtx.currentTime);
      gainNode.gain.setValueAtTime(0.0001, audioCtx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.025, audioCtx.currentTime + 0.25);
      oscNode.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscNode.start();
    } catch (_) {}
  }

  function setPlaying(on) {
    podPlaying = on;
    clearInterval(podTimer);
    if (on) {
      startAmbient(HUB_PODCASTS[podIdx].freq);
      podTimer = setInterval(() => {
        podProgress += 1 / HUB_PODCASTS[podIdx].durationSec;
        if (podProgress >= 1) {
          podProgress = 0;
          podIdx = (podIdx + 1) % HUB_PODCASTS.length;
          startAmbient(HUB_PODCASTS[podIdx].freq);
        }
        updatePodUI();
      }, 1000);
    } else {
      stopAmbient();
    }
    updatePodUI();
  }

  podPlayBtn.addEventListener('click', () => setPlaying(!podPlaying));
  podPrevBtn.addEventListener('click', () => {
    podIdx = (podIdx - 1 + HUB_PODCASTS.length) % HUB_PODCASTS.length;
    podProgress = 0.12;
    if (podPlaying) startAmbient(HUB_PODCASTS[podIdx].freq);
    updatePodUI();
  });
  podNextBtn.addEventListener('click', () => {
    podIdx = (podIdx + 1) % HUB_PODCASTS.length;
    podProgress = 0.12;
    if (podPlaying) startAmbient(HUB_PODCASTS[podIdx].freq);
    updatePodUI();
  });
  podWaveEl.addEventListener('click', (e) => {
    const rect = podWaveEl.getBoundingClientRect();
    podProgress = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    updatePodUI();
  });

  renderEssays();
  renderHub('all');
  updatePodUI();
})();
