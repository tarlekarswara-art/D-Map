/**
 * D MAP — Serve the Neighbourhood
 * Educational DSA Game demonstrating a Priority Queue implemented with a Binary Min-Heap.
 */

// ==================== BINARY MIN-HEAP (PRIORITY QUEUE) ====================

class MinHeap {
  constructor() {
    this._heap = [];
  }

  /**
   * Deterministic comparator: smaller distance = higher priority.
   * Ties are broken by numeric house ID.
   */
  _compare(a, b) {
    if (a.priority !== b.priority) {
      return a.priority - b.priority;
    }
    return a.idNum - b.idNum;
  }

  insert(element) {
    this._heap.push(element);
    this.heapifyUp(this._heap.length - 1);
  }

  extractMin() {
    if (this.isEmpty()) return null;
    const min = this._heap[0];
    const last = this._heap.pop();
    if (this._heap.length > 0) {
      this._heap[0] = last;
      this.heapifyDown(0);
    }
    return min;
  }

  peek() {
    return this.isEmpty() ? null : this._heap[0];
  }

  isEmpty() {
    return this._heap.length === 0;
  }

  size() {
    return this._heap.length;
  }

  getItems() {
    return this._heap.slice();
  }

  heapifyUp(index = this._heap.length - 1) {
    let idx = index;
    while (idx > 0) {
      const parentIdx = Math.floor((idx - 1) / 2);
      if (this._compare(this._heap[idx], this._heap[parentIdx]) < 0) {
        [this._heap[idx], this._heap[parentIdx]] = [this._heap[parentIdx], this._heap[idx]];
        idx = parentIdx;
      } else {
        break;
      }
    }
  }

  heapifyDown(index = 0) {
    let idx = index;
    const len = this._heap.length;
    while (true) {
      const left = 2 * idx + 1;
      const right = 2 * idx + 2;
      let smallest = idx;

      if (left < len && this._compare(this._heap[left], this._heap[smallest]) < 0) {
        smallest = left;
      }
      if (right < len && this._compare(this._heap[right], this._heap[smallest]) < 0) {
        smallest = right;
      }
      if (smallest !== idx) {
        [this._heap[idx], this._heap[smallest]] = [this._heap[smallest], this._heap[idx]];
        idx = smallest;
      } else {
        break;
      }
    }
  }
}

// ==================== MAP CONSTANTS & HELPERS ====================

const MAP_W = 620;
const MAP_H = 420;
const MAIN_HOME = { x: 86, y: 142 };
const POND = { cx: 520, cy: 344, rx: 64, ry: 36 };
const ROAD_H = { y1: 196, y2: 230 };
const ROAD_V = { x1: 298, x2: 332 };

const ROOF_COLORS = ['#8b5cf6', '#3b82f6', '#ef4444', '#10b981', '#ec4899'];

const SCENIC_TREES = [
  { x: 34, y: 44 },
  { x: 266, y: 42 },
  { x: 576, y: 48 },
  { x: 40, y: 368 },
  { x: 262, y: 374 },
  { x: 368, y: 370 },
];

function calculateDistance(x1, y1, x2, y2) {
  return Math.round(Math.sqrt(Math.pow(x1 - x2, 2) + Math.pow(y1 - y2, 2)));
}

function isPointValidForHouse(x, y, existingHouses) {
  // Inside map margins
  if (x < 56 || x > MAP_W - 56 || y < 56 || y > MAP_H - 54) return false;
  // Clear of MY HOME
  if (Math.hypot(x - MAIN_HOME.x, y - MAIN_HOME.y) < 92) return false;
  // Clear of horizontal & vertical roads
  if (y > ROAD_H.y1 - 34 && y < ROAD_H.y2 + 34) return false;
  if (x > ROAD_V.x1 - 34 && x < ROAD_V.x2 + 34) return false;
  // Clear of water pond
  const pondDx = (x - POND.cx) / (POND.rx + 36);
  const pondDy = (y - POND.cy) / (POND.ry + 36);
  if (pondDx * pondDx + pondDy * pondDy < 1) return false;
  // Clear of scenic trees
  for (const t of SCENIC_TREES) {
    if (Math.hypot(x - t.x, y - t.y) < 42) return false;
  }
  // Clear of other houses
  for (const h of existingHouses) {
    if (Math.hypot(x - h.x, y - h.y) < 76) return false;
  }
  return true;
}

