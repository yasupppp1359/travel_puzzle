const ColorSortEngine = {
  tubes: [],
  capacity: 4,
  selectedIdx: -1,
  initialState: [],
  onWinCallback: null,

  // 大人パステルなご当地ドリンク色（抹茶・ラベンダー・桜・柚子・ソーダ・ほうじ茶・ぶどう）
  palette: [
    "#7FB069", // 宇治抹茶
    "#B39CD0", // 富良野ラベンダー
    "#F2A6A6", // 桜ラテ
    "#F4D35E", // 柚子ハチミツ
    "#76B5C5", // ラムネソーダ
    "#C89666", // ほうじ茶
    "#9E7B9B"  // 巨峰ジュース
  ],

  // 色数を指定して問題を自動生成（colorCount: 3〜6色 + 空ボトル2本）
  generate(colorCount = 4, onWin = null) {
    this.onWinCallback = onWin;
    this.selectedIdx = -1;
    const colors = this.palette.slice(0, colorCount);

    // すでに完成した状態からシャッフル（またはランダム配置）して作成
    let pool = [];
    colors.forEach(col => {
      for (let i = 0; i < this.capacity; i++) pool.push(col);
    });

    // 最初から揃いすぎないようシャッフル
    do {
      pool.sort(() => Math.random() - 0.5);
      this.tubes = [];
      for (let i = 0; i < colorCount; i++) {
        this.tubes.push(pool.slice(i * this.capacity, (i + 1) * this.capacity));
      }
      // 空のボトルを2本追加
      this.tubes.push([]);
      this.tubes.push([]);
    } while (this.checkWin());

    // やり直し用に初期配置を保存
    this.initialState = JSON.parse(JSON.stringify(this.tubes));
  },

  reset() {
    this.tubes = JSON.parse(JSON.stringify(this.initialState));
    this.selectedIdx = -1;
  },

  // ボトルをタップしたときの移動ロジック
  tapTube(idx, boardEl) {
    if (this.selectedIdx === -1) {
      if (this.tubes[idx].length > 0) {
        this.selectedIdx = idx;
      }
    } else if (this.selectedIdx === idx) {
      this.selectedIdx = -1;
    } else {
      this.pour(this.selectedIdx, idx);
      this.selectedIdx = -1;
    }
    this.render(boardEl);

    if (this.checkWin() && this.onWinCallback) {
      setTimeout(() => this.onWinCallback(), 200);
    }
  },

  pour(fromIdx, toIdx) {
    const fromTube = this.tubes[fromIdx];
    const toTube = this.tubes[toIdx];
    if (fromTube.length === 0 || toTube.length >= this.capacity) return;

    const movingColor = fromTube[fromTube.length - 1];
    if (toTube.length > 0 && toTube[toTube.length - 1] !== movingColor) return;

    // 同じ色が連続している分だけまとめて注ぐ
    while (
      fromTube.length > 0 &&
      fromTube[fromTube.length - 1] === movingColor &&
      toTube.length < this.capacity
    ) {
      toTube.push(fromTube.pop());
    }
  },

  checkWin() {
    return this.tubes.every(tube => {
      if (tube.length === 0) return true;
      if (tube.length !== this.capacity) return false;
      return tube.every(c => c === tube[0]);
    });
  },

  render(boardEl) {
    boardEl.innerHTML = "";
    this.tubes.forEach((tube, idx) => {
      const tubeEl = document.createElement("div");
      tubeEl.className = `sort-tube ${this.selectedIdx === idx ? "selected" : ""}`;
      tube.forEach(color => {
        const layer = document.createElement("div");
        layer.className = "sort-liquid";
        layer.style.backgroundColor = color;
        tubeEl.appendChild(layer);
      });
      tubeEl.onclick = () => this.tapTube(idx, boardEl);
      boardEl.appendChild(tubeEl);
    });
  }
};
