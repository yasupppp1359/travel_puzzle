// ▼ 1. saveData の初期値に treasureMissCount を追加
let saveData = {
  currentSpotId: "hokkaido_1",
  miles: 0,
  spotClears: {},
  favoriteSpots: [],
  ownedHorses: [],
  treasureSpots: [],
  treasureMissCount: 0, // ← 追加（新規スポット連続ハズレ回数）
  freeCalcLv: 1,
  freeSortLv: 1,
  freePicLv: 1,
  freeKakLv: 1,
  freeSudLv: 1,
  freeKanLv: 1
};


let currentPlayMode = "story";
let currentActivePuzzleType = "calc";

const MAP_REGIONS = [
  { id: "海外遺産", label: "✈️ 海外遺産", isWorld: true },
  { id: "東北", label: "東北" },
  { id: "北海道", label: "北海道" },
  { id: "中国", label: "中国" },
  { id: "中部", label: "中部" },
  { id: "関東", label: "関東" },
  { id: "九州沖縄", label: "九州・沖縄" },
  { id: "四国", label: "四国" },
  { id: "近畿", label: "近畿" }
];

let selectedMapRegion = "北海道";

window.onload = () => {
  const saved = localStorage.getItem("travel_novel_puzzle_v1");
  if (saved) {
    const parsed = JSON.parse(saved);
    saveData = { ...saveData, ...parsed };
  }
    SoundEngine.init();
  updateHomeScreen();
  renderNovelScreen();

};

function saveGame() {
  localStorage.setItem("travel_novel_puzzle_v1", JSON.stringify(saveData));
}

function getCurrentSpot() {
  return TRAVEL_SPOTS.find(s => s.id === saveData.currentSpotId) || TRAVEL_SPOTS.at(0);
}

function goScreen(screenName) {
  document.getElementById("home-view").classList.add("hidden");
  document.getElementById("novel-topbar").classList.add("hidden");
  document.getElementById("novel-view").classList.add("hidden");
  document.getElementById("free-view").classList.add("hidden");

  if (screenName === "home") {
    updateHomeScreen();
    document.getElementById("home-view").classList.remove("hidden");
  } else if (screenName === "novel") {
    renderNovelScreen();
    document.getElementById("novel-topbar").classList.remove("hidden");
    document.getElementById("novel-view").classList.remove("hidden");
  } else if (screenName === "free") {
    updateFreeScreen();
    document.getElementById("free-view").classList.remove("hidden");
  }
}

function updateHomeScreen() {
  ensureTreasureSpots();
  checkHorseAchievements(false);

  const clearedSpots = Object.values(saveData.spotClears).filter(c => c > 0).length;
  document.getElementById("home-progress").textContent = `${clearedSpots}/${TRAVEL_SPOTS.length}`;
  document.getElementById("home-miles").textContent = saveData.miles;
  const spot = getCurrentSpot();
  document.getElementById("home-last-spot").textContent = `現在地：${spot.spotName}`;
  const ownedCount = (saveData.ownedHorses || []).length;
  document.getElementById("home-horse-count").textContent = `収集数：${ownedCount}/${HORSE_PLUSHIES.length} 頭`;
}



// ノベル画面の更新
const REGION_FILE_KEYS = {
  "北海道": "hokkaido", "東北": "tohoku", "関東": "kanto", "中部": "chubu",
  "近畿": "kinki", "中国": "chugoku", "四国": "shikoku", "九州沖縄": "kyushu", "海外遺産": "world"
};

// .jpg と .png の両方を自動で試して読み込む便利関数
function loadImgWithFallback(imgEl, basePath, emojiEl) {
  imgEl.style.display = "inline";
  if (emojiEl) emojiEl.style.display = "none";
  imgEl.onerror = () => {
    imgEl.onerror = () => {
      imgEl.style.display = "none";
      if (emojiEl) emojiEl.style.display = "inline";
    };
    imgEl.src = `${basePath}.png`;
  };
  imgEl.src = `${basePath}.jpg`;
}

function renderNovelScreen() {
  const spot = getCurrentSpot();
  const clearCount = saveData.spotClears[spot.id] || 0;

  // 都道府県単位の背景（bg_kyoto.jpg または bg_kyoto.png）を読み込み
  const prefKey = spot.id.split("_").at(0);
  const fallbackGrad = spot.bgGradient || "linear-gradient(180deg, #88B093 0%, #DCE6D5 60%, #9FB396 100%)";
  document.getElementById("main-bg").style.backgroundImage =
    `url('images/bg_${prefKey}.jpg'), url('images/bg_${prefKey}.png'), ${fallbackGrad}`;

      ensureTreasureSpots();
  document.getElementById("ui-spot-name").textContent = spot.spotName;
  document.getElementById("ui-miles").textContent = saveData.miles;



  // 地方ごとの案内人立ち絵（npc_kinki.png / .jpg）を読み込み
  const regKey = REGION_FILE_KEYS[spot.region] || "kinki";
  const npcImg = document.getElementById("npc-img");
  const npcEmoji = document.getElementById("npc-emoji");
  npcEmoji.textContent = spot.npcEmoji || "👘";
  loadImgWithFallback(npcImg, `images/npc_${regKey}`, npcEmoji);

  document.getElementById("ui-speaker").textContent = spot.npcName;
  document.getElementById("ui-dialog").textContent = spot.introText;



  const starText = clearCount === 0 ? "未クリア" : `制覇済 ★×${clearCount}`;
            const pNames = { sort: "カラーソート", picross: "ピクロス", kakuro: "ミニ・カックロ", sudoku: "ミニ数独", kanji: "漢字パズル", calc: "カルクドク" };

  document.getElementById("btn-puzzle-type").textContent = pNames[spot.puzzleType] || "カルクドク";

 document.getElementById("ui-spot-stars").textContent = starText;

  // クリア済みの場合は次のスポットへ即移動できるボタンを先頭に追加
  const menu = document.getElementById("choice-menu");
  const oldNextBtn = document.getElementById("btn-next-spot");
  if (oldNextBtn) oldNextBtn.remove();

    if (clearCount > 0) {
    const nextSpot = findNextSpot(spot);
    if (nextSpot) {
      const isNextWorld = (nextSpot.region === "海外遺産");
      const btn = document.createElement("button");
      btn.id = "btn-next-spot";
      btn.className = "choice-btn";
      btn.style.background = isNextWorld ? "rgba(123, 150, 184, 0.95)" : "rgba(111, 143, 114, 0.95)";
      const label = isNextWorld ? `✈️ 次へフライト：${nextSpot.spotName} (500💰)` : `➡️ 次へ出発：${nextSpot.spotName}`;
      btn.innerHTML = `<span>${label}</span><span class="star-tag">NEW</span>`;
      btn.onclick = () => {
        if (isNextWorld) {
          if (saveData.miles < 500) {
            alert("海外への渡航費（500マイル）が足りません！");
            return;
          }
          if (!confirm(`✈️ 渡航費 500マイルを使って「${nextSpot.spotName}」へ飛びますか？`)) return;
          saveData.miles -= 500;
        }
        saveData.currentSpotId = nextSpot.id;
        saveGame();
        renderNovelScreen();
      };
      menu.prepend(btn);
    }
  }

}

function findNextSpot(currentSpot) {
  // 同じ県内の未クリアスポットを優先、なければ全体の未クリアスポットを返す
  const samePref = TRAVEL_SPOTS.find(s => s.pref === currentSpot.pref && !(saveData.spotClears[s.id] > 0));
  if (samePref) return samePref;
  return TRAVEL_SPOTS.find(s => !(saveData.spotClears[s.id] > 0)) || null;
}

function showSpotTrivia() {
  const spot = getCurrentSpot();
  const clearCount = saveData.spotClears[spot.id] || 0;
  document.getElementById("ui-speaker").textContent = "🐦 旅の相棒";
  if (clearCount === 0) {
    document.getElementById("ui-dialog").textContent = "まずはこの場所の謎を1回解いてみよう！クリアすると名産品と歴史解説が図鑑に載るよ♪";
  } else {
    document.getElementById("ui-dialog").textContent = `【図鑑登録済：${spot.itemName}】\n${spot.trivia}`;
  }
}


