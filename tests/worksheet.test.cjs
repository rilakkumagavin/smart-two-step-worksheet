const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const code = fs.readFileSync(path.join(__dirname, '../script.js'), 'utf8');

function setup(saved = {}) {
  let clipboard = '';
  const listeners = new Map();
  const ids = new Map();

  function makeEl(id, dataset = {}) {
    return {
      id,
      dataset,
      value: '',
      textContent: '',
      hidden: false,
      checked: false,
      attrs: {},
      parentElement: null,
      classList: { add() {}, remove() {} },
      setAttribute(k, v) { this.attrs[k] = v; },
      focus() {},
      select() {},
      addEventListener(evt, fn) {
        listeners.set(`${id}:${evt}`, fn);
      }
    };
  }

  for (const [, id] of html.matchAll(/\bid="([^"]+)"/g)) {
    ids.set(id, makeEl(id));
  }

  const gradeBtns = [...html.matchAll(/data-grade="([^"]+)"/g)].map(([, g], i) => {
    const b = makeEl(`grade-${g}-${i}`, { grade: g });
    return b;
  });
  const presetBtns = [...html.matchAll(/data-preset="([^"]+)"/g)].map(([, p], i) => {
    const b = makeEl(`preset-${p}-${i}`, { preset: p });
    return b;
  });
  const copyBtns = [...html.matchAll(/data-copy="([^"]+)"/g)].map(([, c], i) => {
    const b = makeEl(`copy-${c}-${i}`, { copy: c });
    return b;
  });
  const checkBoxes = [...html.matchAll(/data-check="([^"]+)"/g)].map(([, c]) => {
    const b = makeEl(`check-${c}`, { check: c });
    return b;
  });

  const ctx = vm.createContext({
    document: {
      getElementById: id => ids.get(id),
      querySelectorAll: sel => {
        if (sel === '[data-grade]') return gradeBtns;
        if (sel === '[data-preset]') return presetBtns;
        if (sel === '[data-copy]') return copyBtns;
        if (sel === '[data-check]') return checkBoxes;
        return [];
      },
      createElement: () => ({
        value: '',
        style: {},
        setAttribute() {},
        focus() {},
        select() {},
        remove() {}
      }),
      body: { appendChild() {} },
      execCommand: () => true
    },
    localStorage: {
      getItem: () => JSON.stringify(saved),
      setItem() {}
    },
    navigator: {
      clipboard: {
        writeText: async text => { clipboard = text; }
      }
    },
    setTimeout() {},
    clearTimeout() {}
  });

  vm.runInContext(code, ctx);
  return {
    ctx,
    ids,
    gradeBtns,
    presetBtns,
    copyBtns,
    checkBoxes,
    clipboard: () => clipboard,
    run: src => vm.runInContext(src, ctx),
    trigger: (elObj, evt, payload = { target: elObj }) => {
      const fn = listeners.get(`${elObj.id}:${evt}`);
      if (!fn) throw new Error(`No listener for ${elObj.id}:${evt}`);
      return fn(payload);
    }
  };
}

test('default state loads zero-copyright earthquake preset and generates clean structured prompts', () => {
  const app = setup();
  assert.equal(app.ids.get('topic').value, '地震來了怎麼辦？校園防災行動');
  const s1 = app.ids.get('step1-prompt').value;
  const s2 = app.ids.get('step2-prompt').value;
  const direct = app.ids.get('direct-prompt').value;

  assert.match(s1, /【角色設定】/);
  assert.match(s1, /【任務目標】/);
  assert.match(s1, /【輸出格式】/);
  assert.match(s1, /地震來了怎麼辦/);
  assert.match(s1, /不引用、不抄錄任何出版社課本原文或原圖/);
  assert.match(s1, /先不要設計填空題，也不要開始畫圖/);

  for (const p of [s2, direct]) {
    assert.match(p, /小圖、大作答格/);
    assert.match(p, /嚴禁排成「旁邊一張圖＋底下連排 3～6 行純文字題單」/);
    assert.match(p, /不顯示任何題號/);
    assert.match(p, /純文字逐句列出答案對照/);
    assert.match(p, /不製作教師答案圖/);
  }
});

test('zero developer jargon and zero copyrighted publisher references exist in HTML or prompts', () => {
  const app = setup();
  const forbiddenTech = /\b(JSON|Python|PIL|SVG|Codex|API|QA|B01)\b/i;
  const forbiddenPublisher = /(翰林|南一|康軒|幸福服務滿校園|發現臺灣之美|奶奶的排骨粥|家鄉的地形|家鄉在哪裡)/;

  assert.doesNotMatch(html, forbiddenTech);
  assert.doesNotMatch(html, forbiddenPublisher);

  for (const id of ['step1-prompt', 'step2-prompt', 'direct-prompt', 'edit-prompt', 'pdf-prompt']) {
    const val = app.ids.get(id).value;
    assert.doesNotMatch(val, forbiddenTech, id);
    assert.doesNotMatch(val, forbiddenPublisher, id);
  }
});

