const STORAGE_KEY = 'smart-two-step-worksheet-v1';

const PRESETS = {
  earthquake: {
    grade: 'middle',
    difficulty: '一般',
    subject: '綜合活動／防災教育',
    topic: '地震來了怎麼辦？校園防災行動',
    concepts: [
      '【來源依據】依據內政部消防署與教育部防災教育公開常識整理（完全自編，不引用任何出版社課本）：',
      '1. 震前平時準備：固定高大家具與書櫃、準備緊急避難包（水、乾糧、手電筒、哨子、急救用品）、事先約定家庭集合地點。',
      '2. 地震當下保命三步驟：立即執行「趴下、掩護、穩住」（護住頭頸、躲在堅固桌下並抓緊桌腳）；遠離窗戶玻璃與懸掛吊燈；不搭電梯、不急著衝向門口或開門。',
      '3. 震後安全疏散：搖晃停止後，用書包或防災頭套保護頭部，遵守「不推、不跑、不語」原則依動線前往空曠操場集合，並由老師清點人數。',
      '4. 餘震與災後檢視：警戒隨時可能發生的餘震；注意瓦斯與電源安全、不靠近傾斜建物或掉落電線；留意官方發布的地震防災訊息。'
    ].join('\n')
  },
  water: {
    grade: 'high',
    difficulty: '進階',
    subject: '自然／環境教育',
    topic: '水從哪裡來？水循環與節水行動',
    concepts: [
      '【來源依據】依據十二年國教自然與環境教育公開學習重點自編（不引用任何出版社課本）：',
      '1. 自然界的水循環：地表的水受太陽照射蒸發成水蒸氣，升空遇冷凝結成雲，水滴變重形成降水回到陸地與海洋。',
      '2. 臺灣水資源特徵：山高坡陡、河流短促，加上降雨集中於梅雨季與颱風季，雨水快速流入大海，需要水庫與河川涵養水源。',
      '3. 生活用水與缺水危機：民生、農業與工業皆高度依賴穩定供水；若乾旱少雨或水質汙染，會影響生活與生態平衡。',
      '4. 校園與家庭節水行動：使用省水標章器具、洗菜洗米水再利用澆花、發現漏水立即報修、落實隨手關緊水龍頭。'
    ].join('\n')
  },
  food: {
    grade: 'middle',
    difficulty: '一般',
    subject: '生活／食農教育',
    topic: '從產地到餐桌：惜食與健康飲食',
    concepts: [
      '【來源依據】依據農業部食農教育公開理念整理（完全自編，不引用任何出版社課本）：',
      '1. 認識當季與在地食材：選擇當季盛產、鄰近產地的農作物，新鮮營養又能減少長途運輸的碳排放。',
      '2. 從產地到餐桌的旅程：農民播種照顧、採收分級、清洗運送與安心烹調，每一口食物都凝聚許多人的辛勞。',
      '3. 讀懂食品標示與均衡飲食：選購時看清有效日期、成分與產銷履歷標章；均衡攝取全穀雜糧、蔬果與優質蛋白質。',
      '4. 校園惜食行動：依自己食量盛飯不浪費、認識醜蔬果同樣營養、做好廚餘分類與減少一次性餐具。'
    ].join('\n')
  }
};

const GRADE_PROFILES = {
  low: {
    label: '低年級（1–2 年級）',
    desc: '低年級設定：使用淺白生活短句與單一線索，建議約 16～20 格，預設加注音（生成後須逐字核對字音聲調）。',
    blankGuide: '16～20 格（字大格寬、每句簡短易讀）',
    thinkingGuide: '以具體生活辨識與正確行為選擇為主，句子簡短直接。',
    defaultPhonetic: true
  },
  middle: {
    label: '中年級（3–4 年級）',
    desc: '中年級設定：結合具體生活情境、步驟順序與分類應用，建議約 20～24 格，預設不加注音。',
    blankGuide: '20～24 格（兼顧完整概念與充足手寫空間）',
    thinkingGuide: '以情境理解、步驟順序、分類與生活應用為主，避免死背定義。',
    defaultPhonetic: false
  },
  high: {
    label: '高年級（5–6 年級）',
    desc: '高年級設定：強化比較分析、因果關係與安全／環境決策推論，建議約 24～30 格，不加注音。',
    blankGuide: '24～30 格（維持單張 A4 清爽可寫，依概念密度拿捏）',
    thinkingGuide: '以比較差異、因果推論、條件判斷與行動策略為主，同樣採圖像情境填空、不改成空白心智圖。',
    defaultPhonetic: false
  }
};