function talkWithPartner() {
  if (typeof SoundEngine !== "undefined") SoundEngine.playPop();
  // 約35%の確率で相棒が突然「難読漢字クイズ」を出してくる！
  if (typeof PARTNER_KANJI_QUIZ !== "undefined" && Math.random() < 0.35) {
    openPartnerKanjiQuiz();
    return;
  }
  const spot = getCurrentSpot();
  const prefList = (typeof PREF_TRIVIA !== "undefined" && PREF_TRIVIA[spot.pref]) || [];
  const regList = (typeof REGION_TRIVIA !== "undefined" && REGION_TRIVIA[spot.region]) || [];
  const pool = prefList.length > 0 ? prefList : (regList.length > 0 ? regList : ["いい天気だね！今日もパズルで頭をスッキリさせよう♪"]);
  const msg = pool[Math.floor(Math.random() * pool.length)];

  document.getElementById("ui-speaker").textContent = "🐦 旅の相棒（豆知識）";
  document.getElementById("ui-dialog").textContent = `【${spot.pref}の豆トリビア】\n${msg}`;
}



// フリーモード画面更新＆10問おきのメリハリ難易度計算
function getCalcStageInfo(lv) {
  const isBoss = (lv % 10 === 0); // 10問おきに特別難問！
  let size = 4;
  if (lv >= 30) {
    size = isBoss ? 6 : 5;
  } else {
    size = isBoss ? 5 : 4;
  }
  return { size, isBoss };
}

function updateFreeScreen() {
  const lv = saveData.freeCalcLv || 1;
  const info = getCalcStageInfo(lv);
  const tag = info.isBoss ? "【★10問目・特別難問】" : "【通常ステージ】";
  document.getElementById("free-lv-calc").textContent = `Lv.${lv}`;
  document.getElementById("free-desc-calc").textContent = `${tag} サイズ：${info.size}×${info.size}（10問ごとにサイズUP＆報酬2倍！）`;

    const sLv = saveData.freeSortLv || 1;
  const isSortBoss = (sLv % 10 === 0);
  const colors = sLv >= 20 ? (isSortBoss ? 6 : 5) : (isSortBoss ? 5 : 4);
  document.getElementById("free-lv-sort").textContent = `Lv.${sLv}`;
  document.getElementById("free-desc-sort").textContent = `${isSortBoss ? "【★10問目・特別難問】" : "【無心ステージ】"} ドリンク${colors}色（10問ごとに色数UP！）`;

    const pLv = saveData.freePicLv || 1;
  const pSize = (pLv >= 20 || pLv % 10 === 0) ? 12 : 8;
  document.getElementById("free-lv-pic").textContent = `Lv.${pLv}`;
  document.getElementById("free-desc-pic").textContent = `${pLv % 10 === 0 ? "【★10問目・特別難問】" : "【無心アート】"} ${pSize}×${pSize}ドット絵ロジック`;


    const kLv = saveData.freeKakLv || 1;
  document.getElementById("free-lv-kak").textContent = `Lv.${kLv}`;
  document.getElementById("free-desc-kak").textContent = `${kLv % 10 === 0 ? "【★10問目・特別難問】" : "【王道脳トレ】"} 理詰め確定ミニ・カックロ`;

    const sudLv = saveData.freeSudLv || 1;
  const sudSize = (sudLv >= 20 || sudLv % 10 === 0) ? 9 : 6;
  document.getElementById("free-lv-sud").textContent = `Lv.${sudLv}`;
  document.getElementById("free-desc-sud").textContent = `${sudLv % 10 === 0 ? "【★10問目・特別難問】" : "【王道ナンプレ】"} サイズ：${sudSize}×${sudSize}`;

    const kanLv = saveData.freeKanLv || 1;
  document.getElementById("free-lv-kan").textContent = `Lv.${kanLv}`;
  document.getElementById("free-desc-kan").textContent = `${kanLv % 10 === 0 ? "【★10問目・虫食い増量】" : "【思考ワード】"} 二〜四字熟語の網の目クロス`;

}



function switchPuzzleUI(type) {
  currentActivePuzzleType = type;
  document.getElementById("puzzle-miles").textContent = saveData.miles;
  document.getElementById("puzzle-clear-banner").classList.add("hidden");

      const isGridNum = (type === "calc" || type === "sudoku" || type === "kanji");
  document.getElementById("calc-board").classList.toggle("hidden", !isGridNum);
  document.getElementById("calc-numpad").classList.toggle("hidden", !isGridNum);
 document.getElementById("calc-numpad").classList.toggle("hidden", !isGridNum);

  document.getElementById("sort-board").classList.toggle("hidden", type !== "sort");
  document.getElementById("sort-controls").classList.toggle("hidden", type !== "sort");
  document.getElementById("pic-board").classList.toggle("hidden", type !== "picross");
  document.getElementById("pic-controls").classList.toggle("hidden", type !== "picross");
    document.getElementById("kak-board").classList.toggle("hidden", type !== "kakuro");
  document.getElementById("kak-tools").classList.toggle("hidden", type !== "kakuro");
  document.getElementById("kak-numpad").classList.toggle("hidden", type !== "kakuro");
  document.getElementById("puzzle-view").classList.remove("hidden");
}

function setupNumpad(size) {
  const pad = document.getElementById("calc-numpad");
  pad.innerHTML = "";
  const cols = (size >= 9) ? 5 : (size + 1);
  pad.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
  for (let i = 1; i <= size; i++) {
    const btn = document.createElement("button");
    btn.className = "num-btn";
    btn.textContent = i;
    btn.onclick = () => inputNumber(i);
    pad.appendChild(btn);
  }
  const clearBtn = document.createElement("button");
  clearBtn.className = "num-btn clear";
  clearBtn.textContent = "消す";
  clearBtn.onclick = () => inputNumber(0);
  pad.appendChild(clearBtn);
}


function startSpotPuzzle() {
  currentPlayMode = "story";
  const spot = getCurrentSpot();
  const clearCount = saveData.spotClears[spot.id] || 0;
  // クリア回数に応じて実効レベルがアップ（最大Lv.10まで上昇）
  const lv = Math.min(10, (spot.level || 1) + clearCount);


  if (spot.puzzleType === "sort") {
    const colors = lv >= 8 ? 6 : (lv >= 5 ? 5 : 4);
    switchPuzzleUI("sort");
    document.getElementById("puzzle-title").textContent = `🍹 ドリンク・カラーソート（Lv.${lv}）`;
    document.getElementById("puzzle-rule-text").textContent = `ボトルをタップして同じ色のドリンク（${colors}色）を1本にまとめよう！`;
    ColorSortEngine.generate(colors, () => onPuzzleClear());
    ColorSortEngine.render(document.getElementById("sort-board"));
    } else if (spot.puzzleType === "picross") {
    const size = lv >= 8 ? 12 : 8;
    const isRandom = (lv >= 5 && lv <= 7) || lv >= 10;
    switchPuzzleUI("picross");
    document.getElementById("puzzle-title").textContent = `🎨 ピクロス（Lv.${lv} / ${size}×${size}）`;
    document.getElementById("puzzle-rule-text").textContent = "数字の数だけ連続してマスを塗ろう！（理詰め確定問題）";
    PicrossEngine.generate((artName) => onPuzzleClear(artName), isRandom, size);
    PicrossEngine.render(document.getElementById("pic-board"));

    } else if (spot.puzzleType === "kakuro") {
    const size = lv >= 5 ? 6 : 4;
    switchPuzzleUI("kakuro");
    document.getElementById("puzzle-title").textContent = `🔢 ミニ・カックロ（Lv.${lv}）`;
    document.getElementById("puzzle-rule-text").textContent = "同じ列に1〜9を重複せず入れて、斜線ヒントの合計にしよう！";
    KakuroEngine.generate(size, () => onPuzzleClear());
    KakuroEngine.render(document.getElementById("kak-board"));
   } else if (spot.puzzleType === "sudoku") {
    const size = lv >= 8 ? 9 : 6;
    switchPuzzleUI("sudoku");
    SudokuEngine.generate(size);
    setupNumpad(size);
    document.getElementById("puzzle-title").textContent = `💠 ミニ数独（Lv.${lv} / ${size}×${size}）`;
    document.getElementById("puzzle-rule-text").textContent = `縦・横・太枠ブロックに1〜${size}が1つずつ入るよ！`;
    SudokuEngine.render(document.getElementById("calc-board"));
   } else if (spot.puzzleType === "kanji") {
    switchPuzzleUI("kanji");
    KanjiEngine.generate(lv);
    document.getElementById("puzzle-title").textContent = `🀄 熟語クロス（Lv.${lv}）`;
    document.getElementById("puzzle-rule-text").textContent = "空きマスに漢字を入れて、縦と横の二〜四字熟語をすべて完成させよう！";
    KanjiEngine.render(document.getElementById("calc-board"), document.getElementById("calc-numpad"));

  } else {

    const size = lv >= 8 ? 6 : (lv >= 5 ? 5 : 4);
    switchPuzzleUI("calc");
    CalcudokuEngine.generate(size);
    setupNumpad(size);
    document.getElementById("puzzle-title").textContent = `🧠 カルクドク（Lv.${lv} / ${size}×${size}）`;
    document.getElementById("puzzle-rule-text").textContent = `縦・横に1〜${size}が1つずつ入るよ。左上の計算になるように入れよう！`;
    CalcudokuEngine.render(document.getElementById("calc-board"));
  }
}

