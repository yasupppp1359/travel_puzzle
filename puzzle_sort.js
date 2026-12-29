const ColorSortEngine = {
  tubes: [],
  capacity: 4,
  selectedIdx: -1,
  initialState: [],
  history: [],
  moves: 0,
  onWinCallback: null,

  palette: [
    "#7FB069", // 宇治抹茶
    "#B39CD0", // 富良野ラベンダー
    "#F2A6A6", // 桜ラテ
    "#F4D35E", // 柚子ハチミツ
    "#76B5C5", // ラムネソーダ
    "#C89666", // ほうじ茶
    "#9E7B9B"  // 巨峰ジュース
  ],

  generate(colorCount = 4, onWin = null) {
    this.onWinCallback = onWin;
    this.selectedIdx = -1;
    this.history = [];
    this.moves = 0;
    const colors = this.palette.slice(0, colorCount);

    let pool = [];
    colors.forEach(col => {
      for (let i = 0; i < this.capacity; i++) pool.push(col);
    });

    let valid = false;
    while (!valid) {
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      this.tubes = [];
      for (let i = 0; i < colorCount; i++) {
        this.tubes.push(pool.slice(i * this.capacity, (i + 1) * this.capacity));
      }
      this.tubes.push([], []);
      // すでに完成しているボトルが1本もない状態にする
      valid = !this.tubes.some(t => t.length === this.capacity && t.every(c => c === t[0]));
    }

    this.initialState = JSON.parse(JSON.stringify(this.tubes));
  },

  reset(boardEl) {
    this.tubes = JSON.parse(JSON.stringify(this.initialState));
    this.selectedIdx = -1;
    this.history = [];
    this.moves = 0;
    if (boardEl) this.render(boardEl);
  },

  undo(boardEl) {
    if (this.history.length === 0) return;
    if (typeof SoundEngine !== "undefined") SoundEngine.playTap();
    this.tubes = this.history.pop();
    this.moves = Math.max(0, this.moves - 1);
    this.selectedIdx = -1;
    if (boardEl) this.render(boardEl);
  },
  tapTube(idx, boardEl) {
    if (this.selectedIdx === -1) {
      if (this.tubes[idx].length > 0) {
        if (typeof SoundEngine !== "undefined") SoundEngine.playTap();
        this.selectedIdx = idx;
      }
    } else if (this.selectedIdx === idx) {
      this.selectedIdx = -1;
    } else {
      const moved = this.pour(this.selectedIdx, idx);
      if (moved && typeof SoundEngine !== "undefined") SoundEngine.playPop();
      this.selectedIdx = -1;
    }
    this.render(boardEl);

    if (this.checkWin() && this.onWinCallback) {
      setTimeout(() => this.onWinCallback(this.moves), 200);
    }
  },

  pour(fromIdx, toIdx) {
    const fromTube = this.tubes[fromIdx];
    const toTube = this.tubes[toIdx];
    if (fromTube.length === 0 || toTube.length >= this.capacity) return false;

    const movingColor = fromTube[fromTube.length - 1];
    if (toTube.length > 0 && toTube[toTube.length - 1] !== movingColor) return false;

    this.history.push(JSON.parse(JSON.stringify(this.tubes)));
    while (
      fromTube.length > 0 &&
      fromTube[fromTube.length - 1] === movingColor &&
      toTube.length < this.capacity
    ) {
      toTube.push(fromTube.pop());
    }
    this.moves++;
    return true;
  },

  checkWin() {
    return this.tubes.every(tube => {
      if (tube.length === 0) return true;
      return tube.length === this.capacity && tube.every(c => c === tube[0]);
    });
  },

  render(boardEl) {
    boardEl.innerHTML = "";
    this.tubes.forEach((tube, idx) => {
      const tubeEl = document.createElement("div");
      const isComplete = tube.length === this.capacity && tube.every(c => c === tube[0]);
      tubeEl.className = `sort-tube ${this.selectedIdx === idx ? "selected" : ""}`;
      if (isComplete) tubeEl.style.boxShadow = "0 0 0 2.5px #4CAF50";
      tube.forEach(color => {
        const layer = document.createElement("div");
        layer.className = "sort-liquid";
        layer.style.backgroundColor = color;
        tubeEl.appendChild(layer);
      });
      tubeEl.onclick = () => this.tapTube(idx, boardEl);
      boardEl.appendChild(tubeEl);
    });

    if (!boardEl.parentNode) return;
    let bar = document.getElementById("colorsort-toolbar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "colorsort-toolbar";
      bar.style.cssText = "display:flex;gap:8px;justify-content:center;align-items:center;margin-top:10px;font-size:0.85rem;";
      boardEl.parentNode.insertBefore(bar, boardEl.nextSibling);
    }
    bar.innerHTML = `<span>手数: <b>${this.moves}</b></span>`;
    const undoBtn = document.createElement("button");
    undoBtn.className = "num-btn";
    undoBtn.style.cssText = "padding:6px 12px;font-size:0.85rem;width:auto;";
    undoBtn.textContent = `↩ 1手戻す (${this.history.length})`;
    undoBtn.disabled = this.history.length === 0;
    undoBtn.onclick = () => this.undo(boardEl);

    const resetBtn = document.createElement("button");
    resetBtn.className = "num-btn clear";
    resetBtn.style.cssText = "padding:6px 12px;font-size:0.85rem;width:auto;";
    resetBtn.textContent = "🔄 最初から";
    resetBtn.onclick = () => { if (typeof SoundEngine !== "undefined") SoundEngine.playTap(); this.reset(boardEl); };
    bar.append(undoBtn, resetBtn);
  }
};