function generateResidentHouses(count) {
  const houses = [];
  for (let i = 1; i <= count; i++) {
    let placed = false;
    for (let attempt = 0; attempt < 400; attempt++) {
      const x = 60 + Math.floor(Math.random() * (MAP_W - 120));
      const y = 60 + Math.floor(Math.random() * (MAP_H - 120));
      if (isPointValidForHouse(x, y, houses)) {
        const dist = calculateDistance(x, y, MAIN_HOME.x, MAIN_HOME.y);
        houses.push({
          id: `H${i}`,
          idNum: i,
          x,
          y,
          distance: dist,
          priority: dist,
          served: false,
          serviceType: null,
          roofColor: ROOF_COLORS[(i - 1) % ROOF_COLORS.length],
        });
        placed = true;
        break;
      }
    }

    // Deterministic fallback grid scan if random placement gets crowded
    if (!placed) {
      outer: for (let gy = 64; gy <= MAP_H - 64; gy += 24) {
        for (let gx = 64; gx <= MAP_W - 64; gx += 24) {
          if (isPointValidForHouse(gx, gy, houses)) {
            const dist = calculateDistance(gx, gy, MAIN_HOME.x, MAIN_HOME.y);
            houses.push({
              id: `H${i}`,
              idNum: i,
              x: gx,
              y: gy,
              distance: dist,
              priority: dist,
              served: false,
              serviceType: null,
              roofColor: ROOF_COLORS[(i - 1) % ROOF_COLORS.length],
            });
            break outer;
          }
        }
      }
    }
  }
  return houses;
}

// ==================== GAME CONTROLLER ====================