function startFreeCalcudoku() {
  currentPlayMode = "free_calc";
  const lv = saveData.freeCalcLv || 1;
  const info = getCalcStageInfo(lv);
  switchPuzzleUI("calc");
  CalcudokuEngine.generate(info.size);
  setupNumpad(info.size);
  document.getElementById("puzzle-title").textContent = `🧠 ${info.isBoss ? "★特別難問 " : ""}カルクドク Lv.${lv}（${info.size}×${info.size}）`;
  document.getElementById("puzzle-rule-text").textContent = `縦・横に1〜${info.size}が1つずつ入るよ。枠の計算が合うように埋めよう！`;
  CalcudokuEngine.render(document.getElementById("calc-board"));
}

function startFreeColorSort() {
  currentPlayMode = "free_sort";
  const lv = saveData.freeSortLv || 1;
  const isBoss = (lv % 10 === 0);
  const colors = lv >= 20 ? (isBoss ? 6 : 5) : (isBoss ? 5 : 4);
  switchPuzzleUI("sort");
  document.getElementById("puzzle-title").textContent = `🍹 ${isBoss ? "★特別難問 " : ""}カラーソート Lv.${lv}（${colors}色）`;
  document.getElementById("puzzle-rule-text").textContent = "同じ色のドリンクを1本のボトルに揃えよう！";
  ColorSortEngine.generate(colors, () => onPuzzleClear());
  ColorSortEngine.render(document.getElementById("sort-board"));
}

function startFreePicross() {
  currentPlayMode = "free_pic";
  const lv = saveData.freePicLv || 1;
  const isBoss = (lv % 10 === 0);
  const size = (lv >= 20 || isBoss) ? 12 : 8;
  switchPuzzleUI("picross");
  document.getElementById("puzzle-title").textContent = `🎨 ${isBoss ? "★特別難問 " : ""}ピクロス Lv.${lv}（${size}×${size}）`;
  document.getElementById("puzzle-rule-text").textContent = "数字の数だけ連続してマスを塗ろう！（理詰め確定問題）";
  PicrossEngine.generate((artName) => onPuzzleClear(artName), !isBoss, size);
  PicrossEngine.render(document.getElementById("pic-board"));
}


function startFreeKakuro() {
  currentPlayMode = "free_kak";
  const lv = saveData.freeKakLv || 1;
  const isBoss = (lv % 10 === 0);
  const size = (lv >= 10 || isBoss) ? 6 : 4;
  switchPuzzleUI("kakuro");
  document.getElementById("puzzle-title").textContent = `🔢 ${isBoss ? "★特別難問 " : ""}カックロ Lv.${lv}`;
  document.getElementById("puzzle-rule-text").textContent = "1〜9を重複せず入れて、斜線ヒントの合計にしよう！";
  KakuroEngine.generate(size, () => onPuzzleClear());
  KakuroEngine.render(document.getElementById("kak-board"));
}

function startFreeSudoku() {
  currentPlayMode = "free_sud";
  const lv = saveData.freeSudLv || 1;
  const isBoss = (lv % 10 === 0);
  const size = (lv >= 20 || isBoss) ? 9 : 6;
  switchPuzzleUI("sudoku");
  SudokuEngine.generate(size);
  setupNumpad(size);
  document.getElementById("puzzle-title").textContent = `💠 ${isBoss ? "★特別難問 " : ""}ミニ数独 Lv.${lv}（${size}×${size}）`;
  document.getElementById("puzzle-rule-text").textContent = `縦・横・太枠ブロックに1〜${size}が1つずつ入るよ！`;
  SudokuEngine.render(document.getElementById("calc-board"));
}

function startFreeKanji() {
  currentPlayMode = "free_kan";
  const lv = saveData.freeKanLv || 1;
  const isBoss = (lv % 10 === 0);
  switchPuzzleUI("kanji");
  KanjiEngine.generate(lv);
  document.getElementById("puzzle-title").textContent = `🀄 ${isBoss ? "★特別難問 " : ""}熟語クロス Lv.${lv}`;
  document.getElementById("puzzle-rule-text").textContent = "空きマスに漢字を入れて、縦と横の二〜四字熟語をすべて完成させよう！";
  KanjiEngine.render(document.getElementById("calc-board"), document.getElementById("calc-numpad"));
}



function setPicrossMode(mode) { SoundEngine.playTap(); PicrossEngine.mode = mode; PicrossEngine.render(document.getElementById("pic-board")); }
function resetColorSort() { SoundEngine.playPop(); ColorSortEngine.reset(); ColorSortEngine.render(document.getElementById("sort-board")); }
function quitPuzzle() { SoundEngine.playTap(); document.getElementById("puzzle-view").classList.add("hidden"); }

function inputNumber(num) {
  SoundEngine.playTap();
  if (currentActivePuzzleType === "sudoku") {
    const { r, c } = SudokuEngine.selectedCell;
    if (SudokuEngine.puzzle[r][c] !== 0) return; // 初期配置の固定マスは変更不可
    SudokuEngine.userGrid[r][c] = num;
    SudokuEngine.render(document.getElementById("calc-board"));
    if (SudokuEngine.checkWin()) onPuzzleClear();
    return;
  }
  const { r, c } = CalcudokuEngine.selectedCell;
  CalcudokuEngine.userGrid[r][c] = num;
  CalcudokuEngine.render(document.getElementById("calc-board"));
  if (CalcudokuEngine.checkWin()) onPuzzleClear();
}


function inputKakuro(num) {
  if (!KakuroEngine.selectedCell) return;
  if (typeof SoundEngine !== "undefined") SoundEngine.playTap();
  KakuroEngine.handleInput(num);
  KakuroEngine.render(document.getElementById("kak-board"));
  if (KakuroEngine.checkWin()) {
    KakuroEngine.commitTrial();
    onPuzzleClear();
  }
}



function onPuzzleClear(extraTitle = "") {
  SoundEngine.playClear();
  document.getElementById("calc-numpad").classList.add("hidden");
  document.getElementById("sort-controls").classList.add("hidden");
    document.getElementById("pic-controls").classList.add("hidden");
  document.getElementById("kak-tools").classList.add("hidden");
  document.getElementById("kak-numpad").classList.add("hidden");


  const isFree = currentPlayMode.startsWith("free_");
  const nextFreeBtn = document.getElementById("btn-clear-next-free");
  const finishBtn = document.getElementById("btn-clear-finish");

  if (isFree) {
    nextFreeBtn.classList.remove("hidden");
    finishBtn.textContent = "📋 一覧へ戻る";
  } else {
    nextFreeBtn.classList.add("hidden");
    finishBtn.textContent = "完了して次へ進む";
  }

  const msg = extraTitle ? `✨「${extraTitle}」が完成しました！` : "✨ お見事！パズルが完成しました！";
  document.getElementById("clear-banner-msg").textContent = msg;
  document.getElementById("puzzle-clear-banner").classList.remove("hidden");
}

