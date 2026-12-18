'use strict';
/* 手册与专栏页的结构校验：入口找得到、步骤顺序对、给 AI 的任务卡字段齐全。
 * 纯静态检查，不启动浏览器。 */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { readRepoFile, ROOT } = require('./helpers');

const PAGES = ['manual.html', 'ai-guide.html', 'phd.html', 'advisors.html'];

function collectRefs(html) {
  const refs = new Set();
  const re = /(?:src|href)="([^"]+)"/g;
  let m;
  while ((m = re.exec(html))) {
    const v = m[1];
    if (/^(#|\/|[a-z][a-z0-9+.-]*:|\/\/)/i.test(v)) continue;
    refs.add(v.replace(/^\.\//, '').split('?')[0].split('#')[0]);
  }
  return refs;
}

test('four handbook pages ship and are zero-script static HTML', () => {
  for (const f of PAGES) {
    assert.ok(fs.existsSync(path.join(ROOT, f)), `missing handbook page: ${f}`);
    const html = readRepoFile(f);
    assert.ok(!/<script\b/i.test(html), `${f} should stay script-free`);
    assert.ok(/<link rel="stylesheet" href="promo\.css">/.test(html), `${f} should load promo.css`);
    assert.ok(/<link rel="stylesheet" href="handbook\.css">/.test(html), `${f} should load handbook.css`);
    for (const ref of collectRefs(html)) {
      assert.ok(fs.existsSync(path.join(ROOT, ref)), `${f} references missing file "${ref}"`);
    }
  }
});

test('every handbook page links the other columns and the workbench', () => {
  for (const f of PAGES) {
    const html = readRepoFile(f);
    for (const target of ['index.html', 'manual.html', 'ai-guide.html', 'phd.html', 'advisors.html']) {
      assert.ok(html.includes(`href="${target}"`), `${f} should link to ${target}`);
    }
  }
});

test('user manual walks the onboarding order: collect -> build library -> write a citation', () => {
  const html = readRepoFile('manual.html');
  const i1 = html.indexOf('id="step1"');
  const i2 = html.indexOf('id="step2"');
  const i3 = html.indexOf('id="step3"');
  assert.ok(i1 > 0 && i2 > i1 && i3 > i2, 'step1/step2/step3 must appear in onboarding order');
  // steps must name the real controls a first-time user clicks
  assert.ok(html.includes('加入库'), 'step 1 should mention the 加入库 button');
  assert.ok(html.includes('＋ 新建分组'), 'step 2 should mention 新建分组');
  assert.ok(html.includes('边写边引') && html.includes('[[PD:1]]'), 'step 3 should explain the citation marker');
  assert.ok(html.includes('实时预览') && html.includes('参考文献'), 'step 3 should mention live preview and bibliography');
  // each step ends with an observable success condition
  const checks = html.match(/做成这样就是成功了/g) || [];
  assert.ok(checks.length >= 3, 'each of the three steps should state how to confirm success');
});

test('AI guide has task cards with the three required fields', () => {
  const html = readRepoFile('ai-guide.html');
  for (let i = 1; i <= 11; i++) {
    const id = 'T' + String(i).padStart(2, '0');
    assert.ok(html.includes(`>${id}<`), `missing task card ${id}`);
  }
  const openWhere = html.match(/<dt>打开哪里<\/dt>/g) || [];
  const whatToClick = html.match(/<dt>点什么<\/dt>/g) || [];
  const howToConfirm = html.match(/<dt>怎样确认做成<\/dt>/g) || [];
  assert.ok(openWhere.length >= 11 && whatToClick.length >= 11 && howToConfirm.length >= 11,
    'every task card must say 打开哪里 / 点什么 / 怎样确认做成');
  // deep links and storage anchors documented
  assert.ok(html.includes('?view=v7') && html.includes('source=openalex'), 'deep link parameters should be documented');
  assert.ok(html.includes('#libCount') && html.includes('#manuscript') && html.includes('herpaper.state.v1'));
});

test('PhD students and advisors columns exist as their own columns', () => {
  const phd = readRepoFile('phd.html');
  assert.ok(phd.includes('PhD students 专栏'));
  for (const k of ['开题', '组会', '论文写作', '导师', '分组命名法']) {
    assert.ok(phd.includes(k), `PhD column should cover ${k}`);
  }
  const adv = readRepoFile('advisors.html');
  assert.ok(adv.includes('导师专栏'));
  for (const k of ['共建课题组文献库', '共享快照', '投稿把关', '发给学生的上手包']) {
    assert.ok(adv.includes(k), `advisor column should cover ${k}`);
  }
});

test('workbench home and intro page both expose the handbook entries', () => {
  const index = readRepoFile('index.html');
  for (const target of ['manual.html', 'ai-guide.html', 'phd.html', 'advisors.html']) {
    assert.ok(index.includes(`href="${target}"`), `index.html should link to ${target}`);
  }
  assert.ok(index.includes('id="handbookCard"'), 'index.html should keep the 手册与专栏 entry card');
  const promo = readRepoFile('promo.html');
  for (const target of ['manual.html', 'ai-guide.html', 'phd.html', 'advisors.html']) {
    assert.ok(promo.includes(`href="${target}"`), `promo.html should link to ${target}`);
  }
  assert.ok(promo.includes('id="handbook"'), 'promo.html should have the #handbook section');
});

test('llms.txt and the service worker cache list the handbook pages', () => {
  const llms = readRepoFile('llms.txt');
  assert.ok(llms.startsWith('# HerPaper'));
  assert.ok(llms.includes('ai-guide.html'));
  const sw = readRepoFile('sw.js');
  for (const f of [...PAGES, 'handbook.css', 'llms.txt']) {
    assert.ok(sw.includes(`'./${f}'`), `sw.js SHELL should precache ${f}`);
  }
});

test('service worker never intercepts/caches dynamic server endpoints', () => {
  const sw = readRepoFile('sw.js');
  assert.ok(sw.includes("startsWith('/api/')"), 'sw.js must bypass /api/ requests');
  assert.ok(sw.includes("startsWith('/zotero/')"), 'sw.js must bypass /zotero/ requests');
  assert.ok(sw.includes("startsWith('/share/')"), 'sw.js must bypass /share/ pages');
  assert.ok(!/const isShell = SHELL\.some\(/.test(sw), 'the old SHELL.some() check matched every path because of "./"');
});