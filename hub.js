/* MAKER® Hub-and-Spoke Index Engine
   纯静态数据驱动：新增项目 / 游戏 / 图库 / 文章 / 播客只需往下方数组追加条目。 */
'use strict';

(function () {
  const HUB_WORKS = [
    {
      id: 'atelier-guzi',
      num: '01',
      title: 'ATELIER GUZI',
      subtitle: '高定谷子暗房品相鉴定工坊 · 3D 全息与流沙物理引擎',
      meta: '3D HOLOGRAPHIC CRAFT APP // INTERACTIVE PROTOTYPE',
      cat: 'visual',
      catLabel: '3D & VISUAL',
      featured: true,
      url: 'https://bestpfp.com/sites/atelier_guzi/',
      year: '2026.12',
      svg: 'crystal'
    },
    {
      id: 'vivid-vellum',
      num: '02',
      title: 'VIVID VELLUM',
      subtitle: '手绘过程记录与笔触回放画室',
      meta: 'VECTOR & BRUSH STUDIO',
      cat: 'visual',
      catLabel: '3D & VISUAL',
      url: 'https://bestpfp.com/sites/vivid-vellum/',
      year: '2026.11',
      svg: 'curve'
    },
    {
      id: 'road-rash-95',
      num: '03',
      title: 'ROAD RASH 95',
      subtitle: '复古 3D 公路飙车网页游戏复刻',
      meta: 'RETRO WEB GAME // 1995 ARCHIVE',
      cat: 'game',
      catLabel: 'GAMES',
      url: 'https://bestpfp.com/sites/road_rash_95/',
      year: '2026.11',
      svg: 'road'
    },
    {
      id: 'still-gallery',
      num: '04',
      title: 'STILL GALLERY · 壁纸图库',
      subtitle: '低噪点审美壁纸与视觉定格陈列室',
      meta: 'CURATED WALLPAPER ARCHIVE // FISH.01AI.FUN',
      cat: 'visual',
      catLabel: '3D & VISUAL',
      url: 'https://fish.bestpfp.com/',
      year: '2026.11',
      svg: 'frame'
    },
    {
      id: 'cangyuan-gubiao',
      num: '05',
      title: '苍原古表',
      subtitle: '交互式古表与动态时间视觉装置',
      meta: 'INTERACTIVE HOROLOGY // WEB CANVAS',
      cat: 'visual',
      catLabel: '3D & VISUAL',
      url: 'https://bestpfp.com/sites/cangyuan_gubiao/',
      year: '2026.12',
      svg: 'dial'
    },
    {
      id: 'sanxiao-hero',
      num: '06',
      title: 'SANXIAO HERO · 三消英雄',
      subtitle: '轻量 H5 策略三消小游戏',
      meta: 'HTML5 MATCH-3 PROTOTYPE',
      cat: 'game',
      catLabel: 'GAMES',
      url: 'https://bestpfp.com/sites/sanxiao-hero/',
      year: '2026.12',
      svg: 'grid'
    },
    {
      id: 'md-workbench',
      num: '07',
      title: 'MD WORKBENCH',
      subtitle: '图片转 Markdown 与排版工作台',
      meta: 'IMAGE-TO-MARKDOWN TOOL',
      cat: 'tool',
      catLabel: 'TOOLS',
      url: 'tools/md-workbench.html',
      year: '2026.11',
      svg: 'doc'
    },
    {
      id: 'article-extractor',
      num: '08',
      title: '文章提取 · EXTRACTOR',
      subtitle: '从长截图智能还原标题与正文结构',
      meta: 'OCR & ARTICLE STRUCTURING TOOL',
      cat: 'tool',
      catLabel: 'TOOLS',
      url: 'tools/article-extractor.html',
      year: '2026.11',
      svg: 'scan'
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
      year: '2026.12',
      svg: 'frame'
    },
    {
      id: 'wild-pixel-rush',
      num: '10',
      title: '荒野像素狂潮 · DEMO2GAME',
      subtitle: '四元素化学反应、动态远古祭坛悬赏与巨兽红条破招像素肉鸽',
      meta: 'PIXEL ROGUELIKE // DEMO2GAME 10-PILLAR OVERHAUL',
      cat: 'game',
      catLabel: 'GAMES',
      url: 'https://bestpfp.com/sites/wild-pixel-rush/',
      year: '2026.12',
      svg: 'grid'
    }
  ];

  const HUB_ESSAYS = [
    {
      id: 'essay-01',
      num: '01',
      title: '交互的建筑学：为什么高信噪比界面更耐看',
      date: 'DEC 08',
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
      num: '02',
      title: '在单文件 H5 里手搓 12mm 亚克力流沙光学',
      date: 'DEC 03',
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
      num: '03',
      title: '把个人网站当作长期演进的超媒体档案',
      date: 'NOV 28',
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

  if (!leadEl || !worksEl || !essayListEl) return;

  let activeCat = 'all';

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
          <span class="work-card-tag">${item.catLabel} ↗</span>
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
    const showEssays = cat === 'all' || cat === 'article';
    const showPodcast = cat === 'all' || cat === 'podcast';
    const filteredWorks = cat === 'all'
      ? HUB_WORKS
      : (cat === 'article' || cat === 'podcast')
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