function finishAndClosePuzzle(continueNext = false) {
  if (currentPlayMode.startsWith("free_")) {
    const keyMap = {
      free_calc: "freeCalcLv",
      free_sort: "freeSortLv",
      free_pic: "freePicLv",
      free_kak: "freeKakLv",
      free_sud: "freeSudLv",
      free_kan: "freeKanLv"
    };
    const startMap = {
      free_calc: startFreeCalcudoku,
      free_sort: startFreeColorSort,
      free_pic: startFreePicross,
      free_kak: startFreeKakuro,
      free_sud: startFreeSudoku,
      free_kan: startFreeKanji
    };

    const mode = currentPlayMode;
    const key = keyMap[mode];
    const clearedLv = saveData[key] || 1;
    const isBoss = (clearedLv % 10 === 0);
    const reward = isBoss ? 400 : 200;
    saveData[key] = clearedLv + 1;
    saveData.miles += reward;
    const newAchieves = checkHorseAchievements(false);
    saveGame();

    if (continueNext && startMap[mode]) {
      startMap[mode]();
    } else {
      document.getElementById("puzzle-view").classList.add("hidden");
      updateFreeScreen();
    }

    if (newAchieves.length > 0) {
      queueHorseGetPopups(newAchieves.map(h => ({ horse: h, reason: "🎊 実績達成おめでとう！ 🎊" })));
    }
    return;
  }

  // ▼ 2. finishAndClosePuzzle のストーリークリア部分を以下に差し替え
  document.getElementById("puzzle-view").classList.add("hidden");

  // クリア記録を更新する前に当たりスポットの整合性をチェック
  ensureTreasureSpots();

  const spot = getCurrentSpot();
  const isFirstClear = !(saveData.spotClears[spot.id] > 0);
  saveData.spotClears[spot.id] = (saveData.spotClears[spot.id] || 0) + 1;
  saveData.miles += 500;

  const newAchieves = checkHorseAchievements(false);
  let foundDailyHorse = null;

  // 未踏破スポットの初クリア時のみお宝判定＆天井カウントを進める
  if (isFirstClear) {
    const unownedDaily = HORSE_PLUSHIES.filter(
      h => h.type === "daily" && !(saveData.ownedHorses || []).includes(h.id)
    );

    if (unownedDaily.length > 0) {
      const missCount = (saveData.treasureMissCount || 0) + 1;
      const isTreasureHit = (saveData.treasureSpots || []).includes(spot.id) || missCount >= 20;

      if (isTreasureHit) {
        foundDailyHorse = unownedDaily[Math.floor(Math.random() * unownedDaily.length)];
        saveData.ownedHorses.push(foundDailyHorse.id);
        saveData.treasureMissCount = 0; // 天井カウントをリセット
        rerollTreasureSpots();          // 新しく未踏破から30ヶ所を再抽選
      } else {
        saveData.treasureMissCount = missCount;
      }
    }
  }

  saveGame();
  renderNovelScreen();

  document.getElementById("ui-speaker").textContent = spot.npcName;
  document.getElementById("ui-dialog").textContent =
    `🎉 クリア！（+500マイル獲得）\n${spot.clearText}\n\n${spot.trivia}`;

  const popupList = [];
  if (foundDailyHorse) {
    popupList.push({ horse: foundDailyHorse, reason: "🎁 相棒がお宝を拾ってきたよ！ 🎁" });
  }
  newAchieves.forEach(h => {
    popupList.push({ horse: h, reason: "🎊 実績達成おめでとう！ 🎊" });
  });

  if (isFirstClear) {
    openSpotGetModal(spot, popupList);
  } else if (popupList.length > 0) {
    queueHorseGetPopups(popupList);
  }

}



// モーダル制御（日本地図・図鑑）
function openModal(id) {
  if (id === "modal-map") {
    selectedMapRegion = getCurrentSpot().region;
    renderJapanMap();
  }
      if (id === "modal-dex") renderDexList();
  if (id === "modal-horse") renderHorseGallery();
  if (id === "modal-backup") prepareBackupModal();
  document.getElementById(id).classList.remove("hidden");

}


function closeModal(id) {
  document.getElementById(id).classList.add("hidden");
}

function renderJapanMap() {
  const grid = document.getElementById("japan-map-grid");
  grid.innerHTML = "";

  MAP_REGIONS.forEach(reg => {
    const spotsInReg = TRAVEL_SPOTS.filter(s => s.region === reg.id);
    const clearedInReg = spotsInReg.filter(s => (saveData.spotClears[s.id] || 0) > 0).length;

    const btn = document.createElement("button");
    btn.className = `map-region-btn ${reg.isWorld ? "world" : ""} ${selectedMapRegion === reg.id ? "active" : ""}`;
    btn.innerHTML = `${reg.label}<span>(${clearedInReg}/${spotsInReg.length})</span>`;
    btn.onclick = () => {
      selectedMapRegion = reg.id;
      renderJapanMap();
    };
    grid.appendChild(btn);
  });

  renderPrefList();
}

function renderPrefList() {
  const container = document.getElementById("pref-list");
  container.innerHTML = "";
  const spotsInReg = TRAVEL_SPOTS.filter(s => s.region === selectedMapRegion);

  if (spotsInReg.length === 0) {
    container.innerHTML = `<div class="list-item"><p>この地方のスポットは準備中です！</p></div>`;
    return;
  }

    const isWorld = (selectedMapRegion === "海外遺産");
  const unvisitedOnly = document.getElementById("chk-unvisited-only")?.checked || false;
  const prefs = [...new Set(spotsInReg.map(s => s.pref))];

  let shownCount = 0;
  prefs.forEach(prefName => {
    const prefSpots = spotsInReg.filter(s => s.pref === prefName);
    const clearedCount = prefSpots.filter(s => (saveData.spotClears[s.id] || 0) > 0).length;
    if (unvisitedOnly && clearedCount >= prefSpots.length) return;
    shownCount++;
    const targetSpot = prefSpots.find(s => !(saveData.spotClears[s.id] > 0)) || prefSpots.at(0);


    const div = document.createElement("div");
    div.className = "list-item";
    div.style.cursor = "pointer";
    const feeBadge = isWorld ? `<span style="color:#D96B27; font-size:0.75rem;">✈️ 渡航費 500💰</span>` : "";

    div.innerHTML = `
      <div class="list-item-header">
        <span>${isWorld ? "🌍" : "📍"} ${prefName}（${targetSpot.spotName}）</span>
        <span>${clearedCount}/${prefSpots.length} 制覇</span>
      </div>


      <p style="display:flex; justify-content:space-between;">
        <span>タップで未クリアのスポットへ出発</span>
        ${feeBadge}
      </p>
    `;

    div.onclick = () => {
      if (isWorld && saveData.currentSpotId !== targetSpot.id) {
        if (saveData.miles < 500) {
          alert("海外への渡航費（500マイル）が足りません！日本国内の旅やフリーパズルで貯めよう♪");
          return;
        }
        if (!confirm(`✈️ ${prefName}（${targetSpot.spotName}）へ出発しますか？\n（渡航費：500マイル消費 / 所持：${saveData.miles}マイル）`)) {
          return;
        }
        saveData.miles -= 500;
      }
            saveData.currentSpotId = targetSpot.id;
      saveGame();
      renderNovelScreen();
      closeModal("modal-map");
    };
    container.appendChild(div);
  });

  if (shownCount === 0) {
    container.innerHTML = `<div class="list-item"><p>🎉 この地方のスポットはすべて制覇済みです！</p></div>`;
  }
}

let selectedDexRegion = "北海道";


function renderDexList() {
  if (!saveData.favoriteSpots) saveData.favoriteSpots = [];
  const counts = Object.values(saveData.spotClears);
  const totalCleared = counts.filter(c => c > 0).length;
  const bronze = counts.filter(c => c === 2).length;
  const silver = counts.filter(c => c >= 3 && c <= 4).length;
  const gold = counts.filter(c => c >= 5).length;

  document.getElementById("dex-progress-text").innerHTML =
    `収集：<strong>${totalCleared}/${TRAVEL_SPOTS.length}</strong> ｜ ❤️${saveData.favoriteSpots.length} ｜ 🥇${gold} 🥈${silver} 🥉${bronze}`;

  const regions = ["お気に入り", "北海道", "東北", "関東", "中部", "近畿", "中国", "四国", "九州沖縄", "海外遺産"];
  const tabBox = document.getElementById("dex-region-tabs");
  tabBox.innerHTML = "";

  regions.forEach(reg => {
    const btn = document.createElement("button");
    btn.className = `dex-tab-btn ${selectedDexRegion === reg ? "active" : ""}`;
    if (reg === "お気に入り") {
      btn.textContent = `❤️ 行きたい(${saveData.favoriteSpots.length})`;
    } else {
      btn.textContent = reg === "九州沖縄" ? "九州・沖縄" : reg;
    }
    btn.onclick = () => {
      selectedDexRegion = reg;
      renderDexList();
    };
    tabBox.appendChild(btn);
  });

  renderDexPrefGroups();
}