(() => {
  // Screens & Modals
  const homeScreen = document.getElementById('home-screen');
  const howtoScreen = document.getElementById('howto-screen');
  const gameScreen = document.getElementById('game-screen');
  const residentModal = document.getElementById('resident-modal');
  const winOverlay = document.getElementById('win-overlay');
  const gameoverOverlay = document.getElementById('gameover-overlay');

  // Navigation & Prompt Elements
  const btnPlay = document.getElementById('btn-play');
  const btnHowToPlay = document.getElementById('btn-how-to-play');
  const btnHowtoHome = document.getElementById('btn-howto-home');
  const btnHowtoPlay = document.getElementById('btn-howto-play');
  const btnHome = document.getElementById('btn-home');
  const btnNewGame = document.getElementById('btn-new-game');

  const residentForm = document.getElementById('resident-form');
  const residentInput = document.getElementById('resident-input');
  const residentError = document.getElementById('resident-error');
  const btnPromptCancel = document.getElementById('btn-prompt-cancel');

  const btnWinAgain = document.getElementById('btn-win-again');
  const btnWinMenu = document.getElementById('btn-win-menu');
  const btnLoseAgain = document.getElementById('btn-lose-again');
  const btnLoseMenu = document.getElementById('btn-lose-menu');

  // Service Buttons
  const svcButtons = document.querySelectorAll('.svc-btn');
  const selectedServiceLabel = document.getElementById('selected-service-label');

  // Status & Progress Elements
  const mapSvg = document.getElementById('neighbourhood-map');
  const statusBanner = document.getElementById('status-banner');
  const statTotal = document.getElementById('stat-total');
  const statServed = document.getElementById('stat-served');
  const statRemaining = document.getElementById('stat-remaining');
  const progressFill = document.getElementById('progress-fill');
  const nextHouseIdEl = document.getElementById('next-house-id');
  const nextHouseDistEl = document.getElementById('next-house-dist');

  // Heap Visualization Elements
  const heapTreeSvg = document.getElementById('heap-tree-svg');
  const heapSortedList = document.getElementById('heap-sorted-list');

  // Result Modal Elements
  const winTotalEl = document.getElementById('win-total');
  const winServedEl = document.getElementById('win-served');
  const winOrderList = document.getElementById('win-order-list');

  const loseDetailEl = document.getElementById('lose-detail');
  const losePickedEl = document.getElementById('lose-picked');
  const loseExpectedEl = document.getElementById('lose-expected');
  const loseRemainingEl = document.getElementById('lose-remaining');
  const loseOrderList = document.getElementById('lose-order-list');

  // Game State
  let priorityQueue = new MinHeap();
  let houses = [];
  let correctOrder = [];
  let servedHistory = [];
  let selectedService = 'Electricity';
  let isGameOver = false;
  let lastServedId = null;

  // ==================== NAVIGATION ====================
  function showScreen(target) {
    homeScreen.hidden = target !== 'home';
    howtoScreen.hidden = target !== 'howto';
    gameScreen.hidden = target !== 'game';
  }

  function openResidentPrompt() {
    residentError.hidden = true;
    residentModal.hidden = false;
    residentInput.focus();
  }

  function startNewGame(residentCount) {
    priorityQueue = new MinHeap();
    houses = generateResidentHouses(residentCount);
    houses.forEach((h) => priorityQueue.insert(h));

    // Pre-compute full correct order for end-of-game summary using a temporary heap
    const tempHeap = new MinHeap();
    houses.forEach((h) => tempHeap.insert(h));
    correctOrder = [];
    while (!tempHeap.isEmpty()) {
      correctOrder.push(tempHeap.extractMin());
    }

    servedHistory = [];
    isGameOver = false;
    lastServedId = null;

    winOverlay.hidden = true;
    gameoverOverlay.hidden = true;
    residentModal.hidden = true;

    showScreen('game');
    setStatus(`Generated ${residentCount} residents. Choose a service and click the nearest home!`, 'info');
    renderAll();
  }

  function setStatus(msg, type = 'info') {
    statusBanner.textContent = msg;
    statusBanner.className = 'status-banner';
    if (type === 'success') statusBanner.classList.add('status-banner--success');
    if (type === 'error') statusBanner.classList.add('status-banner--error');
  }

  // ==================== SERVICE SELECTION ====================
  function selectService(serviceName) {
    selectedService = serviceName;
    svcButtons.forEach((btn) => {
      btn.classList.toggle('svc-btn--active', btn.dataset.service === serviceName);
    });
    selectedServiceLabel.innerHTML = `Selected Service: <strong>${serviceName}</strong>`;
  }

  // ==================== HOUSE CLICK HANDLER ====================
  function handleHouseClick(houseId) {
    if (isGameOver) return;

    const clickedHouse = houses.find((h) => h.id === houseId);
    if (!clickedHouse || clickedHouse.served) return;

    const nearestHouse = priorityQueue.peek();
    if (!nearestHouse) return;

    if (clickedHouse.id !== nearestHouse.id) {
      // WRONG ORDER -> Immediate Game Over
      triggerGameOver(clickedHouse, nearestHouse);
      return;
    }

    // Correct house served -> extractMin()
    const servedHouse = priorityQueue.extractMin();
    servedHouse.served = true;
    servedHouse.serviceType = selectedService;
    lastServedId = servedHouse.id;
    servedHistory.push({
      id: servedHouse.id,
      distance: servedHouse.distance,
      service: selectedService,
    });

    setStatus(
      `Served ${servedHouse.id} (${servedHouse.distance} units) with ${selectedService}!`,
      'success'
    );
    renderAll();

    if (priorityQueue.isEmpty()) {
      triggerWin();
    }
  }

  // ==================== WIN / GAME OVER ====================
  function triggerWin() {
    isGameOver = true;
    winTotalEl.textContent = String(houses.length);
    winServedEl.textContent = `${servedHistory.length} / ${houses.length}`;
    winOrderList.innerHTML = servedHistory
      .map((s) => `<li><strong>${s.id}</strong> — ${s.distance} units (${s.service})</li>`)
      .join('');
    winOverlay.hidden = false;
  }

  function triggerGameOver(pickedHouse, expectedHouse) {
    isGameOver = true;
    loseDetailEl.textContent = `You selected ${pickedHouse.id} (${pickedHouse.distance} u), but ${expectedHouse.id} (${expectedHouse.distance} u) was the nearest unserved house.`;
    losePickedEl.textContent = `${pickedHouse.id} (${pickedHouse.distance} u)`;
    loseExpectedEl.textContent = `${expectedHouse.id} (${expectedHouse.distance} u)`;
    loseRemainingEl.textContent = String(priorityQueue.size());
    loseOrderList.innerHTML = correctOrder
      .map((h) => `<li><strong>${h.id}</strong> — ${h.distance} units</li>`)
      .join('');
    gameoverOverlay.hidden = false;
  }

  // ==================== RENDERING: MAP ====================
  function serviceBadgeSVG(serviceType) {
    if (serviceType === 'Electricity') {
      return `<circle cx="16" cy="-16" r="10" fill="#fef08a" stroke="#1b2a4a" stroke-width="1.8"/>
              <path d="M17 -22 L12 -15 H16 L15 -10 L20 -17 H16 Z" fill="#eab308" stroke="#1b2a4a" stroke-width="1"/>`;
    }
    if (serviceType === 'Food') {
      return `<circle cx="16" cy="-16" r="10" fill="#fecdd3" stroke="#1b2a4a" stroke-width="1.8"/>
              <circle cx="16" cy="-15" r="5" fill="#ef4444" stroke="#1b2a4a" stroke-width="1.2"/>`;
    }
    return `<circle cx="16" cy="-16" r="10" fill="#bae6fd" stroke="#1b2a4a" stroke-width="1.8"/>
            <path d="M16 -22 C16 -22 12 -16.5 12 -14 a4 4 0 0 0 8 0 C20 -16.5 16 -22 16 -22 Z" fill="#0284c7"/>`;
  }

  function renderMap() {
    const nextNearest = priorityQueue.peek();
    const parts = [];

    // Ground
    parts.push(`<rect x="0" y="0" width="${MAP_W}" height="${MAP_H}" fill="#d8f3dc"/>`);

    // Roads
    parts.push(`<rect x="0" y="${ROAD_H.y1}" width="${MAP_W}" height="${ROAD_H.y2 - ROAD_H.y1}" fill="#475569"/>`);
    parts.push(`<line x1="10" y1="${(ROAD_H.y1 + ROAD_H.y2) / 2}" x2="${MAP_W - 10}" y2="${(ROAD_H.y1 + ROAD_H.y2) / 2}" stroke="#ffffff" stroke-width="3" stroke-dasharray="14 12"/>`);
    parts.push(`<rect x="${ROAD_V.x1}" y="0" width="${ROAD_V.x2 - ROAD_V.x1}" height="${MAP_H}" fill="#475569"/>`);
    parts.push(`<line x1="${(ROAD_V.x1 + ROAD_V.x2) / 2}" y1="10" x2="${(ROAD_V.x1 + ROAD_V.x2) / 2}" y2="${MAP_H - 10}" stroke="#ffffff" stroke-width="3" stroke-dasharray="12 10"/>`);

    // Water Pond
    parts.push(`
      <g>
        <ellipse cx="${POND.cx}" cy="${POND.cy}" rx="${POND.rx}" ry="${POND.ry}" fill="#38bdf8" stroke="#1b2a4a" stroke-width="2.5"/>
        <ellipse class="pond-ripple" cx="${POND.cx}" cy="${POND.cy}" rx="${POND.rx * 0.62}" ry="${POND.ry * 0.55}" fill="none" stroke="#ffffff" stroke-width="2"/>
      </g>
    `);

    // Scenic Trees
    for (const t of SCENIC_TREES) {
      parts.push(`
        <g transform="translate(${t.x}, ${t.y})">
          <rect x="-4" y="6" width="8" height="14" rx="2" fill="#78350f"/>
          <circle cx="0" cy="-2" r="14" fill="#22c55e" stroke="#1b2a4a" stroke-width="2"/>
        </g>
      `);
    }

    // Purple Dashed Route Lines from MY HOME to unserved houses
    for (const h of houses) {
      if (h.served) continue;
      const isNext = nextNearest && nextNearest.id === h.id;
      parts.push(`
        <line x1="${MAIN_HOME.x}" y1="${MAIN_HOME.y}" x2="${h.x}" y2="${h.y}"
              stroke="${isNext ? '#6d28d9' : '#a78bfa'}"
              stroke-width="${isNext ? 3 : 2}"
              stroke-dasharray="6 5"
              opacity="${isNext ? 0.95 : 0.65}"/>
      `);
    }

    // MY HOME (Orange/Yellow with Roof Flag)
    parts.push(`
      <g transform="translate(${MAIN_HOME.x}, ${MAIN_HOME.y})">
        <rect x="-26" y="-8" width="52" height="34" rx="4" fill="#fde047" stroke="#1b2a4a" stroke-width="2.5"/>
        <polygon points="-32,-6 0,-30 32,-6" fill="#f97316" stroke="#1b2a4a" stroke-width="2.5"/>
        <rect x="-7" y="8" width="14" height="18" rx="2" fill="#9c6644" stroke="#1b2a4a" stroke-width="2"/>
        <rect x="-20" y="0" width="9" height="9" rx="1.5" fill="#bae6fd" stroke="#1b2a4a" stroke-width="1.5"/>
        <rect x="11" y="0" width="9" height="9" rx="1.5" fill="#bae6fd" stroke="#1b2a4a" stroke-width="1.5"/>
        <line x1="18" y1="-16" x2="18" y2="-36" stroke="#1b2a4a" stroke-width="2.5"/>
        <polygon points="18,-36 34,-30 18,-24" fill="#ef4444" stroke="#1b2a4a" stroke-width="1.8"/>
        <rect x="-32" y="30" width="64" height="17" rx="6" fill="#1b2a4a"/>
        <text x="0" y="42" text-anchor="middle" fill="#ffffff" font-size="10" font-weight="800">MY HOME</text>
      </g>
    `);

    // Resident Houses
    for (const h of houses) {
      const isServed = h.served;
      const isJustServed = h.id === lastServedId;
      const wallColor = isServed ? '#e2e8f0' : '#ffffff';
      const groupClass = [
        'house-group',
        isServed ? 'house-group--served' : '',
        isJustServed ? 'house-pulse' : '',
      ].filter(Boolean).join(' ');

      parts.push(`
        <g class="${groupClass}" data-house-id="${h.id}" transform="translate(${h.x}, ${h.y})">
          <!-- Chimney -->
          <rect x="10" y="-22" width="7" height="12" fill="#94a3b8" stroke="#1b2a4a" stroke-width="1.8"/>
          <!-- Body -->
          <rect class="house-outline" x="-19" y="-6" width="38" height="26" rx="3" fill="${wallColor}" stroke="#1b2a4a" stroke-width="2.2"/>
          <!-- Roof -->
          <polygon class="house-outline" points="-24,-4 0,-24 24,-4" fill="${h.roofColor}" stroke="#1b2a4a" stroke-width="2.2"/>
          <!-- Door & Window -->
          <rect x="-5" y="7" width="10" height="13" rx="1.5" fill="#9c6644" stroke="#1b2a4a" stroke-width="1.6"/>
          <rect x="-15" y="0" width="7" height="7" rx="1" fill="#bae6fd" stroke="#1b2a4a" stroke-width="1.4"/>
          <rect x="8" y="0" width="7" height="7" rx="1" fill="#bae6fd" stroke="#1b2a4a" stroke-width="1.4"/>
          <!-- ID + Distance Label -->
          <rect x="-28" y="23" width="56" height="16" rx="6" fill="${isServed ? '#16a34a' : '#1b2a4a'}"/>
          <text x="0" y="34" text-anchor="middle" fill="#ffffff" font-size="9.5" font-weight="800">${h.id} (${h.distance})</text>
          ${isServed ? serviceBadgeSVG(h.serviceType) : ''}
        </g>
      `);
    }

    mapSvg.innerHTML = parts.join('');

    // Attach click listeners to unserved houses
    mapSvg.querySelectorAll('.house-group').forEach((el) => {
      el.addEventListener('click', () => handleHouseClick(el.dataset.houseId));
    });
  }

  // ==================== RENDERING: PROGRESS & HEAP ====================
  function renderProgress() {
    const total = houses.length;
    const served = servedHistory.length;
    const remaining = priorityQueue.size();
    const pct = total > 0 ? Math.round((served / total) * 100) : 0;

    statTotal.textContent = String(total);
    statServed.textContent = `${served} / ${total}`;
    statRemaining.textContent = String(remaining);
    progressFill.style.width = `${pct}%`;

    const next = priorityQueue.peek();
    nextHouseIdEl.textContent = next ? next.id : 'DONE!';
    nextHouseDistEl.textContent = next ? `${next.distance} units` : '--';
  }

  function renderHeapVisualization() {
    const heapItems = priorityQueue.getItems();

    // 1. Render Binary Min-Heap Tree SVG
    if (heapItems.length === 0) {
      heapTreeSvg.innerHTML = `
        <text x="280" y="82" text-anchor="middle" fill="#64748b" font-size="14" font-weight="800">
          MIN-HEAP EMPTY — ALL RESIDENTS SERVED!
        </text>
      `;
      heapSortedList.innerHTML = '<li>All houses served!</li>';
      return;
    }

    const svgParts = [];
    const positions = [];
    const totalLevels = Math.floor(Math.log2(heapItems.length)) + 1;

    for (let i = 0; i < heapItems.length; i++) {
      const level = Math.floor(Math.log2(i + 1));
      const levelStart = Math.pow(2, level) - 1;
      const posInLevel = i - levelStart;
      const nodesInLevel = Math.pow(2, level);
      const x = ((posInLevel + 0.5) / nodesInLevel) * 560;
      const y = totalLevels <= 1 ? 75 : 26 + level * (106 / Math.max(1, totalLevels - 1));
      positions.push({ x, y });
    }

    // Draw edges first
    for (let i = 0; i < heapItems.length; i++) {
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      if (left < heapItems.length) {
        svgParts.push(`<line x1="${positions[i].x}" y1="${positions[i].y}" x2="${positions[left].x}" y2="${positions[left].y}" stroke="#1b2a4a" stroke-width="2"/>`);
      }
      if (right < heapItems.length) {
        svgParts.push(`<line x1="${positions[i].x}" y1="${positions[i].y}" x2="${positions[right].x}" y2="${positions[right].y}" stroke="#1b2a4a" stroke-width="2"/>`);
      }
    }

    // Draw nodes
    for (let i = 0; i < heapItems.length; i++) {
      const h = heapItems[i];
      const { x, y } = positions[i];
      const isRoot = i === 0;
      svgParts.push(`
        <g transform="translate(${x}, ${y})">
          <rect x="-32" y="-15" width="64" height="30" rx="8"
                fill="${isRoot ? '#fef08a' : '#ffffff'}"
                stroke="${isRoot ? '#6d28d9' : '#1b2a4a'}"
                stroke-width="${isRoot ? 2.8 : 2}"/>
          <text x="0" y="4" text-anchor="middle" fill="#1b2a4a" font-size="11" font-weight="800">${h.id} (${h.distance})</text>
        </g>
      `);
    }

    heapTreeSvg.innerHTML = svgParts.join('');

    // 2. Render Sorted Distance List via temporary MinHeap extraction
    const temp = new MinHeap();
    heapItems.forEach((h) => temp.insert(h));
    const sorted = [];
    while (!temp.isEmpty()) {
      sorted.push(temp.extractMin());
    }

    heapSortedList.innerHTML = sorted
      .map((h, idx) => `<li class="${idx === 0 ? 'is-root' : ''}">${h.id} – ${h.distance} units</li>`)
      .join('');
  }

  function renderAll() {
    renderMap();
    renderProgress();
    renderHeapVisualization();
  }

  // ==================== EVENT LISTENERS ====================
  btnPlay.addEventListener('click', openResidentPrompt);
  btnHowToPlay.addEventListener('click', () => showScreen('howto'));
  btnHowtoHome.addEventListener('click', () => showScreen('home'));
  btnHowtoPlay.addEventListener('click', openResidentPrompt);
  btnHome.addEventListener('click', () => showScreen('home'));
  btnNewGame.addEventListener('click', openResidentPrompt);
  btnPromptCancel.addEventListener('click', () => {
    residentModal.hidden = true;
  });

  residentForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = parseInt(residentInput.value, 10);
    if (Number.isNaN(val) || val < 3 || val > 10) {
      residentError.hidden = false;
      return;
    }
    residentError.hidden = true;
    startNewGame(val);
  });

  svcButtons.forEach((btn) => {
    btn.addEventListener('click', () => selectService(btn.dataset.service));
  });

  btnWinAgain.addEventListener('click', openResidentPrompt);
  btnWinMenu.addEventListener('click', () => {
    winOverlay.hidden = true;
    showScreen('home');
  });
  btnLoseAgain.addEventListener('click', openResidentPrompt);
  btnLoseMenu.addEventListener('click', () => {
    gameoverOverlay.hidden = true;
    showScreen('home');
  });

  // Start on Home Screen
  showScreen('home');
})();