const CHECK_LABELS = {
  copyright: '未上傳未授權之出版社課本／習作，題句與插圖皆為原創情境',
  privacy: '提示詞與圖片完全不含學生個資、校內機密與私密帳號資訊',
  facts: '知識概念、安全原則與純文字答案已人工查核，無錯誤或 AI 幻覺',
  blanks: '實圖格數正確、無題號／分區序號／頁碼，且全頁含頁腳無洩答',
  visual: '小巧插圖緊貼題意、無誤導空白框，繁體字清楚無錯字',
  space: '作答框寬大好寫（對照 A4 毫米實測），單頁 A4 PDF 版面無裁切',
  diff: '語句難度、概念深度與注音設定符合班級學生程度',
  print: '已完成實際紙本試印與手寫空間確認，核可後才發給學生'
};

let storageAvailable = true;
let state = {
  grade: 'middle',
  difficulty: '一般',
  subject: PRESETS.earthquake.subject,
  topic: PRESETS.earthquake.topic,
  concepts: PRESETS.earthquake.concepts,
  activePreset: 'earthquake',
  blankAmount: '',
  phonetic: 'grade',
  layout: '橫式',
  editIssues: '',
  checks: {}
};

try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
  if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
    if (GRADE_PROFILES[saved.grade]) state.grade = saved.grade;
    if (['基礎', '一般', '進階'].includes(saved.difficulty)) state.difficulty = saved.difficulty;
    for (const k of ['subject', 'topic', 'concepts', 'blankAmount', 'editIssues', 'activePreset']) {
      if (typeof saved[k] === 'string') state[k] = saved[k];
    }
    if (['grade', 'on', 'off'].includes(saved.phonetic)) state.phonetic = saved.phonetic;
    if (['橫式', '直式'].includes(saved.layout)) state.layout = saved.layout;
    if (saved.checks && typeof saved.checks === 'object' && !Array.isArray(saved.checks)) {
      state.checks = saved.checks;
    }
  }
} catch {
  storageAvailable = false;
}

const el = id => document.getElementById(id);

function a4Size() {
  return state.layout === '直式' ? '210×297 mm' : '297×210 mm';
}

function usePhonetic() {
  return state.phonetic === 'on' || (state.phonetic === 'grade' && GRADE_PROFILES[state.grade].defaultPhonetic);
}

function phoneticRule() {
  return usePhonetic()
    ? '加注音（僅低年級或教師指定時使用；標音須貼近教育部國語辭典，生成後仍須由教師逐字查核）'
    : '不加注音（純繁體中文清楚印刷字體）';
}

function validBlankCount() {
  const raw = state.blankAmount.trim();
  if (!raw) return { ok: true, count: null, error: '' };
  if (!/^\d+$/.test(raw) || Number(raw) < 8 || Number(raw) > 36) {
    return { ok: false, count: null, error: '請輸入 8～36 的整數，或留空由 ChatGPT 依年級自動判斷。' };
  }
  return { ok: true, count: Number(raw), error: '' };
}

function blankRequirement() {
  const parsed = validBlankCount();
  const profile = GRADE_PROFILES[state.grade];
  if (parsed.count) {
    return `精確 ${parsed.count} 個填空格，平均分配於 3～4 個概念場景中（不可私自加減格數）。`;
  }
  return `請依 ${profile.label}、思考難度「${state.difficulty}」與概念份量自行判斷最適格數（建議範圍：${profile.blankGuide}；整張一般落在 20～30 格內，低年級可精簡至 16～20 格以維持字大格寬）。`;
}

function conceptPayload() {
  const subject = state.subject.trim() || '（請依下方概念判斷科目／領域）';
  const topic = state.topic.trim() || '（請依下方概念擬定單元主題）';
  const concepts = state.concepts.trim() || '（老師尚未填寫概念清單：請先請老師貼上 4～8 條自編核心重點，再開始拆解。）';
  return `・年級階段：${GRADE_PROFILES[state.grade].label}
・思考難度：${state.difficulty}（${GRADE_PROFILES[state.grade].thinkingGuide}）
・科目／領域：${subject}
・學習主題：${topic}
・教師自編核心概念／公開課綱重點：
${concepts}`;
}

function copyrightSafetyRule() {
  return '【版權、資安與正確性防線】本份學習單完全依據老師提供的自編重點與公開正確常識設計，不引用、不抄錄任何出版社課本原文或原圖；題句與插畫皆須為全新原創生活情境，不含任何真實學生姓名或隱私資訊；不確定或有爭議的知識點絕不杜撰，標明「待教師確認」。';
}

