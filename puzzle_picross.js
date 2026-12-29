const PicrossEngine = {
  size: 8,
  solution: [],
  userGrid: [],
  mode: 1,
  title: "",
  onWinCallback: null,
  isDragging: false,
  dragAction: 0,
  recentHashes: [],

  patterns8: [
    {
      name: "富士山と太陽",
      rows: [
        "01101100", "01111110", "00111100", "01111110",
        "01111110", "11111111", "11111111", "11111111"
      ]
    },
    {
      name: "急須と緑茶",
      rows: [
        "00011000", "00111100", "11111110", "10111111",
        "11111110", "00111100", "00111100", "00000000"
      ]
    },
    {
      name: "海辺のヨット",
      rows: [
        "00010000", "00110000", "01110100", "00110110",
        "00010000", "11111111", "01111110", "00111100"
      ]
    },
    {
      name: "葉っぱ付きりんご",
      rows: [
        "00001100", "00011000", "01100110", "11111111",
        "11111111", "01111110", "00111100", "00011000"
      ]
    },
    {
      name: "コーヒーカップ",
      rows: [
        "00100100", "00010010", "01111100", "01111111",
        "01111101", "01111111", "00111100", "11111110"
      ]
    },
    {
      name: "音符のメロディ",
      rows: [
        "00011111", "00010001", "00011111", "00010001",
        "01110001", "11110111", "11111111", "01101110"
      ]
    },
    {
      name: "三日月と星",
      rows: [
        "00111000", "01110010", "11100111", "11100010",
        "11100000", "11110010", "01111100", "00111000"
      ]
    },
    {
      name: "片翼の鳥",
      rows: [
        "00000110", "00011111", "01111110", "11111100",
        "01111110", "00111111", "00010100", "00110110"
      ]
    },
    {
      name: "カタツムリ",
      rows: [
        "00111100", "01100110", "11011011", "11010011",
        "11111111", "01111111", "11111110", "00000000"
      ]
    },
    {
      name: "ティーポット",
      rows: [
        "00011000", "00111100", "11111110", "10111111",
        "10111110", "11111110", "01111100", "00111000"
      ]
    },
    {
      name: "手紙と封筒",
      rows: [
        "00000110", "00001110", "11111100", "11001110",
        "10110110", "11111110", "11111110", "00000000"
      ]
    },
    {
      name: "旗を立てた城",
      rows: [
        "00011100", "00011000", "10110101", "11111111",
        "11011011", "11111111", "11100111", "11100111"
      ]
    },
    {
      name: "くじらの潮吹き",
      rows: [
        "00101000", "00010000", "01111100", "11011110",
        "11111111", "11111111", "01111110", "00000000"
      ]
    },
    {
      name: "カメラ",
      rows: [
        "00001100", "01111110", "11100111", "11011011",
        "11011011", "11100111", "11111111", "00000000"
      ]
    }
  ],

  patterns12: [
    {
      name: "【難問】招き猫",
      rows: [
        "011000011000", "011100111000", "011111111000", "010111101011",
        "011111111011", "001111110011", "011111111110", "111100111100",
        "111100111000", "111111111000", "011111110000", "011101110000"
      ]
    },
    {
      name: "【難問】蒸気機関車",
      rows: [
        "001100000000", "011110000000", "001100011110", "001100010010",
        "011111111110", "111111111110", "111111111111", "111111111110",
        "011011001100", "100100101100", "011011000000", "111111111111"
      ]
    },
    {
      name: "【難問】空飛ぶ魔法使い",
      rows: [
        "000001100000", "000011110000", "000111111000", "000011010000",
        "000111110000", "001111111000", "111111111110", "001111110011",
        "000110110011", "001100011000", "011000001100", "000000000000"
      ]
    },
    {
      name: "【難問】帆船の旅",
      rows: [
        "000001000000", "000011100000", "000111110000", "001111111000",
        "011111111100", "000001000000", "111111111110", "011111111100",
        "001111111000", "110011001100", "011100111000", "000000000000"
      ]
    },
    {
      name: "【難問】恐竜ティラノ",
      rows: [
        "000000111110", "000001110111", "000001111111", "000001111000",
        "000011111100", "100111111000", "111111111000", "011111110000",
        "001111100000", "001100110000", "001100110000", "011101110000"
      ]
    },
    {
      name: "【難問】森のフクロウ",
      rows: [
        "001100001100", "001111111100", "011011101110", "011110111110",
        "011111111110", "001111111100", "011101101110", "011111111110",
        "001111111100", "000110011000", "111111111111", "001100001100"
      ]
    }
  ],

  transformGrid(grid, mode) {
    const N = grid.length;
    let res = grid.map(r => [...r]);
    if (mode >= 4) res = res.map(r => [...r].reverse());
    const rot = mode % 4;
    for (let t = 0; t < rot; t++) {
      res = Array.from({ length: N }, (_, r) =>
        Array.from({ length: N }, (_, c) => res[N - 1 - c][r])
      );
    }
    return res;
  },

  isSymmetricGrid(grid) {
    const N = grid.length;
    const hSym = grid.every(row => row.join("") === [...row].reverse().join(""));
    const vSym = grid.every((row, r) => row.join("") === grid[N - 1 - r].join(""));
    return hSym || vSym;
  },

  buildProceduralGrid(N) {
    const maxAttempts = N >= 12 ? 1200 : 800;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const cand = Array.from({ length: N }, () => Array(N).fill(0));
      const stamps = Math.floor(N * 2.6);
      for (let s = 0; s < stamps; s++) {
        const r = Math.floor(Math.random() * N);
        const c = Math.floor(Math.random() * N);
        const len = 1 + Math.floor(Math.random() * Math.max(3, Math.floor(N / 2.2)));
        const horiz = Math.random() < 0.5;
        for (let k = 0; k < len; k++) {
          const nr = horiz ? r : Math.min(N - 1, r + k);
          const nc = horiz ? Math.min(N - 1, c + k) : c;
          cand[nr][nc] = 1;
        }
      }
      const filled = cand.flat().reduce((a, b) => a + b, 0);
      const ratio = filled / (N * N);
      if (ratio < 0.38 || ratio > 0.68) continue;
      if (this.isSymmetricGrid(cand)) continue;
      const hash = cand.map(r => r.join("")).join("|");
      if (this.recentHashes.includes(hash)) continue;
      if (this.isLogicallySolvable(cand)) return cand;
    }
    return null;
  },

  generate(onWin = null, isRandomMode = false, gridSize = 8) {
    this.onWinCallback = onWin;
    this.mode = 1;
    const N = gridSize >= 12 ? 12 : 8;
    this.size = N;
    const pool = N >= 12 ? this.patterns12 : this.patterns8;

    // 固定ドット絵×8向きの未出題バリエーションを抽出
    const artCandidates = [];
    for (const item of pool) {
      const base = item.rows.map(str => str.split("").map(Number));
      for (let m = 0; m < 8; m++) {
        const g = this.transformGrid(base, m);
        const hash = g.map(r => r.join("")).join("|");
        if (!this.recentHashes.includes(hash)) {
          artCandidates.push({ name: item.name, grid: g, hash });
        }
      }
    }

    let chosen = null;
    const useProcedural = isRandomMode || artCandidates.length === 0 || Math.random() < 0.55;

    if (useProcedural) {
      const proc = this.buildProceduralGrid(N);
      if (proc) {
        chosen = {
          name: `理詰めロジック（${N}×${N}）`,
          grid: proc,
          hash: proc.map(r => r.join("")).join("|")
        };
      }
    }

    if (!chosen && artCandidates.length > 0) {
      chosen = artCandidates[Math.floor(Math.random() * artCandidates.length)];
    }

    if (!chosen) {
      const item = pool[Math.floor(Math.random() * pool.length)];
      const g = this.transformGrid(item.rows.map(s => s.split("").map(Number)), Math.floor(Math.random() * 8));
      chosen = { name: item.name, grid: g, hash: g.map(r => r.join("")).join("|") };
    }

    this.title = chosen.name;
    this.solution = chosen.grid;
    this.recentHashes.push(chosen.hash);
    if (this.recentHashes.length > 120) this.recentHashes.shift();
    this.userGrid = Array.from({ length: N }, () => Array(N).fill(0));
  },

  getLineHints(line) {
    const hints = [];
    let count = 0;
    for (const cell of line) {
      if (cell === 1) count++;
      else if (count > 0) { hints.push(count); count = 0; }
    }
    if (count > 0) hints.push(count);
    return hints.length === 0 ? [0] : hints;
  },

  isLogicallySolvable(grid) {
    const N = grid.length;
    const rowHints = grid.map(r => this.getLineHints(r));
    const colHints = Array.from({ length: N }, (_, c) => this.getLineHints(grid.map(r => r[c])));
    const state = Array.from({ length: N }, () => Array(N).fill(-1));
    let changed = true;

    while (changed) {
      changed = false;
      for (let r = 0; r < N; r++) {
        const res = this.deduceLine(state[r], rowHints[r]);
        if (!res) return false;
        for (let c = 0; c < N; c++) {
          if (state[r][c] === -1 && res[c] !== -1) { state[r][c] = res[c]; changed = true; }
        }
      }
      for (let c = 0; c < N; c++) {
        const res = this.deduceLine(state.map(r => r[c]), colHints[c]);
        if (!res) return false;
        for (let r = 0; r < N; r++) {
          if (state[r][c] === -1 && res[r] !== -1) { state[r][c] = res[r]; changed = true; }
        }
      }
    }
    return state.every(row => row.every(v => v !== -1));
  },

  deduceLine(currentLine, hints) {
    const N = currentLine.length;
    const validPatterns = [];
    const build = (idx, hintIdx, arr) => {
      if (hintIdx === hints.length || (hints.length === 1 && hints[0] === 0)) {
        for (let i = idx; i < N; i++) {
          if (currentLine[i] === 1) return;
          arr[i] = 0;
        }
        validPatterns.push([...arr]);
        return;
      }
      const len = hints[hintIdx];
      for (let start = idx; start <= N - len; start++) {
        let ok = true;
        for (let i = idx; i < start; i++) if (currentLine[i] === 1) ok = false;
        for (let i = start; i < start + len; i++) if (currentLine[i] === 0) ok = false;
        if (start + len < N && currentLine[start + len] === 1) ok = false;
        if (!ok) continue;

        for (let i = idx; i < start; i++) arr[i] = 0;
        for (let i = start; i < start + len; i++) arr[i] = 1;
        if (start + len < N) arr[start + len] = 0;
        build(start + len + 1, hintIdx + 1, arr);
      }
    };
    build(0, 0, new Array(N).fill(0));
    if (validPatterns.length === 0) return null;

    return Array.from({ length: N }, (_, i) => {
      const first = validPatterns[0][i];
      return validPatterns.every(p => p[i] === first) ? first : -1;
    });
  },

  updateHintHighlights(boardEl) {
    const N = this.size;
    const evalLine = (userLine, solLine) => {
      const userFilled = userLine.map(v => (v === 1 ? 1 : 0));
      if (userFilled.every((v, i) => v === solLine[i])) return "done";
      const uHints = this.getLineHints(userFilled);
      const sHints = this.getLineHints(solLine);
      const uSum = userFilled.reduce((a, b) => a + b, 0);
      const sSum = solLine.reduce((a, b) => a + b, 0);
      if (uSum > sSum || Math.max(...uHints) > Math.max(...sHints)) return "error";
      if (userLine.every(v => v !== 0)) return "error";
      return "normal";
    };

    const applyStyle = (el, status) => {
      if (!el) return;
      el.style.backgroundColor = status === "done" ? "#d4edda" : status === "error" ? "#f8d7da" : "";
      el.style.color = status === "done" ? "#155724" : status === "error" ? "#721c24" : "";
    };

    for (let r = 0; r < N; r++) {
      applyStyle(boardEl.querySelector(`.pic-hint.left[data-idx="${r}"]`), evalLine(this.userGrid[r], this.solution[r]));
    }
    for (let c = 0; c < N; c++) {
      const uCol = Array.from({ length: N }, (_, r) => this.userGrid[r][c]);
      const sCol = Array.from({ length: N }, (_, r) => this.solution[r][c]);
      applyStyle(boardEl.querySelector(`.pic-hint.top[data-idx="${c}"]`), evalLine(uCol, sCol));
    }
  },

  checkWin() {
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        if ((this.userGrid[r][c] === 1 ? 1 : 0) !== this.solution[r][c]) return false;
      }
    }
    return true;
  },

  render(boardEl) {
    boardEl.innerHTML = "";
    const N = this.size;
    const hintSize = N >= 12 ? "44px" : "52px";
    boardEl.style.gridTemplateColumns = `${hintSize} repeat(${N}, 1fr)`;
    boardEl.style.gridTemplateRows = `${hintSize} repeat(${N}, 1fr)`;

    const corner = document.createElement("div");
    corner.className = "pic-corner";
    corner.textContent = this.mode === 1 ? "■ 塗り" : "× メモ";
    boardEl.appendChild(corner);

    for (let c = 0; c < N; c++) {
      const hints = this.getLineHints(Array.from({ length: N }, (_, r) => this.solution[r][c]));
      const cell = document.createElement("div");
      cell.className = "pic-hint top";
      cell.dataset.idx = c;
      cell.innerHTML = hints.join("<br>");
      boardEl.appendChild(cell);
    }

    for (let r = 0; r < N; r++) {
      const hCell = document.createElement("div");
      hCell.className = "pic-hint left";
      hCell.dataset.idx = r;
      hCell.textContent = this.getLineHints(this.solution[r]).join(" ");
      boardEl.appendChild(hCell);

      for (let c = 0; c < N; c++) {
        const cell = document.createElement("div");
        const state = this.userGrid[r][c];
        cell.className = `pic-cell ${state === 1 ? "filled" : ""}`;
        cell.dataset.r = r;
        cell.dataset.c = c;
        if (state === 2) cell.textContent = "×";
        boardEl.appendChild(cell);
      }
    }
    this.updateHintHighlights(boardEl);
    this.bindDragEvents(boardEl);
  },

  bindDragEvents(boardEl) {
    const getCellCoords = (clientX, clientY) => {
      const el = document.elementFromPoint(clientX, clientY);
      if (!el || !el.classList.contains("pic-cell")) return null;
      return { r: Number(el.dataset.r), c: Number(el.dataset.c), el };
    };

    const applyToCell = (info) => {
      if (!info) return;
      const { r, c, el } = info;
      const cur = this.userGrid[r][c];
      if (cur === this.dragAction) return;
      if (this.dragAction !== 0 && cur !== 0) return;
      if (this.dragAction === 0 && cur !== this.mode) return;

      this.userGrid[r][c] = this.dragAction;
      el.classList.toggle("filled", this.dragAction === 1);
      el.textContent = this.dragAction === 2 ? "×" : "";
      this.updateHintHighlights(boardEl);
    };

    const onStart = (x, y) => {
      const info = getCellCoords(x, y);
      if (!info) return;
      this.isDragging = true;
      this.dragAction = (this.userGrid[info.r][info.c] === this.mode) ? 0 : this.mode;
      applyToCell(info);
    };

    const onMove = (x, y) => {
      if (!this.isDragging) return;
      applyToCell(getCellCoords(x, y));
    };

    const onEnd = () => {
      if (!this.isDragging) return;
      this.isDragging = false;
      if (this.checkWin() && this.onWinCallback) {
        this.onWinCallback(this.title);
      }
    };

    boardEl.ontouchstart = (e) => { e.preventDefault(); onStart(e.touches.item(0).clientX, e.touches.item(0).clientY); };
    boardEl.ontouchmove = (e) => { e.preventDefault(); onMove(e.touches.item(0).clientX, e.touches.item(0).clientY); };
    boardEl.ontouchend = onEnd;
    boardEl.onmousedown = (e) => onStart(e.clientX, e.clientY);
    boardEl.onmousemove = (e) => onMove(e.clientX, e.clientY);
    window.onmouseup = onEnd;
  }
};
