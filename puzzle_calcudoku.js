const CalcudokuEngine = {
  size: 4,
  solution: [],
  userGrid: [],
  cages: [],
  selectedCell: { r: 0, c: 0 },

  // 指定サイズ（4, 5, 6）で新しい問題を自動生成
  generate(gridSize = 4) {
    this.size = gridSize;
    const N = this.size;
    let baseNums = Array.from({ length: N }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    let board = Array.from({ length: N }, (_, r) =>
      Array.from({ length: N }, (_, c) => baseNums[(r + c) % N])
    );

    board.sort(() => Math.random() - 0.5);
    const colOrder = Array.from({ length: N }, (_, i) => i).sort(() => Math.random() - 0.5);
    board = board.map(row => colOrder.map(c => row[c]));

    this.solution = board;
    this.userGrid = Array.from({ length: N }, () => Array(N).fill(0));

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
            if (Math.random() < 0.65) {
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
          const op = Math.random() < 0.6 ? "+" : "×";
          const res = op === "+" ? vals.reduce((s, v) => s + v, 0) : vals.reduce((s, v) => s * v, 1);
          label = `${res}${op}`;
        }

        cells.sort((a, b) => (a.r - b.r) || (a.c - b.c));
        this.cages.push({ cells, label });
      }
    }
    this.selectedCell = { r: 0, c: 0 };
  },

  // 盤面をHTMLに描画
    render(boardEl) {
    boardEl.innerHTML = "";
    const N = this.size;
    boardEl.style.gridTemplateColumns = `repeat(${N}, 1fr)`;
    boardEl.style.gridTemplateRows = `repeat(${N}, 1fr)`;


    // 各マスがどのケージに属するかマップ化
    const cageMap = Array.from({ length: N }, () => Array(N).fill(-1));
    this.cages.forEach((cage, idx) => {
      cage.cells.forEach(pos => { cageMap[pos.r][pos.c] = idx; });
    });

    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const cell = document.createElement("div");
        cell.className = "calc-cell";
        if (this.selectedCell.r === r && this.selectedCell.c === c) {
          cell.classList.add("selected");
        }

        const myCage = cageMap[r][c];
        // 隣接マスとケージが違えば太線にする
        if (r === 0 || cageMap[r - 1][c] !== myCage) cell.classList.add("border-top-bold");
        if (r === N - 1 || cageMap[r + 1][c] !== myCage) cell.classList.add("border-bottom-bold");
        if (c === 0 || cageMap[r][c - 1] !== myCage) cell.classList.add("border-left-bold");
        if (c === N - 1 || cageMap[r][c + 1] !== myCage) cell.classList.add("border-right-bold");

        // ケージの先頭マスならヒントラベルを表示
        const cageObj = this.cages[myCage];
        if (cageObj.cells[0].r === r && cageObj.cells[0].c === c) {
          const hint = document.createElement("span");
          hint.className = "cage-hint";
          hint.textContent = cageObj.label;
          cell.appendChild(hint);
        }

        if (this.userGrid[r][c] !== 0) {
          const valSpan = document.createElement("span");
          valSpan.textContent = this.userGrid[r][c];
          cell.appendChild(valSpan);
        }

        cell.onclick = () => {
          this.selectedCell = { r, c };
          this.render(boardEl);
        };
        boardEl.appendChild(cell);
      }
    }
  },

  // 正解判定（ラテン方陣条件＋全ケージの計算一致）
  checkWin() {
    const N = this.size;
    for (let r = 0; r < N; r++) {
      const rowSet = new Set();
      const colSet = new Set();
      for (let c = 0; c < N; c++) {
        if (this.userGrid[r][c] === 0) return false;
        rowSet.add(this.userGrid[r][c]);
        colSet.add(this.userGrid[c][r]);
      }
      if (rowSet.size !== N || colSet.size !== N) return false;
    }

    for (const cage of this.cages) {
      const vals = cage.cells.map(p => this.userGrid[p.r][p.c]);
      const op = cage.label.slice(-1);
      const target = parseInt(cage.label, 10);

      if (cage.cells.length === 1) {
        if (vals[0] !== parseInt(cage.label, 10)) return false;
      } else if (op === "+") {
        if (vals.reduce((a, b) => a + b, 0) !== target) return false;
      } else if (op === "×") {
        if (vals.reduce((a, b) => a * b, 1) !== target) return false;
      } else if (op === "-") {
        if (Math.abs(vals[0] - vals[1]) !== target) return false;
      } else if (op === "÷") {
        const [a, b] = vals.sort((x, y) => y - x);
        if (a / b !== target) return false;
      }
    }
    return true;
  }
};
