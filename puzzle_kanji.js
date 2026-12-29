const KanjiEngine = {
  size: 6,
  grid: [],
  userGrid: [],
  holes: [],
  choices: [],
  selectedCell: null,
  recentWords: [],
  currentWords: [],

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
    "花鳥", "風月", "雲海", "氷河", "砂漠", "草原", "密林", "珊瑚", "名城", "秘境",
    "青空", "白雲", "夕暮", "朝焼", "春雨", "五月", "秋風", "木枯", "初雪", "氷柱",
    "竹林", "松原", "梅園", "菊花", "蓮池", "稲穂", "果実", "山菜", "海幸", "山幸",
    "風鈴", "団扇", "浴衣", "花火", "縁日", "祭礼", "神輿", "太鼓", "笛音", "提灯",
    "書斎", "墨汁", "硯石", "巻物", "屏風", "障子", "襖絵", "畳表", "縁側", "茶室",
    "朝露", "夜露", "霜柱", "霧氷", "樹氷", "新雪", "残雪", "雪解", "若葉", "青葉",
    "落葉", "枯葉", "木漏", "木陰", "岩場", "砂浜", "岬角", "湾岸", "離島", "群島",
    "帆船", "漁火", "波濤", "潮風", "海鳴", "水平", "地平", "天蓋", "極光", "彗星"
  ],
  words3: [
    "日本一", "世界一", "大自然", "雪景色", "温泉街", "城下町", "門前町", "瀬戸内",
    "日本海", "太平洋", "文化財", "国宝級", "富士山", "桜吹雪", "紅葉狩", "水平線",
    "地平線", "観光地", "職人技", "新幹線", "五重塔", "大仏殿", "天守閣", "鍾乳洞",
    "万華鏡", "冒険心", "好奇心", "達成感", "深呼吸", "森林浴", "日光浴", "海水浴",
    "初詣客", "参拝客", "御朱印", "展望台", "遊覧船", "露天湯", "名物鍋", "伝統美",
    "春夏秋", "朝昼晩", "花吹雪", "雪化粧", "秋の味", "風物詩", "縁起物", "宝物殿",
    "美術館", "博物館", "水族館", "植物園", "動物園", "遊園地", "商店街", "居酒屋",
    "お茶屋", "和菓子", "懐石膳", "駅弁旅", "夜行船", "始発駅", "終着駅", "秘境駅",
    "一本桜", "千本鳥", "枯山水", "石庭園", "竹細工", "陶芸家", "浮世絵", "水墨画",
    "風林火", "天の川", "流れ星", "三日月", "十六夜", "中秋節", "大晦日", "元旦祭",
    "七夕祭", "盆踊り", "阿波踊", "ねぶた", "雪まつり", "花火師", "刀鍛冶", "宮大工",
    "茶懐石", "精進料", "京野菜", "讃岐麺", "宇治茶", "有田焼", "九谷焼", "備前焼",
    "輪島塗", "西陣織", "友禅染", "江戸切", "風見鶏", "時計台", "赤レン", "石畳道",
    "竹林道", "杉並木", "銀杏並", "桜並木", "梅林園", "菖蒲園", "紫陽花", "彼岸花",
    "金木犀", "沈丁花", "山茶花", "椿の花", "朝顔市", "ほおず", "羽子板", "招き猫"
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
    "明朗快活", "問答無用", "有名無実", "理路整然", "竜頭蛇尾", "良薬苦口", "和気藹々",
    "桜花爛漫", "雪月風花", "行雲流水", "雲外蒼天", "光風霽月", "鏡花水月", "百花斉放",
    "千客万来", "商売繁盛", "無病息災", "家内安全", "五穀豊穣", "天下泰平", "万事休す",
    "奇々怪々", "堂々巡り", "右往左往", "四苦八苦", "七転八起", "九分九厘", "一念発起",
    "一攫千金", "一望千里", "一網打尽", "一目瞭然", "一陽来復", "異口同音", "海闊天空",
    "完全無欠", "気宇壮大", "起承転結", "虚心坦懐", "驚天動地", "金科玉条", "群雄割拠",
    "激動時代", "孤軍奮闘", "国士無双", "才気煥発", "三々五々", "山河襟帯", "山水明媚",
    "獅子奮迅", "縦横無尽", "心頭滅却", "針小棒大", "晴雲秋月", "千紫万紅", "千里同風",
    "全知全能", "相思相愛", "大願成就", "胆大心小", "知行合一", "朝雲暮雨", "天衣無縫",
    "天高馬肥", "電光朝露", "東風解凍", "難攻不落", "二人三脚", "白砂青松", "抜山蓋世",
    "万物斉同", "飛耳長目", "美辞麗句", "風林火山", "粉骨砕身", "平身低頭", "傍目八目",
    "満員御礼", "無念無想", "明眸皓歯", "面目躍如", "門前雀羅", "夜郎自大", "悠悠閑閑",
    "落花流水", "竜吟虎嘯", "流転輪廻", "冷暖自知", "連戦連勝", "和光同塵", "笑門来福",
    "悪戦苦闘", "暗中模索", "一朝一夕", "一刀両断", "一蓮托生", "温厚篤実", "快刀乱麻",
    "感慨無量", "危機管理", "気炎万丈", "吉凶禍福", "急転直下", "牛飲馬食", "狂喜乱舞",
    "苦肉之策", "敬天愛人", "月下氷人", "堅忍不抜", "虎視眈々", "三拝九拝", "四通八達",
    "自給自足", "疾風怒濤", "終始一貫", "出藍之誉", "春風駘蕩", "森厳粛穆", "星羅棋布",
    "清風明月", "千変万化", "前人未踏", "創意工夫"
  ],
  meanings: {
    "一期一会": "一生に一度だけの機会。その時を大切にすること。",
    "花鳥風月": "自然の美しい風景。また、それを愛でる風流な心。",
    "風光明媚": "自然の景色が清らかで美しいこと。",
    "春夏秋冬": "一年を通しての四季の移り変わり。",
    "山紫水明": "山や川の景色が清らかで美しいこと。",
    "温故知新": "昔の事柄を学び直し、そこから新しい知識を得ること。",
    "以心伝心": "言葉を使わなくても、お互いの心が通じ合うこと。",
    "晴耕雨読": "晴れた日は畑を耕し、雨の日は読書をする悠々とした生活。",
    "自画自賛": "自分で自分の作品や行いをほめること。",
    "十人十色": "考え方や好みは人それぞれ違うということ。",
    "一心同体": "複数の人が心を一つにして強く結びつくこと。",
    "四面楚歌": "周囲がすべて敵や反対者で、孤立無援の状態。",
    "臥薪嘗胆": "目的を果たすため、長い間苦労や努力を重ねること。",
    "起死回生": "絶望的な状況から一気に勢いを取り戻すこと。",
    "千載一遇": "千年に一度しか巡り会えないような絶好の機会。",
    "電光石火": "稲妻や火花の光のように、動きが非常に素早いこと。",
    "一石二鳥": "一つの行動で二つの利益を同時に得ること。",
    "弱肉強食": "強い者が弱い者を犠牲にして栄えること。",
    "自業自得": "自分のした悪い行いの報いを自分自身で受けること。",
    "半信半疑": "半分は信じ、半分は疑って迷うこと。",
    "油断大敵": "少しの気の緩みが大きな失敗につながるということ。",
    "五里霧中": "方針や見通しが立たず、迷うこと。",
    "危機一髪": "もう少しで危険な目にあう瀬戸際。",
    "単刀直入": "前置きを省き、すぐに本題に入ること。",
    "森羅万象": "宇宙に存在するあらゆる物事や現象。",
    "百花繚乱": "いろいろな花が美しく咲き乱れること。",
    "明鏡止水": "邪念がなく、澄み切って落ち着いた心境。",
    "疾風迅雷": "激しく吹く風と鳴り響く雷のように、非常に素早いこと。",
    "天真爛漫": "飾らず無邪気で、ありのままの素直な様子。",
    "自由奔放": "自分の思うままに、のびのびと振る舞うこと。",
    "悠々自適": "世間のわずらわしさから離れ、心静かに過ごすこと。",
    "清廉潔白": "心が清らかで私欲がなく、後ろ暗いところがないこと。",
    "質実剛健": "飾り気がなく真面目で、心身ともに強くたくましいこと。",
    "勇往邁進": "目標に向かって恐れず力強く突き進むこと。",
    "不撓不屈": "どんな困難や苦労にも負けず、くじけないこと。",
    "初志貫徹": "最初に心に決めた志を最後までやり通すこと。",
    "大器晩成": "大きな才能を持つ人は、時間をかけて遅れて大成すること。",
    "切磋琢磨": "仲間同士で励まし合い、競い合って向上すること。",
    "泰然自若": "どんなことが起きても慌てず落ち着いている様子。",
    "順風満帆": "物事がすべて思い通りに順調に進むこと。"
  },
  getCleanPools() {
    const w2 = [...new Set(this.words2)].filter(w => w.length === 2);
    const w3 = [...new Set(this.words3)].filter(w => w.length === 3);
    const w4 = [...new Set(this.words4)].filter(w => w.length === 4);
    return { w2, w3, w4 };
  },

  generate(lv = 1) {
    const N = this.size;
    const { w2, w3, w4 } = this.getCleanPools();
    const rawPool = [...w2, ...w3, ...w4];

    const filteredPool = rawPool.filter(w => !this.recentWords.includes(w));
    const allWords = filteredPool.length >= 60 ? filteredPool : rawPool;
    const filtered4 = w4.filter(w => !this.recentWords.includes(w));
    const base4 = filtered4.length >= 15 ? filtered4 : w4;

    let bestGrid = null;
    let bestUsed = [];
    let bestScore = -1;

    for (let attempt = 0; attempt < 300; attempt++) {
      const g = Array.from({ length: N }, () => Array(N).fill(null));
      const dirMap = Array.from({ length: N }, () => Array(N).fill(0));
      const usedWords = new Set();
      let placedCount = 0;
      let crossCount = 0;

      const w0 = base4[Math.floor(Math.random() * base4.length)];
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
        if (placedCount >= 6) break;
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
                  } else if ((c > 0 && g[nr][c - 1] !== null) || (c < N - 1 && g[nr][c + 1] !== null)) {
                    ok = false; break;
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
                  } else if ((r > 0 && g[r - 1][nc] !== null) || (r < N - 1 && g[r + 1][nc] !== null)) {
                    ok = false; break;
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

      const longWordCount = [...usedWords].filter(w => w.length >= 3).length;
      const score = placedCount * 10 + crossCount * 8 + longWordCount * 6;
      if (placedCount >= 4 && score > bestScore) {
        bestScore = score;
        bestGrid = g;
        bestUsed = [...usedWords];
      }
    }
    if (!bestGrid) {
      bestGrid = Array.from({ length: N }, () => Array(N).fill(null));
      const fallback = "花鳥風月";
      for (let k = 0; k < 4; k++) bestGrid[2][1 + k] = fallback[k];
      bestUsed = [fallback];
    }

    this.currentWords = bestUsed;
    this.recentWords.push(...bestUsed);
    if (this.recentWords.length > 40) {
      this.recentWords = this.recentWords.slice(-40);
    }

    this.grid = bestGrid;
    this.userGrid = Array.from({ length: N }, () => Array(N).fill(null));

    const crossCells = [];
    const normalCells = [];
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (this.grid[r][c] === null) continue;
        const hasH = (c > 0 && this.grid[r][c - 1] !== null) || (c < N - 1 && this.grid[r][c + 1] !== null);
        const hasV = (r > 0 && this.grid[r - 1][c] !== null) || (r < N - 1 && this.grid[r + 1][c] !== null);
        if (hasH && hasV) crossCells.push({ r, c });
        else normalCells.push({ r, c });
      }
    }

    const totalActive = crossCells.length + normalCells.length;
    const targetHoles = Math.min(totalActive - 4, lv >= 8 ? 8 : (lv >= 4 ? 7 : 6));
    const ordered = [
      ...crossCells.sort(() => Math.random() - 0.5),
      ...normalCells.sort(() => Math.random() - 0.5)
    ];

    const selectedHoles = [];
    for (const cell of ordered) {
      if (selectedHoles.length >= Math.max(4, targetHoles)) break;
      const adj = selectedHoles.filter(h => Math.abs(h.r - cell.r) + Math.abs(h.c - cell.c) === 1).length;
      if (adj <= 1 || selectedHoles.length < 4) selectedHoles.push(cell);
    }

    this.holes = selectedHoles;
    const answerChars = [];
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (this.grid[r][c] === null) continue;
        if (this.isHole(r, c)) {
          this.userGrid[r][c] = "";
          answerChars.push(this.grid[r][c]);
        } else {
          this.userGrid[r][c] = this.grid[r][c];
        }
      }
    }

    const uniqueAnswers = [...new Set(answerChars)];
    const dummyCount = Math.min(10 - uniqueAnswers.length, lv >= 6 ? 3 : (lv >= 3 ? 2 : 1));
    const dummyPool = rawPool.join("").split("");
    const dummies = new Set();
    let guard = 0;
    while (dummies.size < dummyCount && guard < 100) {
      guard++;
      const ch = dummyPool[Math.floor(Math.random() * dummyPool.length)];
      if (ch && !uniqueAnswers.includes(ch)) dummies.add(ch);
    }

    this.choices = [...uniqueAnswers, ...dummies].sort(() => Math.random() - 0.5);
    this.selectedCell = this.holes[0] || null;
  },
    isHole(r, c) {
    return this.holes.some(h => h.r === r && h.c === c);
  },

  render(boardEl, controlsEl) {
    boardEl.innerHTML = "";
    controlsEl.innerHTML = "";
    const oldMemo = document.getElementById("kanji-meaning-box");
    if (oldMemo) oldMemo.remove();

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
          const isHoleCell = this.isHole(r, c);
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
        if (!this.isHole(r, c)) return;
        this.userGrid[r][c] = ch;
        this.moveNextHole();
        this.render(boardEl, controlsEl);
        if (this.checkWin()) {
          if (typeof onPuzzleClear === "function") onPuzzleClear();
          setTimeout(() => this.renderMeanings(controlsEl), 50);
        }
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
      if (!this.isHole(r, c)) return;
      this.userGrid[r][c] = "";
      this.render(boardEl, controlsEl);
    };
    controlsEl.appendChild(clearBtn);
  },

  moveNextHole() {
    if (this.holes.length === 0) return;
    const curIdx = this.selectedCell
      ? this.holes.findIndex(h => h.r === this.selectedCell.r && h.c === this.selectedCell.c)
      : -1;
    for (let offset = 1; offset <= this.holes.length; offset++) {
      const next = this.holes[(curIdx + offset) % this.holes.length];
      if (this.userGrid[next.r][next.c] === "") {
        this.selectedCell = { r: next.r, c: next.c };
        return;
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
  },

    renderMeanings(controlsEl) {
    if (document.getElementById("kanji-meaning-box")) return;
    const items = this.currentWords.filter(w => this.meanings && this.meanings[w]);
    const box = document.createElement("div");
    box.id = "kanji-meaning-box";
    box.style.cssText = "margin:8px auto 0;padding:8px 12px;background:#FFFDF9;border:1.5px solid #C8B9A6;border-radius:8px;text-align:left;font-size:0.82rem;line-height:1.4;color:#3E362E;";

    const title = document.createElement("div");
    title.style.cssText = "font-weight:bold;margin-bottom:3px;color:#B85D19;";
    title.textContent = "📖 今回の熟語メモ";
    box.appendChild(title);

    if (items.length === 0) {
      const p = document.createElement("div");
      p.textContent = `完成した熟語：${this.currentWords.join(" ・ ")}`;
      box.appendChild(p);
    } else {
      items.forEach(w => {
        const row = document.createElement("div");
        row.style.marginBottom = "3px";
        row.innerHTML = `<strong>【${w}】</strong> ${this.meanings[w]}`;
        box.appendChild(row);
      });
    }

    if (controlsEl && controlsEl.parentNode) {
      controlsEl.parentNode.insertBefore(box, controlsEl.nextSibling);
    }

    // 次の問題や別パズルに切り替わって盤面が書き換わったら自動でメモを消す
    const board = document.getElementById("calc-board");
    if (board) {
      const obs = new MutationObserver(() => { box.remove(); obs.disconnect(); });
      obs.observe(board, { childList: true });
    }
  }
};