function writingSpaceRule() {
  return `【小圖、大作答格】「小圖」不是把插畫擠到角落只剩文字，而是保留生動活潑的小情境圖，但將人物、道具與場景線稿畫得精巧俐落（約為常見大插畫的六成大小），大幅去掉多餘的滿版裝飾背景，把空間全留給清楚正文與寬大作答框。按單張 A4${state.layout}（${a4Size()}）列印換算，一般 2～3 字短詞作答框目標寬約 25～30 mm、高約 7～8 mm（呈寬大圓角長方格，框高略高於正文字高，不畫成細扁長條），單字短格也不窄於約 20 mm、不低於約 6 mm，長詞再加寬；尺寸數字僅供排版參考，絕不印在圖上；未實際紙本試印前不宣稱手寫舒適度通過。`;
}

function visualWorksheetRule() {
  return `【圖文一體・禁止排成考卷清單】整張為單張 A4${state.layout}、黑白線稿、繁體中文（${phoneticRule()}），不可拆頁。
1. 嚴禁排成「旁邊一張圖＋底下連排 3～6 行純文字題單」的考卷模樣。每個概念分區內，每 1～2 句填空都要直接搭配專屬的小情境圖、對話泡泡、流程箭頭或對比小圖，讓學生看圖就能理解脈絡。
2. 學生版全頁不顯示任何題號（不要印 1. 2. ① ② Q1）、不印分區序號、不印總格數與頁碼、不提供答案詞語庫，也絕不把「個人化格」等提示詞印上圖面。
3. 所有作答框皆留白並保留「待教師審核」小字與精簡頁底概念串聯（如「震前準備 → 震時保命 → 震後疏散 → 災後檢視」），頁底不得外露任何空格答案字詞。
4. 【嚴格防洩答】每題必須同時通過「同句自洩檢查」（同句不可出現答案同詞）與「跨題洩答檢查」（任一空格的正確答案核心詞，不可出現在全頁其他題目、對話框、圖示標籤、標題或頁腳中）；若會撞詞，請改用具體生活情境描述取代。`;
}

function step1Prompt() {
  return `【角色設定】你是一位熟悉臺灣十二年國教與跨年級差異化教學的國小備課設計助教。
【任務目標】請依據下方「教師自編核心概念／公開課綱重點」，完成「步驟 1：概念拆解與脈絡確認」，讓我先審核教學方向是否正確。本階段先不要設計填空題，也不要開始畫圖。

${conceptPayload()}

${copyrightSafetyRule()}

【輸出格式】請依序用清楚條列呈現以下三部分，最後停下來問我是否確認：
1. 教學範圍與差異化定位：核對年級階段、思考難度「${state.difficulty}」與適合的語言深度；若有不足或需提醒的安全／科學查核點，先標出待教師確認。
2. 核心問題與學習重點：提煉 1 個統整全頁的核心問題，以及 3～5 個最重要的學習目標。
3. 概念場景脈絡重組：將概念重組為 3～4 個彼此有遞進、因果、流程或對比關係的概念場景（說明各區關聯與建議呈現的小情境畫面）。

完成以上三點後請停止，等待我確認無誤，再進入「步驟 2：產出學生學習單」。`;
}

function step2Prompt(direct = false) {
  const opening = direct
    ? `【角色設定】你是一位熟悉臺灣十二年國教與差異化視覺學習單設計的專業備課助教。
【任務目標】請依據下方教師自編核心概念，在這一回合內先用 6～8 行簡要列出「核心問題與 3～4 個概念場景脈絡」，確認無版權與知識錯誤後，立即直接生成單張 A4${state.layout} 學生學習單圖片與純文字逐句答案對照（不製作教師答案圖或教師版 PDF；不要只交文字規劃就停住）。

${conceptPayload()}`
    : `【任務目標】我已確認上一段的「步驟 1：概念拆解與脈絡」。請嚴格依據確認後的 3～4 個概念場景，為我製作「小圖、大作答格、無題號」的單張 A4${state.layout} 差異化學生學習單圖片，並在圖片下方直接列出純文字逐句答案對照（不製作教師答案圖或教師版 PDF）。

・年級與難度：${GRADE_PROFILES[state.grade].label}／思考難度「${state.difficulty}」`;

  return `${opening}

【題量與差異化限制】
- 填空格數：${blankRequirement()}
- 思考層次：${GRADE_PROFILES[state.grade].thinkingGuide}
- ${copyrightSafetyRule()}

${writingSpaceRule()}

${visualWorksheetRule()}

【生成與答案輸出格式】
1. 內部鎖定全部逐字繁體中文題句並完成全頁防洩答掃描後，立即啟動圖片生成工具產出單張 A4${state.layout} 黑白線稿學生學習單圖片。
2. 圖片產出後，請依圖面實際畫面（從上到下、從左到右）直接用純文字逐句列出答案對照：每條格式為「所在概念區｜完整題句（含空格位置）→ 參考答案（可接受說法）｜對應概念依據」。圖上文字和答案清單不一致時要標出。若圖面實際印出的文字與內部鎖定的題句不一致（錯字、漏字、格數不符），請逐條標出差異，不可只照預定內容列答案。
3. 最後列出 3 點「教師人工查核提醒」（例如字音、生活安全細節與紙本試印手寫空間確認），保留「待教師審核」。`;
}

