const SudokuEngine = {
  size: 6,
  solution: [],
  puzzle: [],
  userGrid: [],
  selectedCell: { r: 0, c: 0 },

  generate(gridSize = 6) {
    this.size = (gridSize >= 9) ? 9 : 6;
    const N = this.size;
    const boxR = (N === 9) ? 3 : 2;
    const boxC = 3;

    const base = Array.from({ length: N }, (_, r) =>
      Array.from({ length: N }, (_, c) => ((r * boxC + Math.floor(r / boxR) + c) % N) + 1)
    );

    const mapNums = Array.from({ length: N }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    let board = base.map(row => row.map(v => mapNums[v - 1]));

    for (let b = 0; b < N; b += boxR) {
      const slice = board.slice(b, b + boxR).sort(() => Math.random() - 0.5);
      for (let i = 0; i < boxR; i++) board[b + i] = slice[i];
    }

    for (let b = 0; b < N; b += boxC) {
      const cols = Array.from({ length: boxC }, (_, i) => b + i).sort(() => Math.random() - 0.5);
      board = board.map(row => {
        const copy = [...row];
        for (let i = 0; i < boxC; i++) copy[b + i] = row[cols[i]];
        return copy;
      });
    }

    this.solution = board.map(r => [...r]);
    this.puzzle = board.map(r => [...r]);

    const holes = (N === 9) ? 36 : 16;
    const coords = [];
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) coords.push({ r, c });
    }
    coords.sort(() => Math.random() - 0.5);

    let removed = 0;
    let checks = 0;
    for (const { r, c } of coords) {
      if (removed >= holes || checks > 120) break;
      const backup = this.puzzle[r][c];
      this.puzzle[r][c] = 0;
      checks++;
      if (this.countSolutions(this.puzzle) === 1) removed++;
      else this.puzzle[r][c] = backup;
    }

    this.userGrid = this.puzzle.map(r => [...r]);
    this.selectedCell = { r: 0, c: 0 };
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (this.puzzle[r][c] === 0) { this.selectedCell = { r, c }; return; }
      }
    }
  },
  countSolutions(grid) {
    const N = this.size;
    const boxR = (N === 9) ? 3 : 2;
    const boxC = 3;
    let count = 0;
    let steps = 0;

    const canPlace = (r, c, val) => {
      for (let i = 0; i < N; i++) {
        if (grid[r][i] === val || grid[i][c] === val) return false;
      }
      const sr = Math.floor(r / boxR) * boxR;
      const sc = Math.floor(c / boxC) * boxC;
      for (let rr = sr; rr < sr + boxR; rr++) {
        for (let cc = sc; cc < sc + boxC; cc++) {
          if (grid[rr][cc] === val) return false;
        }
      }
      return true;
    };

    const solve = () => {
      if (count > 1 || steps > 1500) return;
      steps++;
      let best = null;
      let bestCands = null;

      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          if (grid[r][c] === 0) {
            const cands = [];
            for (let v = 1; v <= N; v++) if (canPlace(r, c, v)) cands.push(v);
            if (cands.length === 0) return;
            if (!best || cands.length < bestCands.length) { best = { r, c }; bestCands = cands; }
          }
        }
      }

      if (!best) { count++; return; }

      for (const v of bestCands) {
        grid[best.r][best.c] = v;
        solve();
        grid[best.r][best.c] = 0;
        if (count > 1 || steps > 1500) return;
      }
    };

    solve();
    return steps > 1500 ? 2 : count;
  },

  hasDuplicate(r, c, val) {
    if (!val) return false;
    const N = this.size;
    const boxR = (N === 9) ? 3 : 2;
    const boxC = 3;
    for (let i = 0; i < N; i++) {
      if ((i !== c && this.userGrid[r][i] === val) || (i !== r && this.userGrid[i][c] === val)) return true;
    }
    const sr = Math.floor(r / boxR) * boxR;
    const sc = Math.floor(c / boxC) * boxC;
    for (let rr = sr; rr < sr + boxR; rr++) {
      for (let cc = sc; cc < sc + boxC; cc++) {
        if ((rr !== r || cc !== c) && this.userGrid[rr][cc] === val) return true;
      }
    }
    return false;
  },
  render(boardEl) {
    boardEl.innerHTML = "";
    const N = this.size;
    const boxR = (N === 9) ? 3 : 2;
    const boxC = 3;
    boardEl.style.display = "grid";
    boardEl.style.padding = "0";
    boardEl.style.gridTemplateColumns = `repeat(${N}, 1fr)`;
    boardEl.style.gridTemplateRows = `repeat(${N}, 1fr)`;

    const selR = this.selectedCell.r;
    const selC = this.selectedCell.c;
    const selVal = this.userGrid[selR]?.[selC] || 0;
    const selBoxR = Math.floor(selR / boxR);
    const selBoxC = Math.floor(selC / boxC);

    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const cell = document.createElement("div");
        const isFixed = this.puzzle[r][c] !== 0;
        const isSelected = (r === selR && c === selC);
        const val = this.userGrid[r][c];

        cell.className = `calc-cell ${isFixed ? "sudoku-fixed" : "sudoku-input"}`;
        if (N === 9) cell.style.fontSize = "1.1rem";

        if (isSelected) {
          cell.classList.add("selected");
        } else if (selVal !== 0 && val === selVal) {
          cell.style.backgroundColor = "#FDE8C8";
        } else if (r === selR || c === selC || (Math.floor(r / boxR) === selBoxR && Math.floor(c / boxC) === selBoxC)) {
          cell.style.backgroundColor = isFixed ? "#EFEBE4" : "#FAF6F0";
        }

        if (r % boxR === 0) cell.classList.add("border-top-bold");
        if (r === N - 1) cell.classList.add("border-bottom-bold");
        if (c % boxC === 0) cell.classList.add("border-left-bold");
        if (c === N - 1) cell.classList.add("border-right-bold");

        if (val !== 0) {
          cell.textContent = val;
          if (!isFixed && this.hasDuplicate(r, c, val)) {
            cell.style.color = "#D93025";
            cell.style.fontWeight = "bold";
          }
        }

        cell.onclick = () => {
          if (typeof SoundEngine !== "undefined") SoundEngine.playTap();
          this.selectedCell = { r, c };
          this.render(boardEl);
        };
        boardEl.appendChild(cell);
      }
    }
  },

  checkWin() {
    const N = this.size;
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (this.userGrid[r][c] !== this.solution[r][c]) return false;
      }
    }
    return true;
  }
};
