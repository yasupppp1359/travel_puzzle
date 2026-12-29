const KakuroEngine = {
  size: 4,
  grid: [],
  userGrid: [],
  clues: {},
  selectedCell: null,
  onWinCallback: null,

  // 4×4：サクッと解ける優しいレイアウト
  layouts4: [
    [
      "####",
      "#..#",
      "#...",
      "##.."
    ],
    [
      "####",
      "##..",
      "#...",
      "#..#"
    ]
  ],

  // 6×6（難問用）：4〜5マス連続を減らし、2〜3マス中心で解きやすくしたレイアウト
  layouts6: [
    [
      "######",
      "##..##",
      "#...##",
      "#..#..",
      "##...#",
      "###..#"
    ],
    [
      "######",
      "#..###",
      "#...##",
      "##..##",
      "#...##",
      "##..##"
    ]
  ],

  generate(boardSize = 4, onWin = null) {
    this.size = (boardSize >= 6) ? 6 : 4;
    this.onWinCallback = onWin;

    // 論理的に1通りに解ける かつ 突破口になる「優しいヒント」を含む盤面を探索
    for (let attempt = 0; attempt < 6000; attempt++) {
      if (this.tryBuildBoard() && this.hasEasyClues() && this.isLogicallySolvable()) {
        this.initUserGrid();
        return;
      }
    }

    // 万が一見つからなかった場合の安全な確定盤面（4×4）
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

  // 初心者でも突破口を見つけやすい「組み合わせが極端に少ないヒント」が一定数あるか確認
  hasEasyClues() {
    const easy2 = new Set([3, 4, 5, 15, 16, 17]);
    const easy3 = new Set([6, 7, 8, 22, 23, 24]);
    let easyCount = 0;

    for (const key of Object.keys(this.clues)) {
      const [r, c] = key.split(",").map(Number);
      const cl = this.clues[key];
      if (cl.right > 0) {
        const len = this.getRunCells(r, c + 1, 0, 1).length;
        if ((len === 2 && easy2.has(cl.right)) || (len === 3 && easy3.has(cl.right))) easyCount++;
      }
      if (cl.down > 0) {
        const len = this.getRunCells(r + 1, c, 1, 0).length;
        if ((len === 2 && easy2.has(cl.down)) || (len === 3 && easy3.has(cl.down))) easyCount++;
      }
    }
    return easyCount >= (this.size === 6 ? 3 : 2);
  },

  tryBuildBoard() {
    const list = (this.size === 6) ? this.layouts6 : this.layouts4;
    const tpl = list.at(Math.floor(Math.random() * list.length));
    this.grid = tpl.map(row => row.split("").map(ch => (ch === "#" ? null : 0)));
    this.clues = {};

    if (!this.fillNumbers(1, 1)) return false;
    this.computeClues();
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
            if (!allowed[i].has(v)) {
              cur.delete(v);
              changed = true;
            }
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
    this.trialState = Array.from({ length: N }, () => Array(N).fill(0)); // 0:通常, 1:仮置き起点, 2:仮置き中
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
    if (commitBtn) {
      commitBtn.classList.toggle("hidden", !this.isTrialMode);
    }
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
      // 現在の盤面・メモをスナップショット保存して仮置きモード開始
      this.isTrialMode = true;
      this.trialSnapshot = {
        userGrid: this.userGrid.map(row => [...row]),
        memoGrid: this.memoGrid.map(row => row.map(s => new Set(s)))
      };
    } else {
      // 仮置き開始前の状態へ一発で巻き戻し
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
      if (num === 0) {
        this.memoGrid[r][c].clear();
      } else {
        this.userGrid[r][c] = 0;
        this.trialState[r][c] = 0;
        if (this.memoGrid[r][c].has(num)) {
          this.memoGrid[r][c].delete(num);
        } else {
          this.memoGrid[r][c].add(num);
        }
      }
      return;
    }

    // 通常入力 or 仮置き入力
    this.memoGrid[r][c].clear();
    this.userGrid[r][c] = num;
    if (num === 0) {
      this.trialState[r][c] = 0;
    } else if (this.isTrialMode) {
      const hasStart = this.trialState.some(row => row.includes(1));
      this.trialState[r][c] = hasStart ? 2 : 1; // 1手目は赤オレンジ(1)、以降は青(2)
    } else {
      this.trialState[r][c] = 0;
    }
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
          const cl = this.clues[`${r},${c}`];
          if (cl) {
            cell.classList.add("has-clue");
            if (cl.right > 0) {
              const s = document.createElement("span");
              s.className = "clue-right";
              s.textContent = cl.right;
              cell.appendChild(s);
            }
            if (cl.down > 0) {
              const s = document.createElement("span");
              s.className = "clue-down";
              s.textContent = cl.down;
              cell.appendChild(s);
            }
          }
        } else {
          cell.className = "kak-cell";
          if (this.selectedCell && this.selectedCell.r === r && this.selectedCell.c === c) {
            cell.classList.add("selected");
          }
          const tState = this.trialState?.[r]?.[c] || 0;
          if (tState === 1) cell.classList.add("trial-start");
          if (tState === 2) cell.classList.add("trial-step");

          if (this.userGrid[r][c] > 0) {
            cell.textContent = this.userGrid[r][c];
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

          cell.onclick = () => {
            this.selectedCell = { r, c };
            this.render(boardEl);
          };
        }
        boardEl.appendChild(cell);
      }
    }
  },

  checkWin() {
    for (let r = 1; r < this.size; r++) {
      for (let c = 1; c < this.size; c++) {
        if (this.grid[r][c] !== null) {
          const val = this.userGrid[r][c];
          if (!val || val < 1 || val > 9) return false;
        }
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
