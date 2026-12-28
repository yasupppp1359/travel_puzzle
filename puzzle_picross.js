const PicrossEngine = {
  size: 8,
  solution: [],
  userGrid: [], // 0:空白, 1:塗り, 2:バツ(×)
  mode: 1,      // 1:塗るモード, 2:バツモード
  title: "",
  onWinCallback: null,
  isDragging: false,
  dragAction: 0,

  // 8×8 ご当地＆旅モチーフ（すべて理詰め唯一解・非対称中心）
  patterns8: [
    {
      name: "富士山と太陽（静岡・山梨）",
      rows: [
        "01101100", "01111110", "00111100", "01111110",
        "01111110", "11111111", "11111111", "11111111"
      ]
    },
    {
      name: "急須と緑茶（静岡・京都）",
      rows: [
        "00011000", "00111100", "11111110", "10111111",
        "11111110", "00111100", "00111100", "00000000"
      ]
    },
    {
      name: "海辺のヨット（神奈川・湘南）",
      rows: [
        "00010000", "00110000", "01110100", "00110110",
        "00010000", "11111111", "01111110", "00111100"
      ]
    },
    {
      name: "葉っぱ付きりんご（青森・長野）",
      rows: [
        "00001100", "00011000", "01100110", "11111111",
        "11111111", "01111110", "00111100", "00011000"
      ]
    }
  ],

  // 12×12 難問用ドット絵（理詰め唯一解・非対称）
  patterns12: [
    {
      name: "【難問】招き猫（愛知・東京）",
      rows: [
        "011000011000", "011100111000", "011111111000", "010111101011",
        "011111111011", "001111110011", "011111111110", "111100111100",
        "111100111000", "111111111000", "011111110000", "011101110000"
      ]
    },
    {
      name: "【難問】蒸気機関車（大井川・SL）",
      rows: [
        "001100000000", "011110000000", "001100011110", "001100010010",
        "011111111110", "111111111110", "111111111111", "111111111110",
        "011011001100", "100100101100", "011011000000", "111111111111"
      ]
    }
  ],

  generate(onWin = null, isRandomMode = false, gridSize = 8) {
    this.onWinCallback = onWin;
    this.mode = 1;

    if (!isRandomMode) {
      const pool = (gridSize >= 12) ? this.patterns12 : this.patterns8;
      let candidates = pool.filter(p => p.name !== this.title);
      if (candidates.length === 0) candidates = pool;
      const item = candidates.at(Math.floor(Math.random() * candidates.length));
      this.title = item.name;
      this.solution = item.rows.map(str => str.split("").map(ch => Number(ch)));
      this.size = this.solution.length;
    } else {
      this.size = gridSize;
      this.title = `ランダムロジック（${gridSize}×${gridSize}）`;
      let validGrid = null;
      const maxAttempts = gridSize >= 12 ? 2500 : 1200;
      for (let attempt = 0; attempt < maxAttempts; attempt++) {
        const candidate = Array.from({ length: gridSize }, () => Array(gridSize).fill(0));
        const stamps = Math.floor(gridSize * 2.4);
        for (let s = 0; s < stamps; s++) {
          const r = Math.floor(Math.random() * gridSize);
          const c = Math.floor(Math.random() * gridSize);
          const len = 1 + Math.floor(Math.random() * Math.max(4, Math.floor(gridSize / 2.5)));
          const horiz = Math.random() < 0.5;
          for (let k = 0; k < len; k++) {
            const nr = horiz ? r : Math.min(gridSize - 1, r + k);
            const nc = horiz ? Math.min(gridSize - 1, c + k) : c;
            candidate[nr][nc] = 1;
          }
        }
        const isSymmetric = candidate.every(row => row.join("") === [...row].reverse().join(""));
        if (!isSymmetric && this.isLogicallySolvable(candidate)) {
          validGrid = candidate;
          break;
        }
      }
      const fallbackPool = (gridSize >= 12) ? this.patterns12 : this.patterns8;
      const fallback = fallbackPool.at(Math.floor(Math.random() * fallbackPool.length)).rows;
      this.solution = validGrid || fallback.map(str => str.split("").map(ch => Number(ch)));
      this.size = this.solution.length;
    }
    this.userGrid = Array.from({ length: this.size }, () => Array(this.size).fill(0));
  },

  getLineHints(line) {
    const hints = [];
    let count = 0;
    for (const cell of line) {
      if (cell === 1) {
        count++;
      } else if (count > 0) {
        hints.push(count);
        count = 0;
      }
    }
    if (count > 0) hints.push(count);
    return hints.length === 0 ? [0] : hints;
  },

  isLogicallySolvable(grid) {
    const N = grid.length;
    const rowHints = grid.map(r => this.getLineHints(r));
    const colHints = Array.from({ length: N }, (_, c) =>
      this.getLineHints(grid.map(r => r[c]))
    );
    const state = Array.from({ length: N }, () => Array(N).fill(-1));
    let changed = true;

    while (changed) {
      changed = false;
      for (let r = 0; r < N; r++) {
        const res = this.deduceLine(state[r], rowHints[r]);
        if (!res) return false;
        for (let c = 0; c < N; c++) {
          if (state[r][c] === -1 && res[c] !== -1) {
            state[r][c] = res[c];
            changed = true;
          }
        }
      }
      for (let c = 0; c < N; c++) {
        const colArr = state.map(r => r[c]);
        const res = this.deduceLine(colArr, colHints[c]);
        if (!res) return false;
        for (let r = 0; r < N; r++) {
          if (state[r][c] === -1 && res[r] !== -1) {
            state[r][c] = res[r];
            changed = true;
          }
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

  // ラインごとの達成（緑）・間違い（赤）判定＆ヒント色更新
  updateHintHighlights(boardEl) {
    const N = this.size;
    const evalLine = (userLine, solLine) => {
      const userFilled = userLine.map(v => (v === 1 ? 1 : 0));
      // 1. 正解と完全一致していれば「達成（done）」
      if (userFilled.every((v, i) => v === solLine[i])) return "done";
      // 2. 塗りの合計数が正解を超えている、または現在の塗り塊の最大値がヒント最大値を超えたら「エラー（error）」
      const uHints = this.getLineHints(userFilled);
      const sHints = this.getLineHints(solLine);
      const uSum = userFilled.reduce((a, b) => a + b, 0);
      const sSum = solLine.reduce((a, b) => a + b, 0);
      if (uSum > sSum || Math.max(...uHints) > Math.max(...sHints)) return "error";
      // 3. すべて×か塗りで埋まっているのに不一致なら「エラー（error）」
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
      // 塗る(1)または×(2)のドラッグ時は、空白(0)のマスだけを対象にし既存マークを保護
      if (this.dragAction !== 0 && cur !== 0) return;
      // 消去(0)のドラッグ時は、現在のモードと同じマークだけを消す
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
