const PicrossEngine = {
  size: 8,
  solution: [],
  userGrid: [], // 0:空白, 1:塗り, 2:バツ(×)
  mode: 1,      // 1:塗るモード, 2:バツモード
  title: "",
  onWinCallback: null,
  isDragging: false,
  dragAction: 0, // ドラッグ中の適用値（1:塗り, 2:バツ, 0:消去）


  // 理詰めで必ず1通りに解けるご当地ドット絵（8×8）
  patterns: [
    {
      name: "富士山（静岡・山梨）",
      rows: [
        "00011000",
        "00111100",
        "00100100",
        "01111110",
        "01111110",
        "11111111",
        "11111111",
        "11111111"
      ]
    },
    {
      name: "温泉マーク（群馬・大分など）",
      rows: [
        "01010100",
        "00101010",
        "01010100",
        "00000000",
        "01111110",
        "11000011",
        "11000011",
        "01111110"
      ]
    },
    {
      name: "エッフェル塔（フランス・パリ）",
      rows: [
        "00011000",
        "00011000",
        "00111100",
        "00111100",
        "01100110",
        "01111110",
        "11000011",
        "11000011"
      ]
    },
    {
      name: "ハートのりんご（青森・長野）",
      rows: [
        "00011000",
        "00010000",
        "01100110",
        "11111111",
        "11111111",
        "01111110",
        "00111100",
        "00011000"
      ]
    }
  ],
      generate(onWin = null, isRandomMode = false, gridSize = 8) {
    this.onWinCallback = onWin;
    this.mode = 1;

    if (!isRandomMode) {
      // 旅行本編用：前回と違うご当地ドット絵をランダム選択
      let candidates = this.patterns.filter(p => p.name !== this.title);
      if (candidates.length === 0) candidates = this.patterns;
      const item = candidates.at(Math.floor(Math.random() * candidates.length));
      this.title = item.name;
      this.solution = item.rows.map(str => str.split("").map(ch => Number(ch)));
      this.size = this.solution.length;
    } else {
            // フリーモード用：非対称の自然なブロック配置から「理詰め唯一解」を自動生成
      this.size = gridSize;
      this.title = `ランダムロジック（${gridSize}×${gridSize}）`;
      let validGrid = null;
      for (let attempt = 0; attempt < 800; attempt++) {
        const candidate = Array.from({ length: gridSize }, () => Array(gridSize).fill(0));
        // 盤面サイズに応じた数の「連続した塗りブロック」をランダム配置（非対称）
        const stamps = gridSize * 2;
        for (let s = 0; s < stamps; s++) {
          const r = Math.floor(Math.random() * gridSize);
          const c = Math.floor(Math.random() * gridSize);
          const len = 2 + Math.floor(Math.random() * 3); // 2〜4マスの連続
          const horiz = Math.random() < 0.5;
          for (let k = 0; k < len; k++) {
            const nr = horiz ? r : Math.min(gridSize - 1, r + k);
            const nc = horiz ? Math.min(gridSize - 1, c + k) : c;
            candidate[nr][nc] = 1;
          }
        }
        if (this.isLogicallySolvable(candidate)) {
          validGrid = candidate;
          break;
        }
      }
      const fallback = this.patterns.at(Math.floor(Math.random() * this.patterns.length)).rows;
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
    if (hints.length === 0) return new Array(1).fill(0);
    return hints;
  },

  // 仮置きなしで全マスが確定できるか（唯一解＆理詰め可能か）を検証
  isLogicallySolvable(grid) {
    const N = grid.length;
    const rowHints = grid.map(r => this.getLineHints(r));
    const colHints = Array.from({ length: N }, (_, c) =>
      this.getLineHints(grid.map(r => r[c]))
    );
    // -1:未確定, 0:バツ確定, 1:塗り確定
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
      if (hintIdx === hints.length || (hints.length === 1 && hints === 0)) {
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
      const first = validPatterns[i];
      return validPatterns.every(p => p[i] === first) ? first : -1;
    });
  },




  checkWin() {
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        const filled = (this.userGrid[r][c] === 1) ? 1 : 0;
        if (filled !== this.solution[r][c]) return false;
      }
    }
    return true;
  },

    render(boardEl) {
    boardEl.innerHTML = "";
    const N = this.size;
    boardEl.style.gridTemplateColumns = `52px repeat(${N}, 1fr)`;
    boardEl.style.gridTemplateRows = `52px repeat(${N}, 1fr)`;

    const corner = document.createElement("div");
    corner.className = "pic-corner";
    corner.textContent = this.mode === 1 ? "■ 塗り" : "× メモ";
    boardEl.appendChild(corner);

    for (let c = 0; c < N; c++) {
      const col = Array.from({ length: N }, (_, r) => this.solution[r][c]);
      const hints = this.getLineHints(col);
      const cell = document.createElement("div");
      cell.className = "pic-hint top";
      cell.innerHTML = hints.join("<br>");
      boardEl.appendChild(cell);
    }

    for (let r = 0; r < N; r++) {
      const rowHints = this.getLineHints(this.solution[r]);
      const hCell = document.createElement("div");
      hCell.className = "pic-hint left";
      hCell.textContent = rowHints.join(" ");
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
      if (this.userGrid[r][c] === this.dragAction) return;
      this.userGrid[r][c] = this.dragAction;
      el.classList.toggle("filled", this.dragAction === 1);
      el.textContent = this.dragAction === 2 ? "×" : "";
    };

    const onStart = (x, y) => {
      const info = getCellCoords(x, y);
      if (!info) return;
      this.isDragging = true;
      // 最初に触れたマスが今のモードと同じ状態なら「消す」、それ以外なら「塗る/×」に決定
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