function renderDexPrefGroups() {
  const container = document.getElementById("dex-list");
  container.innerHTML = "";
  const favSet = new Set(saveData.favoriteSpots || []);

  const spotsInReg = selectedDexRegion === "お気に入り"
    ? TRAVEL_SPOTS.filter(s => favSet.has(s.id))
    : TRAVEL_SPOTS.filter(s => s.region === selectedDexRegion);

  if (spotsInReg.length === 0 && selectedDexRegion === "お気に入り") {
    container.innerHTML = `<div class="list-item" style="text-align:center; padding:20px;"><p>まだ「行きたいリスト」に登録された場所がありません。<br>図鑑の名所を開いて「🤍 行きたいリストに登録」を押すとここに集まります♪</p></div>`;
    return;
  }

  const prefs = [...new Set(spotsInReg.map(s => s.pref))];
  prefs.forEach(prefName => {
    const prefSpots = spotsInReg.filter(s => s.pref === prefName);
    const clearedNum = prefSpots.filter(s => (saveData.spotClears[s.id] || 0) > 0).length;

    const groupDiv = document.createElement("div");
    groupDiv.className = "dex-pref-group";
    groupDiv.innerHTML = `
      <div class="dex-pref-title">
        <span>📍 ${prefName}</span>
        <span>${clearedNum} / ${prefSpots.length}</span>
      </div>
      <div class="dex-spot-grid"></div>
    `;

    const grid = groupDiv.querySelector(".dex-spot-grid");
    prefSpots.forEach(spot => {
      const clearCount = saveData.spotClears[spot.id] || 0;
      const isUnlocked = clearCount > 0;
      const isFav = favSet.has(spot.id);
      const card = document.createElement("div");
      card.className = `dex-card ${isUnlocked ? "" : "locked"}`;

      let medalHtml = "";
      if (clearCount >= 5) medalHtml = `<span class="medal-badge">🥇</span>`;
      else if (clearCount >= 3) medalHtml = `<span class="medal-badge">🥈</span>`;
      else if (clearCount === 2) medalHtml = `<span class="medal-badge">🥉</span>`;
      const favHtml = isFav ? `<span class="fav-badge">❤️</span>` : "";

      card.innerHTML = `
        <div class="dex-thumb">
          <img src="images/dex_${spot.id}.jpg" alt="" onerror="if(!this.dataset.tried){this.dataset.tried=1;this.src='images/dex_${spot.id}.png';}else{this.style.display='none';this.nextElementSibling.style.display='inline';}">
          <span style="display:none;">🗻</span>
          ${favHtml}${medalHtml}
        </div>
        <div class="dex-card-name">${isUnlocked ? spot.itemName : "？？？<br><span style='color:#D96B27;font-size:0.6rem;'>▶ 出発する</span>"}</div>
      `;

      if (isUnlocked) {
        card.onclick = () => openDexDetail(spot);
      } else {
        card.onclick = () => {
          const isWorld = (spot.region === "海外遺産");
          if (isWorld && saveData.currentSpotId !== spot.id) {
            if (saveData.miles < 500) {
              alert("海外への渡航費（500マイル）が足りません！日本国内の旅やフリーパズルで貯めよう♪");
              return;
            }
            if (!confirm(`✈️ 渡航費 500マイルを使って「${spot.pref}（${spot.spotName}）」へ出発しますか？`)) return;
            saveData.miles -= 500;
          } else {
            if (!confirm(`📍 「${spot.pref}（${spot.spotName}）」へ出発しますか？`)) return;
          }
          saveData.currentSpotId = spot.id;
          saveGame();
          closeModal("modal-dex");
          goScreen("novel");
        };
      }
      grid.appendChild(card);
    });
    container.appendChild(groupDiv);
  });
}
function toggleSpotFavorite(spotId) {
  if (!saveData.favoriteSpots) saveData.favoriteSpots = [];
  const idx = saveData.favoriteSpots.indexOf(spotId);
  if (idx >= 0) {
    saveData.favoriteSpots.splice(idx, 1);
  } else {
    saveData.favoriteSpots.push(spotId);
    if (typeof SoundEngine !== "undefined") SoundEngine.playPop();
  }
  saveGame();
  const spot = TRAVEL_SPOTS.find(s => s.id === spotId);
  if (spot) openDexDetail(spot);
  renderDexList();
}

function openDexDetail(spot) {
  const clearCount = saveData.spotClears[spot.id] || 0;
  const isFav = (saveData.favoriteSpots || []).includes(spot.id);
  document.getElementById("detail-pref").textContent = `${spot.region} / ${spot.pref}（クリア：${clearCount}回）`;
  document.getElementById("detail-title").textContent = spot.itemName;

  const imgBox = document.getElementById("detail-img-box");
  imgBox.innerHTML = `
    <img src="images/dex_${spot.id}.jpg" alt="${spot.itemName}" onerror="if(!this.dataset.tried){this.dataset.tried=1;this.src='images/dex_${spot.id}.png';}else{this.style.display='none';this.nextElementSibling.style.display='inline';}">
    <span style="display:none;">🗻</span>
  `;

  // メダル段階解放コラム（データがあれば専用文、未設定でも現地豆知識を表示）
  const extraSilver = spot.silverTrivia || `${spot.pref}を訪れる際は、地元の郷土料理や季節ごとの祭事とあわせて巡るのがおすすめです。`;
  const extraGold = spot.goldTrivia || `時間帯や季節によってまったく違う表情を見せる名所です。じっくり時間をとって散策してみましょう！`;

  const silverBlock = clearCount >= 3
    ? `<div class="dex-bonus-box unlocked"><strong>🥈 銀メダル解放：現地通の豆知識</strong><p>${extraSilver}</p></div>`
    : `<div class="dex-bonus-box locked">🔒 <strong>🥈 銀メダル（3回クリア）</strong>で現地通の豆知識が解放！</div>`;

  const goldBlock = clearCount >= 5
    ? `<div class="dex-bonus-box unlocked gold"><strong>🥇 金メダル解放：旅のベストガイド</strong><p>${extraGold}</p></div>`
    : `<div class="dex-bonus-box locked">🔒 <strong>🥇 金メダル（5回クリア）</strong>で旅のベストガイドが解放！</div>`;

  document.getElementById("detail-trivia").innerHTML = `
    <div style="margin-bottom:10px; line-height:1.65;">${spot.trivia}</div>
    ${silverBlock}
    ${goldBlock}
  `;

  // お気に入りボタンをタイトル下に動的挿入（重複防止）
  let favBtn = document.getElementById("btn-toggle-fav-spot");
  if (!favBtn) {
    favBtn = document.createElement("button");
    favBtn.id = "btn-toggle-fav-spot";
    favBtn.className = "fav-toggle-btn";
    const titleEl = document.getElementById("detail-title");
    titleEl.parentNode.insertBefore(favBtn, titleEl.nextSibling);
  }
  favBtn.className = `fav-toggle-btn ${isFav ? "active" : ""}`;
  favBtn.textContent = isFav ? "❤️ 行きたいリストに登録済み（解除する）" : "🤍 実際に行ってみたい！リストに登録";
  favBtn.onclick = () => toggleSpotFavorite(spot.id);

  const btn = document.getElementById("btn-revisit-spot");
  const remain = Math.max(0, 5 - clearCount);
  btn.textContent = remain > 0
    ? `✈️ この場所へ移動する（🥇金メダルまであと${remain}回）`
    : `✈️ この場所へ移動する（🥇金メダル達成済！）`;

  btn.onclick = () => {
    const isWorld = (spot.region === "海外遺産");
    if (isWorld && saveData.currentSpotId !== spot.id) {
      if (saveData.miles < 500) {
        alert("海外への渡航費（500マイル）が足りません！");
        return;
      }
      if (!confirm(`✈️ 渡航費 500マイルを使って「${spot.spotName}」へ再訪しますか？`)) return;
      saveData.miles -= 500;
    }
    saveData.currentSpotId = spot.id;
    saveGame();
    closeModal("modal-dex-detail");
    closeModal("modal-dex");
    goScreen("novel");
  };

  document.getElementById("modal-dex-detail").classList.remove("hidden");
}


