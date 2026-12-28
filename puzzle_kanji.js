const KanjiEngine = {
  size: 6,
  grid: [],
  userGrid: [],
  choices: [],
  selectedCell: null,

  words2: [
    "花見", "月見", "雪見", "紅葉", "桜花", "新緑", "清流", "名水", "温泉", "秘湯",
    "絶景", "名勝", "古都", "城郭", "天守", "神社", "仏閣", "鳥居", "参道", "庭園",
    "風情", "旅情", "郷愁", "伝統", "文化", "歴史", "自然", "森林", "渓谷", "海岸",
    "灯台", "港町", "宿場", "街道", "山頂", "高原", "湿原", "湖畔", "瀑布", "奇岩",
    "星空", "朝霧", "夕映", "春風", "夏雲", "秋月", "冬雪", "和風", "雅趣", "風雅",
    "名産", "特産", "銘菓", "地酒", "陶器", "漆器", "和紙", "織物", "刀剣", "彫刻",
    "希望", "未来", "平和", "感謝", "笑顔", "幸福", "友情", "信頼", "努力", "挑戦",
    "青春", "純情", "熱情", "冷静", "沈着", "勇敢", "誠実", "謙虚", "礼儀", "作法",
    "真理", "知識", "教養", "芸術", "音楽", "絵画", "文学", "詩歌", "俳句", "短歌",
    "茶道", "華道", "書道", "武道", "柔道", "剣道", "弓道", "相撲", "歌舞", "能楽",
    "四季", "夜空", "太陽", "満月", "流星", "銀河", "宇宙", "地球", "山川", "草木",
    "花鳥", "風月", "雲海", "氷河", "砂漠", "草原", "密林", "珊瑚", "名城", "秘境"
  ],

  words3: [
    "日本一", "世界一", "大自然", "雪景色", "温泉街", "城下町", "門前町", "瀬戸内",
    "日本海", "太平洋", "文化財", "国宝級", "富士山", "桜吹雪", "紅葉狩", "水平線",
    "地平線", "観光地", "職人技", "新幹線", "五重塔", "大仏殿", "天守閣", "鍾乳洞",
    "万華鏡", "冒険心", "好奇心", "達成感", "深呼吸", "森林浴", "日光浴", "海水浴",
    "初詣客", "参拝客", "御朱印", "展望台", "遊覧船", "露天湯", "名物鍋", "伝統美"
  ],

  words4: [
    "一期一会", "花鳥風月", "風光明媚", "春夏秋冬", "山紫水明", "温故知新", "以心伝心",
    "晴耕雨読", "自画自賛", "十人十色", "一心同体", "四面楚歌", "臥薪嘗胆", "起死回生",
    "千載一遇", "電光石火", "一石二鳥", "弱肉強食", "自業自得", "半信半疑", "油断大敵",
    "五里霧中", "危機一髪", "単刀直入", "森羅万象", "百花繚乱", "明鏡止水", "疾風迅雷",
    "天真爛漫", "自由奔放", "悠々自適", "清廉潔白", "質実剛健", "勇往邁進", "不撓不屈",
    "初志貫徹", "大器晩成", "切磋琢磨", "泰然自若", "順風満帆", "古今東西", "老若男女",
    "津々浦々", "奇想天外", "前代未聞", "空前絶後", "唯一無二", "試行錯誤", "臨機応変",
    "東奔西走", "南船北馬", "破顔一笑", "百発百中", "一心不乱", "有言実行", "威風堂々",
    "言語道断", "意気投合", "栄枯盛衰", "因果応報", "海千山千", "画竜点睛", "勧善懲悪",
    "疑心暗鬼", "九死一生", "空理空論", "軽挙妄動", "厚顔無恥", "公明正大", "五臓六腑",
    "才色兼備", "三寒四温", "支離滅裂", "自暴自棄", "取捨選択", "主客転倒", "心機一転",
    "神出鬼没", "水魚之交", "晴天霹靂", "絶体絶命", "前途洋々", "大義名分", "大同小異",
    "竹馬之友", "朝令暮改", "天変地異", "独立独歩", "日進月歩", "八方美人", "半死半生",
    "百戦錬磨", "表裏一体", "不眠不休", "文武両道", "平穏無事", "本末転倒", "無我夢中",
        "明朗快活", "問答無用", "有名無実", "理路整然", "竜頭蛇尾", "良薬苦口", "和気藹々"
  ],

  generate(lv = 1) {
    const N = 6;
    const allWords = [...this.words3, ...this.words4];
    let bestGrid = null;
    let bestScore = -1;

    for (let attempt = 0; attempt < 250; attempt++) {
      const g = Array.from({ length: N }, () => Array(N).fill(null));
      const dirMap = Array.from({ length: N }, () => Array(N).fill(0));
      const usedWords = new Set();
      let placedCount = 0;
      let crossCount = 0;

      const firstPool = [...this.words4].sort(() => Math.random() - 0.5);
      const w0 = firstPool[0];
      const r0 = 1 + Math.floor(Math.random() * 2);
      const c0 = Math.floor(Math.random() * 3);
      for (let k = 0; k < w0.length; k++) {
        g[r0][c0 + k] = w0[k];
        dirMap[r0][c0 + k] = 1;
      }
      usedWords.add(w0);
      placedCount++;

      const candidates = [...allWords].sort(() => Math.random() - 0.5);
      for (const word of candidates) {
        if (placedCount >= 5) break;
        if (usedWords.has(word)) continue;
        const len = word.length;
        let placed = false;

        for (let r = 0; r < N && !placed; r++) {
          for (let c = 0; c < N && !placed; c++) {
            if (g[r][c] === null) continue;
            const ch = g[r][c];
            const existingDir = dirMap[r][c];

            for (let idx = 0; idx < len; idx++) {
              if (word[idx] !== ch) continue;

              if (existingDir === 1) {
                const sr = r - idx;
                if (sr < 0 || sr + len > N) continue;
                if (sr > 0 && g[sr - 1][c] !== null) continue;
                if (sr + len < N && g[sr + len][c] !== null) continue;

                let ok = true;
                let crosses = 0;
                for (let k = 0; k < len; k++) {
                  const nr = sr + k;
                  if (g[nr][c] !== null) {
                    if (g[nr][c] !== word[k] || dirMap[nr][c] !== 1) { ok = false; break; }
                    crosses++;
                  } else {
                    if ((c > 0 && g[nr][c - 1] !== null) || (c < N - 1 && g[nr][c + 1] !== null)) {
                      ok = false; break;
                    }
                  }
                }
                if (ok && crosses === 1) {
                  for (let k = 0; k < len; k++) {
                    g[sr + k][c] = word[k];
                    dirMap[sr + k][c] |= 2;
                  }
                  usedWords.add(word);
                  placed = true;
                  placedCount++;
                  crossCount++;
                  break;
                }
              } else if (existingDir === 2) {
                const sc = c - idx;
                if (sc < 0 || sc + len > N) continue;
                if (sc > 0 && g[r][sc - 1] !== null) continue;
                if (sc + len < N && g[r][sc + len] !== null) continue;

                let ok = true;
                let crosses = 0;
                for (let k = 0; k < len; k++) {
                  const nc = sc + k;
                  if (g[r][nc] !== null) {
                    if (g[r][nc] !== word[k] || dirMap[r][nc] !== 2) { ok = false; break; }
                    crosses++;
                  } else {
                    if ((r > 0 && g[r - 1][nc] !== null) || (r < N - 1 && g[r + 1][nc] !== null)) {
                      ok = false; break;
                    }
                  }
                }
                if (ok && crosses === 1) {
                  for (let k = 0; k < len; k++) {
                    g[r][sc + k] = word[k];
                    dirMap[r][sc + k] |= 1;
                  }
                  usedWords.add(word);
                  placed = true;
                  placedCount++;
                  crossCount++;
                  break;
                }
              }
            }
          }
        }
      }

      const score = placedCount * 10 + crossCount * 8;
      if (placedCount >= 4 && score > bestScore) {
        bestScore = score;
        bestGrid = g;
      }
    }

    this.grid = bestGrid;
    this.userGrid = Array.from({ length: N }, () => Array(N).fill(null));

    const activeCells = [];
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (this.grid[r][c] !== null) activeCells.push({ r, c });
      }
    }

    const targetHoles = Math.min(activeCells.length - 5, lv >= 8 ? 8 : (lv >= 4 ? 7 : 6));
    const holes = [...activeCells].sort(() => Math.random() - 0.5).slice(0, Math.max(5, targetHoles));
    const answerChars = [];

    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (this.grid[r][c] === null) continue;
        if (holes.some(h => h.r === r && h.c === c)) {
          this.userGrid[r][c] = "";
          answerChars.push(this.grid[r][c]);
        } else {
          this.userGrid[r][c] = this.grid[r][c];
        }
      }
    }

    this.choices = [...new Set(answerChars)].sort(() => Math.random() - 0.5);
    this.selectedCell = holes[0];
  },

  render(boardEl, controlsEl) {
    boardEl.innerHTML = "";
    controlsEl.innerHTML = "";
    const N = this.size;
    boardEl.style.display = "grid";
    boardEl.style.padding = "0";
    boardEl.style.gridTemplateColumns = `repeat(${N}, 1fr)`;
    boardEl.style.gridTemplateRows = `repeat(${N}, 1fr)`;

    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const cell = document.createElement("div");
        if (this.grid[r][c] === null) {
          cell.className = "kak-black";
          cell.style.background = "#4A4238";
          cell.style.border = "1px solid #5C5248";
        } else {
          const isHoleCell = (this.userGrid[r][c] === "" || this.choices.includes(this.userGrid[r][c]));
          cell.className = `calc-cell ${isHoleCell ? "sudoku-input" : "sudoku-fixed"}`;
          cell.style.border = "1.5px solid #8C7F70";
          cell.style.fontSize = "1.35rem";
          if (this.selectedCell && this.selectedCell.r === r && this.selectedCell.c === c) {
            cell.classList.add("selected");
            cell.style.boxShadow = "inset 0 0 0 2.5px #E68A2E";
          }
          cell.textContent = this.userGrid[r][c];
          cell.onclick = () => {
            if (!isHoleCell) return;
            if (typeof SoundEngine !== "undefined") SoundEngine.playTap();
            this.selectedCell = { r, c };
            this.render(boardEl, controlsEl);
          };
        }
        boardEl.appendChild(cell);
      }
    }

    const cols = Math.min(5, Math.max(3, this.choices.length));
    controlsEl.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    this.choices.forEach(ch => {
      const btn = document.createElement("button");
      btn.className = "num-btn";
      btn.style.fontSize = "1.15rem";
      btn.style.padding = "10px 0";
      btn.textContent = ch;
      btn.onclick = () => {
        if (typeof SoundEngine !== "undefined") SoundEngine.playTap();
        if (!this.selectedCell) return;
        const { r, c } = this.selectedCell;
        this.userGrid[r][c] = ch;
        this.moveNextHole();
        this.render(boardEl, controlsEl);
        if (this.checkWin()) onPuzzleClear();
      };
      controlsEl.appendChild(btn);
    });

    const clearBtn = document.createElement("button");
    clearBtn.className = "num-btn clear";
    clearBtn.style.gridColumn = `span ${cols}`;
    clearBtn.style.padding = "8px 0";
    clearBtn.style.fontSize = "0.85rem";
    clearBtn.textContent = "選択マスの漢字を消す";
    clearBtn.onclick = () => {
      if (typeof SoundEngine !== "undefined") SoundEngine.playTap();
      if (!this.selectedCell) return;
      const { r, c } = this.selectedCell;
      this.userGrid[r][c] = "";
      this.render(boardEl, controlsEl);
    };
    controlsEl.appendChild(clearBtn);
  },

  moveNextHole() {
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        if (this.grid[r][c] !== null && this.userGrid[r][c] === "") {
          this.selectedCell = { r, c };
          return;
        }
      }
    }
  },

  checkWin() {
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        if (this.grid[r][c] !== null && this.userGrid[r][c] !== this.grid[r][c]) return false;
      }
    }
    return true;
  }
};