function editPrompt() {
  const issues = state.editIssues.trim()
    || `1. 將各區插畫線稿再縮小成精巧小圖、減少多餘背景，明顯放大並加高每一個圓角作答框（對照 A4${state.layout} ${a4Size()} 目標寬約 25～30 mm、高約 7～8 mm）。\n2. 清除任何錯字、缺筆畫、誤導空白框或跨題洩答詞彙。\n3. 保持全頁圖文一體，絕不退化成多行純文字題單。`;

  return `【任務目標】請修正本對話剛才生成的學生學習單圖片，只針對以下問題精準調整，不要擅自刪除既有題目或改動正確概念（不製作教師答案圖）：

【本次指定修改項目】
${issues}

【保留與防退化限制】
1. 保留原本 3～4 個概念場景脈絡與總格數，未點名修改的句子請逐字沿用。
2. 維持單張 A4${state.layout}（${a4Size()}）、黑白線稿、繁體中文（${phoneticRule()}）、無題號、無分區序號、無格數與頁碼、無答案詞語庫，保留「待教師審核」小字。
3. 重新清晰生成一張乾淨新圖（避免直接在舊圖疊字導致繁體字模糊），並同步更新下方的純文字逐句答案對照。
4. 局部修改後逐句比對前後版本，以新舊圖面文字為準，列出所有不同之處（包含未點名修改卻被改動的字句），讓我確認沒有意外變動。`;
}

function pdfCheckPrompt() {
  return `【任務目標】請檢查本對話已確認的學生學習單原圖，完成最終尺寸核查，並將確認後的原圖等比例匯出為「單頁 A4${state.layout} 學生 PDF」（不製作教師答案圖或教師版 PDF）。

【執行規則】
1. 必須保留整張確認後的學生原圖與全部插畫構圖，不可重畫成空白表格或純文字排版，也不可裁切邊界。
2. 毫米核查要實際用程式量測。請以圖片分析工具實際偵測各作答框的像素位置，再依單頁 A4${state.layout}（${a4Size()}）換算實際寬高（毫米），列出最小值與範圍，評估短詞與長詞是否容易手寫；不可目測估算，若無法實際量測，請標示「未量測」，另列估算值時明確註記依據；未實際紙本試印前，不宣稱手寫舒適度已通過。
3. 再次確認實圖總格數、零錯字、無題號與全頁零洩答，並附上對應最終原圖的純文字逐句答案對照。
4. 提供可直接下載的單頁 A4${state.layout} 學生版 PDF 檔案連結，並標註「列印建議選實際大小 100%，待教師審核與紙本試印」。`;
}

function saveState() {
  if (!storageAvailable) {
    el('save-status').textContent = '目前瀏覽器限制儲存，仍可正常複製指令';
    return;
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    storageAvailable = false;
    el('save-status').textContent = '目前瀏覽器限制儲存，仍可正常複製指令';
  }
}

let toastTimer;
function showToast(msg) {
  const t = el('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('visible'), 2600);
}

async function copyText(text, sourceEl) {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast('已複製完整指令！可直接貼到 ChatGPT 網頁版。');
      return true;
    }
  } catch {}

  try {
    const tmp = document.createElement('textarea');
    tmp.value = text;
    tmp.setAttribute('readonly', '');
    tmp.style.position = 'fixed';
    tmp.style.opacity = '0';
    document.body.appendChild(tmp);
    tmp.focus();
    tmp.select();
    const ok = typeof document.execCommand === 'function' && document.execCommand('copy');
    tmp.remove();
    if (ok) {
      showToast('已複製完整指令！可直接貼到 ChatGPT 網頁版。');
      return true;
    }
  } catch {}

  if (sourceEl) {
    let p = sourceEl.parentElement;
    while (p) {
      if (p.tagName === 'DETAILS') p.open = true;
      p = p.parentElement;
    }
    if (typeof sourceEl.focus === 'function') sourceEl.focus();
    if (typeof sourceEl.select === 'function') sourceEl.select();
  }
  showToast('瀏覽器限制自動複製，已展開並全選指令，請按 Ctrl+C 複製。');
  return false;
}

