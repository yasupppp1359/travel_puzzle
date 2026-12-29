const KakuroEngine = {
  size: 4,
  grid: [],
  userGrid: [],
  clues: {},
  selectedCell: null,
  onWinCallback: null,
  lastLayoutKey: "",

  // 4×4：ビッシリ感をなくした軽快な階段・L字レイアウト（白マス4〜6個）
  layouts4: [
    ["####", "#..#", "#...", "##.."],
    ["####", "##..", "#...", "#..#"],
    ["####", "#...", "#..#", "##.."],
    ["####", "#..#", "#..#", "#..."]
  ],

  // 6×6：階段状に黒マスを散りばめた市販風レイアウト
  layouts6: [
    ["######", "#..###", "#...##", "##...#", "###..#", "######"],
    ["######", "#..###", "#..###", "#....#", "##...#", "######"],
    ["######", "###..#", "##...#", "#...##", "#..###", "######"],
    ["######", "##..##", "#...##", "##...#", "##..##", "######"]
  ],

  transformLayout(tpl, mode) {
    const N = tpl.length;
    const inner = tpl.slice(1).map(r => r.slice(1).split(""));
    const mat = (mode % 2 === 1) ? inner.map(r => [...r].reverse()) : inner;
    return ["#".repeat(N), ...mat.map(r => "#" + r.join(""))];
  },

  generate(boardSize = 4, onWin = null) {
    this.size = (boardSize >= 6) ? 6 : 4;
    this.onWinCallback = onWin;

    for (let attempt = 0; attempt < 9000; attempt++) {
      if (this.tryBuildBoard() && this.hasInstantStart() && this.isLogicallySolvable()) {
        this.initUserGrid();
        return;
      }
    }

    // 万が一の確定入門盤面（横3と縦4の交差で1秒で「1」がわかる盤面）
    this.size = 4;
    this.grid = [
      [null, null, null, null],
      [null, 1, 2, null],
      [null, 3, 4, 1],
      [null, null, 2, 3]
    ];
    this.computeClues();
    this.initUserGrid();
  },
  // 鍵ヒント（1通りの組み合わせ）同士が交差して「1マス目が即確定」する場所があるか判定
  hasInstantStart() {
    const unique2 = new Map([[3, [1, 2]], [4, [1, 3]], [16, [7, 9]], [17, [8, 9]]]);
    const unique3 = new Map([[6, [1, 2, 3]], [7, [1, 2, 4]], [23, [6, 8, 9]], [24, [7, 8, 9]]]);
    const cellCandidates = new Map();

    const recordRun = (cells, sum) => {
      const cand = cells.length === 2 ? unique2.get(sum) : (cells.length === 3 ? unique3.get(sum) : null);
      if (!cand) return;
      cells.forEach(p => {
        const id = `${p.r},${p.c}`;
        if (!cellCandidates.has(id)) cellCandidates.set(id, []);
        cellCandidates.get(id).push(new Set(cand));
      });
    };

    for (const key of Object.keys(this.clues)) {
      const [r, c] = key.split(",").map(Number);
      const cl = this.clues[key];
      if (cl.right > 0) recordRun(this.getRunCells(r, c + 1, 0, 1), cl.right);
      if (cl.down > 0) recordRun(this.getRunCells(r + 1, c, 1, 0), cl.down);
    }

    // 縦と横の鍵ヒントが交差し、共通数字が「たった1つ」に絞れるマスがあれば合格！
    for (const sets of cellCandidates.values()) {
      if (sets.length >= 2) {
        const common = [...sets[0]].filter(v => sets[1].has(v));
        if (common.length === 1) return true;
      }
    }
    return false;
  },


  tryBuildBoard() {
    const list = (this.size === 6) ? this.layouts6 : this.layouts4;
    const idx = Math.floor(Math.random() * list.length);
    const mode = Math.floor(Math.random() * 8);
    const key = `${this.size}-${idx}-${mode}`;
    if (key === this.lastLayoutKey && Math.random() < 0.85) return false;

    const tpl = this.transformLayout(list[idx], mode);
    this.grid = tpl.map(row => row.split("").map(ch => (ch === "#" ? null : 0)));
    this.clues = {};

    if (!this.fillNumbers(1, 1)) return false;
    this.computeClues();
    this.lastLayoutKey = key;
    return true;
  },

  fillNumbers(r, c) {
    const N = this.size;
    if (r >= N) return true;
    const nextR = c + 1 < N ? r : r + 1;
    const nextC = c + 1 < N ? c + 1 : 1;

    if (this.grid[r][c] === null) return this.fillNumbers(nextR, nextC);

    const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
    for (const num of nums) {
      if (this.canPlace(r, c, num)) {
        this.grid[r][c] = num;
        if (this.fillNumbers(nextR, nextC)) return true;
        this.grid[r][c] = 0;
      }
    }
    return false;
  },

  canPlace(r, c, num) {
    for (let cc = c - 1; cc >= 1 && this.grid[r][cc] !== null; cc--) {
      if (this.grid[r][cc] === num) return false;
    }
    for (let rr = r - 1; rr >= 1 && this.grid[rr][c] !== null; rr--) {
      if (this.grid[rr][c] === num) return false;
    }
    return true;
  },

  getRunCells(r, c, dr, dc) {
    const cells = [];
    let sr = r, sc = c;
    while (sr < this.size && sc < this.size && this.grid[sr][sc] !== null) {
      cells.push({ r: sr, c: sc });
      sr += dr;
      sc += dc;
    }
    return cells;
  },

  computeClues() {
    const N = this.size;
    this.clues = {};
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (this.grid[r][c] !== null) continue;
        let right = 0, down = 0;
        if (c + 1 < N && this.grid[r][c + 1] !== null) {
          for (let cc = c + 1; cc < N && this.grid[r][cc] !== null; cc++) right += this.grid[r][cc];
        }
        if (r + 1 < N && this.grid[r + 1][c] !== null) {
          for (let rr = r + 1; rr < N && this.grid[rr][c] !== null; rr++) down += this.grid[rr][c];
        }
        if (right > 0 || down > 0) this.clues[`${r},${c}`] = { right, down };
      }
    }
  },
  isLogicallySolvable() {
    const N = this.size;
    const cands = Array.from({ length: N }, (_, r) =>
      Array.from({ length: N }, (_, c) => (this.grid[r][c] === null ? null : new Set([1,2,3,4,5,6,7,8,9])))
    );
    const runs = [];
    for (const key of Object.keys(this.clues)) {
      const [r, c] = key.split(",").map(Number);
      const cl = this.clues[key];
      if (cl.right > 0) runs.push({ sum: cl.right, cells: this.getRunCells(r, c + 1, 0, 1) });
      if (cl.down > 0) runs.push({ sum: cl.down, cells: this.getRunCells(r + 1, c, 1, 0) });
    }

    let changed = true;
    while (changed) {
      changed = false;
      for (const run of runs) {
        const len = run.cells.length;
        const allowed = Array.from({ length: len }, () => new Set());
        const search = (idx, rem, used) => {
          if (idx === len) {
            if (rem === 0) used.forEach((v, i) => allowed[i].add(v));
            return;
          }
          const pos = run.cells[idx];
          for (const v of cands[pos.r][pos.c]) {
            if (v <= rem && !used.includes(v)) {
              used.push(v);
              search(idx + 1, rem - v, used);
              used.pop();
            }
          }
        };
        search(0, run.sum, []);
        run.cells.forEach((pos, i) => {
          const cur = cands[pos.r][pos.c];
          for (const v of [...cur]) {
            if (!allowed[i].has(v)) { cur.delete(v); changed = true; }
          }
        });
      }
    }
    return cands.every(row => row.every(s => s === null || s.size === 1));
  },

  initUserGrid() {
    const N = this.size;
    this.userGrid = Array.from({ length: N }, (_, r) =>
      Array.from({ length: N }, (_, c) => (this.grid[r][c] === null ? null : 0))
    );
    this.memoGrid = Array.from({ length: N }, () =>
      Array.from({ length: N }, () => new Set())
    );
    this.trialState = Array.from({ length: N }, () => Array(N).fill(0));
    this.isMemoMode = false;
    this.isTrialMode = false;
    this.trialSnapshot = null;

    this.selectedCell = null;
    for (let r = 1; r < N && !this.selectedCell; r++) {
      for (let c = 1; c < N; c++) {
        if (this.grid[r][c] !== null) { this.selectedCell = { r, c }; break; }
      }
    }
    this.updateToolUI();
  },
  updateToolUI() {
    const memoBtn = document.getElementById("btn-kak-memo");
    const trialBtn = document.getElementById("btn-kak-trial");
    const commitBtn = document.getElementById("btn-kak-trial-commit");
    if (memoBtn) {
      memoBtn.textContent = this.isMemoMode ? "📝 メモ:ON" : "📝 メモ:OFF";
      memoBtn.classList.toggle("active", this.isMemoMode);
    }
    if (trialBtn) {
      trialBtn.textContent = this.isTrialMode ? "↩️ 仮置き前に戻す" : "🧪 仮置き開始";
      trialBtn.classList.toggle("trial-active", this.isTrialMode);
    }
    if (commitBtn) commitBtn.classList.toggle("hidden", !this.isTrialMode);
  },

  toggleMemoMode() {
    if (typeof SoundEngine !== "undefined") SoundEngine.playTap();
    this.isMemoMode = !this.isMemoMode;
    this.updateToolUI();
  },

  toggleTrialMode() {
    if (typeof SoundEngine !== "undefined") SoundEngine.playPop();
    const boardEl = document.getElementById("kak-board");
    if (!this.isTrialMode) {
      this.isTrialMode = true;
      this.trialSnapshot = {
        userGrid: this.userGrid.map(row => [...row]),
        memoGrid: this.memoGrid.map(row => row.map(s => new Set(s)))
      };
    } else {
      if (this.trialSnapshot) {
        this.userGrid = this.trialSnapshot.userGrid.map(row => [...row]);
        this.memoGrid = this.trialSnapshot.memoGrid.map(row => row.map(s => new Set(s)));
      }
      this.trialState = Array.from({ length: this.size }, () => Array(this.size).fill(0));
      this.isTrialMode = false;
      this.trialSnapshot = null;
    }
    this.updateToolUI();
    if (boardEl) this.render(boardEl);
  },

  commitTrial() {
    if (typeof SoundEngine !== "undefined") SoundEngine.playPop();
    this.trialState = Array.from({ length: this.size }, () => Array(this.size).fill(0));
    this.isTrialMode = false;
    this.trialSnapshot = null;
    this.updateToolUI();
    const boardEl = document.getElementById("kak-board");
    if (boardEl) this.render(boardEl);
  },

  handleInput(num) {
    if (!this.selectedCell) return;
    const { r, c } = this.selectedCell;
    if (this.grid[r][c] === null) return;

    if (this.isMemoMode) {
      if (num === 0) this.memoGrid[r][c].clear();
      else {
        this.userGrid[r][c] = 0;
        this.trialState[r][c] = 0;
        if (this.memoGrid[r][c].has(num)) this.memoGrid[r][c].delete(num);
        else this.memoGrid[r][c].add(num);
      }
      return;
    }

    this.memoGrid[r][c].clear();
    this.userGrid[r][c] = num;
    if (num === 0) this.trialState[r][c] = 0;
    else if (this.isTrialMode) {
      const hasStart = this.trialState.some(row => row.includes(1));
      this.trialState[r][c] = hasStart ? 2 : 1;
    } else this.trialState[r][c] = 0;
  },
    hasRunDuplicate(r, c, val) {
    if (!val) return false;
    for (let cc = c - 1; cc >= 1 && this.grid[r][cc] !== null; cc--) if (this.userGrid[r][cc] === val) return true;
    for (let cc = c + 1; cc < this.size && this.grid[r][cc] !== null; cc++) if (this.userGrid[r][cc] === val) return true;
    for (let rr = r - 1; rr >= 1 && this.grid[rr][c] !== null; rr--) if (this.userGrid[rr][c] === val) return true;
    for (let rr = r + 1; rr < this.size && this.grid[rr][c] !== null; rr++) if (this.userGrid[rr][c] === val) return true;
    return false;
  },


  render(boardEl) {
    boardEl.innerHTML = "";
    const N = this.size;
    boardEl.style.gridTemplateColumns = `repeat(${N}, 1fr)`;
    boardEl.style.gridTemplateRows = `repeat(${N}, 1fr)`;

    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const cell = document.createElement("div");
                if (this.grid[r][c] === null) {
          cell.className = "kak-black";
          cell.style.position = "relative";
          const cl = this.clues[`${r},${c}`];
          if (cl) {
            cell.classList.add("has-clue");
            if (cl.right > 0) {
              const s = document.createElement("span");
              s.className = "clue-right";
              s.textContent = cl.right;
              s.style.cssText = "position:absolute;top:3px;right:5px;line-height:1;font-size:0.78rem;";
              cell.appendChild(s);
            }
            if (cl.down > 0) {
              const s = document.createElement("span");
              s.className = "clue-down";
              s.textContent = cl.down;
              s.style.cssText = "position:absolute;bottom:3px;left:5px;line-height:1;font-size:0.78rem;";
              cell.appendChild(s);
            }
          }
        } else {

          cell.className = "kak-cell";
          if (this.selectedCell && this.selectedCell.r === r && this.selectedCell.c === c) cell.classList.add("selected");
          const tState = this.trialState?.[r]?.[c] || 0;
          if (tState === 1) cell.classList.add("trial-start");
          if (tState === 2) cell.classList.add("trial-step");

          const val = this.userGrid[r][c];
          if (val > 0) {
            cell.textContent = val;
            if (this.hasRunDuplicate(r, c, val)) { cell.style.color = "#D93025"; cell.style.fontWeight = "bold"; }
          } else if (this.memoGrid?.[r]?.[c]?.size > 0) {
            const mGrid = document.createElement("div");
            mGrid.className = "kak-memo-grid";
            for (let n = 1; n <= 9; n++) {
              const sp = document.createElement("span");
              sp.textContent = this.memoGrid[r][c].has(n) ? n : "";
              mGrid.appendChild(sp);
            }
            cell.appendChild(mGrid);
          }

          cell.onclick = () => { this.selectedCell = { r, c }; this.render(boardEl); };
        }
        boardEl.appendChild(cell);
      }
    }
  },

  checkWin() {
    for (let r = 1; r < this.size; r++) {
      for (let c = 1; c < this.size; c++) {
        if (this.grid[r][c] !== null && (!this.userGrid[r][c] || this.userGrid[r][c] < 1 || this.userGrid[r][c] > 9)) return false;
      }
    }
    const checkRun = (cells, targetSum) => {
      let sum = 0;
      const seen = new Set();
      for (const { r, c } of cells) {
        const val = this.userGrid[r][c];
        if (seen.has(val)) return false;
        seen.add(val);
        sum += val;
      }
      return sum === targetSum;
    };
    for (const key of Object.keys(this.clues)) {
      const [r, c] = key.split(",").map(Number);
      const cl = this.clues[key];
      if (cl.right > 0 && !checkRun(this.getRunCells(r, c + 1, 0, 1), cl.right)) return false;
      if (cl.down > 0 && !checkRun(this.getRunCells(r + 1, c, 1, 0), cl.down)) return false;
    }
    return true;
  }
};
