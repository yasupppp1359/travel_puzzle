const CalcudokuEngine = {
  size: 4,
  solution: [],
  userGrid: [],
  cages: [],
  selectedCell: { r: 0, c: 0 },

  generate(gridSize = 4) {
    this.size = gridSize;
    const N = this.size;
    const maxAttempts = N >= 6 ? 2500 : 1200;

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      if (this.tryBuildBoard() && this.isLogicallySolvable()) {
        this.userGrid = Array.from({ length: N }, () => Array(N).fill(0));
        this.selectedCell = { r: 0, c: 0 };
        return;
      }
    }

    // 壊れていたフォールバック配列を完全修復（4×4確定盤面）
    this.size = 4;
    this.solution = [,
 ,
 ,
      [4, 3, 2, 1]
    ];
    this.cages = [
      { cells: [{ r: 0, c: 0 }, { r: 1, c: 0 }], label: "3+" },
      { cells: [{ r: 0, c: 1 }, { r: 0, c: 2 }], label: "6×" },
      { cells: [{ r: 0, c: 3 }], label: "4" },
      { cells: [{ r: 1, c: 1 }, { r: 2, c: 1 }], label: "3-" },
      { cells: [{ r: 1, c: 2 }, { r: 1, c: 3 }], label: "7+" },
      { cells: [{ r: 2, c: 0 }, { r: 3, c: 0 }], label: "7+" },
      { cells: [{ r: 2, c: 2 }, { r: 2, c: 3 }], label: "2÷" },
      { cells: [{ r: 3, c: 1 }, { r: 3, c: 2 }, { r: 3, c: 3 }], label: "6+" }
    ];
    this.userGrid = Array.from({ length: 4 }, () => Array(4).fill(0));
    this.selectedCell = { r: 0, c: 0 };
  },
  tryBuildBoard() {
    const N = this.size;
    const baseNums = Array.from({ length: N }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    let board = Array.from({ length: N }, (_, r) =>
      Array.from({ length: N }, (_, c) => baseNums[(r + c) % N])
    );

    board.sort(() => Math.random() - 0.5);
    const colOrder = Array.from({ length: N }, (_, i) => i).sort(() => Math.random() - 0.5);
    board = board.map(row => colOrder.map(c => row[c]));

    this.solution = board;
    const visited = Array.from({ length: N }, () => Array(N).fill(false));
    this.cages = [];

    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (visited[r][c]) continue;
        const cells = [{ r, c }];
        visited[r][c] = true;

        const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]].sort(() => Math.random() - 0.5);
        for (const [dr, dc] of dirs) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < N && nc >= 0 && nc < N && !visited[nr][nc] && cells.length < 3) {
            if (Math.random() < 0.62) {
              visited[nr][nc] = true;
              cells.push({ r: nr, c: nc });
            }
          }
        }

        const vals = cells.map(pos => this.solution[pos.r][pos.c]);
        let label = "";
        if (cells.length === 1) {
          label = `${vals[0]}`;
        } else if (cells.length === 2) {
          const [a, b] = vals.sort((x, y) => y - x);
          const ops = ["+", "×"];
          if (a - b > 0) ops.push("-");
          if (a % b === 0 && b !== 1) ops.push("÷");
          const op = ops[Math.floor(Math.random() * ops.length)];
          if (op === "+") label = `${a + b}+`;
          if (op === "×") label = `${a * b}×`;
          if (op === "-") label = `${a - b}-`;
          if (op === "÷") label = `${a / b}÷`;
        } else {
          const sum = vals.reduce((s, v) => s + v, 0);
          label = `${sum}+`;
        }

        cells.sort((a, b) => (a.r - b.r) || (a.c - b.c));
        this.cages.push({ cells, label });
      }
    }
    return true;
  },
  evalCageOp(vals, label) {
    const op = label.slice(-1);
    const target = parseInt(label, 10);
    if (vals.length === 1) return vals[0] === target;
    if (op === "+") return vals.reduce((a, b) => a + b, 0) === target;
    if (op === "×") return vals.reduce((a, b) => a * b, 1) === target;
    if (op === "-") return Math.abs(vals[0] - vals[1]) === target;
    if (op === "÷") {
      const [a, b] = vals[0] >= vals[1] ? [vals[0], vals[1]] : [vals[1], vals[0]];
      return a / b === target;
    }
    return false;
  },

  isLogicallySolvable() {
    const N = this.size;
    const allNums = Array.from({ length: N }, (_, i) => i + 1);
    const cands = Array.from({ length: N }, () =>
      Array.from({ length: N }, () => new Set(allNums))
    );

    let changed = true;
    while (changed) {
      changed = false;
      for (const cage of this.cages) {
        const len = cage.cells.length;
        const allowed = Array.from({ length: len }, () => new Set());
        const search = (idx, curVals) => {
          if (idx === len) {
            if (this.evalCageOp(curVals, cage.label)) curVals.forEach((v, i) => allowed[i].add(v));
            return;
          }
          const pos = cage.cells[idx];
          for (const v of cands[pos.r][pos.c]) {
            const conflict = cage.cells.slice(0, idx).some((p, i) =>
              (p.r === pos.r || p.c === pos.c) && curVals[i] === v
            );
            if (!conflict) { curVals.push(v); search(idx + 1, curVals); curVals.pop(); }
          }
        };
        search(0, []);
        cage.cells.forEach((pos, i) => {
          for (const v of [...cands[pos.r][pos.c]]) {
            if (!allowed[i].has(v)) { cands[pos.r][pos.c].delete(v); changed = true; }
          }
        });
      }
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          if (cands[r][c].size === 1) {
            const fixed = [...cands[r][c]][0];
            for (let k = 0; k < N; k++) {
              if (k !== c && cands[r][k].delete(fixed)) changed = true;
              if (k !== r && cands[k][c].delete(fixed)) changed = true;
            }
          }
        }
      }
    }
    return cands.every(row => row.every(s => s.size === 1));
  },
  render(boardEl) {
    boardEl.innerHTML = "";
    const N = this.size;
    boardEl.style.gridTemplateColumns = `repeat(${N}, 1fr)`;
    boardEl.style.gridTemplateRows = `repeat(${N}, 1fr)`;

    const cageMap = Array.from({ length: N }, () => Array(N).fill(-1));
    this.cages.forEach((cage, idx) => {
      cage.cells.forEach(pos => { cageMap[pos.r][pos.c] = idx; });
    });

    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const cell = document.createElement("div");
        cell.className = "calc-cell";
        if (this.selectedCell.r === r && this.selectedCell.c === c) cell.classList.add("selected");

        const myCage = cageMap[r][c];
        if (r === 0 || cageMap[r - 1][c] !== myCage) cell.classList.add("border-top-bold");
        if (r === N - 1 || cageMap[r + 1][c] !== myCage) cell.classList.add("border-bottom-bold");
        if (c === 0 || cageMap[r][c - 1] !== myCage) cell.classList.add("border-left-bold");
        if (c === N - 1 || cageMap[r][c + 1] !== myCage) cell.classList.add("border-right-bold");

        const cageObj = this.cages[myCage];
        if (cageObj.cells[0].r === r && cageObj.cells[0].c === c) {
          const hint = document.createElement("span");
          hint.className = "cage-hint";
          hint.textContent = cageObj.label;
          const cageVals = cageObj.cells.map(p => this.userGrid[p.r][p.c]);
          if (cageVals.every(v => v > 0)) {
            const ok = this.evalCageOp(cageVals, cageObj.label);
            hint.style.color = ok ? "#1B7A3E" : "#C92A2A";
            hint.style.fontWeight = "bold";
          }
          cell.appendChild(hint);
        }

        const val = this.userGrid[r][c];
        if (val !== 0) {
          const valSpan = document.createElement("span");
          valSpan.textContent = val;
          const hasDup = Array.from({ length: N }, (_, k) =>
            (k !== c && this.userGrid[r][k] === val) || (k !== r && this.userGrid[k][c] === val)
          ).some(Boolean);
          if (hasDup) { valSpan.style.color = "#D93025"; valSpan.style.fontWeight = "bold"; }
          cell.appendChild(valSpan);
        }

        cell.onclick = () => { this.selectedCell = { r, c }; this.render(boardEl); };
        boardEl.appendChild(cell);
      }
    }
  },

  checkWin() {
    const N = this.size;
    for (let r = 0; r < N; r++) {
      const rowSet = new Set(), colSet = new Set();
      for (let c = 0; c < N; c++) {
        if (this.userGrid[r][c] === 0) return false;
        rowSet.add(this.userGrid[r][c]);
        colSet.add(this.userGrid[c][r]);
      }
      if (rowSet.size !== N || colSet.size !== N) return false;
    }
    return this.cages.every(cage =>
      this.evalCageOp(cage.cells.map(p => this.userGrid[p.r][p.c]), cage.label)
    );
  }
};