// お助け①：1マスだけ正解を開ける（150マイル）
function usePuzzleHint() {
  if (saveData.miles < 150) {
    alert("マイルが足りません！（150マイル必要です）");
    return;
  }
  let solvedOne = false;

  if (currentActivePuzzleType === "calc") {
    const N = CalcudokuEngine.size;
    for (let r = 0; r < N && !solvedOne; r++) {
      for (let c = 0; c < N; c++) {
        if (CalcudokuEngine.userGrid[r][c] !== CalcudokuEngine.solution[r][c]) {
          CalcudokuEngine.userGrid[r][c] = CalcudokuEngine.solution[r][c];
          solvedOne = true;
          break;
        }
      }
    }
    if (solvedOne) {
      CalcudokuEngine.render(document.getElementById("calc-board"));
      if (CalcudokuEngine.checkWin()) onPuzzleClear();
    }
  } else if (currentActivePuzzleType === "kakuro") {
    const N = KakuroEngine.size;
    for (let r = 1; r < N && !solvedOne; r++) {
      for (let c = 1; c < N; c++) {
        if (KakuroEngine.grid[r][c] !== null && KakuroEngine.userGrid[r][c] !== KakuroEngine.grid[r][c]) {
          KakuroEngine.userGrid[r][c] = KakuroEngine.grid[r][c];
          solvedOne = true;
          break;
        }
      }
    }
    if (solvedOne) {
      KakuroEngine.render(document.getElementById("kak-board"));
      if (KakuroEngine.checkWin()) onPuzzleClear();
    }
  } else if (currentActivePuzzleType === "picross") {
    const N = PicrossEngine.size;
    for (let r = 0; r < N && !solvedOne; r++) {
      for (let c = 0; c < N; c++) {
        const cur = PicrossEngine.userGrid[r][c] === 1 ? 1 : 0;
        if (cur !== PicrossEngine.solution[r][c]) {
          PicrossEngine.userGrid[r][c] = PicrossEngine.solution[r][c] === 1 ? 1 : 2;
          solvedOne = true;
          break;
        }
      }
    }
        if (solvedOne) {
      PicrossEngine.render(document.getElementById("pic-board"));
      if (PicrossEngine.checkWin()) onPuzzleClear(PicrossEngine.title);
    }
  } else if (currentActivePuzzleType === "sudoku") {
    const N = SudokuEngine.size;
    for (let r = 0; r < N && !solvedOne; r++) {
      for (let c = 0; c < N; c++) {
        if (SudokuEngine.userGrid[r][c] !== SudokuEngine.solution[r][c]) {
          SudokuEngine.userGrid[r][c] = SudokuEngine.solution[r][c];
          solvedOne = true;
          break;
        }
      }
    }
        if (solvedOne) {
      SudokuEngine.render(document.getElementById("calc-board"));
      if (SudokuEngine.checkWin()) onPuzzleClear();
    }
    } else if (currentActivePuzzleType === "kanji") {
    for (let r = 0; r < 6 && !solvedOne; r++) {
      for (let c = 0; c < 6; c++) {
        if (KanjiEngine.grid[r][c] !== null && KanjiEngine.userGrid[r][c] !== KanjiEngine.grid[r][c]) {
          KanjiEngine.userGrid[r][c] = KanjiEngine.grid[r][c];
          solvedOne = true;
          break;
        }
      }
    }
    if (solvedOne) {
      KanjiEngine.render(document.getElementById("calc-board"), document.getElementById("calc-numpad"));
      if (KanjiEngine.checkWin()) onPuzzleClear();
    }

  } else {

    alert("カラーソートでは「問題チェンジ」を使ってね！");
    return;
  }

  if (solvedOne) {

    saveData.miles -= 150;
    saveGame();
    document.getElementById("puzzle-miles").textContent = saveData.miles;
  }
}

// お助け②：別の問題にチェンジする（50マイル）
function usePuzzleShuffle() {
  if (saveData.miles < 50) {
    alert("マイルが足りません！（50マイル必要です）");
    return;
  }
  saveData.miles -= 50;
  saveGame();
  document.getElementById("puzzle-miles").textContent = saveData.miles;

  if (currentPlayMode === "story") startSpotPuzzle();
  else if (currentPlayMode === "free_calc") startFreeCalcudoku();
  else if (currentPlayMode === "free_sort") startFreeColorSort();
  else if (currentPlayMode === "free_pic") startFreePicross();
    else if (currentPlayMode === "free_kak") startFreeKakuro();
  else if (currentPlayMode === "free_sud") startFreeSudoku();
  else if (currentPlayMode === "free_kan") startFreeKanji();
}


// ==========================================
// 🐎 名馬ぬいぐるみコレクション（全50頭）システム

// ==========================================
let currentHorseTab = "all";

// ▼ 3. rerollTreasureSpots の当選枠を 20 → 30 に変更
function rerollTreasureSpots() {
  const unvisited = TRAVEL_SPOTS.filter(s => !(saveData.spotClears[s.id] > 0));
  const shuffled = [...unvisited].sort(() => Math.random() - 0.5);
  saveData.treasureSpots = shuffled.slice(0, 30).map(s => s.id);
}


// 初期設定時や未踏破とのズレ補正（獲得するまで現在の20ヶ所を維持）
function ensureTreasureSpots() {
  const unownedDaily = HORSE_PLUSHIES.filter(
    h => h.type === "daily" && !(saveData.ownedHorses || []).includes(h.id)
  );
  if (unownedDaily.length === 0) {
    saveData.treasureSpots = [];
    return;
  }
  const unvisitedIds = new Set(
    TRAVEL_SPOTS.filter(s => !(saveData.spotClears[s.id] > 0)).map(s => s.id)
  );
  // 未踏破のまま残っている当たりスポットだけを保持
  const validCurrent = (saveData.treasureSpots || []).filter(id => unvisitedIds.has(id));
  if (validCurrent.length === 0 && unvisitedIds.size > 0) {
    rerollTreasureSpots();
    saveGame();
  } else if (validCurrent.length !== (saveData.treasureSpots || []).length) {
    saveData.treasureSpots = validCurrent;
    saveGame();
  }
}


// 実績条件の自動判定＆付与
function checkHorseAchievements(autoSave = true) {
  if (!saveData.ownedHorses) saveData.ownedHorses = [];
  const storyCleared = Object.values(saveData.spotClears || {}).filter(c => c > 0).length;
  const japanCleared = TRAVEL_SPOTS.filter(s => s.region !== "海外遺産" && (saveData.spotClears[s.id] || 0) > 0).length;
      const freeTotal =
    ((saveData.freeCalcLv || 1) - 1) +
    ((saveData.freeSortLv || 1) - 1) +
    ((saveData.freePicLv || 1) - 1) +
    ((saveData.freeKakLv || 1) - 1) +
    ((saveData.freeSudLv || 1) - 1) +
    ((saveData.freeKanLv || 1) - 1);



  const newlyUnlocked = [];
  HORSE_PLUSHIES.forEach(h => {
    if (h.type !== "achieve" || saveData.ownedHorses.includes(h.id)) return;
    let ok = false;
    if (h.condType === "story" && storyCleared >= h.condVal) ok = true;
    if (h.condType === "japan_all" && japanCleared >= h.condVal) ok = true;
    if (h.condType === "world_all" && storyCleared >= h.condVal) ok = true;
    if (h.condType === "free" && freeTotal >= h.condVal) ok = true;

    if (ok) {
      saveData.ownedHorses.push(h.id);
      newlyUnlocked.push(h);
    }
  });

  if (newlyUnlocked.length > 0 && autoSave) saveGame();
  return newlyUnlocked;
}

function switchHorseTab(tab, btnEl) {
  currentHorseTab = tab;
  document.querySelectorAll("#horse-tabs .dex-tab-btn").forEach(b => b.classList.remove("active"));
  if (btnEl) btnEl.classList.add("active");
  renderHorseGallery();
}

function renderHorseGallery() {
  checkHorseAchievements(true);
  const owned = saveData.ownedHorses || [];
  document.getElementById("horse-progress-text").innerHTML =
    `収集：<strong>${owned.length}/${HORSE_PLUSHIES.length}頭</strong> ｜ 所持：<strong>${saveData.miles}</strong> マイル`;

  const grid = document.getElementById("horse-grid");
  grid.innerHTML = "";

  const list = currentHorseTab === "all"
    ? HORSE_PLUSHIES
    : HORSE_PLUSHIES.filter(h => h.type === currentHorseTab);

  list.forEach(horse => {
    const isOwned = owned.includes(horse.id);
    const card = document.createElement("div");
    card.className = `shop-card ${isOwned ? "owned" : "locked"}`;

    let actionHtml = "";
    if (isOwned) {
      actionHtml = `<button class="shop-buy-btn">戦績を見る 📖</button>`;
    } else if (horse.type === "shop") {
      actionHtml = `<button class="shop-buy-btn">${horse.price}💰 購入</button>`;
    } else {
      actionHtml = `<div class="horse-hint-tag">${horse.hint}</div>`;
    }

    card.innerHTML = `
      <div class="shop-img-box">
        <img src="images/${horse.id}.png" alt="" onerror="this.style.display='none'; this.nextElementSibling.style.display='inline';">
        <span style="display:none; font-size:2.2rem;">🐎</span>
      </div>
      <div style="font-size:0.74rem; font-weight:bold;">${isOwned ? horse.name : "？？？"}</div>
      <div style="font-size:0.64rem; color:#8C7F70;">${isOwned ? horse.g1Count : (horse.type === "shop" ? "ショップ限定" : horse.type === "achieve" ? "実績報酬" : "相棒のお宝")}</div>
      ${actionHtml}
    `;

    if (isOwned) {
      card.style.cursor = "pointer";
      card.onclick = () => openHorseDetail(horse);
    } else if (horse.type === "shop") {
      card.querySelector("button").onclick = (e) => {
        e.stopPropagation();
        if (saveData.miles < horse.price) {
          alert(`マイルが足りません！（${horse.price}マイル必要です）`);
          return;
        }
        if (!confirm(`🐎 「${horse.name}」のぬいぐるみを ${horse.price}マイルでお迎えしますか？`)) return;
        saveData.miles -= horse.price;
        saveData.ownedHorses.push(horse.id);
        saveGame();
        renderHorseGallery();
        updateHomeScreen();
        openHorseDetail(horse);
      };
    } else {
      card.onclick = () => alert(`🔒 未入手のぬいぐるみです\n${horse.hint}`);
    }

    grid.appendChild(card);
  });
}

