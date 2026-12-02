#!/usr/bin/env node
/* Linux Quest 정답 검증: 미션마다 js/mission-answers.js 의 명령을 엔진(vfs·commands·shell)으로 차례대로 실행해
 * 화면과 같은 방식으로 미션 check 를 통과하는지 확인해요. vi 편집기 미션은 화면 키 입력이라 e2e 테스트가 확인해요.
 *   node linux/tools/validate-answers.js */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const dir = path.join(__dirname, '..', 'js');
const sandbox = { console };
sandbox.window = sandbox;
vm.createContext(sandbox);
for (const f of ['vfs.js', 'commands.js', 'shell.js', 'missions.js', 'mission-answers.js']) {
  vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), sandbox, { filename: f });
}
const E = sandbox.LinuxEngine;
const { D, F, HOME_PATH, arraysEqual, getNodeFromHome, buildRoot, cloneTree, executeChain } = E;
const MISSIONS = sandbox.LINUX_MISSIONS_FACTORY({ D, F, HOME_PATH, getNodeFromHome, arraysEqual });
const ANSWERS = sandbox.LINUX_ANSWERS;

function freshCtx(m) { // script.js 의 loadMission 과 같은 상태
  return {
    root: buildRoot(cloneTree(m.fs || {})), cwd: HOME_PATH.slice(), history: [],
    processes: m.processes ? cloneTree(m.processes) : [], services: m.services ? cloneTree(m.services) : [],
    containers: m.containers ? cloneTree(m.containers) : [], images: m.images ? cloneTree(m.images) : [],
    jobs: [], diskOutput: m.diskOutput || null, duOutput: m.duOutput || null, memOutput: m.memOutput || null,
  };
}
function stateOf(ctx, r) { // script.js 의 handleSubmit 이 check 에 넘기는 값과 같아요
  let allOutput = []; let hadError = false; let last = null;
  r.segments.forEach((seg) => { if (seg.error) hadError = true; allOutput = allOutput.concat(seg.output || []); last = seg; });
  return { ctx, cmdName: last ? last.cmdName : null, args: last ? last.args : [], raw: r.raw, output: last ? last.output : [], error: last ? last.error : null, allOutput, hadError, cmdNames: r.segments.map((s) => s.cmdName) };
}

const problems = [];
let checked = 0, skipped = 0;
for (const m of MISSIONS) {
  const ans = ANSWERS[m.id];
  if (!Array.isArray(ans) || ans.length === 0) { problems.push(`${m.id}: 정답이 없어요`); continue; }
  if (m.id.startsWith('vi-')) { skipped++; continue; }
  const ctx = freshCtx(m);
  let passed = false; let lastErr = null;
  for (const line of ans) {
    if (line.startsWith('#')) continue;
    const r = executeChain(line, ctx);
    if (!r) continue;
    const s = stateOf(ctx, r);
    if (s.error) lastErr = s.error;
    let ok = false;
    try { ok = !!m.check(s); } catch (e) { ok = false; }
    if (ok) { passed = true; break; }
  }
  checked++;
  if (!passed) problems.push(`${m.id}: 정답을 실행해도 미션을 통과하지 못해요${lastErr ? ` (오류: ${lastErr})` : ''}`);
}
for (const id of Object.keys(ANSWERS)) if (!MISSIONS.some((m) => m.id === id)) problems.push(`${id}: 없는 미션의 정답이에요`);

for (const p of problems) console.log('✗ ' + p);
console.log(`\n미션 ${MISSIONS.length}개 · 엔진으로 확인 ${checked}개 · vi 미션 ${skipped}개(e2e 에서 확인) · 문제 ${problems.length}개`);
process.exit(problems.length ? 1 : 0);