test('cross-grade differentiation updates blank guidance, thinking level, and phonetic warning', () => {
  const app = setup();
  // Default middle grade: no phonetic warning
  assert.equal(app.ids.get('font-note').hidden, true);
  assert.match(app.ids.get('step2-prompt').value, /20～24 格/);

  // Switch to low grade
  app.trigger(app.gradeBtns.find(b => b.dataset.grade === 'low'), 'click');
  assert.equal(app.ids.get('font-note').hidden, false);
  assert.match(app.ids.get('step2-prompt').value, /16～20 格/);
  assert.match(app.ids.get('step2-prompt').value, /加注音/);

  // Switch to high grade
  app.trigger(app.gradeBtns.find(b => b.dataset.grade === 'high'), 'click');
  assert.equal(app.ids.get('font-note').hidden, true);
  assert.match(app.ids.get('step2-prompt').value, /24～30 格/);
  assert.match(app.ids.get('step2-prompt').value, /比較差異、因果推論/);
});

test('A4 millimetre dimensions follow selected landscape or portrait layout in all prompts', () => {
  const landscape = setup({ layout: '橫式' });
  for (const id of ['step2-prompt', 'edit-prompt', 'pdf-prompt']) {
    const text = landscape.ids.get(id).value;
    assert.match(text, /A4橫式（297×210 mm）/, id);
    assert.doesNotMatch(text, /210×297/, id);
  }

  const portrait = setup({ layout: '直式' });
  for (const id of ['step2-prompt', 'edit-prompt', 'pdf-prompt']) {
    const text = portrait.ids.get(id).value;
    assert.match(text, /A4直式（210×297 mm）/, id);
    assert.doesNotMatch(text, /297×210/, id);
  }
});

test('switching presets updates topic and concepts cleanly', () => {
  const app = setup();
  app.trigger(app.presetBtns.find(b => b.dataset.preset === 'water'), 'click');
  assert.equal(app.ids.get('topic').value, '水從哪裡來？水循環與節水行動');
  assert.match(app.ids.get('step1-prompt').value, /水循環/);

  app.trigger(app.presetBtns.find(b => b.dataset.preset === 'food'), 'click');
  assert.equal(app.ids.get('topic').value, '從產地到餐桌：惜食與健康飲食');
  assert.match(app.ids.get('step1-prompt').value, /當季與在地食材/);
});

test('manual blank amount validation rejects invalid numbers and accepts exact integer', () => {
  const app = setup({ blankAmount: '5' });
  assert.equal(app.ids.get('blank-error').hidden, false);

  const valid = setup({ blankAmount: '22' });
  assert.equal(valid.ids.get('blank-error').hidden, true);
  assert.match(valid.ids.get('step2-prompt').value, /精確 22 個填空格/);
});

test('human-in-the-loop checklist tracks 8 items and copies full record', async () => {
  const app = setup();
  assert.equal(app.ids.get('check-count').textContent, '已確認 0／8 項');

  const first = app.checkBoxes[0];
  first.checked = true;
  app.trigger(first, 'change', { target: first });
  assert.equal(app.ids.get('check-count').textContent, '已確認 1／8 項');

  app.trigger(app.ids.get('copy-checklist'), 'click');
  await Promise.resolve();
  assert.match(app.clipboard(), /\[x\] 未上傳未授權之出版社課本/);
  assert.match(app.clipboard(), /\[ \] 已完成實際紙本試印/);
});

test('blocked clipboard reveals collapsed prompt and selects text for manual copy', async () => {
  const app = setup();
  const field = app.ids.get('step1-prompt');
  const details = { tagName: 'DETAILS', open: false, parentElement: null };
  let selected = false;
  field.parentElement = details;
  field.select = () => { selected = true; };

  app.run("navigator.clipboard.writeText = async () => { throw new Error('blocked'); }");
  app.run("document.execCommand = () => false;");
  await app.run("copyText(document.getElementById('step1-prompt').value, document.getElementById('step1-prompt'))");
  assert.equal(details.open, true);
  assert.equal(selected, true);
  assert.match(app.ids.get('toast').textContent, /Ctrl\+C/);
});

test('核對實際輸出的四段指令與頁尾原始碼連結', () => {
  const app = setup();
  for (const id of ['step2-prompt', 'direct-prompt'])
    assert.match(app.ids.get(id).value, /圖上文字和答案清單不一致時要標出/);
  assert.match(app.ids.get('edit-prompt').value, /局部修改後逐句比對前後版本/);
  assert.match(app.ids.get('pdf-prompt').value, /毫米核查要實際用程式量測/);
  assert.ok(html.match(/<footer[^>]*>([\s\S]*?)<\/footer>/)?.[1].includes('https://github.com/rilakkumagavin/smart-two-step-worksheet'));
});