function openHorseDetail(horse) {
  document.getElementById("horse-detail-g1").textContent = `🏆 ${horse.g1Count}`;
  document.getElementById("horse-detail-name").textContent = `🐎 ${horse.name}`;

  const subInfo = [
    horse.blood ? `🧬 ${horse.blood}` : "",
    horse.jockey ? `🏇 ${horse.jockey}` : "",
    `🏅 【主な勝ち鞍】${horse.races}`
  ].filter(Boolean).join("\n");

  const racesEl = document.getElementById("horse-detail-races");
  racesEl.style.whiteSpace = "pre-line";
  racesEl.style.lineHeight = "1.45";
  racesEl.textContent = subInfo;

  document.getElementById("horse-detail-desc").textContent = horse.desc;

  const imgEl = document.getElementById("horse-detail-img");
  imgEl.style.display = "inline";
  imgEl.nextElementSibling.style.display = "none";
  imgEl.src = `images/${horse.id}.png`;

  document.getElementById("modal-horse-detail").classList.remove("hidden");
}

// ==========================================
// 🎊 名馬ぬいぐるみ獲得・豪華お祝いポップアップ制御
// ==========================================
let horseGetQueue = [];

function queueHorseGetPopups(items) {
  horseGetQueue.push(...items);
  if (document.getElementById("modal-horse-get").classList.contains("hidden")) {
    showNextHorseGetModal();
  }
}

function showNextHorseGetModal() {
  if (horseGetQueue.length === 0) {
    document.getElementById("modal-horse-get").classList.add("hidden");
    return;
  }
  const { horse, reason } = horseGetQueue.shift();
  SoundEngine.playClear();
  document.getElementById("get-horse-reason").textContent = reason;
  document.getElementById("get-horse-g1").textContent = `🏆 ${horse.g1Count}`;
  document.getElementById("get-horse-name").textContent = `🐎 ${horse.name}`;
  document.getElementById("get-horse-desc").textContent = `【主な勝ち鞍】${horse.races}\n${horse.desc}`;

  const imgEl = document.getElementById("get-horse-img");
  imgEl.style.display = "inline";
  imgEl.nextElementSibling.style.display = "none";
  imgEl.src = `images/${horse.id}.png`;

  document.getElementById("modal-horse-get").classList.remove("hidden");
}

function closeHorseGetModal() {
  SoundEngine.playTap();
  showNextHorseGetModal();
}

// ==========================================
// 💾 セーブデータの引継ぎ（書き出し＆読み込み）
// ==========================================
function prepareBackupModal() {
  const jsonStr = JSON.stringify(saveData);
  const encoded = btoa(encodeURIComponent(jsonStr));
  document.getElementById("backup-code-box").value = encoded;
}

function copyBackupCode() {
  const box = document.getElementById("backup-code-box");
  box.select();
  navigator.clipboard?.writeText(box.value);
  SoundEngine.playPop();
  alert("📋 引継ぎコードをコピーしました！メモ帳やLINEなどに貼り付けて保管してください。");
}

function restoreBackupCode() {
  const code = document.getElementById("backup-code-box").value.trim();
  if (!code) {
    alert("復元したい引継ぎコードを貼り付けてください。");
    return;
  }
  try {
    const jsonStr = decodeURIComponent(atob(code));
    const parsed = JSON.parse(jsonStr);
    if (!parsed || typeof parsed !== "object" || !("miles" in parsed)) {
      throw new Error("invalid");
    }
    if (!confirm("⚠️ 現在のセーブデータを上書きして復元します。よろしいですか？")) return;
    saveData = { ...saveData, ...parsed };
    saveGame();
    updateHomeScreen();
    renderNovelScreen();
    SoundEngine.playClear();
    closeModal("modal-backup");
    alert("✅ セーブデータの復元が完了しました！");
  } catch (e) {
    alert("❌ コードが正しくありません。文字が欠けていないか確認してください。");
  }
}
// ==========================================
// 🐦 オマケ：相棒の突然！難読漢字クイズ
// ==========================================
let usedPartnerQuizIdx = [];

function openPartnerKanjiQuiz() {
  if (usedPartnerQuizIdx.length >= PARTNER_KANJI_QUIZ.length) {
    usedPartnerQuizIdx = [];
  }
  const available = PARTNER_KANJI_QUIZ.map((_, i) => i).filter(i => !usedPartnerQuizIdx.includes(i));
  const pickedIdx = available[Math.floor(Math.random() * available.length)];
  usedPartnerQuizIdx.push(pickedIdx);

  const q = PARTNER_KANJI_QUIZ[pickedIdx];
  document.getElementById("pq-level").textContent = q.level;
  document.getElementById("pq-word").textContent = q.word;
  const resBox = document.getElementById("pq-result");
  resBox.classList.add("hidden");
  resBox.textContent = "";

  const box = document.getElementById("pq-choices");
  box.innerHTML = "";
  const shuffled = [...q.choices].sort(() => Math.random() - 0.5);

  shuffled.forEach(ch => {
    const btn = document.createElement("button");
    btn.className = "num-btn";
    btn.style.fontSize = "0.95rem";
    btn.style.padding = "10px 6px";
    btn.textContent = ch;
    btn.onclick = () => {
      box.querySelectorAll("button").forEach(b => b.disabled = true);
      resBox.classList.remove("hidden");
      if (ch === q.read) {
        if (typeof SoundEngine !== "undefined") SoundEngine.playClear();
        btn.style.background = "#6F8F72";
        saveData.miles += 50;
        saveGame();
        document.getElementById("ui-miles").textContent = saveData.miles;
        resBox.innerHTML = `<strong>⭕ 正解！（＋50マイルお礼）</strong><br>🐦「${q.win}」`;
      } else {
        if (typeof SoundEngine !== "undefined") SoundEngine.playTap();
        btn.style.background = "#9E8F80";
        resBox.innerHTML = `<strong>❌ 正解は「${q.read}」</strong><br>🐦「${q.lose}」`;
      }
    };
    box.appendChild(btn);
  });

  document.getElementById("modal-partner-quiz").classList.remove("hidden");
}
// ==========================================
// 📸 初クリア時「旅の思い出写真」ゲット演出
// ==========================================
let pendingHorsePopupsAfterSpot = [];

function openSpotGetModal(spot, nextHorsePopups = []) {
  pendingHorsePopupsAfterSpot = nextHorsePopups;
  document.getElementById("get-spot-pref").textContent = `📍 ${spot.region} / ${spot.pref}`;
  document.getElementById("get-spot-title").textContent = spot.itemName;
  document.getElementById("get-spot-trivia").textContent = spot.trivia;

  const imgBox = document.getElementById("get-spot-img-box");
  imgBox.innerHTML = `
    <img src="images/dex_${spot.id}.jpg" alt="${spot.itemName}" onerror="if(!this.dataset.tried){this.dataset.tried=1;this.src='images/dex_${spot.id}.png';}else{this.style.display='none';this.nextElementSibling.style.display='inline';}">
    <span style="display:none; font-size:4rem;">🗻</span>
  `;

  document.getElementById("modal-spot-get").classList.remove("hidden");
}