function renderChecklist() {
  const boxes = Array.from(document.querySelectorAll('[data-check]'));
  let done = 0;
  for (const box of boxes) {
    const key = box.dataset.check;
    box.checked = Boolean(state.checks[key]);
    if (box.checked) done += 1;
  }
  if (el('check-count')) {
    el('check-count').textContent = `已確認 ${done}／${boxes.length} 項`;
  }
}

function render() {
  for (const btn of document.querySelectorAll('[data-grade]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.grade === state.grade));
  }
  for (const btn of document.querySelectorAll('[data-preset]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.preset === state.activePreset));
  }

  el('grade-description').textContent = GRADE_PROFILES[state.grade].desc;
  el('subject').value = state.subject;
  el('topic').value = state.topic;
  el('difficulty').value = state.difficulty;
  el('concepts').value = state.concepts;
  el('blankAmount').value = state.blankAmount;
  el('phonetic').value = state.phonetic;
  el('layout').value = state.layout;
  el('editIssues').value = state.editIssues;

  const blankCheck = validBlankCount();
  el('blank-error').hidden = blankCheck.ok;
  el('blank-error').textContent = blankCheck.error;
  el('font-note').hidden = !usePhonetic();

  el('step1-prompt').value = step1Prompt();
  el('step2-prompt').value = step2Prompt(false);
  el('direct-prompt').value = step2Prompt(true);
  el('edit-prompt').value = editPrompt();
  el('pdf-prompt').value = pdfCheckPrompt();

  renderChecklist();
  saveState();
}

function bindEvents() {
  for (const btn of document.querySelectorAll('[data-grade]')) {
    btn.addEventListener('click', () => {
      state.grade = btn.dataset.grade;
      render();
    });
  }

  for (const btn of document.querySelectorAll('[data-preset]')) {
    btn.addEventListener('click', () => {
      const p = PRESETS[btn.dataset.preset];
      if (!p) return;
      state.grade = p.grade;
      state.difficulty = p.difficulty;
      state.subject = p.subject;
      state.topic = p.topic;
      state.concepts = p.concepts;
      state.activePreset = btn.dataset.preset;
      render();
      showToast(`已載入無版權公開範本：${p.topic}`);
    });
  }

  el('clear-concepts').addEventListener('click', () => {
    state.subject = '';
    state.topic = '';
    state.concepts = '';
    state.activePreset = '';
    render();
    showToast('已清空欄位，請輸入您自編的教學概念重點。');
  });

  for (const [id, key] of [
    ['subject', 'subject'],
    ['topic', 'topic'],
    ['concepts', 'concepts'],
    ['blankAmount', 'blankAmount'],
    ['editIssues', 'editIssues']
  ]) {
    el(id).addEventListener('input', e => {
      state[key] = e.target.value;
      if (['subject', 'topic', 'concepts'].includes(key)) state.activePreset = '';
      render();
    });
  }

  for (const [id, key] of [
    ['difficulty', 'difficulty'],
    ['phonetic', 'phonetic'],
    ['layout', 'layout']
  ]) {
    el(id).addEventListener('change', e => {
      state[key] = e.target.value;
      render();
    });
  }

  for (const btn of document.querySelectorAll('[data-copy]')) {
    btn.addEventListener('click', () => {
      const target = el(btn.dataset.copy);
      if (target) copyText(target.value, target);
    });
  }

  for (const box of document.querySelectorAll('[data-check]')) {
    box.addEventListener('change', e => {
      state.checks[box.dataset.check] = Boolean(e.target.checked);
      render();
    });
  }

  el('copy-checklist').addEventListener('click', () => {
    const lines = [
      `【智匯兩步學習單｜教師人工查核紀錄】`,
      `主題：${state.topic || '未填寫'}（${GRADE_PROFILES[state.grade].label}｜難度：${state.difficulty}｜版面：A4${state.layout}）`,
      ...Object.entries(CHECK_LABELS).map(([k, label]) => `${state.checks[k] ? '[x]' : '[ ]'} ${label}`)
    ];
    copyText(lines.join('\n'));
  });
}

bindEvents();
render();