function closeSpotGetModal() {
  if (typeof SoundEngine !== "undefined") SoundEngine.playTap();
  document.getElementById("modal-spot-get").classList.add("hidden");
  if (pendingHorsePopupsAfterSpot.length > 0) {
    const list = [...pendingHorsePopupsAfterSpot];
    pendingHorsePopupsAfterSpot = [];
    queueHorseGetPopups(list);
  }
}
// ==========================================
// 📖 初心者向けパズル解き方説明書（全6種）
// ==========================================
const PUZZLE_GUIDES = {
  calc: {
    title: "🧠 カルクドク（計算パズル）",
    rule: "① 縦・横のどの列にも「1〜4（盤面サイズ分）」が1つずつ入ります。<br>② 太枠の左上の「数字と記号（＋・－・×・÷）」になるように数字を入れます（同じ枠内なら同じ数字が重複してもOK）。",
    steps: [
      "<strong>ステップ1：1マスだけの枠を即埋め！</strong><br>記号なしの数字（例：<code>3</code>）だけの1マス枠は、その数字がそのまま入ります。",
      "<strong>ステップ2：組み合わせが1通りしかない枠を探す</strong><br>例（4×4盤面）：2マスで <code>7+</code> なら <strong>「3 と 4」</strong>、<code>12×</code> も <strong>「3 と 4」</strong> のペアに確定します。",
      "<strong>ステップ3：残りのマスを消去法で決める</strong><br>ある横列に「3 と 4」のペアが確定したら、同じ列の他のマスには「1 と 2」しか入りません！"
    ],
    exampleHtml: `
      <strong>💡 具体例（4×4盤面の場合）：</strong><br>
      横1列に <code>[ 7+ (2マス) ]</code> と <code>[ 3+ (2マス) ]</code> がある場合…<br>
      ・<code>7+</code> は <strong>{3, 4}</strong> のペアに確定！<br>
      ・<code>3+</code> は <strong>{1, 2}</strong> のペアに確定！<br>
      あとは縦の列のヒントと照らし合わせるだけで順番が決まります。
    `
  },
  kakuro: {
    title: "🔢 ミニ・カックロ（足し算クロス）",
    rule: "① 斜線の<strong>右上＝右へ続くマスの合計</strong>、<strong>左下＝下へ続くマスの合計</strong>になるよう <code>1〜9</code> を入れます。<br>② <strong>同じ列（1つの合計の中）に同じ数字は使えません</strong>（例：4を「2+2」にするのはNG）。",
    steps: [
      "<strong>ステップ1：「合計が極端に小さい・大きい場所」を狙う！</strong><br>組み合わせが1通りしかない場所が必ず突破口になります。",
      "<strong>ステップ2：縦と横の「共通する数字」を見つける</strong><br>縦の候補と横の候補で1つだけ重なる数字があれば、その交点は確定です！"
    ],
    exampleHtml: `
      <strong>💡 覚えておくと超ラクな「1通りだけの組み合わせ」：</strong><br>
      ・2マスで合計 <strong>3</strong> ＝ <code>1 + 2</code> だけ！<br>
      ・2マスで合計 <strong>4</strong> ＝ <code>1 + 3</code> だけ！（2+2は重複NG）<br>
      ・2マスで合計 <strong>16</strong> ＝ <code>7 + 9</code> だけ！<br>
      ・2マスで合計 <strong>17</strong> ＝ <code>8 + 9</code> だけ！<br>
      ・3マスで合計 <strong>6</strong> ＝ <code>1 + 2 + 3</code> だけ！<br>
      ・3マスで合計 <strong>7</strong> ＝ <code>1 + 2 + 4</code> だけ！
    `
  },
  picross: {
    title: "🎨 ピクロス（お絵かきロジック）",
    rule: "① 上と左の数字の数だけ、連続してマスを塗ります。<br>② 数字が2つ以上あるとき（例：<code>2 3</code>）は、<strong>間に1マス以上の空白（×）</strong>が入ります。",
    steps: [
      "<strong>ステップ1：数字が大きい列から塗る（重ね塗りテクニック）</strong><br>たとえば8×8盤面でヒントが <code>6</code> なら、左端に詰めて塗っても右端に詰めて塗っても<strong>真ん中の4マスは必ず重なる</strong>ので確定で塗れます！",
      "<strong>ステップ2：塗らないマスには「×メモ」をつける</strong><br>ヒントの色が<strong>緑色</strong>に変わったらその列は完成！残りの空白に <code>×</code> を入れると、交差する列が一気に解きやすくなります。"
    ],
    exampleHtml: `
      <strong>💡 8×8盤面でヒントが「6」のときの確定マス：</strong>
      <div class="guide-mini-grid" style="grid-template-columns: repeat(8, 1fr);">
        <div class="guide-mini-cell">・</div><div class="guide-mini-cell">・</div>
        <div class="guide-mini-cell fill">■</div><div class="guide-mini-cell fill">■</div>
        <div class="guide-mini-cell fill">■</div><div class="guide-mini-cell fill">■</div>
        <div class="guide-mini-cell">・</div><div class="guide-mini-cell">・</div>
      </div><br>
      ※左右どちらに寄っても真ん中4マスは絶対に塗られます！
    `
  },
  sudoku: {
    title: "💠 ミニ数独（ナンプレ）",
    rule: "① <strong>縦の列</strong>、<strong>横の列</strong>、<strong>太枠のブロック</strong>のすべてに、<code>1〜6</code>（または <code>1〜9</code>）の数字が重複なく1つずつ入ります。",
    steps: [
      "<strong>ステップ1：すでにたくさん盤面に出ている数字に注目！</strong><br>たとえば「3」がすでに3〜4個出ているなら、残りのブロックのどこに「3」が入るか消去法で探します。",
      "<strong>ステップ2：空きマスが1〜2個しかない列・ブロックを埋める</strong><br>あと1マスしか空いていない列は、使われていない最後の数字がそのまま入ります。"
    ],
    exampleHtml: `
      <strong>💡 消去法のイメージ：</strong><br>
      狙ったブロックの「上の横列」と「左の縦列」にすでに <code>5</code> がある場合、その列と交差するマスには <code>5</code> が入らないため、残った1マスが <strong>5</strong> に確定します！
    `
  },
  sort: {
    title: "🍹 カラーソート（ドリンク並べ替え）",
    rule: "① ボトルをタップして選び、別のボトルをタップして上のドリンクを移します。<br>② 移せるのは<strong>「一番上の色と同じ色の上」</strong>か<strong>「空のボトル」</strong>だけです。",
    steps: [
      "<strong>ステップ1：まず「空のボトルを1本つくる」ことを最優先！</strong><br>一番少ない色や、上に別の色が乗っていないボトルから空ボトルへ移して、作業スペースを空けましょう。",
      "<strong>ステップ2：同じ色はなるべく1本にまとめながら進める</strong><br>中途半端に2本のボトルへ分散させないのがクリアの近道です。詰まったら「最初からやり直す」で何度でも挑戦できます！"
    ],
    exampleHtml: `
      <strong>💡 コツのまとめ：</strong><br>
      空ボトルが2本ある状態は一番自由に動かせるチャンス！1本を「一時置き場」、もう1本を「完成用ボトル」にするとスッキリ揃います。
    `
  },
  kanji: {
    title: "🀄 熟語クロス（漢字パズル）",
    rule: "① 空白マスをタップして選び、下の候補ボタンから漢字を入れて、縦と横の二〜四字熟語をすべて完成させます。",
    steps: [
      "<strong>ステップ1：1文字だけ空いている熟語から埋める</strong><br>例：<code>一 [ ] 一 会</code> なら「期」がすぐに入ります。",
      "<strong>ステップ2：交差した文字をヒントに隣の熟語を推理！</strong><br>1つ熟語が埋まると、縦（または横）に交差する別の熟語の頭文字や末尾が見えてくるので連鎖的に解けます。"
    ],
    exampleHtml: `
      <strong>💡 迷ったときは：</strong><br>
      下の候補漢字を1つずつ当てはめて、自然で美しい四字熟語・三字熟語になるか声に出して読んでみるとひらめきやすいですよ♪
    `
  }
};

function openPuzzleGuide(type = null) {
  if (typeof SoundEngine !== "undefined") SoundEngine.playPop();
  const targetType = type || currentActivePuzzleType || "calc";
  renderPuzzleGuide(targetType);
  document.getElementById("modal-guide").classList.remove("hidden");
}

function renderPuzzleGuide(type) {
  const data = PUZZLE_GUIDES[type] || PUZZLE_GUIDES.calc;
  document.querySelectorAll("#guide-tabs .dex-tab-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.type === type);
  });

  const box = document.getElementById("guide-content");
  box.innerHTML = `
    <div class="guide-section">
      <h4 style="font-size:1.05rem; margin-bottom:8px; color:#3B332B;">${data.title}</h4>
      <span class="guide-badge">基本ルール</span>
      <p style="margin-bottom:10px;">${data.rule}</p>

      <span class="guide-badge tip">初心者でも解ける！論理ステップ</span>
      <div style="display:flex; flex-direction:column; gap:8px;">
        ${data.steps.map(s => `<div style="background:#FAF8F5; padding:8px 10px; border-radius:8px; border-left:3px solid #E68A2E;">${s}</div>`).join("")}
      </div>

      <div class="guide-example-box">
        ${data.exampleHtml}
      </div>
    </div>
  `;
}

