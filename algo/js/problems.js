/* Algorithm Quest 문제 데이터.
 * 허브(루트 index.html)가 문제 수를 세기 위해 이 파일만 불러와요. 채점 코드(judge.js)와 화면 코드(app.js)는 분리했어요.
 *
 * 문제 항목
 *  - method: 구현할 메서드 시그니처 (Judge.java 와 시작 코드를 여기서 만들어요)
 *  - examples: 화면에 보여 주는 예제 ({ args, expected })
 *  - tests: 숨겨진 정확성 테스트 (인자 배열, 또는 시드 난수 R 을 받아 인자 배열을 돌려주는 함수). 기댓값은 ref 로 계산해요.
 *  - big: 효율성 테스트 ({ label, gen(R) }) — 큰 입력에서 시간 안에 끝나는지 봐요
 *  - ref: 기댓값을 계산하는 JS 참조 풀이,  solution: 자바 모범 답안 (tools/validate-problems.js 가 둘이 같은 답을 내는지 검사해요) */
(function (root) {
  'use strict';

  const CATEGORIES = [
    { id: 'impl', icon: '🧮', label: '구현·문자열', desc: '문제를 그대로 코드로 옮기는 힘' },
    { id: 'hash', icon: '#️⃣', label: '해시', desc: 'HashMap·HashSet 으로 O(1) 조회' },
    { id: 'stack', icon: '📚', label: '스택·큐·덱', desc: 'ArrayDeque 로 순서를 관리하기' },
    { id: 'greedy', icon: '🎯', label: '정렬·그리디', desc: '정렬 기준을 세우고 매 순간 최선을 고르기' },
    { id: 'search', icon: '🔍', label: '이분 탐색', desc: '정렬된 데이터와 "답을 정해 놓고" 찾기' },
    { id: 'window', icon: '👉', label: '투 포인터·누적합', desc: '구간을 O(n) 으로 훑기' },
    { id: 'sweep', icon: '📏', label: '구간·차분 배열', desc: '구간 합치기, 구간에 더하기, 2차원 누적합' },
    { id: 'math', icon: '➗', label: '수학·정수론', desc: '최대공약수, 소수의 체, 빠른 거듭제곱' },
    { id: 'string', icon: '🔤', label: '문자열 알고리즘', desc: '압축, 팰린드롬, KMP 패턴 찾기' },
    { id: 'bit', icon: '💡', label: '비트 연산·비트마스크', desc: '비트로 집합을 다루고, 부분집합 DP 까지' },
    { id: 'graph', icon: '🕸️', label: '그래프 탐색 (BFS·DFS)', desc: '연결 요소, 최단 칸 수' },
    { id: 'tree', icon: '🌳', label: '트리', desc: '부모 배열, 트리 높이, 최소 공통 조상(LCA)' },
    { id: 'dsu', icon: '🔗', label: '유니온 파인드', desc: '그룹 합치기와 같은 그룹인지 확인' },
    { id: 'dp', icon: '🧠', label: '동적 계획법 (DP)', desc: '작은 문제의 답을 저장해 큰 문제 풀기' },
    { id: 'adv', icon: '🚀', label: '힙·최단 경로·MST', desc: 'PriorityQueue, 다익스트라, 위상 정렬, 크루스칼' },
    { id: 'rangeq', icon: '🌲', label: '펜윅·세그먼트 트리', desc: '값을 바꾸면서 구간 합·최솟값 묻기' },
    { id: 'brute', icon: '🔁', label: '완전 탐색·백트래킹', desc: '모든 경우를 빠짐없이, 가지치기로 빠르게' },
  ];

  /* ---------- 참조 풀이용 작은 도우미 ---------- */
  class MinHeap {
    constructor(less) { this.a = []; this.less = less || ((x, y) => x < y); }
    get size() { return this.a.length; }
    push(v) {
      const a = this.a; a.push(v);
      let i = a.length - 1;
      while (i > 0) { const p = (i - 1) >> 1; if (!this.less(a[i], a[p])) break; [a[i], a[p]] = [a[p], a[i]]; i = p; }
    }
    pop() {
      const a = this.a; const top = a[0]; const last = a.pop();
      if (a.length) {
        a[0] = last;
        let i = 0;
        for (;;) {
          const l = 2 * i + 1, r = l + 1; let m = i;
          if (l < a.length && this.less(a[l], a[m])) m = l;
          if (r < a.length && this.less(a[r], a[m])) m = r;
          if (m === i) break;
          [a[i], a[m]] = [a[m], a[i]]; i = m;
        }
      }
      return top;
    }
  }
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const LOWER = 'abcdefghijklmnopqrstuvwxyz';
  // 후위 표기식: 중간 값이 int 안에 머물게 만들어요 (0 으로 나누기 없음)
  function postfixTokens(R, numbers) {
    const tokens = [], st = [];
    let pushed = 0;
    while (pushed < numbers || st.length > 1) {
      if (pushed < numbers && (st.length < 2 || R.next() < 0.5)) {
        const v = R.int(-1000, 1000); tokens.push(String(v)); st.push(v); pushed++;
        continue;
      }
      const b = st.pop(), a = st.pop();
      const ops = [['+', a + b], ['-', a - b]];
      if (Math.abs(a * b) < 1e9) ops.push(['*', a * b]);
      if (b !== 0) ops.push(['/', Math.trunc(a / b)]);
      const ok = ops.filter((o) => Math.abs(o[1]) < 2e9);
      const [op, val] = R.pick(ok.length ? ok : [['-', a - b]]);
      tokens.push(op); st.push(val);
    }
    return tokens;
  }
  function sortedDistinct(R, n, lo, hi) {
    const s = new Set();
    while (s.size < n) s.add(R.int(lo, hi));
    return [[...s].sort((a, b) => a - b)];
  }
  function carTrips(R, n, maxPos) {
    return range(n).map(() => { const a = R.int(0, maxPos - 1); return [R.int(1, 100), a, R.int(a + 1, Math.min(maxPos, a + Math.max(1, Math.floor(maxPos / 10))))]; });
  }
  // 연결된 무리 하나를 두 색으로 칠할 수 있게 만들고, ok 가 아니면 같은 색 사이에 간선 하나를 더해요
  function bipartiteCase(R, n, m, ok) {
    const label = R.shuffle(range(n)), color = new Array(n);
    const edges = [];
    color[label[0]] = 0;
    for (let k = 1; k < n; k++) { const p = label[R.int(0, k - 1)]; color[label[k]] = 1 - color[p]; edges.push([label[k], p]); }
    const zeros = range(n).filter((i) => color[i] === 0), ones = range(n).filter((i) => color[i] === 1);
    while (edges.length < m && zeros.length && ones.length) edges.push(R.next() < 0.5 ? [R.pick(zeros), R.pick(ones)] : [R.pick(ones), R.pick(zeros)]);
    if (!ok) { const same = zeros.length >= 2 ? zeros : ones; if (same.length >= 2) { const a = R.pick(same); let b = R.pick(same); while (b === a) b = R.pick(same); edges.push([a, b]); } }
    return [n, R.shuffle(edges)];
  }
  function weightedTree(R, n, chain) {
    const p = randTree(R, n, chain);
    return [n, R.shuffle(range(n).filter((i) => p[i] >= 0).map((i) => [i, p[i], R.int(1, 1000000)]))];
  }
  function islandsCase(R, rows, cols, q) {
    return [rows, cols, range(q).map(() => [R.int(0, rows - 1), R.int(0, cols - 1)])];
  }
  function staticRangeQueries(R, n, q, wide) {
    return [R.arr(n, 1, 1000000000), range(q).map(() => { const l = wide ? R.int(0, n >> 3) : R.int(0, n - 1); const r = wide ? R.int(n - 1 - (n >> 3), n - 1) : R.int(l, n - 1); return [l, Math.max(l, r)]; })];
  }

  /* ---------- 테스트 입력 만들기 도우미 (R = 시드 난수) ---------- */
  // 무작위 트리의 부모 배열 (번호는 섞여요). chain 이면 한 줄로 이어진 트리
  function randTree(R, n, chain) {
    const label = R.shuffle(range(n));
    const p = new Array(n);
    p[label[0]] = -1;
    for (let k = 1; k < n; k++) p[label[k]] = label[chain ? k - 1 : R.int(Math.max(0, k - 50), k - 1)];
    return p;
  }
  function treeQueries(R, n, q, chain) {
    const p = randTree(R, n, chain);
    return [p, range(q).map(() => [R.int(0, n - 1), R.int(0, n - 1)])];
  }
  // 정렬 후 회전한 서로 다른 수 + 찾을 값 (절반은 있는 값)
  function rotatedCase(R, n, q) {
    const set = new Set();
    while (set.size < n) set.add(R.int(-1000000000, 1000000000));
    const sorted = [...set].sort((a, b) => a - b);
    const k = R.int(0, n - 1);
    const nums = sorted.slice(k).concat(sorted.slice(0, k));
    return [nums, range(q).map(() => (R.next() < 0.5 ? R.pick(nums) : R.int(-1000000000, 1000000000)))];
  }
  function intervalList(R, n, maxT) {
    return range(n).map(() => { const s = R.int(0, maxT); return [s, Math.min(maxT, s + R.int(0, Math.max(1, Math.floor(maxT / n) * 3)))]; });
  }
  function rangeUpdates(R, n, q, wide) {
    return [n, range(q).map(() => { const l = wide ? R.int(0, n >> 2) : R.int(0, n - 1); const r = wide ? R.int(n - 1 - (n >> 2), n - 1) : R.int(l, n - 1); return [l, Math.max(l, r), R.int(-1000, 1000)]; })];
  }
  function gridQueries(R, n, m, q) {
    const g = range(n).map(() => R.arr(m, 0, 1000));
    return [g, range(q).map(() => { const r1 = R.int(0, n - 1), r2 = R.int(r1, n - 1), c1 = R.int(0, m - 1), c2 = R.int(c1, m - 1); return [r1, c1, r2, c2]; })];
  }
  // 모든 값이 두 번씩, 하나만 한 번
  function pairsWithSingle(R, pairs) {
    const set = new Set();
    while (set.size < pairs + 1) set.add(R.int(1, 1000000000));
    const vals = [...set];
    const out = [];
    for (let i = 0; i < pairs; i++) out.push(vals[i], vals[i]);
    out.push(vals[pairs]);
    return R.shuffle(out);
  }
  function costMatrix(R, n, max) {
    return range(n).map((i) => range(n).map((j) => (i === j ? 0 : R.int(1, max))));
  }
  function randPairs(R, n, q) {
    return [n, range(q).map(() => { const a = R.int(0, n - 1); let b = R.int(0, n - 2); if (b >= a) b++; return [a, b]; })];
  }
  // 트리 간선을 섞어서 주고, cycle 이면 마지막에 순환을 만드는 케이블 하나 추가
  function treeCables(R, n, cycle) {
    const p = randTree(R, n);
    const edges = R.shuffle(range(n).filter((i) => p[i] >= 0).map((i) => (R.next() < 0.5 ? [i, p[i]] : [p[i], i])));
    if (cycle) { const a = R.int(0, n - 1); let b = R.int(0, n - 2); if (b >= a) b++; edges.push([a, b]); }
    return [n, edges];
  }
  function connQueries(R, n, q) {
    return [n, range(q).map(() => [R.next() < 0.5 ? 0 : 1, R.int(0, n - 1), R.int(0, n - 1)])];
  }
  // type 1 = 값 바꾸기, type 2 = 구간 질문. wide 면 질문 구간을 넓게
  function rangeQueries(R, n, q, maxV, wide, minV) {
    const lo = minV || 0;
    return [R.arr(n, lo, maxV), range(q).map(() => {
      if (R.next() < 0.5) return [1, R.int(0, n - 1), R.int(lo, maxV)];
      const a = wide ? R.int(0, n >> 3) : R.int(0, n - 1);
      const b = wide ? R.int(n - 1 - (n >> 3), n - 1) : R.int(a, n - 1);
      return [2, a, Math.max(a, b)];
    })];
  }
  // 완성된 스도쿠 판을 섞어 만들고 blanks 칸을 비워요
  function sudokuPuzzle(R, blanks) {
    const digits = R.shuffle(range(9).map((i) => i + 1));
    const bands = R.shuffle([0, 1, 2]), stacks = R.shuffle([0, 1, 2]);
    const rows = [].concat(...bands.map((b) => R.shuffle([0, 1, 2]).map((r) => b * 3 + r)));
    const cols = [].concat(...stacks.map((s) => R.shuffle([0, 1, 2]).map((c) => s * 3 + c)));
    const board = rows.map((r) => cols.map((c) => digits[(r * 3 + Math.floor(r / 3) + c) % 9]));
    R.shuffle(range(81)).slice(0, blanks).forEach((k) => { board[Math.floor(k / 9)][k % 9] = 0; });
    return board;
  }

  const PROBLEMS = [
    /* ================= 구현·문자열 ================= */
    {
      id: 'impl-reverse-words', category: 'impl', difficulty: 2, title: '로그 문장 뒤집기',
      desc: '서버 로그 분석기가 문장을 거꾸로 읽어야 해요. 문장 `s` 의 **단어 순서**를 뒤집은 문자열을 return 하세요.\n\n'
        + '단어는 공백으로 구분돼요. `s` 의 앞뒤에 공백이 있거나 단어 사이에 공백이 여러 개 있을 수 있지만, 결과에서는 단어 사이에 공백을 **하나만** 두고 앞뒤 공백은 없애야 해요.',
      constraints: ['1 ≤ `s` 의 길이 ≤ 200,000', '`s` 는 영어 소문자와 공백으로만 이루어져 있고, 단어가 하나 이상 있어요.'],
      method: { name: 'solution', ret: 'String', params: [{ type: 'String', name: 's' }] },
      examples: [
        { args: ['  hello   dev quest '], expected: 'quest dev hello' },
        { args: ['java'], expected: 'java' },
      ],
      tests: [['a b'], [' x '], ['one two three four'], ['   spaced     out   words  ']],
      big: [{
        label: '길이 약 200,000', gen: (R) => {
          let s = ' ';
          while (s.length < 199980) s += R.str(R.int(1, 8), LOWER) + ' '.repeat(R.int(1, 3));
          return [s];
        },
      }],
      ref: (s) => s.trim().split(/\s+/).reverse().join(' '),
      hints: [
        '`s.trim().split("\\\\s+")` 로 앞뒤 공백을 지우고 "공백 한 개 이상" 기준으로 나눌 수 있어요.',
        '문자열에 `+=` 를 반복하면 매번 새 문자열을 만들어서 O(n²) 이 돼요. `StringBuilder` 를 쓰세요.',
      ],
      concept: '자바의 `String` 은 불변(immutable)이라 `answer += word` 는 매번 전체를 복사해요. 결과가 길어질수록 느려지므로, 문자열을 여러 번 이어 붙일 때는 `StringBuilder.append()` 가 기본이에요.',
      solution: String.raw`import java.util.*;

class Solution {
    public String solution(String s) {
        String[] words = s.trim().split("\\s+");
        StringBuilder sb = new StringBuilder();
        for (int i = words.length - 1; i >= 0; i--) {
            sb.append(words[i]);
            if (i > 0) sb.append(' ');
        }
        return sb.toString();
    }
}
`,
      explain: '`trim()` + 정규식 `\\s+` 로 단어만 뽑고, 뒤에서부터 `StringBuilder` 에 붙여요. O(n).',
    },
    {
      id: 'impl-max-profit', category: 'impl', difficulty: 2, title: '서버 비용 최저가에 사서 팔기',
      desc: '클라우드 예약 인스턴스의 날짜별 가격 `prices` 가 주어져요. 어느 하루에 한 번 사고, 그 **이후** 어느 하루에 한 번 팔 때 얻을 수 있는 최대 이익을 return 하세요. 이익을 낼 수 없으면 0 을 return 해요.',
      constraints: ['1 ≤ `prices` 의 길이 ≤ 100,000', '1 ≤ `prices[i]` ≤ 10,000'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'int[]', name: 'prices' }] },
      examples: [
        { args: [[7, 1, 5, 3, 6, 4]], expected: 5 },
        { args: [[7, 6, 4, 3, 1]], expected: 0 },
      ],
      tests: [[[5]], [[1, 2]], [[2, 1]], [[3, 3, 3]], [[2, 4, 1, 7]], (R) => [R.arr(50, 1, 100)], (R) => [R.arr(200, 1, 10000)]],
      big: [{ label: 'n = 100,000', gen: (R) => [R.arr(100000, 1, 10000)] }],
      ref: (prices) => { let min = Infinity, best = 0; for (const p of prices) { min = Math.min(min, p); best = Math.max(best, p - min); } return best; },
      hints: [
        '모든 (사는 날, 파는 날) 쌍을 보면 O(n²) 이라 n = 100,000 에서는 너무 느려요.',
        '왼쪽에서 오른쪽으로 가면서 "지금까지 본 최저가"만 기억하면, 오늘 팔 때의 최대 이익을 바로 알 수 있어요.',
      ],
      concept: '"지금까지의 최솟값"처럼 앞에서 계산한 값을 변수 하나에 들고 가면 이중 반복문을 단일 반복문으로 줄일 수 있어요. 코딩테스트에서 가장 자주 쓰는 최적화예요.',
      solution: String.raw`class Solution {
    public int solution(int[] prices) {
        int minPrice = Integer.MAX_VALUE, best = 0;
        for (int p : prices) {
            minPrice = Math.min(minPrice, p);
            best = Math.max(best, p - minPrice);
        }
        return best;
    }
}
`,
      explain: '한 번 훑으면서 최저가를 갱신하고, 오늘 가격 − 최저가로 최대 이익을 갱신해요. O(n).',
    },
    {
      id: 'impl-rotate', category: 'impl', difficulty: 2, title: '대시보드 위젯 90도 회전',
      desc: '대시보드의 위젯 배치를 나타내는 2차원 배열 `board` 를 **시계 방향으로 90도** 회전한 배열을 return 하세요. `board` 는 정사각형이 아닐 수도 있어요 (n × m 이면 결과는 m × n).',
      constraints: ['1 ≤ `board` 의 행/열 개수 ≤ 100', '-1,000 ≤ `board[i][j]` ≤ 1,000'],
      method: { name: 'solution', ret: 'int[][]', params: [{ type: 'int[][]', name: 'board' }] },
      examples: [
        { args: [[[1, 2, 3], [4, 5, 6]]], expected: [[4, 1], [5, 2], [6, 3]] },
        { args: [[[1, 2], [3, 4]]], expected: [[3, 1], [4, 2]] },
      ],
      tests: [[[[7]]], [[[1], [2], [3]]], [[[1, 2, 3, 4]]], (R) => [range(5).map(() => R.arr(7, -1000, 1000))], (R) => [range(100).map(() => R.arr(100, -1000, 1000))]],
      ref: (b) => { const n = b.length, m = b[0].length; const r = range(m).map(() => new Array(n)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) r[j][n - 1 - i] = b[i][j]; return r; },
      hints: [
        '결과 배열의 크기는 `new int[m][n]` 이에요 (행과 열이 바뀌어요).',
        '원래 `(i, j)` 칸은 회전 후 `(j, n - 1 - i)` 로 가요. 작은 예제로 손으로 확인해 보세요.',
      ],
      concept: '2차원 배열 문제는 "좌표가 어디로 가는가"를 식으로 세우는 게 핵심이에요. 회전·대칭·전치는 코딩테스트 구현 문제에 자주 섞여 나와요.',
      solution: String.raw`class Solution {
    public int[][] solution(int[][] board) {
        int n = board.length, m = board[0].length;
        int[][] answer = new int[m][n];
        for (int i = 0; i < n; i++)
            for (int j = 0; j < m; j++)
                answer[j][n - 1 - i] = board[i][j];
        return answer;
    }
}
`,
      explain: '`answer[j][n - 1 - i] = board[i][j]` 한 줄이 회전의 전부예요.',
    },
    {
      id: 'impl-spiral', category: 'impl', difficulty: 3, title: '달팽이 모양 좌석 배치',
      desc: '세미나실 n × n 좌석에 1 번부터 n² 번까지 번호를 붙여요. 왼쪽 위에서 시작해 **오른쪽 → 아래 → 왼쪽 → 위** 순서로, 벽이나 이미 번호가 붙은 칸을 만나면 시계 방향으로 꺾으며 채워요. 완성된 배치를 return 하세요.',
      constraints: ['1 ≤ `n` ≤ 100'],
      method: { name: 'solution', ret: 'int[][]', params: [{ type: 'int', name: 'n' }] },
      examples: [
        { args: [3], expected: [[1, 2, 3], [8, 9, 4], [7, 6, 5]] },
        { args: [1], expected: [[1]] },
      ],
      tests: [[2], [4], [5], [10], [100]],
      ref: (n) => {
        const a = range(n).map(() => new Array(n).fill(0)); const dr = [0, 1, 0, -1], dc = [1, 0, -1, 0];
        let r = 0, c = 0, d = 0;
        for (let v = 1; v <= n * n; v++) {
          a[r][c] = v;
          let nr = r + dr[d], nc = c + dc[d];
          if (nr < 0 || nr >= n || nc < 0 || nc >= n || a[nr][nc] !== 0) { d = (d + 1) % 4; nr = r + dr[d]; nc = c + dc[d]; }
          r = nr; c = nc;
        }
        return a;
      },
      hints: [
        '방향을 배열로 두세요: `int[] dr = {0, 1, 0, -1}, dc = {1, 0, -1, 0};`',
        '다음 칸이 범위를 벗어나거나 이미 채워졌으면 `d = (d + 1) % 4` 로 방향을 바꿔요.',
      ],
      concept: '방향 배열(dr, dc)은 격자 이동 문제의 기본 도구예요. if 문을 네 번 쓰는 대신 인덱스 하나로 방향을 바꿀 수 있어요.',
      solution: String.raw`class Solution {
    public int[][] solution(int n) {
        int[][] answer = new int[n][n];
        int[] dr = {0, 1, 0, -1}, dc = {1, 0, -1, 0};
        int r = 0, c = 0, d = 0;
        for (int v = 1; v <= n * n; v++) {
            answer[r][c] = v;
            int nr = r + dr[d], nc = c + dc[d];
            if (nr < 0 || nr >= n || nc < 0 || nc >= n || answer[nr][nc] != 0) {
                d = (d + 1) % 4;
                nr = r + dr[d];
                nc = c + dc[d];
            }
            r = nr;
            c = nc;
        }
        return answer;
    }
}
`,
      explain: '칸을 채운 뒤 다음 칸을 미리 보고, 막혀 있으면 방향을 꺾어요.',
    },

    /* ================= 해시 ================= */
    {
      id: 'hash-two-sum', category: 'hash', difficulty: 2, title: '합이 맞는 두 주문 찾기',
      desc: '정산 담당자가 금액 합이 정확히 `target` 이 되는 주문 두 개를 찾고 있어요. 주문 금액 배열 `nums` 에서 합이 `target` 인 두 원소의 인덱스 `[i, j]` (i < j) 를 return 하세요. 답은 **정확히 하나** 있어요.',
      constraints: ['2 ≤ `nums` 의 길이 ≤ 100,000', '-1,000,000,000 ≤ `nums[i]`, `target` ≤ 1,000,000,000', '같은 원소를 두 번 쓸 수 없어요.'],
      method: { name: 'solution', ret: 'int[]', params: [{ type: 'int[]', name: 'nums' }, { type: 'int', name: 'target' }] },
      examples: [
        { args: [[2, 7, 11, 15], 9], expected: [0, 1] },
        { args: [[3, 2, 4], 6], expected: [1, 2] },
        { args: [[3, 3], 6], expected: [0, 1] },
      ],
      tests: [[[1, 5], 6], [[-3, 4, 3, 90], 0], [[0, 4, 3, 0], 0], [[5, 75, 25], 100], [[1000000000, -999999993, 5], 7]],
      big: [{
        label: 'n = 100,000', gen: (R) => {
          const n = 100000;
          const nums = R.shuffle(range(2 * n).map((x) => x + 1)).slice(0, n).map((x) => x * 4);
          const i = R.int(0, n / 2), j = R.int(n / 2 + 1, n - 1);
          nums[i] = 4 * R.int(1, 100000) + 1; nums[j] = 4 * R.int(1, 100000) + 1;
          return [nums, nums[i] + nums[j]];
        },
      }],
      ref: (nums, target) => { const seen = new Map(); for (let i = 0; i < nums.length; i++) { if (seen.has(target - nums[i])) return [seen.get(target - nums[i]), i]; seen.set(nums[i], i); } return []; },
      hints: [
        '이중 반복문은 O(n²) — 100,000 개면 50억 번 비교라 시간 초과예요.',
        '`nums[i]` 를 볼 때 "짝꿍 `target - nums[i]` 를 이미 봤는가?"를 `HashMap<값, 인덱스>` 로 O(1) 에 확인하세요.',
      ],
      concept: '`HashMap` 의 `get/put/containsKey` 는 평균 O(1) 이에요. "앞에서 본 값 중에 ~가 있었나?"라는 질문이 보이면 해시를 떠올리세요.',
      solution: String.raw`import java.util.*;

class Solution {
    public int[] solution(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            Integer j = seen.get(target - nums[i]);
            if (j != null) return new int[]{j, i};
            seen.put(nums[i], i);
        }
        return new int[0];
    }
}
`,
      explain: '한 번 훑으면서 짝꿍이 이미 맵에 있는지 확인하고, 없으면 자신을 넣어요. O(n).',
    },
    {
      id: 'hash-anagram-groups', category: 'hash', difficulty: 3, title: '애너그램 태그 묶기',
      desc: '블로그 태그 중에서 글자 구성이 같은 것(애너그램)은 같은 그룹으로 묶으려고 해요. 예를 들어 `"eat"`, `"tea"`, `"ate"` 는 한 그룹이에요. 태그 배열 `words` 를 묶었을 때 **그룹의 개수**를 return 하세요.',
      constraints: ['1 ≤ `words` 의 길이 ≤ 100,000', '1 ≤ `words[i]` 의 길이 ≤ 10, 영어 소문자'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'String[]', name: 'words' }] },
      examples: [
        { args: [['eat', 'tea', 'tan', 'ate', 'nat', 'bat']], expected: 3 },
        { args: [['a']], expected: 1 },
      ],
      tests: [[['ab', 'ba', 'ab']], [['abc', 'abd', 'bca', 'dab']], [['aa', 'a', 'aaa']], (R) => [range(300).map(() => R.str(R.int(1, 4), 'abc'))]],
      big: [{ label: 'n = 100,000', gen: (R) => [range(100000).map(() => R.str(R.int(1, 8), 'abcdef'))] }],
      ref: (words) => new Set(words.map((w) => w.split('').sort().join(''))).size,
      hints: [
        '두 단어가 애너그램인지는 글자를 **정렬**해 보면 알 수 있어요: `"tea"` → `"aet"`.',
        '정렬한 문자열을 `HashSet` 에 넣으면 서로 다른 그룹의 수가 곧 set 의 크기예요.',
      ],
      concept: '해시의 "키"를 잘 고르는 게 핵심이에요. 같은 그룹이면 같은 키가 나오도록 정규화(여기서는 정렬)하면 그룹 묶기가 O(n) 에 가까워져요.',
      solution: String.raw`import java.util.*;

class Solution {
    public int solution(String[] words) {
        Set<String> groups = new HashSet<>();
        for (String w : words) {
            char[] cs = w.toCharArray();
            Arrays.sort(cs);
            groups.add(new String(cs));
        }
        return groups.size();
    }
}
`,
      explain: '각 단어를 정렬한 문자열을 키로 삼아 HashSet 에 넣어요.',
    },
    {
      id: 'hash-subarray-sum', category: 'hash', difficulty: 4, title: '목표 트래픽 구간 세기',
      desc: '분 단위 트래픽 변화량 배열 `nums` 가 있어요. 합이 정확히 `k` 인 **연속 구간**의 개수를 return 하세요. 변화량은 음수일 수도 있어요.',
      constraints: ['1 ≤ `nums` 의 길이 ≤ 100,000', '-1,000 ≤ `nums[i]` ≤ 1,000', '-100,000,000 ≤ `k` ≤ 100,000,000', '답이 int 범위를 넘을 수 있어요.'],
      method: { name: 'solution', ret: 'long', params: [{ type: 'int[]', name: 'nums' }, { type: 'int', name: 'k' }] },
      examples: [
        { args: [[1, 1, 1], 2], expected: 2 },
        { args: [[1, 2, 3], 3], expected: 2 },
      ],
      tests: [[[0], 0], [[5], 3], [[1, -1, 0], 0], [[3, 4, 7, 2, -3, 1, 4, 2], 7], (R) => [R.arr(300, -5, 5), 3]],
      big: [
        { label: 'n = 100,000 (무작위)', gen: (R) => [R.arr(100000, -10, 10), 5] },
        { label: 'n = 100,000 (전부 0)', gen: () => [new Array(100000).fill(0), 0] },
      ],
      ref: (nums, k) => { const cnt = new Map([[0, 1]]); let sum = 0, ans = 0; for (const x of nums) { sum += x; ans += cnt.get(sum - k) || 0; cnt.set(sum, (cnt.get(sum) || 0) + 1); } return ans; },
      hints: [
        '누적합 `prefix[j] - prefix[i] = k` 인 (i < j) 쌍의 개수를 세는 문제로 바꿀 수 있어요.',
        '지금까지 나온 누적합의 등장 횟수를 `HashMap<Long, Integer>` 에 세어 두면, 현재 누적합 `sum` 에서 `sum - k` 가 몇 번 나왔는지 바로 알 수 있어요.',
        '전부 0 이고 k = 0 이면 구간 수가 약 50억 개예요 — 답은 `long` 으로!',
      ],
      concept: '"연속 구간의 합"은 누적합의 차이로 바꾸는 게 정석이에요. 음수가 섞여 있으면 투 포인터가 안 통하므로, 누적합 + 해시맵 조합을 써요.',
      solution: String.raw`import java.util.*;

class Solution {
    public long solution(int[] nums, int k) {
        Map<Long, Integer> count = new HashMap<>();
        count.put(0L, 1);
        long sum = 0, answer = 0;
        for (int x : nums) {
            sum += x;
            answer += count.getOrDefault(sum - k, 0);
            count.merge(sum, 1, Integer::sum);
        }
        return answer;
    }
}
`,
      explain: '누적합을 진행하면서 "sum - k 가 이전에 몇 번 나왔나"를 더해요. O(n).',
    },

    /* ================= 스택·큐·덱 ================= */
    {
      id: 'stack-brackets', category: 'stack', difficulty: 2, title: '설정 파일 괄호 검사',
      desc: 'JSON 비슷한 설정 파일에서 괄호만 뽑아 낸 문자열 `s` 가 있어요. `()`, `[]`, `{}` 가 올바르게 짝지어져 있으면 `true`, 아니면 `false` 를 return 하세요. 올바르다는 건 여는 괄호가 같은 종류의 닫는 괄호로, 올바른 순서로 닫힌다는 뜻이에요.',
      constraints: ['1 ≤ `s` 의 길이 ≤ 200,000', '`s` 는 `()[]{}` 로만 이루어져 있어요.'],
      method: { name: 'solution', ret: 'boolean', params: [{ type: 'String', name: 's' }] },
      examples: [
        { args: ['([]){}'], expected: true },
        { args: ['([)]'], expected: false },
        { args: ['(('], expected: false },
      ],
      tests: [[')'], ['()'], ['{[()()]}'], ['((())'], ['}{'], ['[](){}[]'], ['[[[]]]]']],
      big: [
        {
          label: '길이 200,000 (올바름)', gen: (R) => {
            const n = 200000, open = '([{', close = ')]}'; const st = []; let s = '';
            for (let i = 0; i < n; i++) {
              if (st.length === n - i || (st.length && R.next() < 0.5)) s += close[st.pop()];
              else { const t = R.int(0, 2); st.push(t); s += open[t]; }
            }
            return [s];
          },
        },
        { label: '길이 200,000 (마지막만 틀림)', gen: () => ['('.repeat(100000) + ')'.repeat(99999) + ']'] },
      ],
      ref: (s) => { const st = []; const pair = { ')': '(', ']': '[', '}': '{' }; for (const c of s) { if ('([{'.includes(c)) st.push(c); else if (st.pop() !== pair[c]) return false; } return st.length === 0; },
      hints: [
        '여는 괄호는 스택에 넣고, 닫는 괄호가 오면 스택 맨 위가 같은 종류인지 확인해요.',
        '자바에서는 `Stack` 대신 `Deque<Character> stack = new ArrayDeque<>();` 의 `push/pop/peek` 를 쓰는 게 권장돼요.',
        '`replace("()", "")` 를 반복하는 방식은 O(n²) 이라 긴 입력에서 느려요.',
      ],
      concept: '가장 최근에 열린 것이 가장 먼저 닫혀야 하는 구조(LIFO)는 스택이에요. 괄호, 실행 취소, 함수 호출 등이 모두 같은 원리예요.',
      solution: String.raw`import java.util.*;

class Solution {
    public boolean solution(String s) {
        Deque<Character> stack = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '[' || c == '{') {
                stack.push(c);
            } else {
                if (stack.isEmpty()) return false;
                char open = stack.pop();
                if ((c == ')' && open != '(') || (c == ']' && open != '[') || (c == '}' && open != '{')) return false;
            }
        }
        return stack.isEmpty();
    }
}
`,
      explain: '닫는 괄호마다 스택 맨 위와 짝을 맞추고, 끝났을 때 스택이 비어 있어야 해요.',
    },
    {
      id: 'stack-next-greater', category: 'stack', difficulty: 3, title: '다음 고점 알림',
      desc: '주가 알림 서비스는 각 날짜마다 "오른쪽으로 가장 먼저 나오는 더 높은 가격"을 보여 줘요. 배열 `nums` 의 각 원소에 대해, 오른쪽에서 처음으로 나오는 **자신보다 큰 수**를 담은 배열을 return 하세요. 그런 수가 없으면 -1 이에요.',
      constraints: ['1 ≤ `nums` 의 길이 ≤ 100,000', '1 ≤ `nums[i]` ≤ 1,000,000'],
      method: { name: 'solution', ret: 'int[]', params: [{ type: 'int[]', name: 'nums' }] },
      examples: [
        { args: [[3, 5, 2, 7]], expected: [5, 7, 7, -1] },
        { args: [[9, 5, 4, 8]], expected: [-1, 8, 8, -1] },
      ],
      tests: [[[1]], [[2, 2, 2]], [[1, 2, 3, 4]], [[4, 3, 2, 1]], (R) => [R.arr(200, 1, 20)]],
      big: [
        { label: 'n = 100,000 (내림차순)', gen: () => [range(100000).map((i) => 1000000 - i)] },
        { label: 'n = 100,000 (무작위)', gen: (R) => [R.arr(100000, 1, 1000000)] },
      ],
      ref: (nums) => { const ans = new Array(nums.length).fill(-1); const st = []; nums.forEach((x, i) => { while (st.length && nums[st[st.length - 1]] < x) ans[st.pop()] = x; st.push(i); }); return ans; },
      hints: [
        '각 원소마다 오른쪽을 다 훑으면 내림차순 입력에서 O(n²) 이에요.',
        '"아직 답(더 큰 수)을 못 찾은 인덱스"를 스택에 쌓아 두세요. 새 수가 스택 맨 위 값보다 크면, 그 인덱스의 답이 바로 새 수예요.',
      ],
      concept: '단조 스택(monotonic stack): 스택 안의 값이 항상 내림차순이 되도록 유지하면 "다음 큰 수", "히스토그램 최대 직사각형" 같은 문제를 O(n) 에 풀 수 있어요. 각 인덱스는 한 번 들어가고 한 번 나오니까요.',
      solution: String.raw`import java.util.*;

class Solution {
    public int[] solution(int[] nums) {
        int n = nums.length;
        int[] answer = new int[n];
        Arrays.fill(answer, -1);
        Deque<Integer> stack = new ArrayDeque<>(); // 아직 답을 못 찾은 인덱스
        for (int i = 0; i < n; i++) {
            while (!stack.isEmpty() && nums[stack.peek()] < nums[i]) {
                answer[stack.pop()] = nums[i];
            }
            stack.push(i);
        }
        return answer;
    }
}
`,
      explain: '새 값이 들어올 때 자기보다 작은 스택 원소들의 답을 확정하고 꺼내요. 총 O(n).',
    },
    {
      id: 'stack-josephus', category: 'stack', difficulty: 3, title: '원형 테이블 발표 순서',
      desc: '1 번부터 `n` 번까지 개발자가 원형 테이블에 앉아 있어요. 1 번부터 세기 시작해 `k` 번째 사람이 발표하고 자리를 떠나요. 그다음 사람부터 다시 세어 `k` 번째 사람이 발표해요. 모두 발표할 때까지 반복할 때 **발표 순서**를 return 하세요.',
      constraints: ['1 ≤ `n` ≤ 1,000', '1 ≤ `k` ≤ 1,000'],
      method: { name: 'solution', ret: 'int[]', params: [{ type: 'int', name: 'n' }, { type: 'int', name: 'k' }] },
      examples: [
        { args: [7, 3], expected: [3, 6, 2, 7, 5, 1, 4] },
        { args: [3, 1], expected: [1, 2, 3] },
      ],
      tests: [[1, 1], [1, 5], [5, 2], [10, 10], [6, 7], [1000, 1000], [1000, 1]],
      ref: (n, k) => { const a = range(n).map((i) => i + 1); const out = []; let idx = 0; while (a.length) { idx = (idx + k - 1) % a.length; out.push(a.splice(idx, 1)[0]); } return out; },
      hints: [
        '큐에 1..n 을 넣고, 앞에서 k - 1 명을 꺼내 뒤에 다시 넣은 다음, k 번째를 꺼내면 그 사람이 발표자예요.',
        '자바 큐: `Deque<Integer> q = new ArrayDeque<>(); q.offer(x); q.poll();`',
      ],
      concept: '원형 구조는 "앞에서 꺼내 뒤에 넣는" 큐로 흉내 낼 수 있어요. 순서대로 처리되는 작업(프린터, 요청 대기열) 시뮬레이션의 기본기예요.',
      solution: String.raw`import java.util.*;

class Solution {
    public int[] solution(int n, int k) {
        Deque<Integer> queue = new ArrayDeque<>();
        for (int i = 1; i <= n; i++) queue.offer(i);
        int[] answer = new int[n];
        int idx = 0;
        while (!queue.isEmpty()) {
            for (int i = 0; i < k - 1; i++) queue.offer(queue.poll());
            answer[idx++] = queue.poll();
        }
        return answer;
    }
}
`,
      explain: 'k - 1 명을 뒤로 돌리고 k 번째를 꺼내는 걸 n 번 반복해요. O(n·k).',
    },
    {
      id: 'stack-sliding-max', category: 'stack', difficulty: 4, title: '구간별 최대 CPU 사용률',
      desc: '초 단위 CPU 사용률 `nums` 에서, 길이 `k` 인 구간을 한 칸씩 밀면서 각 구간의 **최댓값**을 구해 배열로 return 하세요. 결과의 길이는 `nums.length - k + 1` 이에요.',
      constraints: ['1 ≤ `k` ≤ `nums` 의 길이 ≤ 100,000', '-10,000 ≤ `nums[i]` ≤ 10,000'],
      method: { name: 'solution', ret: 'int[]', params: [{ type: 'int[]', name: 'nums' }, { type: 'int', name: 'k' }] },
      examples: [
        { args: [[1, 3, -1, -3, 5, 3, 6, 7], 3], expected: [3, 3, 5, 5, 6, 7] },
        { args: [[4, 2], 1], expected: [4, 2] },
      ],
      tests: [[[5], 1], [[1, 2, 3, 4, 5], 5], [[9, 8, 7, 6, 5], 2], [[2, 2, 2, 2], 3], (R) => [R.arr(300, -50, 50), 17]],
      big: [{ label: 'n = 100,000, k = 5,000', gen: (R) => [R.arr(100000, -10000, 10000), 5000] }],
      ref: (nums, k) => { const out = [], dq = []; let h = 0; for (let i = 0; i < nums.length; i++) { while (dq.length > h && dq[h] <= i - k) h++; while (dq.length > h && nums[dq[dq.length - 1]] <= nums[i]) dq.pop(); dq.push(i); if (i >= k - 1) out.push(nums[dq[h]]); } return out; },
      hints: [
        '구간마다 k 개를 다 보면 O(n·k) = 5억 번이에요.',
        '덱(Deque)에 인덱스를 넣되, 값이 **내림차순**이 되도록 뒤쪽의 작은 값들을 버리세요. 그러면 덱의 맨 앞이 항상 현재 구간의 최댓값이에요.',
        '맨 앞 인덱스가 구간을 벗어났으면(`<= i - k`) 앞에서 꺼내요.',
      ],
      concept: '단조 덱(monotonic deque)은 "이동하는 구간의 최댓값/최솟값"을 O(n) 에 구하는 도구예요. 덱은 양쪽 끝에서 넣고 뺄 수 있어서 `ArrayDeque` 의 `offerLast/pollFirst/peekLast` 를 함께 써요.',
      solution: String.raw`import java.util.*;

class Solution {
    public int[] solution(int[] nums, int k) {
        int n = nums.length;
        int[] answer = new int[n - k + 1];
        Deque<Integer> dq = new ArrayDeque<>(); // 값이 내림차순인 인덱스들
        for (int i = 0; i < n; i++) {
            while (!dq.isEmpty() && dq.peekFirst() <= i - k) dq.pollFirst();
            while (!dq.isEmpty() && nums[dq.peekLast()] <= nums[i]) dq.pollLast();
            dq.offerLast(i);
            if (i >= k - 1) answer[i - k + 1] = nums[dq.peekFirst()];
        }
        return answer;
    }
}
`,
      explain: '덱의 앞은 구간 밖 인덱스를, 뒤는 새 값보다 작은 값을 버려요. 각 인덱스가 한 번씩 들어가고 나와서 O(n).',
    },

    /* ================= 정렬·그리디 ================= */
    {
      id: 'greedy-largest-number', category: 'greedy', difficulty: 3, title: '가장 큰 버전 번호 만들기',
      desc: '숫자 조각 배열 `numbers` 를 원하는 순서로 이어 붙여 만들 수 있는 **가장 큰 수**를 문자열로 return 하세요. 예를 들어 `[6, 10, 2]` 로는 `"6102"`, `"6210"`, `"1062"` … 를 만들 수 있고 가장 큰 수는 `"6210"` 이에요.',
      constraints: ['1 ≤ `numbers` 의 길이 ≤ 10,000', '0 ≤ `numbers[i]` ≤ 1,000', '답이 매우 클 수 있어서 문자열로 return 해요.'],
      method: { name: 'solution', ret: 'String', params: [{ type: 'int[]', name: 'numbers' }] },
      examples: [
        { args: [[6, 10, 2]], expected: '6210' },
        { args: [[3, 30, 34, 5, 9]], expected: '9534330' },
      ],
      tests: [[[0, 0, 0]], [[0]], [[10, 2]], [[1000, 100, 10, 1]], [[121, 12]], [[0, 0, 1]], (R) => [R.arr(100, 0, 1000)]],
      big: [{ label: 'n = 10,000', gen: (R) => [R.arr(10000, 0, 1000)] }],
      limitMs: 6000, // 문자열을 이어 붙여 비교하는 정렬이라 브라우저 JVM 에서 느린 편이에요
      ref: (numbers) => { const a = numbers.map(String).sort((x, y) => ((y + x) < (x + y) ? -1 : (y + x) > (x + y) ? 1 : 0)); return a[0] === '0' ? '0' : a.join(''); },
      hints: [
        '그냥 내림차순 정렬하면 `[3, 30]` 에서 `"303"` 이 나와요. 정답은 `"330"` 이에요.',
        '두 조각 a, b 중 누가 앞에 와야 하는지는 `a + b` 와 `b + a` 를 비교하면 알 수 있어요: `Arrays.sort(arr, (a, b) -> (b + a).compareTo(a + b));`',
        '모두 0 이면 `"000"` 이 아니라 `"0"` 이에요.',
      ],
      concept: '그리디의 핵심은 "정렬 기준"을 찾는 거예요. 자바에서는 `Comparator` 람다로 임의의 기준을 줄 수 있어요. 기본형 `int[]` 는 Comparator 를 못 쓰니 `String[]`/`Integer[]` 로 바꿔서 정렬해요.',
      solution: String.raw`import java.util.*;

class Solution {
    public String solution(int[] numbers) {
        String[] arr = new String[numbers.length];
        for (int i = 0; i < numbers.length; i++) arr[i] = String.valueOf(numbers[i]);
        Arrays.sort(arr, (a, b) -> (b + a).compareTo(a + b));
        if (arr[0].equals("0")) return "0";
        StringBuilder sb = new StringBuilder();
        for (String s : arr) sb.append(s);
        return sb.toString();
    }
}
`,
      explain: '`b + a` 와 `a + b` 를 비교하는 Comparator 로 정렬하고, 맨 앞이 "0" 이면 전부 0 이에요.',
    },
    {
      id: 'greedy-meetings', category: 'greedy', difficulty: 3, title: '회의실 하나로 최대한 많이',
      desc: '회의실이 하나뿐이에요. 회의 목록 `meetings` 의 각 원소는 `[시작, 끝]` 이고, 한 회의가 끝나는 시각에 바로 다음 회의를 시작할 수 있어요. 겹치지 않게 진행할 수 있는 회의의 **최대 개수**를 return 하세요. 시작과 끝이 같은 회의도 있을 수 있어요.',
      constraints: ['1 ≤ `meetings` 의 길이 ≤ 100,000', '0 ≤ 시작 ≤ 끝 ≤ 1,000,000,000'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'int[][]', name: 'meetings' }] },
      examples: [
        { args: [[[1, 4], [3, 5], [0, 6], [5, 7], [3, 8], [5, 9], [6, 10], [8, 11], [8, 12], [2, 13], [12, 14]]], expected: 4 },
        { args: [[[1, 2], [2, 2], [2, 3]]], expected: 3 },
      ],
      tests: [[[[0, 10]]], [[[1, 3], [2, 4], [3, 5]]], [[[5, 5], [5, 5], [1, 5]]], [[[0, 1000000000], [1, 2]]], (R) => [range(200).map(() => { const s = R.int(0, 100); return [s, s + R.int(0, 20)]; })]],
      big: [{ label: 'n = 100,000', gen: (R) => [range(100000).map(() => { const s = R.int(0, 999000000); return [s, s + R.int(0, 1000000)]; })] }],
      ref: (ms) => { const a = ms.slice().sort((x, y) => x[1] - y[1] || x[0] - y[0]); let cnt = 0, end = -Infinity; for (const [s, e] of a) if (s >= end) { cnt++; end = e; } return cnt; },
      hints: [
        '**끝나는 시각이 빠른 회의**부터 고르면 남은 시간이 가장 많이 남아요.',
        '끝나는 시각이 같으면 시작이 빠른 것부터 — `[2,2]` 같은 회의를 놓치지 않게 해요.',
        '2차원 배열 정렬: `Arrays.sort(meetings, (a, b) -> a[1] != b[1] ? Integer.compare(a[1], b[1]) : Integer.compare(a[0], b[0]));`',
      ],
      concept: '활동 선택 문제(Activity Selection)는 "끝나는 시각 기준 정렬"이 최적임이 증명된 대표 그리디예요. 비교할 때 `a[1] - b[1]` 처럼 빼면 큰 값에서 오버플로가 날 수 있으니 `Integer.compare` 를 쓰세요.',
      solution: String.raw`import java.util.*;

class Solution {
    public int solution(int[][] meetings) {
        Arrays.sort(meetings, (a, b) -> a[1] != b[1] ? Integer.compare(a[1], b[1]) : Integer.compare(a[0], b[0]));
        int count = 0;
        long end = Long.MIN_VALUE;
        for (int[] m : meetings) {
            if (m[0] >= end) {
                count++;
                end = m[1];
            }
        }
        return count;
    }
}
`,
      explain: '끝나는 시각(같으면 시작 시각) 순으로 정렬한 뒤, 이전 회의가 끝난 뒤 시작하는 회의를 차례로 골라요. O(n log n).',
    },
    {
      id: 'greedy-boats', category: 'greedy', difficulty: 3, title: '서버 랙에 장비 싣기',
      desc: '이삿짐 트럭의 각 칸에는 장비를 **최대 2개**까지, 무게 합이 `limit` 이하가 되도록 실을 수 있어요. 장비 무게 배열 `weights` 를 모두 싣는 데 필요한 **칸 수의 최솟값**을 return 하세요.',
      constraints: ['1 ≤ `weights` 의 길이 ≤ 50,000', '40 ≤ `weights[i]` ≤ 240', '`limit` 는 가장 무거운 장비보다 크거나 같아요 (≤ 240).'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'int[]', name: 'weights' }, { type: 'int', name: 'limit' }] },
      examples: [
        { args: [[70, 50, 80, 50], 100], expected: 3 },
        { args: [[70, 80, 50], 100], expected: 3 },
      ],
      tests: [[[40], 40], [[40, 40], 80], [[100, 100, 100], 200], [[60, 60, 60], 100], (R) => [R.arr(300, 40, 240), 240]],
      big: [{ label: 'n = 50,000', gen: (R) => [R.arr(50000, 40, 240), 240] }],
      ref: (w, limit) => { const a = w.slice().sort((x, y) => x - y); let i = 0, j = a.length - 1, cnt = 0; while (i <= j) { if (a[i] + a[j] <= limit) i++; j--; cnt++; } return cnt; },
      hints: [
        '정렬한 뒤 **가장 무거운 장비**를 기준으로 생각해요. 가장 가벼운 장비와 같이 실을 수 있으면 같이, 아니면 혼자 실어요.',
        '양 끝에서 좁혀 오는 투 포인터 `i`, `j` 로 O(n) 에 셀 수 있어요.',
      ],
      concept: '"가장 무거운 것은 어차피 한 칸을 써야 하니, 그 칸에 태울 수 있는 가장 가벼운 짝을 붙인다" — 이런 교환 논증이 그리디가 맞다는 근거예요.',
      solution: String.raw`import java.util.*;

class Solution {
    public int solution(int[] weights, int limit) {
        Arrays.sort(weights);
        int i = 0, j = weights.length - 1, count = 0;
        while (i <= j) {
            if (weights[i] + weights[j] <= limit) i++;
            j--;
            count++;
        }
        return count;
    }
}
`,
      explain: '정렬 + 양 끝 투 포인터. 무거운 쪽은 항상 싣고, 가벼운 쪽은 함께 실을 수 있을 때만 움직여요.',
    },
    {
      id: 'greedy-min-rooms', category: 'greedy', difficulty: 4, title: '필요한 회의실 수',
      desc: '오늘 예정된 회의 `intervals` 의 각 원소는 `[시작, 끝)` 이에요 (끝나는 시각에 다른 회의가 시작해도 겹치지 않아요). 모든 회의를 진행하려면 회의실이 **최소 몇 개** 필요한지 return 하세요.',
      constraints: ['1 ≤ `intervals` 의 길이 ≤ 100,000', '0 ≤ 시작 < 끝 ≤ 1,000,000,000'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'int[][]', name: 'intervals' }] },
      examples: [
        { args: [[[0, 30], [5, 10], [15, 20]]], expected: 2 },
        { args: [[[7, 10], [2, 4]]], expected: 1 },
      ],
      tests: [[[[1, 2]]], [[[1, 5], [5, 10]]], [[[1, 10], [2, 9], [3, 8]]], [[[1, 3], [2, 4], [3, 5], [4, 6]]], (R) => [range(200).map(() => { const s = R.int(0, 100); return [s, s + R.int(1, 30)]; })]],
      big: [{ label: 'n = 100,000', gen: (R) => [range(100000).map(() => { const s = R.int(0, 990000000); return [s, s + R.int(1, 10000000)]; })] }],
      ref: (iv) => { const s = iv.map((x) => x[0]).sort((a, b) => a - b), e = iv.map((x) => x[1]).sort((a, b) => a - b); let j = 0, cur = 0, best = 0; for (let i = 0; i < s.length; i++) { while (j < e.length && e[j] <= s[i]) { j++; cur--; } cur++; best = Math.max(best, cur); } return best; },
      hints: [
        '"동시에 진행 중인 회의 수의 최댓값"이 곧 필요한 회의실 수예요.',
        '방법 1: 시작 시각 순으로 정렬하고, 진행 중인 회의의 끝 시각을 `PriorityQueue` 에 넣어 가장 빨리 끝나는 회의실을 재사용해요.',
        '방법 2: 시작 배열과 끝 배열을 따로 정렬해 두 포인터로 훑어요.',
      ],
      concept: '구간 문제는 "이벤트(시작 +1, 끝 −1)를 시간 순으로 처리"하는 스위핑(sweep line)으로 바꾸면 쉬워져요. 같은 시각이면 끝을 먼저 처리해야 `[1,5)`, `[5,10)` 이 겹치지 않아요.',
      solution: String.raw`import java.util.*;

class Solution {
    public int solution(int[][] intervals) {
        int n = intervals.length;
        int[] starts = new int[n], ends = new int[n];
        for (int i = 0; i < n; i++) {
            starts[i] = intervals[i][0];
            ends[i] = intervals[i][1];
        }
        Arrays.sort(starts);
        Arrays.sort(ends);
        int rooms = 0, best = 0, j = 0;
        for (int i = 0; i < n; i++) {
            while (j < n && ends[j] <= starts[i]) {
                j++;
                rooms--;
            }
            rooms++;
            best = Math.max(best, rooms);
        }
        return best;
    }
}
`,
      explain: '회의가 시작될 때마다 그 전에 끝난 회의들을 빼고 하나를 더해, 동시에 진행 중인 회의 수의 최댓값을 구해요.',
    },

    /* ================= 이분 탐색 ================= */
    {
      id: 'search-count-range', category: 'search', difficulty: 3, title: '가격대별 상품 수 조회',
      desc: '쇼핑몰 상품 가격 배열 `prices` 가 있어요. 조회 요청 `queries` 의 각 원소 `[lo, hi]` 마다 가격이 **lo 이상 hi 이하**인 상품 수를 구해 배열로 return 하세요.',
      constraints: ['1 ≤ `prices` 의 길이 ≤ 100,000', '1 ≤ `queries` 의 길이 ≤ 100,000', '-1,000,000,000 ≤ `prices[i]`, lo ≤ hi ≤ 1,000,000,000'],
      method: { name: 'solution', ret: 'int[]', params: [{ type: 'int[]', name: 'prices' }, { type: 'int[][]', name: 'queries' }] },
      examples: [
        { args: [[5, 1, 9, 3, 7], [[2, 6], [1, 9], [10, 20]]], expected: [2, 5, 0] },
        { args: [[4, 4, 4], [[4, 4], [5, 5]]], expected: [3, 0] },
      ],
      tests: [[[1], [[1, 1], [0, 0], [2, 2]]], [[-5, 0, 5], [[-1000000000, 1000000000], [-5, -5], [1, 4]]], [[1000000000, -1000000000], [[1000000000, 1000000000]]], (R) => [R.arr(200, -50, 50), range(100).map(() => { const a = R.int(-60, 60); return [a, a + R.int(0, 30)]; })]],
      big: [{ label: 'n = 100,000, 조회 100,000 개', gen: (R) => [R.arr(100000, -1000000000, 1000000000), range(100000).map(() => { const a = R.int(-1000000000, 900000000); return [a, a + R.int(0, 100000000)]; })] }],
      ref: (prices, queries) => {
        const a = prices.slice().sort((x, y) => x - y);
        const lb = (x) => { let lo = 0, hi = a.length; while (lo < hi) { const m = (lo + hi) >> 1; if (a[m] < x) lo = m + 1; else hi = m; } return lo; };
        return queries.map(([l, h]) => lb(h + 1) - lb(l));
      },
      hints: [
        '조회마다 전체를 훑으면 100,000 × 100,000 = 100억 번이에요.',
        '가격을 한 번 정렬해 두면, "x 이상인 첫 위치(lower bound)"를 이분 탐색으로 O(log n) 에 찾을 수 있어요.',
        '개수 = lowerBound(hi + 1) − lowerBound(lo). hi + 1 이 int 를 넘지 않게 `long` 으로 계산하세요.',
      ],
      concept: '`Arrays.binarySearch` 는 값이 여러 개일 때 어느 위치를 줄지 보장하지 않아요. 개수를 세려면 lower bound / upper bound 를 직접 구현하는 게 안전해요. 중간값은 `(lo + hi) >>> 1` 로 구하면 오버플로가 없어요.',
      solution: String.raw`import java.util.*;

class Solution {
    public int[] solution(int[] prices, int[][] queries) {
        int[] sorted = prices.clone();
        Arrays.sort(sorted);
        int[] answer = new int[queries.length];
        for (int i = 0; i < queries.length; i++) {
            answer[i] = lowerBound(sorted, queries[i][1] + 1L) - lowerBound(sorted, queries[i][0]);
        }
        return answer;
    }

    // x 이상인 값이 처음 나오는 위치
    private int lowerBound(int[] a, long x) {
        int lo = 0, hi = a.length;
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (a[mid] < x) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }
}
`,
      explain: '정렬 O(n log n) + 조회마다 이분 탐색 두 번 O(log n).',
    },
    {
      id: 'search-cut-cables', category: 'search', difficulty: 3, title: '랜선 같은 길이로 자르기',
      desc: '길이가 제각각인 랜선 `cables` 를 모두 **같은 정수 길이 L** 로 잘라서 `n` 개 이상 만들려고 해요 (남는 자투리는 버려요). 만들 수 있는 **L 의 최댓값**을 return 하세요. L = 1 이면 항상 만들 수 있어요.',
      constraints: ['1 ≤ `cables` 의 길이 ≤ 10,000', '1 ≤ `cables[i]` ≤ 2,147,483,647 (int 최댓값)', '1 ≤ `n` ≤ 1,000,000, 랜선 길이의 합 ≥ n'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'int[]', name: 'cables' }, { type: 'int', name: 'n' }] },
      examples: [
        { args: [[802, 743, 457, 539], 11], expected: 200 },
        { args: [[10], 3], expected: 3 },
      ],
      tests: [[[1], 1], [[2147483647], 1], [[2147483647, 2147483647], 2], [[5, 5, 5], 4], [[100, 1], 2], (R) => [R.arr(100, 1, 1000), 500]],
      big: [{ label: '랜선 10,000 개', gen: (R) => [R.arr(10000, 1, 2147483647), 1000000] }],
      ref: (cables, n) => { let lo = 1, hi = Math.max(...cables); while (lo < hi) { const mid = Math.floor((lo + hi + 1) / 2); let cnt = 0; for (const c of cables) cnt += Math.floor(c / mid); if (cnt >= n) lo = mid; else hi = mid - 1; } return lo; },
      hints: [
        'L 을 1 부터 하나씩 늘려 보면 최대 21억 번이라 안 돼요.',
        'L 이 커질수록 만들 수 있는 개수는 줄어들어요(단조성). "L 로 n 개 이상 만들 수 있나?"를 이분 탐색하세요.',
        '`lo + hi` 가 int 범위를 넘을 수 있어요. `long` 으로!',
      ],
      concept: '파라메트릭 서치(parametric search): "최댓값을 구하라"를 "이 값이 가능한가? (예/아니오)"로 바꾸고, 가능 여부가 단조로우면 답의 범위를 이분 탐색해요.',
      solution: String.raw`class Solution {
    public int solution(int[] cables, int n) {
        long lo = 1, hi = 0;
        for (int c : cables) hi = Math.max(hi, c);
        while (lo < hi) {
            long mid = (lo + hi + 1) / 2;
            long count = 0;
            for (int c : cables) count += c / mid;
            if (count >= n) lo = mid;
            else hi = mid - 1;
        }
        return (int) lo;
    }
}
`,
      explain: '가능하면 더 길게(lo = mid), 불가능하면 짧게(hi = mid − 1). 위쪽 중간값 `(lo + hi + 1) / 2` 를 써야 무한 루프가 안 생겨요.',
    },
    {
      id: 'search-build-servers', category: 'search', difficulty: 4, title: '빌드 서버 최소 시간',
      desc: '빌드 작업 `n` 개를 서버 여러 대에 나눠 처리해요. `times[i]` 는 i 번 서버가 작업 하나를 처리하는 데 걸리는 시간(분)이에요. 서버는 한 번에 작업 하나만 처리하고, 모든 서버가 동시에 일할 수 있어요. 모든 작업을 끝내는 **최소 시간**을 return 하세요.',
      constraints: ['1 ≤ `n` ≤ 1,000,000', '1 ≤ `times` 의 길이 ≤ 100,000', '1 ≤ `times[i]` ≤ 1,000,000', '답이 int 범위를 넘을 수 있어요.'],
      method: { name: 'solution', ret: 'long', params: [{ type: 'int', name: 'n' }, { type: 'int[]', name: 'times' }] },
      examples: [
        { args: [6, [7, 10]], expected: 28 },
        { args: [1, [5, 3]], expected: 3 },
      ],
      tests: [[1, [1]], [10, [1]], [1000000, [1000000]], [3, [1, 1, 1]], [5, [2, 3]], (R) => [R.int(1, 1000), R.arr(20, 1, 100)]],
      big: [{ label: '작업 1,000,000 개, 서버 100,000 대', gen: (R) => [1000000, R.arr(100000, 1, 1000000)] }],
      ref: (n, times) => { let lo = 1, hi = Math.max(...times) * n; while (lo < hi) { const mid = Math.floor((lo + hi) / 2); let done = 0; for (const t of times) { done += Math.floor(mid / t); if (done >= n) break; } if (done >= n) hi = mid; else lo = mid + 1; } return lo; },
      hints: [
        '시간 T 가 주어지면 i 번 서버는 `T / times[i]` 개를 처리해요. 모두 더해 n 이상이면 T 분 안에 끝낼 수 있어요.',
        'T 가 클수록 처리량도 늘어나니 T 를 이분 탐색하세요. 범위는 1 ~ (가장 느린 서버 × n).',
        '최대 10¹² 이라 `long` 이 필요해요.',
      ],
      concept: '"최소 시간"을 직접 계산하기 어렵다면, "T 분이면 충분한가?"를 판정하는 함수를 만들고 이분 탐색하세요. 판정이 O(m) 이면 전체는 O(m log(답의 범위)) 예요.',
      solution: String.raw`class Solution {
    public long solution(int n, int[] times) {
        long lo = 1, hi = 0;
        for (int t : times) hi = Math.max(hi, t);
        hi *= n;
        while (lo < hi) {
            long mid = (lo + hi) / 2;
            long done = 0;
            for (int t : times) {
                done += mid / t;
                if (done >= n) break;
            }
            if (done >= n) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }
}
`,
      explain: '가능하면 hi = mid 로 더 짧은 시간을, 아니면 lo = mid + 1 로 더 긴 시간을 봐요.',
    },

    /* ================= 투 포인터·누적합 ================= */
    {
      id: 'window-range-sum', category: 'window', difficulty: 2, title: '기간별 매출 합계',
      desc: '일별 매출 배열 `sales` 와 조회 요청 `queries` 가 있어요. 각 요청 `[l, r]` 마다 `sales[l] + … + sales[r]` 을 구해 배열로 return 하세요 (인덱스는 0 부터, 양 끝 포함).',
      constraints: ['1 ≤ `sales` 의 길이 ≤ 100,000', '0 ≤ `sales[i]` ≤ 100,000', '1 ≤ `queries` 의 길이 ≤ 100,000, 0 ≤ l ≤ r < n'],
      method: { name: 'solution', ret: 'long[]', params: [{ type: 'int[]', name: 'sales' }, { type: 'int[][]', name: 'queries' }] },
      examples: [
        { args: [[3, 1, 4, 1, 5], [[0, 2], [1, 4], [3, 3]]], expected: [8, 11, 1] },
      ],
      tests: [[[7], [[0, 0]]], [[0, 0, 0], [[0, 2]]], [[100000, 100000], [[0, 1], [1, 1]]], (R) => { const a = R.arr(100, 0, 100); return [a, range(50).map(() => { const l = R.int(0, 99); return [l, R.int(l, 99)]; })]; }],
      big: [{ label: 'n = 100,000, 조회 100,000 개', gen: (R) => [R.arr(100000, 0, 100000), range(100000).map(() => { const l = R.int(0, 50000); return [l, R.int(l, 99999)]; })] }],
      ref: (a, qs) => { const p = [0]; a.forEach((x, i) => { p[i + 1] = p[i] + x; }); return qs.map(([l, r]) => p[r + 1] - p[l]); },
      hints: [
        '요청마다 더하면 최악 100,000 × 100,000 번이에요.',
        '`prefix[i] = sales[0] + … + sales[i-1]` 을 미리 만들어 두면 구간 합은 `prefix[r + 1] - prefix[l]` 이에요.',
        '합이 최대 100억이라 `long[]` 을 써요.',
      ],
      concept: '누적합(prefix sum)은 O(n) 전처리로 모든 구간 합을 O(1) 에 답하게 해 줘요. 2차원 격자에도 그대로 확장돼요.',
      solution: String.raw`class Solution {
    public long[] solution(int[] sales, int[][] queries) {
        long[] prefix = new long[sales.length + 1];
        for (int i = 0; i < sales.length; i++) prefix[i + 1] = prefix[i] + sales[i];
        long[] answer = new long[queries.length];
        for (int i = 0; i < queries.length; i++) {
            answer[i] = prefix[queries[i][1] + 1] - prefix[queries[i][0]];
        }
        return answer;
    }
}
`,
      explain: '누적합 배열을 한 번 만들고, 각 요청을 뺄셈 한 번으로 답해요.',
    },
    {
      id: 'window-longest-unique', category: 'window', difficulty: 3, title: '중복 없는 가장 긴 세션',
      desc: '사용자 행동 로그 문자열 `s` 에서 **같은 문자가 두 번 나오지 않는** 가장 긴 연속 부분 문자열의 길이를 return 하세요.',
      constraints: ['1 ≤ `s` 의 길이 ≤ 100,000', '`s` 는 출력 가능한 ASCII 문자(공백 포함)로 이루어져 있어요.'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'String', name: 's' }] },
      examples: [
        { args: ['abcabcbb'], expected: 3 },
        { args: ['bbbbb'], expected: 1 },
        { args: ['pwwkew'], expected: 3 },
      ],
      tests: [['a'], ['au'], ['dvdf'], ['abba'], [' a b'], ['tmmzuxt'], (R) => [R.str(300, 'abcdef')]],
      big: [{ label: '길이 100,000', gen: (R) => { let s = ''; for (let i = 0; i < 100000; i++) s += String.fromCharCode(R.int(32, 126)); return [s]; } }],
      ref: (s) => { const last = new Map(); let best = 0, left = 0; for (let r = 0; r < s.length; r++) { const c = s[r]; if (last.has(c) && last.get(c) >= left) left = last.get(c) + 1; last.set(c, r); best = Math.max(best, r - left + 1); } return best; },
      hints: [
        '오른쪽 끝 `right` 를 늘려 가면서, 구간 안에 중복이 생기면 왼쪽 끝 `left` 를 중복 문자 다음으로 옮겨요.',
        '각 문자가 마지막으로 나온 위치를 `Map<Character, Integer>` (또는 크기 128 배열)에 기억하세요.',
        '`"abba"` 처럼 이미 지나간 위치로 `left` 가 되돌아가면 안 돼요.',
      ],
      concept: '슬라이딩 윈도우: 두 포인터가 모두 앞으로만 움직이면 전체가 O(n) 이에요. "조건을 만족하는 가장 긴/짧은 구간" 문제에 자주 써요.',
      solution: String.raw`import java.util.*;

class Solution {
    public int solution(String s) {
        int[] last = new int[128];
        Arrays.fill(last, -1);
        int best = 0, left = 0;
        for (int right = 0; right < s.length(); right++) {
            char c = s.charAt(right);
            if (last[c] >= left) left = last[c] + 1;
            last[c] = right;
            best = Math.max(best, right - left + 1);
        }
        return best;
    }
}
`,
      explain: '문자별 마지막 위치를 배열로 기억하고, 중복이 구간 안에 있을 때만 left 를 앞으로 당겨요.',
    },
    {
      id: 'window-min-length', category: 'window', difficulty: 3, title: '목표 처리량을 넘는 가장 짧은 구간',
      desc: '초당 처리량 배열 `nums` (모두 양수) 에서 합이 `target` **이상**인 연속 구간 중 가장 짧은 구간의 길이를 return 하세요. 그런 구간이 없으면 0 이에요.',
      constraints: ['1 ≤ `nums` 의 길이 ≤ 100,000', '1 ≤ `nums[i]` ≤ 100', '1 ≤ `target` ≤ 1,000,000,000'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'int[]', name: 'nums' }, { type: 'int', name: 'target' }] },
      examples: [
        { args: [[2, 3, 1, 2, 4, 3], 7], expected: 2 },
        { args: [[1, 1, 1], 5], expected: 0 },
      ],
      tests: [[[5], 5], [[5], 6], [[1, 4, 4], 4], [[1, 2, 3, 4, 5], 15], [[1, 2, 3, 4, 5], 11], (R) => [R.arr(300, 1, 100), 1000]],
      big: [{ label: 'n = 100,000', gen: (R) => [R.arr(100000, 1, 100), 1500000] }],
      ref: (nums, target) => { let left = 0, sum = 0, best = Infinity; for (let r = 0; r < nums.length; r++) { sum += nums[r]; while (sum >= target) { best = Math.min(best, r - left + 1); sum -= nums[left++]; } } return best === Infinity ? 0 : best; },
      hints: [
        '모든 값이 양수라서, 구간을 오른쪽으로 늘리면 합이 커지고 왼쪽을 줄이면 합이 작아져요.',
        '`right` 를 하나씩 늘리면서, 합이 target 이상인 동안 `left` 를 당겨 길이를 줄여 보세요.',
      ],
      concept: '양수 배열이라는 조건이 투 포인터를 가능하게 해요. 음수가 섞이면 이 단조성이 깨지니 누적합 + 다른 방법이 필요해요.',
      solution: String.raw`class Solution {
    public int solution(int[] nums, int target) {
        int left = 0, best = Integer.MAX_VALUE;
        long sum = 0;
        for (int right = 0; right < nums.length; right++) {
            sum += nums[right];
            while (sum >= target) {
                best = Math.min(best, right - left + 1);
                sum -= nums[left++];
            }
        }
        return best == Integer.MAX_VALUE ? 0 : best;
    }
}
`,
      explain: 'right 를 늘려 합을 키우고, 조건을 만족하는 동안 left 를 당기며 최소 길이를 갱신해요. O(n).',
    },

    /* ================= 그래프 탐색 ================= */
    {
      id: 'graph-network', category: 'graph', difficulty: 2, title: '사내 네트워크 그룹 수',
      desc: '사내 PC `n` 대(0 ~ n-1 번)가 케이블 `cables` 로 연결돼 있어요. 각 원소 `[a, b]` 는 a 와 b 가 직접 연결됐다는 뜻이에요 (양방향). 직접 또는 다른 PC 를 거쳐 서로 연결된 PC 들을 한 그룹으로 볼 때, **그룹의 수**를 return 하세요.',
      constraints: ['1 ≤ `n` ≤ 100,000', '0 ≤ `cables` 의 길이 ≤ 100,000', '0 ≤ a, b < n, a ≠ b'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'int', name: 'n' }, { type: 'int[][]', name: 'cables' }] },
      examples: [
        { args: [5, [[0, 1], [1, 2], [3, 4]]], expected: 2 },
        { args: [3, []], expected: 3 },
      ],
      tests: [[1, []], [2, [[0, 1], [1, 0]]], [4, [[0, 1], [2, 3], [1, 2]]], [6, [[0, 5], [5, 4]]], (R) => [50, range(30).map(() => { const a = R.int(0, 49); let b = R.int(0, 49); if (b === a) b = (a + 1) % 50; return [a, b]; })]],
      big: [{ label: 'PC 100,000 대, 케이블 99,999 개 (일렬)', gen: (R) => { const p = R.shuffle(range(100000)); return [100000, range(99999).map((i) => [p[i], p[i + 1]])]; } }],
      ref: (n, edges) => { const par = range(n); const f = (x) => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; }; let c = n; for (const [a, b] of edges) { const x = f(a), y = f(b); if (x !== y) { par[x] = y; c--; } } return c; },
      hints: [
        '인접 리스트 `List<List<Integer>> graph` 를 만들고, 방문하지 않은 PC 에서 BFS/DFS 를 시작할 때마다 그룹 수를 1 늘려요.',
        '일렬로 10 만 대가 이어져 있으면 재귀 DFS 는 `StackOverflowError` 가 날 수 있어요. 큐(BFS)나 직접 만든 스택을 쓰세요.',
      ],
      concept: '그래프 입력은 대부분 간선 목록으로 주어져요. 인접 리스트로 바꾸는 코드는 코딩테스트에서 거의 매번 쓰니 손에 익혀 두세요. 유니온 파인드(Union-Find)로도 풀 수 있어요.',
      solution: String.raw`import java.util.*;

class Solution {
    public int solution(int n, int[][] cables) {
        List<List<Integer>> graph = new ArrayList<>();
        for (int i = 0; i < n; i++) graph.add(new ArrayList<>());
        for (int[] e : cables) {
            graph.get(e[0]).add(e[1]);
            graph.get(e[1]).add(e[0]);
        }
        boolean[] visited = new boolean[n];
        Deque<Integer> queue = new ArrayDeque<>();
        int groups = 0;
        for (int s = 0; s < n; s++) {
            if (visited[s]) continue;
            groups++;
            visited[s] = true;
            queue.offer(s);
            while (!queue.isEmpty()) {
                int cur = queue.poll();
                for (int next : graph.get(cur)) {
                    if (!visited[next]) {
                        visited[next] = true;
                        queue.offer(next);
                    }
                }
            }
        }
        return groups;
    }
}
`,
      explain: '방문하지 않은 정점마다 BFS 로 연결된 정점을 모두 방문 처리하고, 시작한 횟수를 세요. O(n + m).',
    },
    {
      id: 'graph-islands', category: 'graph', difficulty: 3, title: '데이터센터 구역 수',
      desc: '데이터센터 평면도 `grid` 에서 1 은 서버 랙, 0 은 빈 공간이에요. **상하좌우**로 붙어 있는 랙들은 하나의 구역이에요. 구역의 수를 return 하세요.',
      constraints: ['1 ≤ `grid` 의 행/열 개수 ≤ 300', '`grid[i][j]` 는 0 또는 1'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'int[][]', name: 'grid' }] },
      examples: [
        { args: [[[1, 1, 0, 0, 0], [1, 1, 0, 0, 0], [0, 0, 1, 0, 0], [0, 0, 0, 1, 1]]], expected: 3 },
        { args: [[[1, 0, 1], [0, 1, 0], [1, 0, 1]]], expected: 5 },
      ],
      tests: [[[[0]]], [[[1]]], [[[1, 1, 1], [1, 0, 1], [1, 1, 1]]], [[[1, 0], [0, 1]]], (R) => [range(20).map(() => range(20).map(() => (R.next() < 0.45 ? 1 : 0)))]],
      big: [
        { label: '300 × 300 (무작위)', gen: (R) => [range(300).map(() => range(300).map(() => (R.next() < 0.6 ? 1 : 0)))] },
        { label: '300 × 300 (전부 1)', gen: () => [range(300).map(() => new Array(300).fill(1))] },
      ],
      ref: (g) => {
        const n = g.length, m = g[0].length; const seen = g.map((r) => r.map(() => false)); let cnt = 0;
        for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
          if (g[i][j] !== 1 || seen[i][j]) continue;
          cnt++; seen[i][j] = true; const st = [[i, j]];
          while (st.length) { const [r, c] = st.pop(); for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = r + dr, b = c + dc; if (a >= 0 && a < n && b >= 0 && b < m && g[a][b] === 1 && !seen[a][b]) { seen[a][b] = true; st.push([a, b]); } } }
        }
        return cnt;
      },
      hints: [
        '모든 칸을 돌면서, 아직 방문하지 않은 1 을 만나면 구역 수를 늘리고 BFS 로 붙어 있는 1 을 모두 방문 처리해요.',
        '300 × 300 이 전부 1 이면 재귀 DFS 깊이가 9 만이라 스택이 넘쳐요. `ArrayDeque<int[]>` 로 BFS 하세요.',
      ],
      concept: '격자 탐색은 "방향 배열 + 범위 검사 + 방문 배열" 세 가지로 이뤄져요. 큐에 넣을 때 방문 처리해야 같은 칸이 여러 번 들어가지 않아요.',
      solution: String.raw`import java.util.*;

class Solution {
    public int solution(int[][] grid) {
        int n = grid.length, m = grid[0].length;
        boolean[][] visited = new boolean[n][m];
        int[] dr = {-1, 1, 0, 0}, dc = {0, 0, -1, 1};
        Deque<int[]> queue = new ArrayDeque<>();
        int count = 0;
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < m; j++) {
                if (grid[i][j] != 1 || visited[i][j]) continue;
                count++;
                visited[i][j] = true;
                queue.offer(new int[]{i, j});
                while (!queue.isEmpty()) {
                    int[] cur = queue.poll();
                    for (int d = 0; d < 4; d++) {
                        int r = cur[0] + dr[d], c = cur[1] + dc[d];
                        if (r < 0 || r >= n || c < 0 || c >= m) continue;
                        if (grid[r][c] != 1 || visited[r][c]) continue;
                        visited[r][c] = true;
                        queue.offer(new int[]{r, c});
                    }
                }
            }
        }
        return count;
    }
}
`,
      explain: '새 구역의 시작점을 찾을 때마다 BFS 로 구역 전체를 칠해요. 모든 칸을 한 번씩 보므로 O(n·m).',
    },
    {
      id: 'graph-maze', category: 'graph', difficulty: 3, title: '물류 로봇 최단 경로',
      desc: '창고 지도 `maze` 에서 1 은 지나갈 수 있는 칸, 0 은 선반이에요. 로봇이 왼쪽 위 `(0, 0)` 에서 오른쪽 아래 `(n-1, m-1)` 까지 상하좌우로 이동할 때 **지나는 칸 수의 최솟값**(시작 칸과 도착 칸 포함)을 return 하세요. 도착할 수 없으면 -1 이에요.',
      constraints: ['1 ≤ `maze` 의 행/열 개수 ≤ 400', '`maze[i][j]` 는 0 또는 1'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'int[][]', name: 'maze' }] },
      examples: [
        { args: [[[1, 0, 1, 1, 1], [1, 0, 1, 0, 1], [1, 0, 1, 1, 1], [1, 1, 1, 0, 1], [0, 0, 0, 0, 1]]], expected: 11 },
        { args: [[[1, 0], [0, 1]]], expected: -1 },
      ],
      tests: [[[[1]]], [[[0]]], [[[1, 1, 1]]], [[[1, 1], [1, 1]]], [[[1, 1, 1], [0, 0, 1], [1, 1, 1], [1, 0, 0], [1, 1, 1]]], (R) => { const g = range(15).map(() => range(15).map(() => (R.next() < 0.7 ? 1 : 0))); g[0][0] = 1; g[14][14] = 1; return [g]; }],
      big: [{
        label: '400 × 400', gen: (R) => {
          const n = 400; const g = range(n).map(() => range(n).map(() => (R.next() < 0.65 ? 1 : 0)));
          let r = 0, c = 0; g[0][0] = 1;
          while (r < n - 1 || c < n - 1) { if (c === n - 1 || (r < n - 1 && R.next() < 0.5)) r++; else c++; g[r][c] = 1; }
          return [g];
        },
      }],
      ref: (g) => {
        const n = g.length, m = g[0].length; if (!g[0][0] || !g[n - 1][m - 1]) return -1;
        const dist = g.map((r) => r.map(() => 0)); dist[0][0] = 1; const q = [[0, 0]];
        for (let h = 0; h < q.length; h++) {
          const [r, c] = q[h]; if (r === n - 1 && c === m - 1) return dist[r][c];
          for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = r + dr, b = c + dc; if (a >= 0 && a < n && b >= 0 && b < m && g[a][b] === 1 && !dist[a][b]) { dist[a][b] = dist[r][c] + 1; q.push([a, b]); } }
        }
        return -1;
      },
      hints: [
        '간선의 가중치가 모두 같을 때 최단 거리는 **BFS** 로 구해요. DFS 로 모든 경로를 보면 지수 시간이에요.',
        '`dist[r][c]` 에 시작부터의 칸 수를 기록하면 방문 여부도 함께 알 수 있어요 (0 이면 미방문).',
      ],
      concept: 'BFS 는 시작점에서 가까운 순서대로 방문하기 때문에, 처음 도착한 순간의 거리가 곧 최단 거리예요.',
      solution: String.raw`import java.util.*;

class Solution {
    public int solution(int[][] maze) {
        int n = maze.length, m = maze[0].length;
        if (maze[0][0] == 0 || maze[n - 1][m - 1] == 0) return -1;
        int[][] dist = new int[n][m];
        int[] dr = {-1, 1, 0, 0}, dc = {0, 0, -1, 1};
        Deque<int[]> queue = new ArrayDeque<>();
        dist[0][0] = 1;
        queue.offer(new int[]{0, 0});
        while (!queue.isEmpty()) {
            int[] cur = queue.poll();
            if (cur[0] == n - 1 && cur[1] == m - 1) return dist[cur[0]][cur[1]];
            for (int d = 0; d < 4; d++) {
                int r = cur[0] + dr[d], c = cur[1] + dc[d];
                if (r < 0 || r >= n || c < 0 || c >= m) continue;
                if (maze[r][c] == 0 || dist[r][c] != 0) continue;
                dist[r][c] = dist[cur[0]][cur[1]] + 1;
                queue.offer(new int[]{r, c});
            }
        }
        return -1;
    }
}
`,
      explain: '시작 칸에서 BFS 를 돌리며 거리를 기록하고, 도착 칸을 꺼내는 순간 그 거리를 return 해요.',
    },
    {
      id: 'graph-word-ladder', category: 'graph', difficulty: 4, title: '브랜치 이름 한 글자씩 바꾸기',
      desc: '브랜치 이름 `begin` 을 `target` 으로 바꾸려고 해요. 한 번에 **한 글자만** 바꿀 수 있고, 바꾼 결과는 반드시 허용 목록 `words` 에 있는 이름이어야 해요. 최소 몇 번 바꿔야 하는지 return 하세요. 바꿀 수 없으면 0 이에요.',
      constraints: ['모든 단어의 길이는 같고 2 ~ 10, 영어 소문자', '1 ≤ `words` 의 길이 ≤ 5,000, 중복 없음', '`begin` ≠ `target`, `begin` 은 `words` 에 없을 수도 있어요.'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'String', name: 'begin' }, { type: 'String', name: 'target' }, { type: 'String[]', name: 'words' }] },
      examples: [
        { args: ['hit', 'cog', ['hot', 'dot', 'dog', 'lot', 'log', 'cog']], expected: 4 },
        { args: ['hit', 'cog', ['hot', 'dot', 'dog', 'lot', 'log']], expected: 0 },
      ],
      tests: [['ab', 'cb', ['cb']], ['ab', 'cd', ['ad', 'cd']], ['aaa', 'bbb', ['aab', 'abb']], ['aaa', 'bbb', ['aab', 'abb', 'bbb']], ['abc', 'xyz', ['xyz']]],
      big: [{
        label: '단어 5,000 개', gen: (R) => {
          const all = []; const al = 'abcd';
          (function rec(s) { if (s.length === 7) { all.push(s); return; } for (const c of al) rec(s + c); })('');
          const words = R.shuffle(all).slice(0, 5000);
          return ['aaaaaaa', words[0], words];
        },
      }],
      ref: (begin, target, words) => {
        const dict = new Set(words); if (!dict.has(target)) return 0;
        const dist = new Map([[begin, 0]]); const q = [begin];
        for (let h = 0; h < q.length; h++) {
          const cur = q[h]; if (cur === target) return dist.get(cur);
          for (let i = 0; i < cur.length; i++) for (const c of LOWER) {
            if (c === cur[i]) continue;
            const nx = cur.slice(0, i) + c + cur.slice(i + 1);
            if (dict.has(nx) && !dist.has(nx)) { dist.set(nx, dist.get(cur) + 1); q.push(nx); }
          }
        }
        return 0;
      },
      hints: [
        '단어를 정점, "한 글자 차이"를 간선으로 보면 최단 거리 문제 → BFS 예요.',
        '모든 단어 쌍을 비교하면 O(N²·L) 이에요. 대신 현재 단어의 각 자리를 a ~ z 로 바꿔 보고 `HashSet` 에 있는지 확인하면 O(N·L·26) 이에요.',
      ],
      concept: '그래프가 명시적으로 주어지지 않아도 "상태"와 "한 번에 갈 수 있는 상태"를 정의하면 BFS 를 쓸 수 있어요. 이웃을 만드는 방법에 따라 속도가 크게 달라져요.',
      solution: String.raw`import java.util.*;

class Solution {
    public int solution(String begin, String target, String[] words) {
        Set<String> dict = new HashSet<>(Arrays.asList(words));
        if (!dict.contains(target)) return 0;
        Map<String, Integer> dist = new HashMap<>();
        Deque<String> queue = new ArrayDeque<>();
        dist.put(begin, 0);
        queue.offer(begin);
        while (!queue.isEmpty()) {
            String cur = queue.poll();
            if (cur.equals(target)) return dist.get(cur);
            char[] cs = cur.toCharArray();
            for (int i = 0; i < cs.length; i++) {
                char orig = cs[i];
                for (char c = 'a'; c <= 'z'; c++) {
                    if (c == orig) continue;
                    cs[i] = c;
                    String next = new String(cs);
                    if (dict.contains(next) && !dist.containsKey(next)) {
                        dist.put(next, dist.get(cur) + 1);
                        queue.offer(next);
                    }
                }
                cs[i] = orig;
            }
        }
        return 0;
    }
}
`,
      explain: 'BFS 로 begin 에서 가까운 단어부터 방문해요. 이웃은 한 자리씩 a~z 로 바꿔 HashSet 에서 찾아요.',
    },

    /* ================= 동적 계획법 ================= */
    {
      id: 'dp-stairs', category: 'dp', difficulty: 2, title: '배포 단계 오르기',
      desc: '배포 파이프라인에 `n` 개의 단계가 있어요. 한 번에 **1 단계 또는 2 단계**씩 진행할 수 있을 때, 마지막 단계까지 가는 방법의 수를 **1,000,000,007 로 나눈 나머지**로 return 하세요.',
      constraints: ['1 ≤ `n` ≤ 100,000'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'int', name: 'n' }] },
      examples: [
        { args: [3], expected: 3 },
        { args: [4], expected: 5 },
      ],
      tests: [[1], [2], [10], [45], [46], [1000]],
      big: [{ label: 'n = 100,000', gen: () => [100000] }],
      ref: (n) => { const MOD = 1000000007; let a = 1, b = 1; for (let i = 2; i <= n; i++) { const c = (a + b) % MOD; a = b; b = c; } return b; },
      hints: [
        '마지막 한 걸음이 1 단계였거나 2 단계였어요. 그래서 `f(n) = f(n-1) + f(n-2)` 예요.',
        '그냥 재귀로 부르면 같은 값을 수없이 다시 계산해서 지수 시간이에요. 배열이나 변수 두 개로 아래에서부터 쌓아 올리세요.',
        '더할 때마다 `% 1_000_000_007` 을 해야 int 를 넘지 않아요.',
      ],
      concept: 'DP 의 3 단계: ① 상태 정의 (f(i) = i 단계까지 가는 방법 수) ② 점화식 (f(i) = f(i-1) + f(i-2)) ③ 초기값 (f(0) = f(1) = 1). 메모이제이션 재귀도 되지만 n 이 크면 재귀 깊이 때문에 반복문(bottom-up)이 안전해요.',
      solution: String.raw`class Solution {
    public int solution(int n) {
        final int MOD = 1_000_000_007;
        long a = 1, b = 1; // a = f(i - 1), b = f(i)
        for (int i = 2; i <= n; i++) {
            long c = (a + b) % MOD;
            a = b;
            b = c;
        }
        return (int) b;
    }
}
`,
      explain: '직전 두 값만 있으면 되니 변수 두 개로 O(n) 시간, O(1) 공간이에요.',
    },
    {
      id: 'dp-coin', category: 'dp', difficulty: 3, title: '최소 개수 쿠폰 조합',
      desc: '여러 금액의 쿠폰 `coupons` 가 무제한으로 있어요. 금액 합이 정확히 `amount` 가 되도록 쿠폰을 고를 때 **최소 쿠폰 수**를 return 하세요. 만들 수 없으면 -1 이에요.',
      constraints: ['1 ≤ `coupons` 의 길이 ≤ 50', '1 ≤ `coupons[i]` ≤ 500', '0 ≤ `amount` ≤ 10,000'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'int[]', name: 'coupons' }, { type: 'int', name: 'amount' }] },
      examples: [
        { args: [[1, 2, 5], 11], expected: 3 },
        { args: [[2], 3], expected: -1 },
        { args: [[1], 0], expected: 0 },
      ],
      tests: [[[1], 1], [[3, 7], 5], [[3, 7], 13], [[5, 9, 11], 27], [[186, 419, 83, 408], 6249], (R) => [R.arr(5, 1, 30), R.int(0, 500)]],
      big: [{ label: '쿠폰 50 종류, 금액 10,000', gen: (R) => [R.arr(50, 7, 500), 10000] }],
      ref: (coins, amount) => { const INF = 1e9; const dp = new Array(amount + 1).fill(INF); dp[0] = 0; for (let x = 1; x <= amount; x++) for (const c of coins) if (c <= x && dp[x - c] + 1 < dp[x]) dp[x] = dp[x - c] + 1; return dp[amount] >= INF ? -1 : dp[amount]; },
      hints: [
        '큰 쿠폰부터 욕심껏 쓰는 그리디는 틀려요: `[1, 3, 4]` 로 6 을 만들면 그리디는 4+1+1(3 개), 정답은 3+3(2 개).',
        '`dp[x]` = 금액 x 를 만드는 최소 쿠폰 수. `dp[x] = min(dp[x - c] + 1)` (모든 쿠폰 c 에 대해).',
        '만들 수 없는 금액은 아주 큰 값(INF)으로 두되, `INF + 1` 이 오버플로되지 않게 `Integer.MAX_VALUE / 2` 정도를 쓰세요.',
      ],
      concept: '그리디가 항상 최적이 아닐 때는 모든 선택지를 비교하는 DP 가 필요해요. 반례를 하나 떠올려 보는 습관이 중요해요.',
      solution: String.raw`import java.util.*;

class Solution {
    public int solution(int[] coupons, int amount) {
        final int INF = Integer.MAX_VALUE / 2;
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, INF);
        dp[0] = 0;
        for (int x = 1; x <= amount; x++) {
            for (int c : coupons) {
                if (c <= x && dp[x - c] + 1 < dp[x]) dp[x] = dp[x - c] + 1;
            }
        }
        return dp[amount] >= INF ? -1 : dp[amount];
    }
}
`,
      explain: '금액 1 부터 amount 까지, 마지막에 쓴 쿠폰을 하나씩 가정해 최솟값을 구해요. O(amount × 쿠폰 수).',
    },
    {
      id: 'dp-knapsack', category: 'dp', difficulty: 3, title: '노트북 가방 챙기기',
      desc: '출장 가방에 최대 `capacity` 무게까지 담을 수 있어요. 물건 i 의 무게는 `weights[i]`, 가치는 `values[i]` 이고 각 물건은 **하나씩만** 있어요. 담을 수 있는 가치 합의 최댓값을 return 하세요.',
      constraints: ['1 ≤ 물건 수 ≤ 100', '1 ≤ `weights[i]` ≤ 50,000, 0 ≤ `values[i]` ≤ 1,000', '1 ≤ `capacity` ≤ 50,000'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'int[]', name: 'weights' }, { type: 'int[]', name: 'values' }, { type: 'int', name: 'capacity' }] },
      examples: [
        { args: [[6, 4, 3, 5], [13, 8, 6, 12], 7], expected: 14 },
        { args: [[10], [5], 3], expected: 0 },
      ],
      tests: [[[1], [1], 1], [[1, 1, 1], [1, 2, 3], 2], [[5, 4, 6, 3], [10, 40, 30, 50], 10], [[3, 4, 5], [30, 50, 60], 8], (R) => [R.arr(20, 1, 30), R.arr(20, 0, 100), 100]],
      big: [{ label: '물건 100 개, 용량 50,000', gen: (R) => [R.arr(100, 100, 5000), R.arr(100, 0, 1000), 50000] }],
      ref: (w, v, cap) => { const dp = new Array(cap + 1).fill(0); for (let i = 0; i < w.length; i++) for (let x = cap; x >= w[i]; x--) dp[x] = Math.max(dp[x], dp[x - w[i]] + v[i]); return dp[cap]; },
      hints: [
        '모든 부분집합을 보면 2¹⁰⁰ 가지예요.',
        '`dp[x]` = 무게 x 이하로 담을 수 있는 최대 가치. 물건을 하나씩 보면서 `dp[x] = max(dp[x], dp[x - w] + v)`.',
        '1차원 배열로 할 때는 x 를 **큰 쪽에서 작은 쪽으로** 돌아야 같은 물건을 두 번 담지 않아요.',
      ],
      concept: '0/1 배낭 문제는 DP 의 대표 유형이에요. 2차원 `dp[i][x]` 에서 시작해 1차원으로 줄이는 과정을 이해하면 많은 변형 문제에 적용할 수 있어요.',
      solution: String.raw`class Solution {
    public int solution(int[] weights, int[] values, int capacity) {
        int[] dp = new int[capacity + 1]; // dp[x] = 무게 x 이하로 얻는 최대 가치
        for (int i = 0; i < weights.length; i++) {
            for (int x = capacity; x >= weights[i]; x--) {
                dp[x] = Math.max(dp[x], dp[x - weights[i]] + values[i]);
            }
        }
        return dp[capacity];
    }
}
`,
      explain: '물건마다 용량을 거꾸로 훑으며 "이 물건을 넣는 경우"와 비교해요. O(물건 수 × 용량).',
    },
    {
      id: 'dp-lcs', category: 'dp', difficulty: 4, title: '두 커밋 메시지의 공통 부분',
      desc: '두 문자열 `a`, `b` 의 **최장 공통 부분 수열(LCS)** 의 길이를 return 하세요. 부분 수열은 순서는 유지하되 연속하지 않아도 되는 문자들의 나열이에요. 예를 들어 `"ACAYKP"` 와 `"CAPCAK"` 의 LCS 는 `"ACAK"` (길이 4) 예요.',
      constraints: ['1 ≤ `a`, `b` 의 길이 ≤ 1,000', '영어 대문자'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'String', name: 'a' }, { type: 'String', name: 'b' }] },
      examples: [
        { args: ['ACAYKP', 'CAPCAK'], expected: 4 },
        { args: ['ABC', 'DEF'], expected: 0 },
      ],
      tests: [['A', 'A'], ['A', 'B'], ['ABCBDAB', 'BDCABA'], ['AAAA', 'AA'], (R) => [R.str(50, 'ABC'), R.str(60, 'ABC')]],
      big: [{ label: '길이 1,000 × 1,000', gen: (R) => [R.str(1000, 'ACGT'), R.str(1000, 'ACGT')] }],
      ref: (a, b) => { const m = b.length; let prev = new Array(m + 1).fill(0); for (let i = 1; i <= a.length; i++) { const cur = new Array(m + 1).fill(0); for (let j = 1; j <= m; j++) cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]); prev = cur; } return prev[m]; },
      hints: [
        '`dp[i][j]` = a 의 앞 i 글자와 b 의 앞 j 글자의 LCS 길이.',
        '마지막 글자가 같으면 `dp[i-1][j-1] + 1`, 다르면 `max(dp[i-1][j], dp[i][j-1])`.',
      ],
      concept: '두 문자열을 비교하는 DP 는 대부분 2차원 표를 채우는 형태예요. 표의 의미를 정확히 말로 정의하는 것이 점화식을 세우는 지름길이에요.',
      solution: String.raw`class Solution {
    public int solution(String a, String b) {
        int n = a.length(), m = b.length();
        int[][] dp = new int[n + 1][m + 1];
        for (int i = 1; i <= n; i++) {
            for (int j = 1; j <= m; j++) {
                if (a.charAt(i - 1) == b.charAt(j - 1)) dp[i][j] = dp[i - 1][j - 1] + 1;
                else dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
            }
        }
        return dp[n][m];
    }
}
`,
      explain: '표를 왼쪽 위에서부터 채우고, 오른쪽 아래 칸이 답이에요. O(n·m).',
    },
    {
      id: 'dp-lis', category: 'dp', difficulty: 4, title: '꾸준히 오른 최장 기간',
      desc: '일별 활성 사용자 수 배열 `nums` 에서 **최장 증가 부분 수열(LIS)** 의 길이를 return 하세요. 부분 수열은 순서를 유지한 채 일부를 고른 것이고, 증가는 엄격하게(같은 값은 안 됨) 커지는 것을 말해요.',
      constraints: ['1 ≤ `nums` 의 길이 ≤ 100,000', '-1,000,000,000 ≤ `nums[i]` ≤ 1,000,000,000'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'int[]', name: 'nums' }] },
      examples: [
        { args: [[10, 9, 2, 5, 3, 7, 101, 18]], expected: 4 },
        { args: [[7, 7, 7, 7]], expected: 1 },
      ],
      tests: [[[1]], [[1, 2]], [[2, 1]], [[0, 1, 0, 3, 2, 3]], [[1, 3, 6, 7, 9, 4, 10, 5, 6]], (R) => [R.arr(300, 1, 100)]],
      big: [{ label: 'n = 100,000', gen: (R) => [R.arr(100000, -1000000000, 1000000000)] }],
      ref: (nums) => { const t = []; for (const x of nums) { let lo = 0, hi = t.length; while (lo < hi) { const m = (lo + hi) >> 1; if (t[m] < x) lo = m + 1; else hi = m; } t[lo] = x; } return t.length; },
      hints: [
        '기본 DP `dp[i] = max(dp[j] + 1) (j < i, nums[j] < nums[i])` 는 O(n²) 이라 n = 100,000 에서 느려요.',
        '`tails[k]` = 길이 k+1 인 증가 수열들의 끝값 중 **가장 작은 값**. 이 배열은 항상 정렬돼 있어요.',
        '새 수 x 가 들어오면 tails 에서 x 이상인 첫 위치를 이분 탐색으로 찾아 x 로 바꿔요. 맨 끝이면 길이가 늘어나요.',
      ],
      concept: 'DP 를 세운 뒤 "이 표에서 정말 필요한 정보만 남기면?"을 고민하면 자료구조(이분 탐색, 세그먼트 트리 등)로 더 빠르게 만들 수 있어요. LIS O(n log n) 은 그 대표 예예요.',
      solution: String.raw`import java.util.*;

class Solution {
    public int solution(int[] nums) {
        int[] tails = new int[nums.length]; // tails[k] = 길이 k+1 증가 수열의 가장 작은 끝값
        int len = 0;
        for (int x : nums) {
            int pos = Arrays.binarySearch(tails, 0, len, x);
            if (pos < 0) pos = -(pos + 1);
            tails[pos] = x;
            if (pos == len) len++;
        }
        return len;
    }
}
`,
      explain: '`Arrays.binarySearch` 는 값이 없으면 `-(삽입 위치) - 1` 을 돌려줘요. 그 위치를 x 로 바꾸며 tails 를 유지해요. O(n log n).',
    },
    {
      id: 'dp-edit-distance', category: 'dp', difficulty: 4, title: '오타 교정 최소 편집',
      desc: '검색어 자동 교정을 만들고 있어요. 문자열 `a` 를 `b` 로 바꾸는 데 필요한 **최소 편집 횟수**를 return 하세요. 한 번의 편집은 문자 하나를 **삽입**, **삭제**, 또는 **다른 문자로 교체**하는 거예요.',
      constraints: ['0 ≤ `a`, `b` 의 길이 ≤ 1,000', '영어 소문자'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'String', name: 'a' }, { type: 'String', name: 'b' }] },
      examples: [
        { args: ['horse', 'ros'], expected: 3 },
        { args: ['intention', 'execution'], expected: 5 },
      ],
      tests: [['', ''], ['', 'abc'], ['abc', ''], ['same', 'same'], ['kitten', 'sitting'], ['ab', 'ba'], (R) => [R.str(40, 'abc'), R.str(30, 'abc')]],
      big: [{ label: '길이 1,000 × 1,000', gen: (R) => [R.str(1000, 'abcd'), R.str(1000, 'abcd')] }],
      ref: (a, b) => { const m = b.length; let prev = range(m + 1); for (let i = 1; i <= a.length; i++) { const cur = [i]; for (let j = 1; j <= m; j++) cur[j] = Math.min(prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1), prev[j] + 1, cur[j - 1] + 1); prev = cur; } return prev[m]; },
      hints: [
        '`dp[i][j]` = a 의 앞 i 글자를 b 의 앞 j 글자로 바꾸는 최소 편집 수.',
        '마지막 연산이 교체/유지 `dp[i-1][j-1] + (같으면 0, 다르면 1)`, 삭제 `dp[i-1][j] + 1`, 삽입 `dp[i][j-1] + 1` 중 최솟값.',
        '초기값: `dp[i][0] = i` (전부 삭제), `dp[0][j] = j` (전부 삽입).',
      ],
      concept: '편집 거리(레벤슈타인 거리)는 맞춤법 검사, DNA 비교, diff 도구의 기본 원리예요. 세 가지 선택지의 최솟값을 고르는 전형적인 2차원 DP 예요.',
      solution: String.raw`class Solution {
    public int solution(String a, String b) {
        int n = a.length(), m = b.length();
        int[][] dp = new int[n + 1][m + 1];
        for (int i = 0; i <= n; i++) dp[i][0] = i;
        for (int j = 0; j <= m; j++) dp[0][j] = j;
        for (int i = 1; i <= n; i++) {
            for (int j = 1; j <= m; j++) {
                int cost = a.charAt(i - 1) == b.charAt(j - 1) ? 0 : 1;
                dp[i][j] = Math.min(dp[i - 1][j - 1] + cost, Math.min(dp[i - 1][j], dp[i][j - 1]) + 1);
            }
        }
        return dp[n][m];
    }
}
`,
      explain: '교체·삭제·삽입 세 경우의 최솟값으로 표를 채워요. O(n·m).',
    },

    /* ================= 힙·최단 경로·MST ================= */
    {
      id: 'adv-merge-cost', category: 'adv', difficulty: 3, title: '로그 파일 합치기 최소 비용',
      desc: '크기가 `sizes` 인 로그 파일들을 하나로 합치려고 해요. 두 파일(크기 a, b)을 합치면 비용이 **a + b** 들고, 합친 결과는 크기 a + b 인 파일 하나가 돼요. 모든 파일을 하나로 합치는 **최소 총비용**을 return 하세요. 파일이 하나면 0 이에요.',
      constraints: ['1 ≤ `sizes` 의 길이 ≤ 100,000', '1 ≤ `sizes[i]` ≤ 1,000', '답이 int 범위를 넘을 수 있어요.'],
      method: { name: 'solution', ret: 'long', params: [{ type: 'int[]', name: 'sizes' }] },
      examples: [
        { args: [[10, 20, 40]], expected: 100 },
        { args: [[5]], expected: 0 },
      ],
      tests: [[[1, 1]], [[3, 3, 3, 3]], [[40, 10, 20]], [[1, 2, 3, 4, 5]], (R) => [R.arr(200, 1, 1000)]],
      big: [{ label: 'n = 100,000', gen: (R) => [R.arr(100000, 1, 1000)] }],
      ref: (sizes) => { const h = new MinHeap(); sizes.forEach((x) => h.push(x)); let total = 0; while (h.size > 1) { const m = h.pop() + h.pop(); total += m; h.push(m); } return total; },
      hints: [
        '항상 **가장 작은 두 파일**을 먼저 합치는 게 최적이에요 (작은 값일수록 여러 번 더해지니까요).',
        '매번 정렬하면 O(n² log n). `PriorityQueue<Long>` 에 넣고 `poll()` 두 번, `offer()` 한 번을 반복하세요.',
        '합계가 int 를 넘으니 `long` 으로 다뤄요.',
      ],
      concept: '`PriorityQueue` 는 넣기/꺼내기 O(log n) 에 항상 최솟값을 꺼내 줘요. 최댓값이 필요하면 `new PriorityQueue<>(Collections.reverseOrder())` 를 써요. 허프만 코딩과 같은 원리예요.',
      solution: String.raw`import java.util.*;

class Solution {
    public long solution(int[] sizes) {
        PriorityQueue<Long> pq = new PriorityQueue<>();
        for (int s : sizes) pq.offer((long) s);
        long total = 0;
        while (pq.size() > 1) {
            long merged = pq.poll() + pq.poll();
            total += merged;
            pq.offer(merged);
        }
        return total;
    }
}
`,
      explain: '최소 힙에서 가장 작은 두 개를 꺼내 합치고 다시 넣기를 반복해요. O(n log n).',
    },
    {
      id: 'adv-dijkstra', category: 'adv', difficulty: 4, title: '배송 거점 최단 거리',
      desc: '배송 거점 `n` 개(0 ~ n-1)가 도로 `roads` 로 이어져 있어요. 각 원소 `[u, v, w]` 는 u 와 v 사이에 길이 w 인 양방향 도로가 있다는 뜻이에요. 거점 `start` 에서 각 거점까지의 **최단 거리**를 배열로 return 하세요. 갈 수 없는 거점은 -1 이에요.',
      constraints: ['1 ≤ `n` ≤ 20,000', '0 ≤ `roads` 의 길이 ≤ 100,000', '1 ≤ w ≤ 10,000, 같은 두 거점 사이에 도로가 여러 개일 수 있어요.'],
      method: { name: 'solution', ret: 'int[]', params: [{ type: 'int', name: 'n' }, { type: 'int[][]', name: 'roads' }, { type: 'int', name: 'start' }] },
      examples: [
        { args: [5, [[0, 1, 4], [0, 2, 1], [2, 1, 2], [1, 3, 1], [2, 3, 5]], 0], expected: [0, 3, 1, 4, -1] },
        { args: [3, [[0, 1, 7]], 2], expected: [-1, -1, 0] },
      ],
      tests: [[1, [], 0], [2, [[0, 1, 5], [0, 1, 3]], 1], [4, [[0, 1, 1], [1, 2, 1], [2, 3, 1], [0, 3, 10]], 0], (R) => [30, range(60).map(() => [R.int(0, 29), R.int(0, 29), R.int(1, 50)]), 0]],
      big: [{ label: '거점 20,000 개, 도로 100,000 개', gen: (R) => [20000, range(100000).map(() => [R.int(0, 19999), R.int(0, 19999), R.int(1, 10000)]), 0] }],
      ref: (n, roads, start) => {
        const g = range(n).map(() => []); for (const [u, v, w] of roads) { g[u].push([v, w]); g[v].push([u, w]); }
        const dist = new Array(n).fill(Infinity); dist[start] = 0; const h = new MinHeap((x, y) => x[0] < y[0]); h.push([0, start]);
        while (h.size) { const [d, u] = h.pop(); if (d > dist[u]) continue; for (const [v, w] of g[u]) if (d + w < dist[v]) { dist[v] = d + w; h.push([dist[v], v]); } }
        return dist.map((d) => (d === Infinity ? -1 : d));
      },
      hints: [
        '가중치가 있는 최단 거리는 BFS 로 안 돼요. **다익스트라**: 아직 확정되지 않은 거점 중 가장 가까운 것을 꺼내 이웃을 갱신해요.',
        '가장 가까운 거점을 매번 배열에서 찾으면 O(n²). `PriorityQueue<int[]>` 에 `{거점, 거리}` 를 넣으면 O(m log n).',
        '꺼낸 거리가 이미 기록된 최단 거리보다 크면 오래된 항목이니 건너뛰어요.',
      ],
      concept: '다익스트라는 "음수 가중치가 없을 때" 성립해요. 자바에서는 `PriorityQueue<int[]> pq = new PriorityQueue<>((x, y) -> Integer.compare(x[1], y[1]));` 형태가 정석이에요.',
      solution: String.raw`import java.util.*;

class Solution {
    public int[] solution(int n, int[][] roads, int start) {
        List<List<int[]>> graph = new ArrayList<>();
        for (int i = 0; i < n; i++) graph.add(new ArrayList<>());
        for (int[] r : roads) {
            graph.get(r[0]).add(new int[]{r[1], r[2]});
            graph.get(r[1]).add(new int[]{r[0], r[2]});
        }
        int[] dist = new int[n];
        Arrays.fill(dist, Integer.MAX_VALUE);
        dist[start] = 0;
        PriorityQueue<int[]> pq = new PriorityQueue<>((x, y) -> Integer.compare(x[1], y[1]));
        pq.offer(new int[]{start, 0});
        while (!pq.isEmpty()) {
            int[] cur = pq.poll();
            int u = cur[0];
            if (cur[1] > dist[u]) continue; // 이미 더 짧은 거리로 처리됨
            for (int[] e : graph.get(u)) {
                int nd = dist[u] + e[1];
                if (nd < dist[e[0]]) {
                    dist[e[0]] = nd;
                    pq.offer(new int[]{e[0], nd});
                }
            }
        }
        for (int i = 0; i < n; i++) if (dist[i] == Integer.MAX_VALUE) dist[i] = -1;
        return dist;
    }
}
`,
      explain: '우선순위 큐로 가장 가까운 거점부터 확정하며 이웃 거리를 줄여 나가요. O((n + m) log n).',
    },
    {
      id: 'adv-topo', category: 'adv', difficulty: 4, title: '마이그레이션 실행 순서',
      desc: 'DB 마이그레이션 `n` 개(0 ~ n-1)를 실행하려고 해요. `prereq` 의 각 원소 `[a, b]` 는 **a 를 먼저 실행해야 b 를 실행**할 수 있다는 뜻이에요. 가능한 실행 순서 중, 실행할 수 있는 것이 여러 개면 **번호가 작은 것부터** 실행한 순서를 return 하세요. 순환 의존이 있어서 모두 실행할 수 없으면 빈 배열을 return 해요.',
      constraints: ['1 ≤ `n` ≤ 100,000', '0 ≤ `prereq` 의 길이 ≤ 200,000', '0 ≤ a, b < n, a ≠ b'],
      method: { name: 'solution', ret: 'int[]', params: [{ type: 'int', name: 'n' }, { type: 'int[][]', name: 'prereq' }] },
      examples: [
        { args: [4, [[0, 1], [0, 2], [1, 3], [2, 3]]], expected: [0, 1, 2, 3] },
        { args: [3, [[2, 0], [2, 1]]], expected: [2, 0, 1] },
        { args: [2, [[0, 1], [1, 0]]], expected: [] },
      ],
      tests: [[1, []], [3, []], [3, [[1, 0]]], [5, [[4, 3], [3, 2], [2, 1], [1, 0]]], [4, [[0, 1], [1, 2], [2, 1], [0, 3]]], (R) => { const p = R.shuffle(range(30)); return [30, range(50).map(() => { const i = R.int(0, 28); return [p[i], p[R.int(i + 1, 29)]]; })]; }],
      big: [{ label: 'n = 100,000, 관계 200,000 개', gen: (R) => { const n = 100000; const p = R.shuffle(range(n)); return [n, range(200000).map(() => { const i = R.int(0, n - 2); return [p[i], p[R.int(i + 1, Math.min(n - 1, i + 50))]]; })]; } }],
      ref: (n, prereq) => {
        const nx = range(n).map(() => []); const indeg = new Array(n).fill(0);
        for (const [a, b] of prereq) { nx[a].push(b); indeg[b]++; }
        const h = new MinHeap(); for (let i = 0; i < n; i++) if (!indeg[i]) h.push(i);
        const out = []; while (h.size) { const u = h.pop(); out.push(u); for (const v of nx[u]) if (--indeg[v] === 0) h.push(v); }
        return out.length === n ? out : [];
      },
      hints: [
        '**위상 정렬**: 선행 작업 수(진입 차수)가 0 인 작업부터 실행하고, 실행한 작업이 풀어 주는 작업의 진입 차수를 줄여요.',
        '"번호가 작은 것부터" 조건 때문에 일반 큐 대신 `PriorityQueue<Integer>` 를 써요.',
        '끝까지 꺼낸 작업 수가 n 보다 적으면 순환이 있다는 뜻이에요.',
      ],
      concept: '의존 관계(빌드 순서, 선수 과목, 패키지 설치)는 방향 그래프의 위상 정렬로 풀어요. 칸 알고리즘(Kahn)은 진입 차수 배열과 큐만 있으면 돼요.',
      solution: String.raw`import java.util.*;

class Solution {
    public int[] solution(int n, int[][] prereq) {
        List<List<Integer>> next = new ArrayList<>();
        for (int i = 0; i < n; i++) next.add(new ArrayList<>());
        int[] indeg = new int[n];
        for (int[] p : prereq) {
            next.get(p[0]).add(p[1]);
            indeg[p[1]]++;
        }
        PriorityQueue<Integer> pq = new PriorityQueue<>();
        for (int i = 0; i < n; i++) if (indeg[i] == 0) pq.offer(i);
        int[] order = new int[n];
        int idx = 0;
        while (!pq.isEmpty()) {
            int cur = pq.poll();
            order[idx++] = cur;
            for (int nx : next.get(cur)) {
                if (--indeg[nx] == 0) pq.offer(nx);
            }
        }
        return idx == n ? order : new int[0];
    }
}
`,
      explain: '진입 차수 0 인 작업을 최소 힙에 넣고, 꺼낼 때마다 이웃의 진입 차수를 줄여요. O((n + m) log n).',
    },
    {
      id: 'adv-mst', category: 'adv', difficulty: 4, title: '최소 비용으로 지점 연결',
      desc: '회사 지점 `n` 개(0 ~ n-1)를 전용선으로 연결하려고 해요. `links` 의 각 원소 `[a, b, cost]` 는 a 와 b 를 잇는 비용이에요. 모든 지점이 (직접 또는 다른 지점을 거쳐) 연결되도록 할 때 **최소 총비용**을 return 하세요. 항상 모두 연결할 수 있게 주어져요.',
      constraints: ['1 ≤ `n` ≤ 20,000', 'n - 1 ≤ `links` 의 길이 ≤ 100,000', '1 ≤ cost ≤ 100,000', '답이 int 범위를 넘을 수 있어요.'],
      method: { name: 'solution', ret: 'long', params: [{ type: 'int', name: 'n' }, { type: 'int[][]', name: 'links' }] },
      examples: [
        { args: [4, [[0, 1, 1], [0, 2, 2], [1, 2, 5], [1, 3, 1], [2, 3, 8]]], expected: 4 },
        { args: [1, []], expected: 0 },
      ],
      tests: [[2, [[0, 1, 9]]], [3, [[0, 1, 1], [1, 2, 1], [0, 2, 1]]], [3, [[0, 1, 5], [0, 1, 2], [1, 2, 3]]], (R) => { const n = 30; const e = range(n - 1).map((i) => [i + 1, R.int(0, i), R.int(1, 100)]); range(40).forEach(() => e.push([R.int(0, n - 1), R.int(0, n - 1), R.int(1, 100)])); return [n, e]; }],
      big: [{ label: '지점 20,000 개, 전용선 100,000 개', gen: (R) => { const n = 20000; const e = range(n - 1).map((i) => [i + 1, R.int(0, i), R.int(1, 100000)]); while (e.length < 100000) e.push([R.int(0, n - 1), R.int(0, n - 1), R.int(1, 100000)]); return [n, R.shuffle(e)]; } }],
      ref: (n, links) => { const par = range(n); const f = (x) => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; }; let total = 0; for (const [a, b, c] of links.slice().sort((x, y) => x[2] - y[2])) { const x = f(a), y = f(b); if (x !== y) { par[x] = y; total += c; } } return total; },
      hints: [
        '**크루스칼**: 비용이 싼 전용선부터 보면서, 아직 연결되지 않은 두 지점을 잇는 선만 골라요.',
        '"이미 연결됐나?"는 유니온 파인드(`find`, `union`)로 거의 O(1) 에 확인해요.',
        '`find` 를 재귀로 짜면 깊이가 깊어질 수 있어요. 경로 압축을 반복문으로 구현하면 안전해요.',
      ],
      concept: '최소 신장 트리(MST)는 크루스칼(간선 정렬 + 유니온 파인드)이나 프림(우선순위 큐)으로 구해요. 유니온 파인드는 "같은 그룹인가?"를 빠르게 답하는 자료구조로, 그래프 문제 곳곳에 쓰여요.',
      solution: String.raw`import java.util.*;

class Solution {
    int[] parent;

    public long solution(int n, int[][] links) {
        parent = new int[n];
        for (int i = 0; i < n; i++) parent[i] = i;
        Arrays.sort(links, (a, b) -> Integer.compare(a[2], b[2]));
        long total = 0;
        int used = 0;
        for (int[] e : links) {
            int a = find(e[0]), b = find(e[1]);
            if (a == b) continue;
            parent[a] = b;
            total += e[2];
            if (++used == n - 1) break;
        }
        return total;
    }

    int find(int x) {
        while (parent[x] != x) {
            parent[x] = parent[parent[x]]; // 경로 압축
            x = parent[x];
        }
        return x;
    }
}
`,
      explain: '간선을 비용 순으로 정렬하고, 사이클을 만들지 않는 간선만 n − 1 개 골라요. O(m log m).',
    },

    /* ================= 완전 탐색·백트래킹 ================= */
    {
      id: 'brute-target-sum', category: 'brute', difficulty: 3, title: '부호를 붙여 목표 점수 만들기',
      desc: '숫자 배열 `numbers` 의 각 수 앞에 `+` 또는 `-` 를 붙여(순서는 그대로) 모두 더했을 때 `target` 이 되는 **방법의 수**를 return 하세요.',
      constraints: ['1 ≤ `numbers` 의 길이 ≤ 20', '1 ≤ `numbers[i]` ≤ 50', '-1,000 ≤ `target` ≤ 1,000'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'int[]', name: 'numbers' }, { type: 'int', name: 'target' }] },
      examples: [
        { args: [[1, 1, 1, 1, 1], 3], expected: 5 },
        { args: [[4, 1, 2, 1], 4], expected: 2 },
      ],
      tests: [[[1], 1], [[1], 2], [[2, 2], 0], [[1, 2, 3], 7], (R) => [R.arr(15, 1, 10), R.int(-20, 20)], () => [new Array(20).fill(1), 0]],
      ref: (nums, target) => { let ways = new Map([[0, 1]]); for (const x of nums) { const nx = new Map(); for (const [s, c] of ways) { nx.set(s + x, (nx.get(s + x) || 0) + c); nx.set(s - x, (nx.get(s - x) || 0) + c); } ways = nx; } return ways.get(target) || 0; },
      hints: [
        '수가 최대 20 개라 경우는 2²⁰ ≈ 100만 가지 — 전부 봐도 충분해요.',
        '`dfs(인덱스, 지금까지의 합)` 재귀로, 각 수에서 + 와 − 두 갈래로 내려가요. 끝까지 갔을 때 합이 target 이면 1 을 돌려줘요.',
      ],
      concept: '입력이 작을 때(보통 n ≤ 20)는 모든 경우를 재귀로 다 보는 완전 탐색이 가장 단순하고 확실해요. 제한사항의 숫자 크기로 풀이 방향을 정하는 연습을 해 보세요.',
      solution: String.raw`class Solution {
    int[] numbers;
    int target;

    public int solution(int[] numbers, int target) {
        this.numbers = numbers;
        this.target = target;
        return dfs(0, 0);
    }

    int dfs(int i, int sum) {
        if (i == numbers.length) return sum == target ? 1 : 0;
        return dfs(i + 1, sum + numbers[i]) + dfs(i + 1, sum - numbers[i]);
    }
}
`,
      explain: '각 수마다 + / − 두 갈래로 재귀하고, 끝에서 합을 확인해요. O(2ⁿ).',
    },
    {
      id: 'brute-n-queen', category: 'brute', difficulty: 4, title: 'N-Queen 서버 배치',
      desc: 'n × n 격자에 서버 n 대를 배치하려고 해요. 간섭을 피하려면 어떤 두 서버도 **같은 행, 같은 열, 같은 대각선**에 있으면 안 돼요 (체스의 퀸처럼). 가능한 배치 방법의 수를 return 하세요.',
      constraints: ['1 ≤ `n` ≤ 11'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'int', name: 'n' }] },
      examples: [
        { args: [4], expected: 2 },
        { args: [1], expected: 1 },
      ],
      tests: [[2], [3], [5], [6], [8], [9]],
      big: [{ label: 'n = 11', gen: () => [11] }],
      ref: (n) => { let cnt = 0; const col = [], d1 = [], d2 = []; (function place(r) { if (r === n) { cnt++; return; } for (let c = 0; c < n; c++) { if (col[c] || d1[r + c] || d2[r - c + n]) continue; col[c] = d1[r + c] = d2[r - c + n] = true; place(r + 1); col[c] = d1[r + c] = d2[r - c + n] = false; } })(0); return cnt; },
      hints: [
        '한 행에 서버는 정확히 한 대예요. 0 행부터 차례로 "이 행의 몇 번 열에 둘까"를 재귀로 정해요.',
        '열, ↘ 대각선(`행 + 열` 이 같음), ↙ 대각선(`행 − 열` 이 같음) 사용 여부를 boolean 배열로 기억하면 O(1) 에 검사할 수 있어요.',
        '놓았다가 재귀에서 돌아오면 다시 false 로 되돌리는 것이 백트래킹이에요.',
      ],
      concept: '백트래킹은 "조건을 어기는 순간 그 가지를 더 내려가지 않는" 완전 탐색이에요. 상태를 바꾸고 → 재귀 → 되돌리기 패턴을 기억하세요.',
      solution: String.raw`class Solution {
    int n, count;
    boolean[] col, diag1, diag2;

    public int solution(int n) {
        this.n = n;
        col = new boolean[n];
        diag1 = new boolean[2 * n];
        diag2 = new boolean[2 * n];
        place(0);
        return count;
    }

    void place(int row) {
        if (row == n) {
            count++;
            return;
        }
        for (int c = 0; c < n; c++) {
            if (col[c] || diag1[row + c] || diag2[row - c + n]) continue;
            col[c] = diag1[row + c] = diag2[row - c + n] = true;
            place(row + 1);
            col[c] = diag1[row + c] = diag2[row - c + n] = false;
        }
    }
}
`,
      explain: '행마다 가능한 열을 고르고, 열·대각선 사용 표시로 가지치기해요.',
    },
    /* ================= 해시 (추가) ================= */
    {
      id: 'hash-first-unique', category: 'hash', difficulty: 1, title: '처음으로 한 번만 나온 에러 코드',
      desc: '에러 코드가 한 글자씩 기록된 문자열 `s` 가 있어요. **딱 한 번만 나온 글자** 중 가장 앞에 있는 글자의 인덱스(0부터)를 return 하세요. 그런 글자가 없으면 -1 을 return 해요.',
      constraints: ['1 ≤ `s` 의 길이 ≤ 300,000', '`s` 는 영어 소문자로만 이루어져 있어요.'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'String', name: 's' }] },
      examples: [
        { args: ['aabbcdc'], expected: 5 },
        { args: ['aabb'], expected: -1 },
      ],
      tests: [['z'], ['abcabc'], ['abcab'], (R) => [R.str(40, 'abc')], (R) => [R.str(1000, LOWER)]],
      big: [{ label: '길이 300,000 (답이 맨 끝)', gen: (R) => [R.str(299999, LOWER.slice(0, 25)) + 'z'] }],
      ref: (s) => { const cnt = new Array(26).fill(0); for (const ch of s) cnt[ch.charCodeAt(0) - 97]++; for (let i = 0; i < s.length; i++) if (cnt[s.charCodeAt(i) - 97] === 1) return i; return -1; },
      hints: [
        '글자마다 "뒤쪽에 같은 글자가 또 있나"를 매번 세면 O(n²) 이에요.',
        '먼저 한 번 훑어서 글자별 개수를 `int[26]` 에 세고, 두 번째로 훑으면서 개수가 1인 첫 글자를 찾아요.',
      ],
      concept: '"개수 세기 → 다시 훑기" 두 번의 O(n) 순회는 해시 문제의 기본 틀이에요. 글자 종류가 적으면 HashMap 대신 크기 26 배열이 더 빨라요.',
      solution: String.raw`class Solution {
    public int solution(String s) {
        int[] count = new int[26];
        for (int i = 0; i < s.length(); i++) count[s.charAt(i) - 'a']++;
        for (int i = 0; i < s.length(); i++) {
            if (count[s.charAt(i) - 'a'] == 1) return i;
        }
        return -1;
    }
}
`,
      explain: '글자별 개수를 센 뒤, 앞에서부터 개수가 1인 글자를 찾아요. O(n).',
    },

    /* ================= 이분 탐색 (추가) ================= */
    {
      id: 'search-rotated', category: 'search', difficulty: 4, title: '회전된 버전 목록에서 찾기',
      desc: '서로 다른 버전 번호를 오름차순으로 정렬해 둔 배열이 어느 지점에서 **회전**됐어요. 예를 들어 `[0,1,2,4,5,6,7]` 이 `[4,5,6,7,0,1,2]` 가 될 수 있어요.\n\n'
        + '회전된 배열 `nums` 와 찾을 값 `targets` 가 주어질 때, 각 값이 있는 **인덱스**를 순서대로 담은 배열을 return 하세요. 없으면 -1 이에요.',
      constraints: ['1 ≤ `nums` 의 길이 ≤ 200,000 (값은 모두 달라요)', '1 ≤ `targets` 의 길이 ≤ 200,000', '-1,000,000,000 ≤ 값 ≤ 1,000,000,000'],
      method: { name: 'solution', ret: 'int[]', params: [{ type: 'int[]', name: 'nums' }, { type: 'int[]', name: 'targets' }] },
      examples: [
        { args: [[4, 5, 6, 7, 0, 1, 2], [0, 3, 4, 2]], expected: [4, -1, 0, 6] },
        { args: [[1], [1, 0]], expected: [0, -1] },
      ],
      tests: [[[1, 2, 3], [3, 1, 4]], [[3, 1, 2], [1, 2, 3, 0]], (R) => rotatedCase(R, 30, 30), (R) => rotatedCase(R, 500, 300)],
      big: [{ label: 'n = 200,000 · 찾기 200,000번', gen: (R) => rotatedCase(R, 200000, 200000) }],
      ref: (nums, targets) => { const pos = new Map(); nums.forEach((v, i) => pos.set(v, i)); return targets.map((t) => (pos.has(t) ? pos.get(t) : -1)); },
      hints: [
        '찾을 때마다 처음부터 훑으면 O(n × q) 라서 너무 느려요.',
        '먼저 이분 탐색으로 "가장 작은 값의 위치(회전 지점)"를 찾으면, 배열이 정렬된 두 구간으로 나뉘어요.',
        '값이 어느 구간에 속하는지 보고 그 구간에서 다시 이분 탐색해요.',
      ],
      concept: '이분 탐색은 "정렬"이 아니라 "한쪽을 버릴 수 있는 기준"만 있으면 돼요. 회전 지점은 `nums[mid] > nums[끝]` 인지로 판단해요.',
      solution: String.raw`class Solution {
    int[] nums;

    public int[] solution(int[] nums, int[] targets) {
        this.nums = nums;
        int n = nums.length;
        int lo = 0, hi = n - 1;
        while (lo < hi) { // 가장 작은 값의 위치 = 회전 지점
            int mid = (lo + hi) >>> 1;
            if (nums[mid] > nums[hi]) lo = mid + 1;
            else hi = mid;
        }
        int pivot = lo;
        int[] answer = new int[targets.length];
        for (int i = 0; i < targets.length; i++) {
            int t = targets[i];
            int found = find(pivot, n - 1, t);
            if (found < 0 && pivot > 0) found = find(0, pivot - 1, t);
            answer[i] = found;
        }
        return answer;
    }

    int find(int lo, int hi, int t) {
        while (lo <= hi) {
            int mid = (lo + hi) >>> 1;
            if (nums[mid] == t) return mid;
            if (nums[mid] < t) lo = mid + 1;
            else hi = mid - 1;
        }
        return -1;
    }
}
`,
      explain: '회전 지점을 O(log n) 으로 찾고, 정렬된 두 구간에서 각각 이분 탐색해요. 전체 O((n의 log) × q).',
    },

    /* ================= 투 포인터·누적합 (추가) ================= */
    {
      id: 'window-max-sum-k', category: 'window', difficulty: 1, title: '연속 k일 최대 방문자 수',
      desc: '날짜별 방문자 수 `visitors` 와 기간 `k` 가 주어져요. **연속된 k일** 방문자 수 합 중 가장 큰 값을 return 하세요.',
      constraints: ['1 ≤ `k` ≤ `visitors` 의 길이 ≤ 300,000', '0 ≤ `visitors[i]` ≤ 100,000'],
      method: { name: 'solution', ret: 'long', params: [{ type: 'int[]', name: 'visitors' }, { type: 'int', name: 'k' }] },
      examples: [
        { args: [[1, 3, 2, 6, 4], 2], expected: 10 },
        { args: [[5], 1], expected: 5 },
      ],
      tests: [[[1, 2, 3], 3], [[9, 0, 0, 9], 1], (R) => [R.arr(50, 0, 100), 7], (R) => [R.arr(1000, 0, 100000), 300]],
      big: [{ label: 'n = 300,000 · k = 150,000', gen: (R) => [R.arr(300000, 0, 100000), 150000] }],
      ref: (v, k) => { let sum = 0; for (let i = 0; i < k; i++) sum += v[i]; let best = sum; for (let i = k; i < v.length; i++) { sum += v[i] - v[i - k]; if (sum > best) best = sum; } return best; },
      hints: [
        '시작점마다 k개를 새로 더하면 O(n × k) 예요.',
        '창(window)을 한 칸 옮길 때 새로 들어온 값을 더하고 빠진 값을 빼면 O(1) 이에요.',
        '합이 int 범위를 넘을 수 있어요 (300,000 × 100,000). `long` 을 쓰세요.',
      ],
      concept: '고정 길이 슬라이딩 윈도우: 합을 처음부터 다시 구하지 않고 "들어온 것 + , 나간 것 −" 로 갱신해요.',
      solution: String.raw`class Solution {
    public long solution(int[] visitors, int k) {
        long sum = 0;
        for (int i = 0; i < k; i++) sum += visitors[i];
        long best = sum;
        for (int i = k; i < visitors.length; i++) {
            sum += visitors[i] - visitors[i - k];
            best = Math.max(best, sum);
        }
        return best;
    }
}
`,
      explain: '첫 k개 합을 구한 뒤 한 칸씩 밀면서 합을 갱신해요. O(n).',
    },

    /* ================= 구간·차분 배열 ================= */
    {
      id: 'sweep-merge', category: 'sweep', difficulty: 3, title: '겹치는 점검 시간 합치기',
      desc: '서버 점검 시간 `intervals[i] = [start, end]` 가 주어져요 (start 와 end 를 모두 포함하는 구간). **겹치거나 맞닿는**(앞 구간의 end 와 뒤 구간의 start 가 같은) 구간을 하나로 합쳐서, 시작 시각 순서로 return 하세요.',
      constraints: ['1 ≤ `intervals` 의 길이 ≤ 100,000', '0 ≤ start ≤ end ≤ 1,000,000,000'],
      method: { name: 'solution', ret: 'int[][]', params: [{ type: 'int[][]', name: 'intervals' }] },
      examples: [
        { args: [[[1, 3], [2, 6], [8, 10], [15, 18]]], expected: [[1, 6], [8, 10], [15, 18]] },
        { args: [[[4, 5], [1, 4]]], expected: [[1, 5]] },
      ],
      tests: [[[[5, 5]]], [[[1, 10], [2, 3], [4, 5]]], [[[1, 2], [3, 4]]], (R) => [intervalList(R, 20, 100)], (R) => [intervalList(R, 1000, 100000)]],
      big: [{ label: 'n = 100,000', gen: (R) => [intervalList(R, 100000, 1000000000)] }],
      ref: (iv) => {
        const a = iv.map((x) => x.slice()).sort((x, y) => x[0] - y[0]);
        const out = [];
        for (const [s, e] of a) {
          if (out.length && s <= out[out.length - 1][1]) out[out.length - 1][1] = Math.max(out[out.length - 1][1], e);
          else out.push([s, e]);
        }
        return out;
      },
      hints: [
        '시작 시각으로 정렬하면, 합쳐질 구간들은 반드시 붙어서 나와요.',
        '결과의 마지막 구간과 지금 구간만 비교하면 돼요: `start <= 마지막 end` 면 합치고, 아니면 새 구간을 추가해요.',
      ],
      concept: '구간 문제는 "정렬 후 한 번 훑기(스위핑)"가 기본이에요. 정렬 O(n log n) + 훑기 O(n).',
      solution: String.raw`import java.util.*;

class Solution {
    public int[][] solution(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
        List<int[]> merged = new ArrayList<>();
        for (int[] cur : intervals) {
            if (!merged.isEmpty() && cur[0] <= merged.get(merged.size() - 1)[1]) {
                int[] last = merged.get(merged.size() - 1);
                last[1] = Math.max(last[1], cur[1]);
            } else {
                merged.add(new int[] {cur[0], cur[1]});
            }
        }
        return merged.toArray(new int[0][]);
    }
}
`,
      explain: '시작 시각으로 정렬하고, 마지막으로 합친 구간과 겹치면 끝을 늘리고 아니면 새로 추가해요.',
    },
    {
      id: 'sweep-diff', category: 'sweep', difficulty: 3, title: '구간 할인 이벤트 한 번에 적용하기',
      desc: '상품 `n` 개의 가격 변동이 모두 0 에서 시작해요. 이벤트 `updates[i] = [l, r, v]` 는 **l 번부터 r 번까지**(0부터, 포함) 상품에 `v` 를 더해요. 모든 이벤트를 적용한 뒤의 배열을 return 하세요.',
      constraints: ['1 ≤ `n` ≤ 200,000', '1 ≤ `updates` 의 길이 ≤ 200,000', '0 ≤ l ≤ r < n, -1,000 ≤ v ≤ 1,000'],
      method: { name: 'solution', ret: 'int[]', params: [{ type: 'int', name: 'n' }, { type: 'int[][]', name: 'updates' }] },
      examples: [
        { args: [5, [[1, 3, 2], [0, 1, -1], [3, 4, 5]]], expected: [-1, 1, 2, 7, 5] },
        { args: [3, [[0, 2, 1]]], expected: [1, 1, 1] },
      ],
      tests: [[1, [[0, 0, 7]]], [4, [[0, 3, 1], [1, 2, -2]]], (R) => rangeUpdates(R, 20, 30), (R) => rangeUpdates(R, 1000, 2000)],
      big: [{ label: 'n = 200,000 · 넓은 구간 200,000번', gen: (R) => rangeUpdates(R, 200000, 200000, true) }],
      ref: (n, ups) => { const d = new Array(n + 1).fill(0); for (const [l, r, v] of ups) { d[l] += v; d[r + 1] -= v; } const out = new Array(n); let acc = 0; for (let i = 0; i < n; i++) { acc += d[i]; out[i] = acc; } return out; },
      hints: [
        '이벤트마다 l..r 을 다 더하면 최악 O(n × q) = 4 × 10¹⁰ 번이에요.',
        '차분 배열: `diff[l] += v`, `diff[r + 1] -= v` 만 해 두고, 마지막에 앞에서부터 누적합을 구하면 실제 값이 돼요.',
      ],
      concept: '차분 배열(difference array)은 "구간에 더하기"를 O(1) 로 바꿔요. 누적합의 반대 연산이라고 생각하면 돼요.',
      solution: String.raw`class Solution {
    public int[] solution(int n, int[][] updates) {
        int[] diff = new int[n + 1];
        for (int[] u : updates) {
            diff[u[0]] += u[2];
            diff[u[1] + 1] -= u[2];
        }
        int[] answer = new int[n];
        int acc = 0;
        for (int i = 0; i < n; i++) {
            acc += diff[i];
            answer[i] = acc;
        }
        return answer;
    }
}
`,
      explain: '구간의 시작에 +v, 끝 다음 칸에 −v 를 적고 누적합을 구해요. O(n + q).',
    },
    {
      id: 'sweep-2d-sum', category: 'sweep', difficulty: 3, title: '지도 구역 인구 합 (2차원 누적합)',
      desc: '도시 지도 `grid` 의 각 칸에 인구가 적혀 있어요. 질문 `queries[i] = [r1, c1, r2, c2]` 마다 왼쪽 위 `(r1, c1)` 부터 오른쪽 아래 `(r2, c2)` 까지 직사각형(경계 포함)의 인구 합을 구해, 순서대로 담은 배열을 return 하세요.',
      constraints: ['1 ≤ 행·열 개수 ≤ 500', '0 ≤ `grid[i][j]` ≤ 1,000', '1 ≤ `queries` 의 길이 ≤ 100,000', '0 ≤ r1 ≤ r2 < 행 개수, 0 ≤ c1 ≤ c2 < 열 개수'],
      method: { name: 'solution', ret: 'long[]', params: [{ type: 'int[][]', name: 'grid' }, { type: 'int[][]', name: 'queries' }] },
      examples: [
        { args: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]], [[0, 0, 1, 1], [1, 1, 2, 2], [0, 0, 2, 2]]], expected: [12, 28, 45] },
        { args: [[[5]], [[0, 0, 0, 0]]], expected: [5] },
      ],
      tests: [[[[1, 2, 3, 4]], [[0, 1, 0, 2], [0, 0, 0, 3]]], (R) => gridQueries(R, 6, 7, 30), (R) => gridQueries(R, 50, 40, 500)],
      big: [{ label: '500 × 500 · 질문 100,000개', gen: (R) => gridQueries(R, 500, 500, 100000) }],
      ref: (g, qs) => {
        const n = g.length, m = g[0].length; const P = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
        for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) P[i + 1][j + 1] = g[i][j] + P[i][j + 1] + P[i + 1][j] - P[i][j];
        return qs.map(([a, b, c, d]) => P[c + 1][d + 1] - P[a][d + 1] - P[c + 1][b] + P[a][b]);
      },
      hints: [
        '질문마다 직사각형을 직접 더하면 최악 500 × 500 × 100,000 번이에요.',
        '`P[i][j]` = (0,0) 부터 (i-1, j-1) 까지의 합을 미리 구해 두세요. 크기를 한 칸씩 크게 잡으면 경계 처리가 쉬워요.',
        '직사각형 합 = `P[r2+1][c2+1] - P[r1][c2+1] - P[r2+1][c1] + P[r1][c1]` (두 번 뺀 부분을 한 번 더해요).',
      ],
      concept: '2차원 누적합은 포함-배제 원리로 어떤 직사각형의 합이든 O(1) 에 구해요. 미리 계산 O(nm), 질문당 O(1).',
      solution: String.raw`class Solution {
    public long[] solution(int[][] grid, int[][] queries) {
        int n = grid.length, m = grid[0].length;
        long[][] p = new long[n + 1][m + 1];
        for (int i = 0; i < n; i++)
            for (int j = 0; j < m; j++)
                p[i + 1][j + 1] = grid[i][j] + p[i][j + 1] + p[i + 1][j] - p[i][j];
        long[] answer = new long[queries.length];
        for (int k = 0; k < queries.length; k++) {
            int r1 = queries[k][0], c1 = queries[k][1], r2 = queries[k][2], c2 = queries[k][3];
            answer[k] = p[r2 + 1][c2 + 1] - p[r1][c2 + 1] - p[r2 + 1][c1] + p[r1][c1];
        }
        return answer;
    }
}
`,
      explain: '2차원 누적합을 만들고 포함-배제로 각 직사각형의 합을 O(1) 에 구해요.',
    },

    /* ================= 수학·정수론 ================= */
    {
      id: 'math-gcd-lcm', category: 'math', difficulty: 1, title: '배치 작업이 다시 겹치는 시각',
      desc: '두 배치 작업이 각각 `a` 분, `b` 분마다 실행돼요. 두 주기를 똑같이 나눌 수 있는 **가장 긴 시간**(최대공약수)과, 0분에 함께 시작한 두 작업이 **처음으로 다시 동시에 실행되는 시각**(최소공배수)을 `[최대공약수, 최소공배수]` 로 return 하세요.',
      constraints: ['1 ≤ `a`, `b` ≤ 1,000,000'],
      method: { name: 'solution', ret: 'long[]', params: [{ type: 'int', name: 'a' }, { type: 'int', name: 'b' }] },
      examples: [
        { args: [12, 18], expected: [6, 36] },
        { args: [7, 5], expected: [1, 35] },
      ],
      tests: [[1, 1], [6, 6], [1000000, 999999], [999983, 999979], [1, 1000000], (R) => [R.int(1, 1000), R.int(1, 1000)], (R) => [R.int(1, 1000000), R.int(1, 1000000)]],
      ref: (a, b) => { let x = a, y = b; while (y) { [x, y] = [y, x % y]; } return [x, (a / x) * b]; },
      hints: [
        '유클리드 호제법: `gcd(a, b) = gcd(b, a % b)`, `gcd(a, 0) = a`.',
        '최소공배수 = a × b / 최대공약수. 그런데 a × b 는 int 범위(약 21억)를 넘을 수 있어요. `long` 으로 계산하세요.',
      ],
      concept: '유클리드 호제법은 O(log min(a, b)) 로 최대공약수를 구해요. 곱셈 전에 `(long)` 으로 바꾸지 않으면 넘침(overflow)이 먼저 일어나요.',
      solution: String.raw`class Solution {
    public long[] solution(int a, int b) {
        long g = gcd(a, b);
        return new long[] {g, (long) a / g * b};
    }

    long gcd(long x, long y) {
        while (y != 0) {
            long t = x % y;
            x = y;
            y = t;
        }
        return x;
    }
}
`,
      explain: '유클리드 호제법으로 최대공약수를 구하고, 넘치지 않게 `a / g * b` 를 long 으로 계산해요.',
    },
    {
      id: 'math-primes', category: 'math', difficulty: 2, title: '소수 번호 서버 세기',
      desc: '서버 번호가 1 부터 `n` 까지 있어요. 번호가 **소수**인 서버는 특별 점검을 받아요. 점검받는 서버가 몇 대인지 return 하세요.',
      constraints: ['1 ≤ `n` ≤ 5,000,000'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'int', name: 'n' }] },
      examples: [
        { args: [10], expected: 4 },
        { args: [1], expected: 0 },
      ],
      tests: [[2], [3], [97], [100], [1000], (R) => [R.int(1, 100000)]],
      big: [{ label: 'n = 5,000,000', gen: () => [5000000] }],
      ref: (n) => { if (n < 2) return 0; const c = new Uint8Array(n + 1); let cnt = 0; for (let i = 2; i <= n; i++) { if (c[i]) continue; cnt++; for (let j = i * i; j <= n; j += i) c[j] = 1; } return cnt; },
      hints: [
        '수마다 2부터 √x 까지 나눠 보는 방법은 n = 5,000,000 에서 느려요.',
        '에라토스테네스의 체: 2부터 보면서 지워지지 않은 수(소수)를 만나면, 그 수의 배수를 모두 지워요.',
        '`i * i` 부터 지워도 돼요 (그보다 작은 배수는 더 작은 소수가 이미 지웠어요). `i * i` 가 int 를 넘지 않게 조심하세요.',
      ],
      concept: '에라토스테네스의 체는 O(n log log n) 으로 n 이하의 소수를 모두 찾아요. 소수 판별이 여러 번 필요하면 체를 한 번 만들어 두는 게 정석이에요.',
      solution: String.raw`class Solution {
    public int solution(int n) {
        if (n < 2) return 0;
        boolean[] composite = new boolean[n + 1];
        int count = 0;
        for (int i = 2; i <= n; i++) {
            if (composite[i]) continue;
            count++;
            if ((long) i * i > n) continue;
            for (int j = i * i; j <= n; j += i) composite[j] = true;
        }
        return count;
    }
}
`,
      explain: '체로 합성수를 지우면서 남은 수를 세요. O(n log log n).',
    },
    {
      id: 'math-modpow', category: 'math', difficulty: 3, title: '트래픽 증가 예측 (빠른 거듭제곱)',
      desc: '트래픽이 매일 `a` 배씩 늘어나요. `b` 일 뒤의 배율 aᵇ 은 너무 커서, **1,000,000,007 로 나눈 나머지**를 return 하세요. (b = 0 이면 1 이에요.)',
      constraints: ['1 ≤ `a` ≤ 1,000,000,000', '0 ≤ `b` ≤ 1,000,000,000,000,000 (10¹⁵)'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'int', name: 'a' }, { type: 'long', name: 'b' }] },
      examples: [
        { args: [2, 10], expected: 1024 },
        { args: [3, 0], expected: 1 },
      ],
      tests: [[1, 1000000000000000], [1000000000, 1], [1000000000, 2], [1000000007, 5], [2, 999999999999999], (R) => [R.int(1, 1000000000), R.int(0, 1000000000)]],
      big: [{ label: 'b = 999,999,999,999,999 (b 번 곱하면 끝나지 않아요)', gen: () => [123456789, 999999999999999] }],
      ref: (a, b) => { const M = 1000000007n; let r = 1n, base = BigInt(a) % M, e = BigInt(b); while (e > 0n) { if (e & 1n) r = (r * base) % M; base = (base * base) % M; e >>= 1n; } return Number(r); },
      hints: [
        'b 번 곱하면 10¹⁵ 번이라 끝나지 않아요.',
        'aᵇ = (a²)^(b/2) 이고, b 가 홀수면 a 를 한 번 더 곱해요. 이렇게 하면 곱셈이 O(log b) 번이에요.',
        '곱할 때마다 `% 1_000_000_007` 을 해 주고, 곱셈은 `long` 으로 해요 (10⁹ × 10⁹ 은 int 를 넘어요).',
      ],
      concept: '분할 정복 거듭제곱(빠른 거듭제곱)은 지수를 이진수로 보고 필요한 제곱만 곱해요. 모듈러 연산은 곱셈마다 해도 결과가 같아요.',
      solution: String.raw`class Solution {
    static final long MOD = 1_000_000_007L;

    public int solution(int a, long b) {
        long result = 1, base = a % MOD;
        while (b > 0) {
            if ((b & 1) == 1) result = result * base % MOD;
            base = base * base % MOD;
            b >>= 1;
        }
        return (int) result;
    }
}
`,
      explain: '지수의 비트를 보면서, 켜진 비트에 해당하는 제곱만 곱해요. O(log b).',
    },

    /* ================= 문자열 알고리즘 ================= */
    {
      id: 'str-compress', category: 'string', difficulty: 1, title: '로그 압축 (같은 글자 묶기)',
      desc: '로그를 줄이려고, 같은 글자가 **연속**되면 `글자 + 개수` 로 바꿔요. 개수가 1 이면 숫자는 쓰지 않아요. 예: `aaabccdddd` → `a3bc2d4`. 압축한 문자열을 return 하세요.',
      constraints: ['1 ≤ `s` 의 길이 ≤ 300,000', '`s` 는 영어 소문자로만 이루어져 있어요.'],
      method: { name: 'solution', ret: 'String', params: [{ type: 'String', name: 's' }] },
      examples: [
        { args: ['aaabccdddd'], expected: 'a3bc2d4' },
        { args: ['abc'], expected: 'abc' },
      ],
      tests: [['a'], ['zzzzzzzzzzzz'], ['aabbaa'], (R) => [R.str(50, 'ab')], (R) => [R.str(1000, 'abc')]],
      big: [{ label: '길이 약 300,000', gen: (R) => { let s = ''; while (s.length < 299980) s += R.pick(['a', 'b', 'c']).repeat(R.int(1, 20)); return [s]; } }],
      ref: (s) => { let out = ''; const parts = []; let i = 0; while (i < s.length) { let j = i; while (j < s.length && s[j] === s[i]) j++; parts.push(s[i] + (j - i > 1 ? String(j - i) : '')); i = j; } out = parts.join(''); return out; },
      hints: [
        '같은 글자가 끝나는 곳까지 j 를 옮기면 개수는 `j - i` 예요.',
        '결과는 `StringBuilder` 로 만드세요. `+=` 로 이어 붙이면 O(n²) 이 될 수 있어요.',
      ],
      concept: '런 길이 부호화(Run-Length Encoding)는 연속된 같은 값을 (값, 개수)로 줄이는 압축이에요. 구간을 두 포인터로 훑는 연습이 돼요.',
      solution: String.raw`class Solution {
    public String solution(String s) {
        StringBuilder sb = new StringBuilder();
        int i = 0;
        while (i < s.length()) {
            int j = i;
            while (j < s.length() && s.charAt(j) == s.charAt(i)) j++;
            sb.append(s.charAt(i));
            if (j - i > 1) sb.append(j - i);
            i = j;
        }
        return sb.toString();
    }
}
`,
      explain: '같은 글자 덩어리의 끝까지 j 를 옮기고, 글자와 (2개 이상이면) 개수를 붙여요. O(n).',
    },
    {
      id: 'str-palindrome', category: 'string', difficulty: 3, title: '가장 긴 대칭 구간 (팰린드롬)',
      desc: '문자열 `s` 의 **연속된 부분 문자열** 중 앞에서 읽으나 뒤에서 읽으나 같은 것(팰린드롬)의 최대 길이를 return 하세요.',
      constraints: ['1 ≤ `s` 의 길이 ≤ 5,000', '`s` 는 영어 소문자로만 이루어져 있어요.'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'String', name: 's' }] },
      examples: [
        { args: ['babad'], expected: 3 },
        { args: ['cbbd'], expected: 2 },
      ],
      tests: [['a'], ['aaaa'], ['abcd'], ['abacdfgdcaba'], (R) => [R.str(30, 'ab')], (R) => [R.str(300, 'abc')]],
      big: [
        { label: '길이 5,000 (같은 글자가 많음)', gen: (R) => [R.str(5000, 'ab')] },
        { label: '길이 5,000 (모두 같은 글자)', gen: () => ['a'.repeat(5000)] },
      ],
      ref: (s) => { let best = 0; const n = s.length; for (let c = 0; c < 2 * n - 1; c++) { let l = c >> 1, r = l + (c & 1); while (l >= 0 && r < n && s[l] === s[r]) { l--; r++; } best = Math.max(best, r - l - 1); } return best; },
      hints: [
        '모든 부분 문자열을 만들어 뒤집어 보면 O(n³) 이에요.',
        '팰린드롬은 가운데에서 양쪽으로 똑같이 퍼져 나가요. 가운데(글자 하나, 또는 글자 사이)를 정하고 양쪽이 같을 때까지 넓혀 보세요.',
        '가운데 후보는 2n − 1 개, 넓히는 데 O(n) → 전체 O(n²) 이에요.',
      ],
      concept: '"중심 확장" 기법이에요. 길이가 홀수인 팰린드롬은 글자가, 짝수인 팰린드롬은 글자 사이가 중심이에요.',
      solution: String.raw`class Solution {
    public int solution(String s) {
        int n = s.length(), best = 0;
        for (int c = 0; c < 2 * n - 1; c++) {
            int l = c / 2, r = l + c % 2;
            while (l >= 0 && r < n && s.charAt(l) == s.charAt(r)) {
                l--;
                r++;
            }
            best = Math.max(best, r - l - 1);
        }
        return best;
    }
}
`,
      explain: '2n − 1 개의 중심에서 양쪽으로 넓혀 보며 가장 긴 길이를 기록해요. O(n²).',
    },
    {
      id: 'str-kmp', category: 'string', difficulty: 5, title: '로그에서 패턴 찾기 (KMP)',
      desc: '로그 문자열 `text` 에 `pattern` 이 **몇 번** 나오는지 return 하세요. 겹쳐서 나와도 각각 세요. 예: `text = "aaaa"`, `pattern = "aa"` 이면 3번이에요.',
      constraints: ['1 ≤ `text` 의 길이 ≤ 500,000', '1 ≤ `pattern` 의 길이 ≤ 50,000', '둘 다 영어 소문자로만 이루어져 있어요.'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'String', name: 'text' }, { type: 'String', name: 'pattern' }] },
      examples: [
        { args: ['abababa', 'aba'], expected: 3 },
        { args: ['hello', 'xyz'], expected: 0 },
      ],
      tests: [['a', 'a'], ['a', 'aa'], ['aaaa', 'aa'], (R) => [R.str(200, 'ab'), R.str(3, 'ab')], (R) => [R.str(3000, 'ab'), R.str(6, 'ab')]],
      big: [
        { label: "text 'a'×500,000 · pattern 'a'×20,000+'b'", gen: () => ['a'.repeat(500000), 'a'.repeat(20000) + 'b'] },
        { label: "text 'a'×500,000 · pattern 'a'×1,000", gen: () => ['a'.repeat(500000), 'a'.repeat(1000)] },
      ],
      ref: (t, p) => {
        const m = p.length; const fail = new Int32Array(m);
        for (let i = 1, k = 0; i < m; i++) { while (k > 0 && p[i] !== p[k]) k = fail[k - 1]; if (p[i] === p[k]) k++; fail[i] = k; }
        let cnt = 0;
        for (let i = 0, k = 0; i < t.length; i++) { while (k > 0 && t[i] !== p[k]) k = fail[k - 1]; if (t[i] === p[k]) k++; if (k === m) { cnt++; k = fail[k - 1]; } }
        return cnt;
      },
      hints: [
        '모든 시작 위치에서 패턴을 비교하면 최악 O(n × m) 이에요. `indexOf` 를 반복해도 마찬가지예요 (효율성 1번).',
        'KMP: 패턴의 각 위치까지 "앞부분 = 뒷부분"인 가장 긴 길이(실패 함수)를 먼저 구해요.',
        '글자가 안 맞으면 처음으로 돌아가지 않고 실패 함수가 가리키는 곳부터 이어서 비교해요. 찾은 뒤에도 실패 함수로 이어가면 겹친 경우까지 세요.',
      ],
      concept: 'KMP 는 text 를 한 번만 훑어서(뒤로 돌아가지 않고) O(n + m) 에 패턴을 찾아요. 실패 함수(pi 배열)는 문자열 문제에서 자주 다시 나와요.',
      solution: String.raw`class Solution {
    public int solution(String text, String pattern) {
        int m = pattern.length();
        int[] fail = new int[m];
        for (int i = 1, k = 0; i < m; i++) {
            while (k > 0 && pattern.charAt(i) != pattern.charAt(k)) k = fail[k - 1];
            if (pattern.charAt(i) == pattern.charAt(k)) k++;
            fail[i] = k;
        }
        int count = 0;
        for (int i = 0, k = 0; i < text.length(); i++) {
            while (k > 0 && text.charAt(i) != pattern.charAt(k)) k = fail[k - 1];
            if (text.charAt(i) == pattern.charAt(k)) k++;
            if (k == m) {
                count++;
                k = fail[k - 1];
            }
        }
        return count;
    }
}
`,
      explain: '실패 함수로 이미 맞춘 부분을 재활용해서 text 를 한 번만 훑어요. O(n + m).',
    },
    /* ================= 비트 연산·비트마스크 ================= */
    {
      id: 'bit-count', category: 'bit', difficulty: 1, title: '켜진 기능 플래그 세기',
      desc: '서비스마다 기능 플래그를 정수 하나에 비트로 저장해요 (켜진 기능 = 1인 비트). 정수 배열 `flags` 의 각 값마다 **켜진 비트(1)의 개수**를 담은 배열을 return 하세요.',
      constraints: ['1 ≤ `flags` 의 길이 ≤ 200,000', '0 ≤ `flags[i]` ≤ 1,000,000,000'],
      method: { name: 'solution', ret: 'int[]', params: [{ type: 'int[]', name: 'flags' }] },
      examples: [
        { args: [[0, 1, 5, 7, 1023]], expected: [0, 1, 2, 3, 10] },
        { args: [[8]], expected: [1] },
      ],
      tests: [[[1000000000]], [[536870911, 536870912]], (R) => [R.arr(100, 0, 1000000000)]],
      big: [{ label: 'n = 200,000', gen: (R) => [R.arr(200000, 0, 1000000000)] }],
      ref: (a) => a.map((x) => { let c = 0; while (x) { x &= x - 1; c++; } return c; }),
      hints: [
        '`x & 1` 로 맨 오른쪽 비트를 보고 `x >>= 1` 로 한 칸씩 밀어 볼 수 있어요.',
        '`x &= x - 1` 은 맨 오른쪽의 1 하나를 지워요. 1 의 개수만큼만 반복해요. (자바에는 `Integer.bitCount(x)` 도 있어요.)',
      ],
      concept: '비트 연산 `&`, `|`, `^`, `<<`, `>>` 는 집합·플래그를 정수 하나로 다루게 해 줘요. `x & (x - 1)` 은 가장 낮은 1 비트를 끄는 유명한 기법이에요.',
      solution: String.raw`class Solution {
    public int[] solution(int[] flags) {
        int[] answer = new int[flags.length];
        for (int i = 0; i < flags.length; i++) {
            int x = flags[i], c = 0;
            while (x != 0) {
                x &= x - 1; // 가장 낮은 1 비트 지우기
                c++;
            }
            answer[i] = c;
        }
        return answer;
    }
}
`,
      explain: '`x &= x - 1` 로 1 비트를 하나씩 지우면서 세요.',
    },
    {
      id: 'bit-single', category: 'bit', difficulty: 2, title: '짝이 없는 요청 ID 찾기',
      desc: '요청 ID 목록 `ids` 에서 모든 ID 가 **정확히 두 번** 나오는데, 딱 하나만 한 번 나와요. 그 ID 를 return 하세요. 배열이나 맵을 따로 만들지 않고도 풀 수 있어요.',
      constraints: ['1 ≤ `ids` 의 길이 ≤ 200,001 (홀수)', '1 ≤ `ids[i]` ≤ 1,000,000,000'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'int[]', name: 'ids' }] },
      examples: [
        { args: [[4, 1, 2, 1, 2]], expected: 4 },
        { args: [[7]], expected: 7 },
      ],
      tests: [[[1000000000, 1, 1]], (R) => [pairsWithSingle(R, 10)], (R) => [pairsWithSingle(R, 500)]],
      big: [{ label: 'n = 200,001', gen: (R) => [pairsWithSingle(R, 100000)] }],
      ref: (ids) => ids.reduce((x, v) => x ^ v, 0),
      hints: [
        'XOR(^) 의 성질: `x ^ x = 0`, `x ^ 0 = x`, 순서를 바꿔도 결과가 같아요.',
        '모든 값을 XOR 하면 두 번 나온 값은 서로 지워지고 한 번 나온 값만 남아요.',
      ],
      concept: 'XOR 은 "같으면 0, 다르면 1" 이라 짝을 지워 주는 연산이에요. 추가 메모리 O(1) 로 풀 수 있어요.',
      solution: String.raw`class Solution {
    public int solution(int[] ids) {
        int x = 0;
        for (int id : ids) x ^= id;
        return x;
    }
}
`,
      explain: '전부 XOR 하면 짝이 있는 값은 사라지고 하나만 남아요. O(n), 메모리 O(1).',
    },
    {
      id: 'bit-subset', category: 'bit', difficulty: 3, title: '예산에 딱 맞는 기능 조합 수',
      desc: '이번 분기에 넣을 수 있는 기능 `n` 개의 개발 비용 `costs` 가 있어요. 기능을 **하나 이상** 골라 비용 합이 정확히 `budget` 이 되는 조합의 수를 return 하세요. 비용이 같아도 다른 기능이면 다른 조합이에요.',
      constraints: ['1 ≤ `n` ≤ 20', '1 ≤ `costs[i]` ≤ 1,000,000', '1 ≤ `budget` ≤ 20,000,000'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'int[]', name: 'costs' }, { type: 'int', name: 'budget' }] },
      examples: [
        { args: [[1, 2, 3, 4], 5], expected: 2 },
        { args: [[5, 5, 5], 5], expected: 3 },
      ],
      tests: [[[1], 1], [[1], 2], [[2, 2, 2, 2], 4], (R) => [R.arr(10, 1, 10), R.int(5, 30)], (R) => [R.arr(16, 1, 50), R.int(50, 200)]],
      big: [
        { label: 'n = 20 (모두 같은 비용)', gen: () => [new Array(20).fill(1), 10] },
        { label: 'n = 20', gen: (R) => [R.arr(20, 1, 100), 500] },
      ],
      ref: (costs, budget) => {
        const n = costs.length; const sums = new Float64Array(1 << n); let cnt = 0;
        for (let mask = 1; mask < (1 << n); mask++) { const low = mask & -mask; const i = 31 - Math.clz32(low); sums[mask] = sums[mask ^ low] + costs[i]; if (sums[mask] === budget) cnt++; }
        return cnt;
      },
      hints: [
        '기능마다 "고른다/안 고른다" 두 가지라 경우의 수는 2ⁿ 개 (n = 20 이면 약 100만 개) 예요. 모두 봐도 충분히 빨라요.',
        '0 부터 2ⁿ − 1 까지의 정수 `mask` 하나가 조합 하나예요. i 번째 비트가 켜져 있으면(`(mask >> i) & 1`) i 번 기능을 고른 거예요.',
      ],
      concept: '비트마스크 완전 탐색: n 이 20 정도로 작으면 부분집합을 정수로 나타내 모두 훑을 수 있어요. 재귀 없이 반복문 하나로 끝나요.',
      solution: String.raw`class Solution {
    public int solution(int[] costs, int budget) {
        int n = costs.length, count = 0;
        for (int mask = 1; mask < (1 << n); mask++) {
            int sum = 0;
            for (int i = 0; i < n; i++) {
                if ((mask >> i & 1) == 1) sum += costs[i];
            }
            if (sum == budget) count++;
        }
        return count;
    }
}
`,
      explain: '모든 부분집합을 mask 로 훑으며 합을 계산해요. O(2ⁿ × n).',
    },
    {
      id: 'bit-tsp', category: 'bit', difficulty: 5, title: '모든 데이터센터 순회 (외판원 문제)',
      desc: '데이터센터 `n` 곳을 점검해요. `cost[i][j]` 는 i 에서 j 로 가는 비용이에요 (갈 때와 올 때 비용이 다를 수 있어요). **0번에서 출발해 모든 곳을 정확히 한 번씩** 들른 뒤 0번으로 돌아오는 최소 비용을 return 하세요.',
      constraints: ['2 ≤ `n` ≤ 16', 'i ≠ j 이면 1 ≤ `cost[i][j]` ≤ 1,000,000, `cost[i][i]` = 0'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'int[][]', name: 'cost' }] },
      examples: [
        { args: [[[0, 10, 15, 20], [5, 0, 9, 10], [6, 13, 0, 12], [8, 8, 9, 0]]], expected: 35 },
        { args: [[[0, 1], [1, 0]]], expected: 2 },
      ],
      tests: [[[[0, 3, 1], [1, 0, 3], [3, 1, 0]]], (R) => [costMatrix(R, 5, 100)], (R) => [costMatrix(R, 8, 1000)]],
      big: [{ label: 'n = 16 (순서를 모두 보면 15! 가지)', gen: (R) => [costMatrix(R, 16, 1000000)] }],
      ref: (c) => {
        const n = c.length, FULL = 1 << n, INF = Infinity; const dp = new Float64Array(FULL * n).fill(INF);
        dp[1 * n + 0] = 0;
        for (let mask = 1; mask < FULL; mask++) {
          if (!(mask & 1)) continue;
          for (let i = 0; i < n; i++) {
            const cur = dp[mask * n + i]; if (cur === INF) continue;
            for (let j = 0; j < n; j++) { if (mask & (1 << j)) continue; const nm = mask | (1 << j), v = cur + c[i][j]; if (v < dp[nm * n + j]) dp[nm * n + j] = v; }
          }
        }
        let best = INF; for (let i = 1; i < n; i++) best = Math.min(best, dp[(FULL - 1) * n + i] + c[i][0]);
        return best;
      },
      hints: [
        '방문 순서를 모두 보면 (n − 1)! 가지라 n = 16 에서는 끝나지 않아요.',
        '"지금까지 방문한 곳의 집합(비트마스크)"과 "지금 위치"가 같으면 앞으로의 최선도 같아요. 이걸 상태로 DP 를 해요.',
        '`dp[mask][i]` = mask 의 곳들을 들르고 지금 i 에 있을 때까지의 최소 비용. 다음 곳 j 로 넘어가며 갱신하고, 마지막에 0 으로 돌아오는 비용을 더해요.',
      ],
      concept: '비트마스크 DP: 집합을 정수로 표현해서 배열 인덱스로 써요. 상태 수 2ⁿ × n, 전이 n → O(2ⁿ n²) ≈ 1,600만 번이에요.',
      solution: String.raw`import java.util.*;

class Solution {
    public int solution(int[][] cost) {
        int n = cost.length, full = 1 << n;
        final int INF = Integer.MAX_VALUE / 2;
        int[][] dp = new int[full][n];
        for (int[] row : dp) Arrays.fill(row, INF);
        dp[1][0] = 0;
        for (int mask = 1; mask < full; mask++) {
            if ((mask & 1) == 0) continue;
            for (int i = 0; i < n; i++) {
                int cur = dp[mask][i];
                if (cur == INF) continue;
                for (int j = 0; j < n; j++) {
                    if ((mask >> j & 1) == 1) continue;
                    int next = mask | (1 << j);
                    dp[next][j] = Math.min(dp[next][j], cur + cost[i][j]);
                }
            }
        }
        int best = INF;
        for (int i = 1; i < n; i++) best = Math.min(best, dp[full - 1][i] + cost[i][0]);
        return best;
    }
}
`,
      explain: '`dp[방문 집합][현재 위치]` 로 최소 비용을 채우고, 마지막에 0번으로 돌아오는 비용을 더해요. O(2ⁿ n²).',
    },

    /* ================= 트리 ================= */
    {
      id: 'tree-leaves', category: 'tree', difficulty: 1, title: '부하 직원이 없는 직원 수',
      desc: '직원 `n` 명(0번 ~ n−1번)의 조직도가 `parent` 로 주어져요. `parent[i]` 는 i 번 직원의 상사 번호이고, 대표는 `parent` 가 -1 이에요 (딱 한 명). **부하 직원이 한 명도 없는 직원**(트리의 리프)이 몇 명인지 return 하세요.',
      constraints: ['1 ≤ `n` ≤ 200,000', '상사 번호가 부하 번호보다 클 수도 있어요.'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'int[]', name: 'parent' }] },
      examples: [
        { args: [[-1, 0, 0, 1, 1, 3]], expected: 3 },
        { args: [[-1]], expected: 1 },
      ],
      tests: [[[1, -1]], [[-1, 0, 0, 0]], (R) => [randTree(R, 10)], (R) => [randTree(R, 1000)]],
      big: [{ label: 'n = 200,000', gen: (R) => [randTree(R, 200000)] }],
      ref: (p) => { const has = new Uint8Array(p.length); for (const x of p) if (x >= 0) has[x] = 1; let c = 0; for (let i = 0; i < p.length; i++) if (!has[i]) c++; return c; },
      hints: [
        '직원마다 "나를 상사로 둔 사람이 있나"를 매번 찾으면 O(n²) 이에요.',
        '`parent` 를 한 번 훑으면서 상사로 등장한 번호에 표시(`boolean[]`)하고, 표시되지 않은 직원을 세요.',
      ],
      concept: '트리는 "부모 배열" 하나로도 표현할 수 있어요. 리프 = 누구의 부모도 아닌 노드예요.',
      solution: String.raw`class Solution {
    public int solution(int[] parent) {
        boolean[] hasChild = new boolean[parent.length];
        for (int p : parent) if (p >= 0) hasChild[p] = true;
        int count = 0;
        for (boolean h : hasChild) if (!h) count++;
        return count;
    }
}
`,
      explain: '부모로 등장한 노드를 표시하고, 표시되지 않은 노드(리프)를 세요. O(n).',
    },
    {
      id: 'tree-height', category: 'tree', difficulty: 3, title: '조직도 깊이',
      desc: '`parent` 로 주어진 조직도(앞 문제와 같은 형식)에서, 대표부터 가장 먼 직원까지 거치는 **단계 수**(간선 수, 트리의 높이)를 return 하세요. 대표 한 명뿐이면 0 이에요.',
      constraints: ['1 ≤ `n` ≤ 200,000', '조직도가 한 줄(대표 → 1명 → 1명 → …)일 수도 있어요.'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'int[]', name: 'parent' }] },
      examples: [
        { args: [[-1, 0, 0, 1, 1, 3]], expected: 3 },
        { args: [[-1]], expected: 0 },
      ],
      tests: [[[1, -1]], [[2, 0, -1]], (R) => [randTree(R, 10)], (R) => [randTree(R, 1000)], (R) => [randTree(R, 500, true)]],
      big: [
        { label: '한 줄로 이어진 200,000명', gen: (R) => [randTree(R, 200000, true)] },
        { label: '무작위 200,000명', gen: (R) => [randTree(R, 200000)] },
      ],
      ref: (p) => {
        const n = p.length; const head = new Int32Array(n).fill(-1), next = new Int32Array(n); let root = 0;
        for (let i = 0; i < n; i++) { if (p[i] < 0) root = i; else { next[i] = head[p[i]]; head[p[i]] = i; } }
        const depth = new Int32Array(n), q = new Int32Array(n); let h = 0, t = 0, best = 0; q[t++] = root;
        while (h < t) { const u = q[h++]; best = Math.max(best, depth[u]); for (let v = head[u]; v !== -1; v = next[v]) { depth[v] = depth[u] + 1; q[t++] = v; } }
        return best;
      },
      hints: [
        '직원마다 대표까지 거슬러 올라가 세면, 한 줄짜리 조직도에서 O(n²) 이에요.',
        '자식 목록을 만든 뒤 대표에서 BFS 로 내려가면서 깊이를 기록하면 O(n) 이에요.',
        '재귀 DFS 는 한 줄짜리 조직도에서 깊이가 200,000 이라 스택이 넘칠 수 있어요. 큐(BFS)나 직접 만든 스택을 쓰세요.',
      ],
      concept: '트리 높이는 BFS 한 번으로 구해요. 깊은 트리에서는 재귀 대신 반복문으로 바꾸는 습관이 중요해요 (StackOverflowError 방지).',
      solution: String.raw`import java.util.*;

class Solution {
    public int solution(int[] parent) {
        int n = parent.length, root = 0;
        List<Integer>[] children = new List[n];
        for (int i = 0; i < n; i++) children[i] = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            if (parent[i] < 0) root = i;
            else children[parent[i]].add(i);
        }
        int[] depth = new int[n];
        ArrayDeque<Integer> queue = new ArrayDeque<>();
        queue.add(root);
        int best = 0;
        while (!queue.isEmpty()) {
            int u = queue.poll();
            best = Math.max(best, depth[u]);
            for (int v : children[u]) {
                depth[v] = depth[u] + 1;
                queue.add(v);
            }
        }
        return best;
    }
}
`,
      explain: '자식 목록을 만들고 대표에서 BFS 로 내려가며 가장 깊은 깊이를 기록해요. O(n).',
    },
    {
      id: 'tree-lca', category: 'tree', difficulty: 5, title: '두 직원의 가장 가까운 공통 상사',
      desc: '`parent` 로 주어진 조직도(앞 문제와 같은 형식)에서, 질문 `queries[i] = [u, v]` 마다 두 직원의 **가장 가까운 공통 상사**를 구해 순서대로 return 하세요. 한 사람이 다른 사람의 상사이면 그 사람이 답이고, u 와 v 가 같으면 u 가 답이에요 (최소 공통 조상, LCA).',
      constraints: ['1 ≤ `n` ≤ 100,000', '1 ≤ `queries` 의 길이 ≤ 100,000'],
      method: { name: 'solution', ret: 'int[]', params: [{ type: 'int[]', name: 'parent' }, { type: 'int[][]', name: 'queries' }] },
      examples: [
        { args: [[-1, 0, 0, 1, 1, 3], [[5, 4], [5, 2], [3, 3], [4, 1]]], expected: [1, 0, 3, 1] },
        { args: [[-1], [[0, 0]]], expected: [0] },
      ],
      tests: [(R) => treeQueries(R, 8, 20), (R) => treeQueries(R, 200, 300), (R) => treeQueries(R, 300, 300, true)],
      big: [
        { label: '한 줄로 이어진 100,000명 · 질문 100,000개', gen: (R) => treeQueries(R, 100000, 100000, true) },
        { label: '무작위 100,000명 · 질문 100,000개', gen: (R) => treeQueries(R, 100000, 100000) },
      ],
      ref: (p, qs) => {
        const n = p.length; let LOG = 1; while ((1 << LOG) < n) LOG++;
        const head = new Int32Array(n).fill(-1), next = new Int32Array(n); let root = 0;
        for (let i = 0; i < n; i++) { if (p[i] < 0) root = i; else { next[i] = head[p[i]]; head[p[i]] = i; } }
        const depth = new Int32Array(n), order = new Int32Array(n); let h = 0, t = 0; order[t++] = root;
        while (h < t) { const u = order[h++]; for (let v = head[u]; v !== -1; v = next[v]) { depth[v] = depth[u] + 1; order[t++] = v; } }
        const up = []; up.push(Int32Array.from(p, (x, i) => (x < 0 ? i : x)));
        for (let k = 1; k <= LOG; k++) { const prev = up[k - 1]; up.push(Int32Array.from(prev, (x) => prev[x])); }
        return qs.map(([a, b]) => {
          let u = a, v = b; if (depth[u] < depth[v]) [u, v] = [v, u];
          let diff = depth[u] - depth[v]; for (let k = 0; diff; k++, diff >>= 1) if (diff & 1) u = up[k][u];
          if (u === v) return u;
          for (let k = LOG; k >= 0; k--) if (up[k][u] !== up[k][v]) { u = up[k][u]; v = up[k][v]; }
          return up[0][u];
        });
      },
      hints: [
        '두 사람이 한 칸씩 올라가며 만날 때까지 걸으면 질문 하나에 O(깊이) 라서, 한 줄짜리 조직도에서는 너무 느려요.',
        '먼저 BFS 로 깊이를 구하고, `up[k][x]` = x 의 2ᵏ 번째 상사를 표로 만들어 두세요 (`up[k][x] = up[k-1][ up[k-1][x] ]`).',
        '깊은 쪽을 같은 깊이까지 2의 거듭제곱 단위로 점프시키고, 그다음 둘의 2ᵏ 번째 상사가 다를 때만 함께 점프해요. 마지막 답은 바로 위 상사예요.',
      ],
      concept: '이진 리프팅(binary lifting): 2ᵏ 칸 위를 미리 저장해 두면 위로 몇 칸이든 O(log n) 번 점프로 갈 수 있어요. LCA 의 대표적인 풀이예요.',
      solution: String.raw`import java.util.*;

class Solution {
    public int[] solution(int[] parent, int[][] queries) {
        int n = parent.length, log = 1;
        while ((1 << log) < n) log++;
        int[] head = new int[n], next = new int[n];
        Arrays.fill(head, -1);
        int root = 0;
        for (int i = 0; i < n; i++) {
            if (parent[i] < 0) root = i;
            else { next[i] = head[parent[i]]; head[parent[i]] = i; }
        }
        int[] depth = new int[n], order = new int[n];
        int h = 0, t = 0;
        order[t++] = root;
        while (h < t) {
            int u = order[h++];
            for (int v = head[u]; v != -1; v = next[v]) {
                depth[v] = depth[u] + 1;
                order[t++] = v;
            }
        }
        int[][] up = new int[log + 1][n];
        for (int i = 0; i < n; i++) up[0][i] = parent[i] < 0 ? i : parent[i];
        for (int k = 1; k <= log; k++)
            for (int i = 0; i < n; i++) up[k][i] = up[k - 1][up[k - 1][i]];

        int[] answer = new int[queries.length];
        for (int q = 0; q < queries.length; q++) {
            int u = queries[q][0], v = queries[q][1];
            if (depth[u] < depth[v]) { int tmp = u; u = v; v = tmp; }
            int diff = depth[u] - depth[v];
            for (int k = 0; diff > 0; k++, diff >>= 1)
                if ((diff & 1) == 1) u = up[k][u];
            if (u != v) {
                for (int k = log; k >= 0; k--) {
                    if (up[k][u] != up[k][v]) { u = up[k][u]; v = up[k][v]; }
                }
                u = up[0][u];
            }
            answer[q] = u;
        }
        return answer;
    }
}
`,
      explain: 'BFS 로 깊이를 구하고 2ᵏ 번째 조상 표를 만든 뒤, 깊이를 맞추고 함께 점프해요. 전처리 O(n log n), 질문당 O(log n).',
    },

    /* ================= 유니온 파인드 ================= */
    {
      id: 'dsu-group-size', category: 'dsu', difficulty: 3, title: '친구 추천 그룹 크기',
      desc: '사용자 `n` 명(0번 ~ n−1번)이 `pairs[i] = [a, b]` 순서대로 친구가 돼요. 친구의 친구도 같은 그룹이에요. **친구를 맺을 때마다** 그 직후 a 가 속한 그룹의 인원 수를 구해, 순서대로 담은 배열을 return 하세요.',
      constraints: ['2 ≤ `n` ≤ 200,000', '1 ≤ `pairs` 의 길이 ≤ 200,000', 'a ≠ b, 이미 같은 그룹일 수도 있어요.'],
      method: { name: 'solution', ret: 'int[]', params: [{ type: 'int', name: 'n' }, { type: 'int[][]', name: 'pairs' }] },
      examples: [
        { args: [5, [[0, 1], [2, 3], [1, 2], [0, 3]]], expected: [2, 2, 4, 4] },
        { args: [3, [[0, 1]]], expected: [2] },
      ],
      tests: [[2, [[0, 1], [1, 0]]], (R) => randPairs(R, 10, 15), (R) => randPairs(R, 300, 500)],
      big: [{ label: 'n = 200,000 · 200,000번', gen: (R) => randPairs(R, 200000, 200000) }],
      ref: (n, pairs) => {
        const par = Int32Array.from({ length: n }, (_, i) => i), size = new Int32Array(n).fill(1);
        const find = (x) => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
        return pairs.map(([a, b]) => { let ra = find(a), rb = find(b); if (ra !== rb) { if (size[ra] < size[rb]) [ra, rb] = [rb, ra]; par[rb] = ra; size[ra] += size[rb]; } return size[find(a)]; });
      },
      hints: [
        '매번 BFS 로 그룹을 다시 세면 O(n) × 200,000 번이라 느려요.',
        '유니온 파인드: 그룹마다 대표(루트)를 두고, `find(x)` 로 대표를 찾고 `union(a, b)` 로 두 대표를 이어요.',
        '대표에 그룹 크기를 함께 저장해 두면, 합칠 때 더하기만 하면 돼요. 작은 그룹을 큰 그룹 밑에 붙이고(크기 기준 합치기) 경로 압축까지 하면 거의 O(1) 이에요.',
      ],
      concept: '유니온 파인드(Disjoint Set Union)는 "같은 그룹인가?"와 "두 그룹 합치기"를 거의 상수 시간에 처리해요. 경로 압축 + 크기 기준 합치기가 기본 세트예요.',
      solution: String.raw`class Solution {
    int[] parent, size;

    public int[] solution(int n, int[][] pairs) {
        parent = new int[n];
        size = new int[n];
        for (int i = 0; i < n; i++) { parent[i] = i; size[i] = 1; }
        int[] answer = new int[pairs.length];
        for (int i = 0; i < pairs.length; i++) {
            union(pairs[i][0], pairs[i][1]);
            answer[i] = size[find(pairs[i][0])];
        }
        return answer;
    }

    int find(int x) {
        while (parent[x] != x) {
            parent[x] = parent[parent[x]]; // 경로 압축 (한 칸 건너뛰기)
            x = parent[x];
        }
        return x;
    }

    void union(int a, int b) {
        int ra = find(a), rb = find(b);
        if (ra == rb) return;
        if (size[ra] < size[rb]) { int t = ra; ra = rb; rb = t; }
        parent[rb] = ra;
        size[ra] += size[rb];
    }
}
`,
      explain: '크기를 저장하는 유니온 파인드로 합치고, 대표의 크기를 바로 읽어요. 거의 O(1) × 질문 수.',
    },
    {
      id: 'dsu-first-cycle', category: 'dsu', difficulty: 3, title: '순환을 만드는 첫 번째 케이블',
      desc: '서버 `n` 대(0번 ~ n−1번)를 케이블 `cables[i] = [a, b]` 순서대로 연결해요. **이미 (다른 케이블들을 거쳐) 연결돼 있는 두 서버를 다시 잇는**, 즉 처음으로 순환을 만드는 케이블의 번호(1부터)를 return 하세요. 끝까지 순환이 생기지 않으면 -1 이에요.',
      constraints: ['2 ≤ `n` ≤ 200,000', '1 ≤ `cables` 의 길이 ≤ 200,000', 'a ≠ b'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'int', name: 'n' }, { type: 'int[][]', name: 'cables' }] },
      examples: [
        { args: [4, [[0, 1], [1, 2], [2, 0], [2, 3]]], expected: 3 },
        { args: [3, [[0, 1], [1, 2]]], expected: -1 },
      ],
      tests: [[2, [[0, 1], [1, 0]]], (R) => treeCables(R, 10, true), (R) => treeCables(R, 10, false), (R) => randPairs(R, 50, 40)],
      big: [
        { label: 'n = 200,000 · 마지막 케이블에서 순환', gen: (R) => treeCables(R, 200000, true) },
        { label: 'n = 200,000 · 순환 없음', gen: (R) => treeCables(R, 200000, false) },
      ],
      ref: (n, cables) => {
        const par = Int32Array.from({ length: n }, (_, i) => i);
        const find = (x) => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
        for (let i = 0; i < cables.length; i++) { const ra = find(cables[i][0]), rb = find(cables[i][1]); if (ra === rb) return i + 1; par[ra] = rb; }
        return -1;
      },
      hints: [
        '케이블을 놓을 때마다 BFS 로 "이미 연결됐나"를 확인하면 O(n) × 케이블 수라 느려요.',
        '유니온 파인드에서 `find(a) == find(b)` 면 이미 같은 그룹 → 이 케이블이 순환을 만들어요.',
      ],
      concept: '그래프에 간선을 하나씩 넣으면서 순환을 찾는 건 유니온 파인드의 대표 활용이에요. 크루스칼 MST 도 같은 원리로 순환을 피해요.',
      solution: String.raw`class Solution {
    int[] parent;

    public int solution(int n, int[][] cables) {
        parent = new int[n];
        for (int i = 0; i < n; i++) parent[i] = i;
        for (int i = 0; i < cables.length; i++) {
            int ra = find(cables[i][0]), rb = find(cables[i][1]);
            if (ra == rb) return i + 1;
            parent[ra] = rb;
        }
        return -1;
    }

    int find(int x) {
        while (parent[x] != x) {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        return x;
    }
}
`,
      explain: '케이블마다 두 서버의 대표를 비교해 같으면 그 케이블이 답이에요. 거의 O(케이블 수).',
    },
    {
      id: 'dsu-queries', category: 'dsu', difficulty: 4, title: '실시간 네트워크 연결 확인',
      desc: '서버 `n` 대가 있어요. 요청 `queries[i] = [type, a, b]` 를 순서대로 처리해요.\n\n'
        + '- `type = 0`: a 와 b 를 케이블로 연결해요.\n- `type = 1`: 지금 a 와 b 가 (여러 케이블을 거쳐서라도) 연결돼 있으면 1, 아니면 0 을 결과에 추가해요. a 와 b 가 같으면 1 이에요.\n\n'
        + '`type = 1` 결과만 순서대로 담은 배열을 return 하세요.',
      constraints: ['1 ≤ `n` ≤ 200,000', '1 ≤ `queries` 의 길이 ≤ 200,000'],
      method: { name: 'solution', ret: 'int[]', params: [{ type: 'int', name: 'n' }, { type: 'int[][]', name: 'queries' }] },
      examples: [
        { args: [4, [[1, 0, 1], [0, 0, 1], [1, 0, 1], [0, 2, 3], [1, 1, 3], [0, 1, 2], [1, 0, 3]]], expected: [0, 1, 0, 1] },
        { args: [1, [[1, 0, 0]]], expected: [1] },
      ],
      tests: [(R) => connQueries(R, 6, 20), (R) => connQueries(R, 100, 400), (R) => connQueries(R, 1000, 2000)],
      big: [{ label: 'n = 200,000 · 요청 200,000개', gen: (R) => connQueries(R, 200000, 200000) }],
      ref: (n, qs) => {
        const par = Int32Array.from({ length: n }, (_, i) => i), size = new Int32Array(n).fill(1);
        const find = (x) => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
        const out = [];
        for (const [t, a, b] of qs) {
          let ra = find(a), rb = find(b);
          if (t === 1) out.push(ra === rb ? 1 : 0);
          else if (ra !== rb) { if (size[ra] < size[rb]) [ra, rb] = [rb, ra]; par[rb] = ra; size[ra] += size[rb]; }
        }
        return out;
      },
      hints: [
        '확인할 때마다 BFS/DFS 를 하면 연결이 커질수록 O(n) 씩 걸려요.',
        '연결(type 0)은 union, 확인(type 1)은 `find(a) == find(b)` 예요.',
        '경로 압축과 크기 기준 합치기를 둘 다 하세요. 하나만 하면 특정 입력에서 느려질 수 있어요. `find` 를 재귀로 짜면 깊은 트리에서 스택이 넘칠 수 있어 반복문이 안전해요.',
      ],
      concept: '"연결만 늘어나는" 동적 연결성 문제는 유니온 파인드의 본업이에요. 요청 m 개를 O(m α(n)) — 사실상 O(m) 에 처리해요.',
      solution: String.raw`class Solution {
    int[] parent, size;

    public int[] solution(int n, int[][] queries) {
        parent = new int[n];
        size = new int[n];
        for (int i = 0; i < n; i++) { parent[i] = i; size[i] = 1; }
        int checks = 0;
        for (int[] q : queries) if (q[0] == 1) checks++;
        int[] answer = new int[checks];
        int k = 0;
        for (int[] q : queries) {
            int ra = find(q[1]), rb = find(q[2]);
            if (q[0] == 1) {
                answer[k++] = ra == rb ? 1 : 0;
            } else if (ra != rb) {
                if (size[ra] < size[rb]) { int t = ra; ra = rb; rb = t; }
                parent[rb] = ra;
                size[ra] += size[rb];
            }
        }
        return answer;
    }

    int find(int x) {
        while (parent[x] != x) {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        return x;
    }
}
`,
      explain: '연결은 크기 기준 union, 확인은 대표 비교. 경로 압축으로 거의 O(1) 이에요.',
    },

    /* ================= 펜윅·세그먼트 트리 ================= */
    {
      id: 'rq-fenwick', category: 'rangeq', difficulty: 5, title: '실시간 매출 합계 (펜윅 트리)',
      desc: '지점별 매출 `nums` 가 있어요. 요청 `queries[i] = [type, a, b]` 를 순서대로 처리해요.\n\n'
        + '- `type = 1`: a 번 지점(0부터)의 매출을 **b 로 바꿔요**.\n- `type = 2`: a 번부터 b 번 지점까지(포함) 매출 합을 결과에 추가해요.\n\n'
        + '`type = 2` 결과만 순서대로 담은 배열을 return 하세요.',
      constraints: ['1 ≤ `nums` 의 길이 ≤ 200,000', '1 ≤ `queries` 의 길이 ≤ 200,000', '0 ≤ 매출 ≤ 1,000,000,000', 'type 2 에서 a ≤ b'],
      method: { name: 'solution', ret: 'long[]', params: [{ type: 'int[]', name: 'nums' }, { type: 'int[][]', name: 'queries' }] },
      examples: [
        { args: [[1, 2, 3, 4, 5], [[2, 0, 4], [1, 2, 10], [2, 1, 3], [2, 2, 2]]], expected: [15, 16, 10] },
        { args: [[7], [[2, 0, 0], [1, 0, 0], [2, 0, 0]]], expected: [7, 0] },
      ],
      tests: [(R) => rangeQueries(R, 8, 20, 100), (R) => rangeQueries(R, 300, 500, 1000000000)],
      big: [{ label: 'n = 200,000 · 요청 200,000개', gen: (R) => rangeQueries(R, 200000, 200000, 1000000000, true) }],
      ref: (nums, qs) => {
        const a = nums.slice(); const out = [];
        const n = a.length; const tree = new Float64Array(n + 1);
        const add = (i, d) => { for (i++; i <= n; i += i & -i) tree[i] += d; };
        const sum = (i) => { let s = 0; for (i++; i > 0; i -= i & -i) s += tree[i]; return s; };
        a.forEach((v, i) => add(i, v));
        for (const [t, x, y] of qs) { if (t === 1) { add(x, y - a[x]); a[x] = y; } else out.push(sum(y) - (x > 0 ? sum(x - 1) : 0)); }
        return out;
      },
      hints: [
        '바꾸기는 O(1) 이지만 합을 매번 더하면 O(n) 이라, 요청 20만 개에서 너무 느려요. 누적합 배열은 반대로 바꾸기가 O(n) 이에요.',
        '펜윅 트리(BIT): `tree[i]` 가 `i & -i` 길이 구간의 합을 맡아요. 더하기는 `i += i & -i`, 앞부분 합은 `i -= i & -i` 로 움직여요 (1부터 시작하는 인덱스).',
        '"b 로 바꾸기"는 "b − 지금 값 더하기"로 바꿔서 처리해요. 합은 int 를 넘으니 `long` 으로요.',
      ],
      concept: '펜윅 트리는 값 바꾸기와 앞부분 합을 둘 다 O(log n) 에 해요. 구간 합 = 앞부분 합(b) − 앞부분 합(a − 1).',
      solution: String.raw`import java.util.*;

class Solution {
    long[] tree;
    int n;

    public long[] solution(int[] nums, int[][] queries) {
        n = nums.length;
        tree = new long[n + 1];
        long[] value = new long[n];
        for (int i = 0; i < n; i++) { value[i] = nums[i]; add(i, nums[i]); }
        List<Long> out = new ArrayList<>();
        for (int[] q : queries) {
            if (q[0] == 1) {
                add(q[1], q[2] - value[q[1]]);
                value[q[1]] = q[2];
            } else {
                out.add(prefix(q[2]) - prefix(q[1] - 1));
            }
        }
        long[] answer = new long[out.size()];
        for (int i = 0; i < answer.length; i++) answer[i] = out.get(i);
        return answer;
    }

    void add(int i, long d) {
        for (i++; i <= n; i += i & -i) tree[i] += d;
    }

    long prefix(int i) { // nums[0..i] 의 합 (i = -1 이면 0)
        long s = 0;
        for (i++; i > 0; i -= i & -i) s += tree[i];
        return s;
    }
}
`,
      explain: '펜윅 트리로 바꾸기(차이만큼 더하기)와 앞부분 합을 O(log n) 에 해요.',
    },
    {
      id: 'rq-segment-min', category: 'rangeq', difficulty: 5, title: '구간 최저 응답 시간 (세그먼트 트리)',
      desc: '서버별 응답 시간 `nums` 가 있어요. 요청 `queries[i] = [type, a, b]` 를 순서대로 처리해요.\n\n'
        + '- `type = 1`: a 번 서버(0부터)의 응답 시간을 **b 로 바꿔요**.\n- `type = 2`: a 번부터 b 번 서버까지(포함) 응답 시간의 **최솟값**을 결과에 추가해요.\n\n'
        + '`type = 2` 결과만 순서대로 담은 배열을 return 하세요.',
      constraints: ['1 ≤ `nums` 의 길이 ≤ 200,000', '1 ≤ `queries` 의 길이 ≤ 200,000', '1 ≤ 응답 시간 ≤ 1,000,000,000', 'type 2 에서 a ≤ b'],
      method: { name: 'solution', ret: 'int[]', params: [{ type: 'int[]', name: 'nums' }, { type: 'int[][]', name: 'queries' }] },
      examples: [
        { args: [[5, 3, 8, 6, 1], [[2, 0, 2], [2, 1, 4], [1, 4, 9], [2, 3, 4]]], expected: [3, 1, 6] },
        { args: [[4], [[2, 0, 0]]], expected: [4] },
      ],
      tests: [(R) => rangeQueries(R, 8, 20, 100, false, 1), (R) => rangeQueries(R, 300, 500, 1000000000, false, 1)],
      big: [{ label: 'n = 200,000 · 요청 200,000개', gen: (R) => rangeQueries(R, 200000, 200000, 1000000000, true, 1) }],
      ref: (nums, qs) => {
        const n = nums.length; let size = 1; while (size < n) size <<= 1;
        const t = new Float64Array(2 * size).fill(Infinity);
        nums.forEach((v, i) => { t[size + i] = v; });
        for (let i = size - 1; i > 0; i--) t[i] = Math.min(t[2 * i], t[2 * i + 1]);
        const out = [];
        for (const [ty, a, b] of qs) {
          if (ty === 1) { let i = size + a; t[i] = b; for (i >>= 1; i > 0; i >>= 1) t[i] = Math.min(t[2 * i], t[2 * i + 1]); }
          else { let lo = a + size, hi = b + size + 1, m = Infinity; while (lo < hi) { if (lo & 1) m = Math.min(m, t[lo++]); if (hi & 1) m = Math.min(m, t[--hi]); lo >>= 1; hi >>= 1; } out.push(m); }
        }
        return out;
      },
      hints: [
        '최솟값은 "빼기"가 안 돼서 누적합·펜윅처럼 앞부분 값으로 구간을 구할 수 없어요.',
        '세그먼트 트리: 노드마다 자기 구간의 최솟값을 저장해요. 크기를 2의 거듭제곱(size)으로 잡으면 잎은 `size + i`, 부모는 `i / 2` 예요.',
        '바꾸기는 잎을 고치고 부모로 올라가며 다시 계산(O(log n)), 질문은 구간을 O(log n) 개 노드로 나눠 최솟값을 모아요.',
      ],
      concept: '세그먼트 트리는 합·최솟값·최댓값처럼 "두 구간을 합칠 수 있는" 연산이면 무엇이든 값 바꾸기와 구간 질문을 O(log n) 에 처리해요.',
      solution: String.raw`import java.util.*;

class Solution {
    int size;
    int[] tree;

    public int[] solution(int[] nums, int[][] queries) {
        int n = nums.length;
        size = 1;
        while (size < n) size <<= 1;
        tree = new int[2 * size];
        Arrays.fill(tree, Integer.MAX_VALUE);
        for (int i = 0; i < n; i++) tree[size + i] = nums[i];
        for (int i = size - 1; i > 0; i--) tree[i] = Math.min(tree[2 * i], tree[2 * i + 1]);
        List<Integer> out = new ArrayList<>();
        for (int[] q : queries) {
            if (q[0] == 1) {
                int i = size + q[1];
                tree[i] = q[2];
                for (i >>= 1; i > 0; i >>= 1) tree[i] = Math.min(tree[2 * i], tree[2 * i + 1]);
            } else {
                int lo = q[1] + size, hi = q[2] + size + 1, m = Integer.MAX_VALUE;
                while (lo < hi) {
                    if ((lo & 1) == 1) m = Math.min(m, tree[lo++]);
                    if ((hi & 1) == 1) m = Math.min(m, tree[--hi]);
                    lo >>= 1;
                    hi >>= 1;
                }
                out.add(m);
            }
        }
        int[] answer = new int[out.size()];
        for (int i = 0; i < answer.length; i++) answer[i] = out.get(i);
        return answer;
    }
}
`,
      explain: '바텀업 세그먼트 트리로 값 바꾸기와 구간 최솟값을 각각 O(log n) 에 처리해요.',
    },

    /* ================= 완전 탐색·백트래킹 (추가) ================= */
    {
      id: 'brute-combination-sum', category: 'brute', difficulty: 3, title: '쿠폰 조합 모두 나열하기',
      desc: '서로 다른 금액의 쿠폰 `coupons` 가 있고, 같은 쿠폰을 **여러 번** 쓸 수 있어요. 합이 정확히 `target` 이 되는 쿠폰 조합을 모두 return 하세요.\n\n'
        + '각 조합은 금액 오름차순으로, 조합들은 **사전 순**(첫 번째 금액이 작은 것부터, 같으면 다음 금액을 비교)으로 정렬해요. 조합이 없으면 빈 배열이에요.',
      constraints: ['1 ≤ `coupons` 의 길이 ≤ 10 (값은 모두 달라요)', '1 ≤ `coupons[i]` ≤ 30', '1 ≤ `target` ≤ 30'],
      method: { name: 'solution', ret: 'int[][]', params: [{ type: 'int[]', name: 'coupons' }, { type: 'int', name: 'target' }] },
      examples: [
        { args: [[2, 3, 6, 7], 7], expected: [[2, 2, 3], [7]] },
        { args: [[5, 3, 2], 8], expected: [[2, 2, 2, 2], [2, 3, 3], [3, 5]] },
      ],
      tests: [[[2], 1], [[1], 3], [[7, 3], 7], (R) => [R.shuffle(range(12).map((i) => i + 2)).slice(0, 4), R.int(5, 20)], (R) => [R.shuffle(range(30).map((i) => i + 1)).slice(0, 8), 30]],
      ref: (coupons, target) => {
        const c = coupons.slice().sort((x, y) => x - y); const out = []; const cur = [];
        const go = (start, left) => { if (left === 0) { out.push(cur.slice()); return; } for (let i = start; i < c.length && c[i] <= left; i++) { cur.push(c[i]); go(i, left - c[i]); cur.pop(); } };
        go(0, target);
        return out;
      },
      hints: [
        '쿠폰을 먼저 오름차순으로 정렬해 두세요. 그러면 앞에서부터 고르는 순서가 그대로 사전 순이 돼요.',
        '`dfs(시작 인덱스, 남은 금액)`: i 번 쿠폰을 넣고 `dfs(i, 남은 금액 − c[i])` 로 들어갔다가 나오면서 빼요. 같은 쿠폰을 다시 쓸 수 있어서 i + 1 이 아니라 i 부터예요.',
        '정렬돼 있으니 쿠폰이 남은 금액보다 크면 그 뒤는 볼 필요가 없어요 (가지치기).',
      ],
      concept: '백트래킹은 "선택 → 재귀 → 선택 취소"를 반복해 모든 경우를 만들어요. 시작 인덱스를 넘겨서 같은 조합이 순서만 바뀌어 중복으로 나오지 않게 해요.',
      solution: String.raw`import java.util.*;

class Solution {
    int[] c;
    List<int[]> out = new ArrayList<>();
    ArrayDeque<Integer> cur = new ArrayDeque<>();

    public int[][] solution(int[] coupons, int target) {
        c = coupons.clone();
        Arrays.sort(c);
        dfs(0, target);
        return out.toArray(new int[0][]);
    }

    void dfs(int start, int left) {
        if (left == 0) {
            int[] combo = new int[cur.size()];
            int k = 0;
            for (int v : cur) combo[k++] = v;
            out.add(combo);
            return;
        }
        for (int i = start; i < c.length && c[i] <= left; i++) {
            cur.addLast(c[i]);
            dfs(i, left - c[i]);
            cur.removeLast();
        }
    }
}
`,
      explain: '정렬한 뒤 시작 인덱스를 넘기는 백트래킹으로 조합을 사전 순으로 만들어요.',
    },
    {
      id: 'brute-sudoku', category: 'brute', difficulty: 4, title: '스도쿠 배치 완성',
      desc: '9 × 9 판 `board` 에 1~9 를 채워요. 0 은 빈칸이에요. 각 **행**, 각 **열**, 굵은 선으로 나뉜 3 × 3 **칸** 안에 1~9 가 한 번씩만 들어가야 해요. 완성된 판을 return 하세요.\n\n'
        + '답이 여러 개일 수 있으면, **빈칸을 위에서 아래·왼쪽에서 오른쪽 순서로, 작은 숫자부터 넣어 볼 때 처음 찾게 되는 답**을 return 해요. 입력에는 항상 답이 있어요.',
      constraints: ['`board` 는 9 × 9, 값은 0 ~ 9', '처음 채워진 숫자들은 규칙을 어기지 않아요.'],
      method: { name: 'solution', ret: 'int[][]', params: [{ type: 'int[][]', name: 'board' }] },
      examples: [
        {
          args: [[[5, 3, 0, 0, 7, 0, 0, 0, 0], [6, 0, 0, 1, 9, 5, 0, 0, 0], [0, 9, 8, 0, 0, 0, 0, 6, 0], [8, 0, 0, 0, 6, 0, 0, 0, 3], [4, 0, 0, 8, 0, 3, 0, 0, 1], [7, 0, 0, 0, 2, 0, 0, 0, 6], [0, 6, 0, 0, 0, 0, 2, 8, 0], [0, 0, 0, 4, 1, 9, 0, 0, 5], [0, 0, 0, 0, 8, 0, 0, 7, 9]]],
          expected: [[5, 3, 4, 6, 7, 8, 9, 1, 2], [6, 7, 2, 1, 9, 5, 3, 4, 8], [1, 9, 8, 3, 4, 2, 5, 6, 7], [8, 5, 9, 7, 6, 1, 4, 2, 3], [4, 2, 6, 8, 5, 3, 7, 9, 1], [7, 1, 3, 9, 2, 4, 8, 5, 6], [9, 6, 1, 5, 3, 7, 2, 8, 4], [2, 8, 7, 4, 1, 9, 6, 3, 5], [3, 4, 5, 2, 8, 6, 1, 7, 9]],
        },
      ],
      tests: [(R) => [sudokuPuzzle(R, 30)], (R) => [sudokuPuzzle(R, 45)], (R) => [sudokuPuzzle(R, 50)], (R) => [sudokuPuzzle(R, 52)]],
      ref: (board) => {
        const b = board.map((r) => r.slice()); const row = new Int32Array(9), col = new Int32Array(9), box = new Int32Array(9); const empty = [];
        for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) { const v = b[r][c]; if (v) { const bit = 1 << v; row[r] |= bit; col[c] |= bit; box[(r / 3 | 0) * 3 + (c / 3 | 0)] |= bit; } else empty.push(r * 9 + c); }
        const go = (k) => {
          if (k === empty.length) return true;
          const r = (empty[k] / 9) | 0, c = empty[k] % 9, x = (r / 3 | 0) * 3 + (c / 3 | 0);
          for (let v = 1; v <= 9; v++) {
            const bit = 1 << v; if ((row[r] | col[c] | box[x]) & bit) continue;
            row[r] |= bit; col[c] |= bit; box[x] |= bit; b[r][c] = v;
            if (go(k + 1)) return true;
            row[r] ^= bit; col[c] ^= bit; box[x] ^= bit; b[r][c] = 0;
          }
          return false;
        };
        go(0);
        return b;
      },
      hints: [
        '빈칸 목록을 위→아래, 왼쪽→오른쪽 순서로 만들고, k 번째 빈칸에 1~9 를 차례로 넣어 보는 재귀 함수를 만들어요.',
        '"이 숫자를 넣어도 되나"를 매번 행·열·칸 27칸을 훑으면 느려요. 행·열·칸마다 이미 쓴 숫자를 `boolean[9][10]` (또는 비트마스크)로 기억해 두세요.',
        '다음 빈칸에서 막히면 지금 넣은 숫자를 지우고 다음 숫자를 넣어 봐요 (백트래킹). 끝까지 채우면 true 를 돌려서 바로 멈춰요.',
      ],
      concept: '스도쿠는 백트래킹의 대표 문제예요. "넣을 수 있는가"를 O(1) 에 확인하는 것만으로도 탐색이 훨씬 빨라져요.',
      solution: String.raw`class Solution {
    int[][] b;
    boolean[][] row = new boolean[9][10], col = new boolean[9][10], box = new boolean[9][10];
    int[] empty = new int[81];
    int count = 0;

    public int[][] solution(int[][] board) {
        b = new int[9][9];
        for (int r = 0; r < 9; r++) {
            for (int c = 0; c < 9; c++) {
                int v = board[r][c];
                b[r][c] = v;
                if (v == 0) empty[count++] = r * 9 + c;
                else { row[r][v] = true; col[c][v] = true; box[r / 3 * 3 + c / 3][v] = true; }
            }
        }
        fill(0);
        return b;
    }

    boolean fill(int k) {
        if (k == count) return true;
        int r = empty[k] / 9, c = empty[k] % 9, x = r / 3 * 3 + c / 3;
        for (int v = 1; v <= 9; v++) {
            if (row[r][v] || col[c][v] || box[x][v]) continue;
            row[r][v] = col[c][v] = box[x][v] = true;
            b[r][c] = v;
            if (fill(k + 1)) return true;
            row[r][v] = col[c][v] = box[x][v] = false;
            b[r][c] = 0;
        }
        return false;
    }
}
`,
      explain: '행·열·칸의 사용 여부를 표로 들고, 빈칸을 순서대로 작은 숫자부터 채우는 백트래킹이에요.',
    },
    /* ================= 추가 문제 (2차) ================= */
    {
      id: 'impl-caesar', category: 'impl', difficulty: 1, title: '알림 메시지 암호화 (시저 암호)',
      desc: '알림 메시지 `s` 의 영어 알파벳을 알파벳 순서로 `n` 칸씩 밀어서 암호화해요. `z` 다음은 다시 `a` 예요. **대문자는 대문자로, 소문자는 소문자로** 바꾸고, 알파벳이 아닌 글자(공백·숫자 등)는 그대로 둬요. 암호화한 문자열을 return 하세요.',
      constraints: ['1 ≤ `s` 의 길이 ≤ 100,000', '0 ≤ `n` ≤ 25'],
      method: { name: 'solution', ret: 'String', params: [{ type: 'String', name: 's' }, { type: 'int', name: 'n' }] },
      examples: [
        { args: ['Hello Dev 2', 3], expected: 'Khoor Ghy 2' },
        { args: ['xyz', 4], expected: 'bcd' },
      ],
      tests: [['a', 0], ['Z', 1], ['a B z', 25], (R) => [R.str(100, 'abcxyzABCXYZ 019'), R.int(0, 25)]],
      big: [{ label: '길이 100,000', gen: (R) => [R.str(100000, 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ 0123456789'), R.int(0, 25)] }],
      ref: (s, n) => s.replace(/[a-z]/g, (c) => String.fromCharCode(97 + (c.charCodeAt(0) - 97 + n) % 26)).replace(/[A-Z]/g, (c) => String.fromCharCode(65 + (c.charCodeAt(0) - 65 + n) % 26)),
      hints: [
        "글자를 숫자처럼 다룰 수 있어요: `'c' - 'a'` 는 2 예요.",
        "`(c - 'a' + n) % 26 + 'a'` 로 밀고, 결과를 `(char)` 로 바꿔 `StringBuilder` 에 붙여요.",
      ],
      concept: "자바의 `char` 는 정수(유니코드 번호)라서 더하고 빼며 다룰 수 있어요. 나머지 연산(`%`)으로 끝에서 처음으로 돌아가게 만드는 건 원형 구조의 기본이에요.",
      solution: String.raw`class Solution {
    public String solution(String s, int n) {
        StringBuilder sb = new StringBuilder();
        for (char c : s.toCharArray()) {
            if (c >= 'a' && c <= 'z') sb.append((char) ('a' + (c - 'a' + n) % 26));
            else if (c >= 'A' && c <= 'Z') sb.append((char) ('A' + (c - 'A' + n) % 26));
            else sb.append(c);
        }
        return sb.toString();
    }
}
`,
      explain: '알파벳이면 0~25 로 바꿔 n 을 더하고 26 으로 나눈 나머지로 되돌려요. O(n).',
    },
    {
      id: 'impl-life', category: 'impl', difficulty: 3, title: '서버실 온도 셀 시뮬레이션 (생명 게임)',
      desc: '격자 `board` 의 각 칸은 켜짐(1) 또는 꺼짐(0) 이에요. 모든 칸이 **동시에** 아래 규칙으로 한 번 바뀐 다음 상태를 return 하세요. 이웃은 상하좌우와 대각선 8칸이고, 격자 밖은 꺼진 칸으로 봐요.\n\n'
        + '- 켜진 칸: 켜진 이웃이 2개나 3개면 그대로 켜져 있고, 아니면 꺼져요.\n- 꺼진 칸: 켜진 이웃이 정확히 3개면 켜져요.',
      constraints: ['1 ≤ 행·열 개수 ≤ 300', '`board[i][j]` 는 0 또는 1'],
      method: { name: 'solution', ret: 'int[][]', params: [{ type: 'int[][]', name: 'board' }] },
      examples: [
        { args: [[[0, 1, 0], [0, 0, 1], [1, 1, 1], [0, 0, 0]]], expected: [[0, 0, 0], [1, 0, 1], [0, 1, 1], [0, 1, 0]] },
        { args: [[[1, 1], [1, 0]]], expected: [[1, 1], [1, 1]] },
      ],
      tests: [[[[1]]], [[[0, 1, 0], [0, 1, 0], [0, 1, 0]]], (R) => [range(8).map(() => R.arr(9, 0, 1))], (R) => [range(60).map(() => R.arr(70, 0, 1))]],
      big: [{ label: '300 × 300', gen: (R) => [range(300).map(() => R.arr(300, 0, 1))] }],
      ref: (b) => {
        const n = b.length, m = b[0].length;
        return b.map((row, i) => row.map((v, j) => {
          let c = 0;
          for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) { if (!di && !dj) continue; const r = i + di, k = j + dj; if (r >= 0 && r < n && k >= 0 && k < m) c += b[r][k]; }
          return v ? (c === 2 || c === 3 ? 1 : 0) : (c === 3 ? 1 : 0);
        }));
      },
      hints: [
        '"동시에" 바뀌므로, 원래 배열을 고치면서 세면 이미 바뀐 값을 이웃으로 세게 돼요. 결과는 새 배열에 써요.',
        '8방향은 `for (int di = -1; di <= 1; di++) for (int dj = -1; dj <= 1; dj++)` 에서 (0, 0) 만 빼면 돼요.',
      ],
      concept: '시뮬레이션 문제의 핵심은 "이번 단계 계산에 이전 단계 값만 쓰기"예요. 새 배열(이중 버퍼)을 쓰면 실수가 없어요.',
      solution: String.raw`class Solution {
    public int[][] solution(int[][] board) {
        int n = board.length, m = board[0].length;
        int[][] next = new int[n][m];
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < m; j++) {
                int alive = 0;
                for (int di = -1; di <= 1; di++) {
                    for (int dj = -1; dj <= 1; dj++) {
                        if (di == 0 && dj == 0) continue;
                        int r = i + di, c = j + dj;
                        if (r >= 0 && r < n && c >= 0 && c < m) alive += board[r][c];
                    }
                }
                if (board[i][j] == 1) next[i][j] = (alive == 2 || alive == 3) ? 1 : 0;
                else next[i][j] = alive == 3 ? 1 : 0;
            }
        }
        return next;
    }
}
`,
      explain: '칸마다 이웃 8칸의 켜진 수를 세서 새 배열에 다음 상태를 써요. O(nm).',
    },
    {
      id: 'hash-dup-within-k', category: 'hash', difficulty: 2, title: '가까운 시간 안에 중복된 요청',
      desc: '요청 ID 가 들어온 순서대로 `ids` 에 있어요. **같은 ID 가 k 칸 이내**(인덱스 차이가 k 이하)에서 다시 나온 적이 있으면 true, 없으면 false 를 return 하세요.',
      constraints: ['1 ≤ `ids` 의 길이 ≤ 200,000', '1 ≤ `k` ≤ 200,000', '0 ≤ `ids[i]` ≤ 1,000,000,000'],
      method: { name: 'solution', ret: 'boolean', params: [{ type: 'int[]', name: 'ids' }, { type: 'int', name: 'k' }] },
      examples: [
        { args: [[1, 2, 3, 1], 3], expected: true },
        { args: [[1, 2, 3, 1, 2, 3], 2], expected: false },
      ],
      tests: [[[7], 1], [[5, 5], 1], [[1, 0, 1, 1], 1], (R) => [R.arr(30, 1, 20), R.int(1, 5)], (R) => [R.arr(2000, 1, 5000), R.int(1, 50)]],
      big: [{ label: 'n = 200,000 · k = 200,000 (모두 다른 ID)', gen: (R) => [R.shuffle(range(200000).map((i) => i * 3 + 7)), 200000] }],
      ref: (ids, k) => { const last = new Map(); for (let i = 0; i < ids.length; i++) { if (last.has(ids[i]) && i - last.get(ids[i]) <= k) return true; last.set(ids[i], i); } return false; },
      hints: [
        '각 위치에서 앞쪽 k 칸을 다 보면 O(n × k) 예요.',
        '`HashMap<Integer, Integer>` 에 "이 ID 를 마지막으로 본 위치"를 저장하면, 지금 위치와의 차이만 보면 돼요.',
      ],
      concept: '"마지막으로 본 위치"를 해시맵에 기억하는 건 중복·거리 문제의 단골 패턴이에요. 한 번 훑기 O(n).',
      solution: String.raw`import java.util.*;

class Solution {
    public boolean solution(int[] ids, int k) {
        Map<Integer, Integer> last = new HashMap<>();
        for (int i = 0; i < ids.length; i++) {
            Integer prev = last.get(ids[i]);
            if (prev != null && i - prev <= k) return true;
            last.put(ids[i], i);
        }
        return false;
    }
}
`,
      explain: 'ID 마다 마지막 위치를 기억하고, 다시 나오면 거리를 확인해요. O(n).',
    },
    {
      id: 'hash-longest-consecutive', category: 'hash', difficulty: 3, title: '연속 출석 최대 일수',
      desc: '출석한 날짜 번호 `days` 가 순서 없이(중복도 있을 수 있어요) 주어져요. **하루도 빠지지 않고 이어진 날짜**가 가장 긴 구간의 길이를 return 하세요. 예를 들어 `[100, 4, 200, 1, 3, 2]` 이면 1·2·3·4 로 4 예요.',
      constraints: ['1 ≤ `days` 의 길이 ≤ 200,000', '-1,000,000,000 ≤ `days[i]` ≤ 1,000,000,000'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'int[]', name: 'days' }] },
      examples: [
        { args: [[100, 4, 200, 1, 3, 2]], expected: 4 },
        { args: [[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]], expected: 9 },
      ],
      tests: [[[5]], [[1, 1, 1]], [[-2, -1, 0, 5]], (R) => [R.arr(30, -10, 30)], (R) => [R.arr(3000, -2000, 2000)]],
      big: [
        { label: 'n = 200,000 (긴 연속 구간)', gen: (R) => [R.shuffle(range(200000).map((i) => i - 100000))] },
        { label: 'n = 200,000 (무작위)', gen: (R) => [R.arr(200000, -1000000000, 1000000000)] },
      ],
      ref: (days) => { const set = new Set(days); let best = 0; for (const d of set) { if (set.has(d - 1)) continue; let len = 1; while (set.has(d + len)) len++; best = Math.max(best, len); } return best; },
      hints: [
        '정렬해서 훑어도 되지만(O(n log n)), 해시셋으로 O(n) 에 풀 수 있어요.',
        '`d - 1` 이 셋에 **없는** d 만 "구간의 시작"이에요. 시작에서만 `d + 1, d + 2, …` 를 세면 모든 수를 한 번씩만 봐요.',
      ],
      concept: '해시셋으로 "있나?"를 O(1) 에 확인하고, 시작점에서만 세서 중복 계산을 없애요. 각 수가 한 구간에서만 세어져 전체 O(n).',
      solution: String.raw`import java.util.*;

class Solution {
    public int solution(int[] days) {
        Set<Integer> set = new HashSet<>();
        for (int d : days) set.add(d);
        int best = 0;
        for (int d : set) {
            if (set.contains(d - 1)) continue; // 구간의 시작이 아니에요
            int len = 1;
            while (set.contains(d + len)) len++;
            best = Math.max(best, len);
        }
        return best;
    }
}
`,
      explain: '구간의 시작(d − 1 이 없는 수)에서만 위로 세요. 해시셋으로 O(n).',
    },
    {
      id: 'stack-postfix', category: 'stack', difficulty: 2, title: '후위 표기식 계산기',
      desc: '배포 스크립트의 계산식이 **후위 표기법**으로 `tokens` 에 들어 있어요. 숫자는 스택에 쌓고, 연산자(`+ - * /`)를 만나면 위의 두 수를 꺼내 계산한 결과를 다시 쌓아요. 최종 결과를 return 하세요.\n\n'
        + '`a b -` 는 a − b, `a b /` 는 a ÷ b 이고, 나눗셈은 **소수점 아래를 버려요** (0 쪽으로, 자바의 `/` 와 같아요). 0 으로 나누는 경우와 int 범위를 넘는 경우는 없어요.',
      constraints: ['1 ≤ `tokens` 의 길이 ≤ 20,000', '숫자는 -1,000 ~ 1,000'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'String[]', name: 'tokens' }] },
      examples: [
        { args: [['2', '1', '+', '3', '*']], expected: 9 },
        { args: [['4', '13', '5', '/', '+']], expected: 6 },
      ],
      tests: [[['7']], [['-7', '2', '/']], [['3', '-4', '*', '5', '-']], (R) => [postfixTokens(R, 15)], (R) => [postfixTokens(R, 500)]],
      big: [{ label: '토큰 약 20,000개', gen: (R) => [postfixTokens(R, 10000)] }],
      ref: (tokens) => {
        const st = [];
        for (const t of tokens) {
          if (t === '+' || t === '-' || t === '*' || t === '/') { const b = st.pop(), a = st.pop(); st.push(t === '+' ? a + b : t === '-' ? a - b : t === '*' ? a * b : Math.trunc(a / b)); }
          else st.push(Number(t));
        }
        return st.pop();
      },
      hints: [
        '`ArrayDeque<Integer>` 를 스택으로 써요. 숫자면 `push`, 연산자면 `pop` 을 두 번 해요.',
        '먼저 꺼낸 게 **오른쪽** 피연산자예요: `int b = pop(), a = pop();` 뒤 `a - b`, `a / b`.',
        '"-3" 처럼 음수도 숫자예요. 연산자인지는 문자열 전체가 `"-"` 인지로 판단해요.',
      ],
      concept: '후위 표기식은 괄호 없이도 계산 순서가 정해져서, 스택 하나로 왼쪽부터 한 번에 계산할 수 있어요. 계산기·컴파일러의 기본 원리예요.',
      solution: String.raw`import java.util.*;

class Solution {
    public int solution(String[] tokens) {
        ArrayDeque<Integer> st = new ArrayDeque<>();
        for (String t : tokens) {
            switch (t) {
                case "+": { int b = st.pop(), a = st.pop(); st.push(a + b); break; }
                case "-": { int b = st.pop(), a = st.pop(); st.push(a - b); break; }
                case "*": { int b = st.pop(), a = st.pop(); st.push(a * b); break; }
                case "/": { int b = st.pop(), a = st.pop(); st.push(a / b); break; }
                default: st.push(Integer.parseInt(t));
            }
        }
        return st.pop();
    }
}
`,
      explain: '숫자는 쌓고, 연산자는 두 개를 꺼내 계산해 다시 쌓아요. O(n).',
    },
    {
      id: 'stack-histogram', category: 'stack', difficulty: 5, title: '대시보드 막대그래프 속 가장 큰 직사각형',
      desc: '너비가 1인 막대들의 높이 `heights` 가 왼쪽부터 있어요. 이어진 막대들 안에 그릴 수 있는 **가장 큰 직사각형의 넓이**를 return 하세요. 예를 들어 `[2, 1, 5, 6, 2, 3]` 이면 높이 5·6 막대 위에 5 × 2 = 10 이에요.',
      constraints: ['1 ≤ `heights` 의 길이 ≤ 200,000', '0 ≤ `heights[i]` ≤ 1,000,000,000'],
      method: { name: 'solution', ret: 'long', params: [{ type: 'int[]', name: 'heights' }] },
      examples: [
        { args: [[2, 1, 5, 6, 2, 3]], expected: 10 },
        { args: [[2, 4]], expected: 4 },
      ],
      tests: [[[0]], [[5]], [[3, 3, 3]], [[1, 2, 3, 4, 5]], (R) => [R.arr(30, 0, 10)], (R) => [R.arr(3000, 0, 1000000)]],
      big: [
        { label: '오름차순 200,000개', gen: () => [range(200000).map((i) => i + 1)] },
        { label: '무작위 200,000개', gen: (R) => [R.arr(200000, 0, 1000000000)] },
      ],
      ref: (h) => {
        const st = []; let best = 0; const n = h.length;
        for (let i = 0; i <= n; i++) {
          const cur = i === n ? 0 : h[i];
          while (st.length && h[st[st.length - 1]] >= cur) { const top = st.pop(); const left = st.length ? st[st.length - 1] + 1 : 0; best = Math.max(best, h[top] * (i - left)); }
          st.push(i);
        }
        return best;
      },
      hints: [
        '막대마다 "이 막대 높이로 왼쪽·오른쪽으로 얼마나 넓힐 수 있나"를 직접 찾으면 O(n²) 이에요.',
        '높이가 오름차순인 막대 인덱스를 스택에 유지해요. 더 낮은 막대가 오면, 스택에서 꺼내는 막대는 "오른쪽 끝"이 지금 위치로 정해져요.',
        '꺼낸 막대의 왼쪽 끝은 스택에서 그 아래에 있는 인덱스 + 1 이에요. 마지막에 높이 0 막대를 하나 더 있다고 치면 남은 것도 정리돼요. 넓이는 `long` 으로!',
      ],
      concept: '단조 스택(monotonic stack)은 "다음으로 작은/큰 원소"를 O(n) 에 찾아요. 각 인덱스가 한 번 들어가고 한 번 나와요.',
      solution: String.raw`import java.util.*;

class Solution {
    public long solution(int[] heights) {
        int n = heights.length;
        int[] st = new int[n + 1];
        int top = 0;
        long best = 0;
        for (int i = 0; i <= n; i++) {
            int cur = i == n ? 0 : heights[i];
            while (top > 0 && heights[st[top - 1]] >= cur) {
                int h = heights[st[--top]];
                int left = top > 0 ? st[top - 1] + 1 : 0;
                best = Math.max(best, (long) h * (i - left));
            }
            st[top++] = i;
        }
        return best;
    }
}
`,
      explain: '높이 오름차순 스택으로, 꺼낼 때마다 그 막대가 높이가 되는 가장 넓은 직사각형을 계산해요. O(n).',
    },
    {
      id: 'greedy-change', category: 'greedy', difficulty: 1, title: '자판기 거스름돈',
      desc: '자판기가 거스름돈 `money` 원을 500원·100원·50원·10원 동전으로 줘요. 동전 개수가 **가장 적게** 주려면 몇 개가 필요한지 return 하세요.',
      constraints: ['0 ≤ `money` ≤ 1,000,000', '`money` 는 10 의 배수'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'int', name: 'money' }] },
      examples: [
        { args: [1260], expected: 6 },
        { args: [0], expected: 0 },
      ],
      tests: [[10], [500], [990], [1000000], (R) => [R.int(0, 100000) * 10]],
      ref: (money) => { let c = 0; for (const coin of [500, 100, 50, 10]) { c += Math.floor(money / coin); money %= coin; } return c; },
      hints: [
        '큰 동전부터 최대한 많이 쓰면 돼요: `money / 500` 개를 쓰고 나머지 `money % 500` 으로 다음 동전.',
        '이 동전들은 큰 동전이 작은 동전의 배수라서, 큰 것부터 고르는 그리디가 항상 최적이에요.',
      ],
      concept: '그리디는 "지금 가장 좋아 보이는 선택"을 반복해요. 동전 단위가 서로 배수 관계일 때만 최적이 보장돼요 (그렇지 않으면 DP — "최소 개수 쿠폰 조합" 문제).',
      solution: String.raw`class Solution {
    public int solution(int money) {
        int count = 0;
        for (int coin : new int[] {500, 100, 50, 10}) {
            count += money / coin;
            money %= coin;
        }
        return count;
    }
}
`,
      explain: '큰 동전부터 몫만큼 쓰고 나머지로 넘어가요.',
    },
    {
      id: 'greedy-jump', category: 'greedy', difficulty: 3, title: '최소 홉으로 마지막 서버까지',
      desc: '서버가 일렬로 있고, i 번 서버에서는 최대 `jumps[i]` 칸 앞의 서버까지 한 번에 신호를 보낼 수 있어요. 0번에서 출발해 **마지막 서버까지 가는 최소 홉(전달) 수**를 return 하세요. 항상 도착할 수 있어요.',
      constraints: ['1 ≤ `jumps` 의 길이 ≤ 200,000', '1 ≤ `jumps[i]` ≤ 200,000'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'int[]', name: 'jumps' }] },
      examples: [
        { args: [[2, 3, 1, 1, 4]], expected: 2 },
        { args: [[1, 1, 1, 1]], expected: 3 },
      ],
      tests: [[[5]], [[1, 1]], [[3, 1, 1, 1, 1]], (R) => [R.arr(30, 1, 4)], (R) => [R.arr(3000, 1, 50)]],
      big: [
        { label: 'n = 200,000 · 큰 점프', gen: (R) => [R.arr(200000, 1, 200000)] },
        { label: 'n = 200,000 · 작은 점프', gen: (R) => [R.arr(200000, 1, 3)] },
      ],
      ref: (j) => { const n = j.length; let hops = 0, end = 0, far = 0; for (let i = 0; i < n - 1; i++) { far = Math.max(far, i + j[i]); if (i === end) { hops++; end = far; if (end >= n - 1) break; } } return hops; },
      hints: [
        'DP 로 "각 서버까지 최소 홉"을 구하고 칸마다 점프 범위를 다 갱신하면 O(n × 점프) 라 느려요.',
        'BFS 를 층(홉 수)별로 생각해요: 지금 홉으로 갈 수 있는 구간 [시작, end] 안의 서버들에서 다음 홉으로 갈 수 있는 가장 먼 곳 `far` 를 구해요.',
        '`i` 가 `end` 에 닿으면 홉을 하나 늘리고 `end = far` 로 넘어가요. O(n).',
      ],
      concept: '구간을 층으로 보는 그리디(암묵적 BFS)예요. 그래프를 만들지 않고도 최단 홉 수를 O(n) 에 구해요.',
      solution: String.raw`class Solution {
    public int solution(int[] jumps) {
        int n = jumps.length, hops = 0, end = 0, far = 0;
        for (int i = 0; i < n - 1; i++) {
            far = Math.max(far, i + jumps[i]);
            if (i == end) { // 이번 홉으로 갈 수 있는 끝에 왔어요
                hops++;
                end = far;
                if (end >= n - 1) break;
            }
        }
        return hops;
    }
}
`,
      explain: '지금 홉의 끝(end)까지 보면서 다음 홉의 가장 먼 곳(far)을 구해요. O(n).',
    },
    {
      id: 'search-lower-bound', category: 'search', difficulty: 2, title: '가격 이상인 첫 상품 위치',
      desc: '오름차순(같은 값이 있을 수 있어요)으로 정렬된 가격표 `prices` 가 있어요. 질문 `targets[i]` 마다 **가격이 targets[i] 이상인 첫 상품의 인덱스**를 구해 담은 배열을 return 하세요. 그런 상품이 없으면 `prices` 의 길이를 넣어요.',
      constraints: ['1 ≤ `prices` 의 길이 ≤ 200,000', '1 ≤ `targets` 의 길이 ≤ 200,000', '0 ≤ 값 ≤ 1,000,000,000'],
      method: { name: 'solution', ret: 'int[]', params: [{ type: 'int[]', name: 'prices' }, { type: 'int[]', name: 'targets' }] },
      examples: [
        { args: [[1, 3, 3, 5, 8], [3, 4, 0, 9]], expected: [1, 3, 0, 5] },
        { args: [[2], [2, 3]], expected: [0, 1] },
      ],
      tests: [[[5, 5, 5], [5, 4, 6]], (R) => [R.arr(30, 0, 50).sort((a, b) => a - b), R.arr(30, 0, 55)], (R) => [R.arr(2000, 0, 100000).sort((a, b) => a - b), R.arr(2000, 0, 100000)]],
      big: [{ label: 'n = 200,000 · 질문 200,000개', gen: (R) => [R.arr(200000, 0, 1000000000).sort((a, b) => a - b), R.arr(200000, 0, 1000000000)] }],
      ref: (p, ts) => ts.map((t) => { let lo = 0, hi = p.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (p[mid] >= t) hi = mid; else lo = mid + 1; } return lo; }),
      hints: [
        '질문마다 앞에서부터 찾으면 O(n × q) 예요.',
        '구간 [lo, hi) 를 반씩 줄여요: `prices[mid] >= target` 이면 답은 mid 이하라 `hi = mid`, 아니면 `lo = mid + 1`.',
        '`hi` 를 `prices.length` 에서 시작하면 "없을 때 길이"도 자연스럽게 나와요.',
      ],
      concept: 'lower bound(하한)는 이분 탐색의 가장 기본 형태예요. 경계 조건 `lo < hi`, `hi = mid` 를 정확히 쓰는 연습이 중요해요.',
      solution: String.raw`class Solution {
    public int[] solution(int[] prices, int[] targets) {
        int[] answer = new int[targets.length];
        for (int i = 0; i < targets.length; i++) {
            int lo = 0, hi = prices.length;
            while (lo < hi) {
                int mid = (lo + hi) >>> 1;
                if (prices[mid] >= targets[i]) hi = mid;
                else lo = mid + 1;
            }
            answer[i] = lo;
        }
        return answer;
    }
}
`,
      explain: '반열린 구간 [lo, hi) 로 이분 탐색해 첫 위치를 찾아요. 질문당 O(log n).',
    },
    {
      id: 'search-routers', category: 'search', difficulty: 4, title: '공유기 간격 최대로 벌리기',
      desc: '집들이 일직선 위 `houses` 좌표에 있어요 (좌표는 모두 달라요). 공유기 `c` 대를 서로 다른 집에 설치할 때, **가장 가까운 두 공유기 사이의 거리**를 최대로 하고 싶어요. 그 최대 거리를 return 하세요.',
      constraints: ['2 ≤ `houses` 의 길이 ≤ 200,000', '2 ≤ `c` ≤ `houses` 의 길이', '0 ≤ `houses[i]` ≤ 1,000,000,000'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'int[]', name: 'houses' }, { type: 'int', name: 'c' }] },
      examples: [
        { args: [[1, 2, 8, 4, 9], 3], expected: 3 },
        { args: [[0, 1000000000], 2], expected: 1000000000 },
      ],
      tests: [[[1, 2], 2], [[5, 1, 3], 3], (R) => { const h = R.shuffle(range(40).map((i) => i * R.int(1, 5) + i)); return [[...new Set(h)], R.int(2, 6)]; }, (R) => { const s = new Set(); while (s.size < 2000) s.add(R.int(0, 1000000)); return [[...s], R.int(2, 300)]; }],
      big: [{ label: 'n = 200,000', gen: (R) => { const s = new Set(); while (s.size < 200000) s.add(R.int(0, 1000000000)); return [[...s], 1000]; } }],
      ref: (houses, c) => {
        const h = houses.slice().sort((a, b) => a - b);
        const ok = (d) => { let cnt = 1, last = h[0]; for (let i = 1; i < h.length; i++) if (h[i] - last >= d) { cnt++; last = h[i]; } return cnt >= c; };
        let lo = 1, hi = h[h.length - 1] - h[0];
        while (lo < hi) { const mid = Math.floor((lo + hi + 1) / 2); if (ok(mid)) lo = mid; else hi = mid - 1; }
        return lo;
      },
      hints: [
        '"최소 거리가 d 이상이 되게 c 대를 놓을 수 있나?"는 쉽게 확인할 수 있어요: 정렬한 뒤 앞에서부터, 마지막 공유기에서 d 이상 떨어진 집마다 놓아 보세요.',
        'd 가 커질수록 놓기 어려워져요 (단조성). 그러니 답 d 를 이분 탐색해요 (파라메트릭 서치).',
        '`(lo + hi + 1) / 2` 로 위쪽 중간을 잡아야 `lo = mid` 에서 무한 루프가 안 생겨요.',
      ],
      concept: '"답을 정해 놓고 가능한지 확인"하는 파라메트릭 서치예요. 확인이 O(n), 이분 탐색이 O(log 범위) → 전체 O(n log n).',
      solution: String.raw`import java.util.*;

class Solution {
    int[] h;
    int c;

    public int solution(int[] houses, int c) {
        h = houses.clone();
        Arrays.sort(h);
        this.c = c;
        int lo = 1, hi = h[h.length - 1] - h[0];
        while (lo < hi) {
            int mid = (int) (((long) lo + hi + 1) / 2);
            if (canPlace(mid)) lo = mid;
            else hi = mid - 1;
        }
        return lo;
    }

    boolean canPlace(int d) {
        int count = 1, last = h[0];
        for (int i = 1; i < h.length; i++) {
            if (h[i] - last >= d) { count++; last = h[i]; }
        }
        return count >= c;
    }
}
`,
      explain: '정렬 후 "최소 거리 d 로 c 대를 놓을 수 있나"를 이분 탐색해요. O(n log 범위).',
    },
    {
      id: 'window-pair-sum', category: 'window', difficulty: 2, title: '합이 딱 맞는 상품 두 개 (투 포인터)',
      desc: '서로 다른 가격이 **오름차순**으로 정렬된 `prices` 가 있어요. 두 상품을 골라 합이 정확히 `budget` 이 되는 쌍이 몇 개인지 return 하세요. (같은 쌍을 순서만 바꿔 두 번 세지 않아요.)',
      constraints: ['2 ≤ `prices` 의 길이 ≤ 200,000 (값은 모두 달라요)', '1 ≤ `prices[i]` ≤ 1,000,000,000', '1 ≤ `budget` ≤ 2,000,000,000'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'int[]', name: 'prices' }, { type: 'int', name: 'budget' }] },
      examples: [
        { args: [[1, 2, 3, 4, 5, 6], 7], expected: 3 },
        { args: [[1, 5, 9], 4], expected: 0 },
      ],
      tests: [[[1, 2], 3], [[1, 2], 4], (R) => sortedDistinct(R, 30, 1, 60).concat([R.int(10, 80)]), (R) => sortedDistinct(R, 3000, 1, 10000).concat([R.int(5000, 15000)])],
      big: [{ label: 'n = 200,000', gen: (R) => [range(200000).map((i) => 2 * i + 1), 200000] }],
      ref: (p, budget) => { let i = 0, j = p.length - 1, cnt = 0; while (i < j) { const s = p[i] + p[j]; if (s === budget) { cnt++; i++; j--; } else if (s < budget) i++; else j--; } return cnt; },
      hints: [
        '모든 쌍을 보면 O(n²) 이에요.',
        '양 끝에 포인터 i, j 를 두세요. 합이 작으면 i 를 오른쪽으로(합 증가), 크면 j 를 왼쪽으로(합 감소), 맞으면 세고 둘 다 움직여요.',
        '두 값을 더하면 int 를 넘을 수 있어요 (10⁹ + 10⁹). `long` 으로 더하세요.',
      ],
      concept: '정렬된 배열에서 양 끝 투 포인터는 "합이 target 인 쌍"을 O(n) 에 찾아요. 포인터가 한 방향으로만 움직여서 전체 이동이 n 번이에요.',
      solution: String.raw`class Solution {
    public int solution(int[] prices, int budget) {
        int i = 0, j = prices.length - 1, count = 0;
        while (i < j) {
            long sum = (long) prices[i] + prices[j];
            if (sum == budget) { count++; i++; j--; }
            else if (sum < budget) i++;
            else j--;
        }
        return count;
    }
}
`,
      explain: '양 끝에서 좁혀 오며 합을 비교해요. O(n).',
    },
    {
      id: 'window-k-distinct', category: 'window', difficulty: 4, title: '종류가 k개 이하인 가장 긴 로그 구간',
      desc: '로그 문자열 `s` 의 각 글자는 이벤트 종류예요. **서로 다른 글자가 k 종류 이하**인 연속 구간 중 가장 긴 것의 길이를 return 하세요.',
      constraints: ['1 ≤ `s` 의 길이 ≤ 300,000', '1 ≤ `k` ≤ 26', '`s` 는 영어 소문자로만 이루어져 있어요.'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'String', name: 's' }, { type: 'int', name: 'k' }] },
      examples: [
        { args: ['eceba', 2], expected: 3 },
        { args: ['aabbcc', 1], expected: 2 },
      ],
      tests: [['a', 1], ['abc', 3], ['abaccc', 2], (R) => [R.str(40, 'abcd'), R.int(1, 3)], (R) => [R.str(3000, 'abcdefgh'), R.int(1, 6)]],
      big: [{ label: '길이 300,000', gen: (R) => [R.str(300000, 'abcdefghij'), 5] }],
      ref: (s, k) => { const cnt = new Array(26).fill(0); let kinds = 0, best = 0, l = 0; for (let r = 0; r < s.length; r++) { if (cnt[s.charCodeAt(r) - 97]++ === 0) kinds++; while (kinds > k) { if (--cnt[s.charCodeAt(l) - 97] === 0) kinds--; l++; } best = Math.max(best, r - l + 1); } return best; },
      hints: [
        '모든 구간을 보면 O(n²) 이라 느려요.',
        '슬라이딩 윈도우: 오른쪽 r 을 한 칸씩 넓히고, 종류가 k 를 넘으면 왼쪽 l 을 줄여요. 글자별 개수는 `int[26]` 에 세요.',
        '어떤 글자의 개수가 0 → 1 이 될 때 종류 +1, 1 → 0 이 될 때 종류 −1 이에요.',
      ],
      concept: '"조건을 만족하는 가장 긴 구간"은 가변 길이 슬라이딩 윈도우의 대표 문제예요. l 과 r 이 각각 n 번씩만 움직여서 O(n).',
      solution: String.raw`class Solution {
    public int solution(String s, int k) {
        int[] count = new int[26];
        int kinds = 0, best = 0, l = 0;
        for (int r = 0; r < s.length(); r++) {
            if (count[s.charAt(r) - 'a']++ == 0) kinds++;
            while (kinds > k) {
                if (--count[s.charAt(l) - 'a'] == 0) kinds--;
                l++;
            }
            best = Math.max(best, r - l + 1);
        }
        return best;
    }
}
`,
      explain: '오른쪽을 넓히고, 종류가 k 를 넘을 때만 왼쪽을 줄여요. O(n).',
    },
    {
      id: 'sweep-union-length', category: 'sweep', difficulty: 2, title: '점검으로 멈춘 총 시간',
      desc: '점검 구간 `intervals[i] = [start, end]` 동안 서비스가 멈춰요 (start 부터 end 직전까지, 길이는 end − start). 구간이 겹치면 한 번만 세요. 서비스가 멈춘 **총 시간**을 return 하세요.',
      constraints: ['1 ≤ `intervals` 의 길이 ≤ 100,000', '0 ≤ start < end ≤ 1,000,000,000'],
      method: { name: 'solution', ret: 'long', params: [{ type: 'int[][]', name: 'intervals' }] },
      examples: [
        { args: [[[1, 3], [2, 6], [8, 10]]], expected: 7 },
        { args: [[[0, 5], [5, 7]]], expected: 7 },
      ],
      tests: [[[[0, 1]]], [[[1, 10], [2, 3]]], (R) => [intervalList(R, 20, 100).map(([s, e]) => [s, e + 1])], (R) => [intervalList(R, 2000, 1000000).map(([s, e]) => [s, e + 1])]],
      big: [{ label: 'n = 100,000', gen: (R) => [intervalList(R, 100000, 999999999).map(([s, e]) => [s, e + 1])] }],
      ref: (iv) => { const a = iv.map((x) => x.slice()).sort((x, y) => x[0] - y[0]); let total = 0, cs = -1, ce = -1; for (const [s, e] of a) { if (s > ce) { total += ce - cs; cs = s; ce = e; } else ce = Math.max(ce, e); } return total + (ce - cs); },
      hints: [
        '시작 시각으로 정렬하고, 지금 합치고 있는 구간 [cs, ce) 를 들고 다니세요.',
        '다음 구간의 start 가 ce 보다 크면 앞 구간이 끝난 거예요: 길이 `ce - cs` 를 더하고 새 구간을 시작해요. 아니면 ce 만 늘려요.',
        '총합은 int 를 넘을 수 있어요 (`long`).',
      ],
      concept: '구간 합집합의 길이도 "정렬 후 합치기" 한 번이면 돼요. 정렬 O(n log n) + 훑기 O(n).',
      solution: String.raw`import java.util.*;

class Solution {
    public long solution(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
        long total = 0;
        long cs = intervals[0][0], ce = intervals[0][1];
        for (int i = 1; i < intervals.length; i++) {
            if (intervals[i][0] > ce) {
                total += ce - cs;
                cs = intervals[i][0];
                ce = intervals[i][1];
            } else {
                ce = Math.max(ce, intervals[i][1]);
            }
        }
        return total + (ce - cs);
    }
}
`,
      explain: '정렬 후 겹치는 구간을 합치면서, 끊길 때마다 길이를 더해요.',
    },
    {
      id: 'sweep-carpool', category: 'sweep', difficulty: 3, title: '셔틀버스 정원 초과 확인',
      desc: '셔틀버스(정원 `capacity`)가 0 번 정류장에서 출발해 정류장 번호가 커지는 쪽으로만 달려요. 예약 `trips[i] = [인원, 타는 곳, 내리는 곳]` 을 모두 태울 수 있으면 true, 어느 순간이라도 정원을 넘으면 false 를 return 하세요. 내리는 곳에서는 먼저 내린 뒤 태워요.',
      constraints: ['1 ≤ `trips` 의 길이 ≤ 200,000', '1 ≤ 인원 ≤ 100', '0 ≤ 타는 곳 < 내리는 곳 ≤ 1,000,000', '1 ≤ `capacity` ≤ 100,000,000'],
      method: { name: 'solution', ret: 'boolean', params: [{ type: 'int[][]', name: 'trips' }, { type: 'int', name: 'capacity' }] },
      examples: [
        { args: [[[2, 1, 5], [3, 3, 7]], 4], expected: false },
        { args: [[[2, 1, 5], [3, 5, 7]], 3], expected: true },
      ],
      tests: [[[[5, 0, 1]], 5], [[[5, 0, 1]], 4], (R) => [carTrips(R, 20, 30), R.int(10, 40)], (R) => [carTrips(R, 2000, 5000), R.int(500, 3000)]],
      big: [{ label: '예약 200,000개', gen: (R) => [carTrips(R, 200000, 1000000), 900000] }],
      ref: (trips, cap) => { const d = new Map(); for (const [p, a, b] of trips) { d.set(a, (d.get(a) || 0) + p); d.set(b, (d.get(b) || 0) - p); } let cur = 0; for (const k of [...d.keys()].sort((x, y) => x - y)) { cur += d.get(k); if (cur > cap) return false; } return true; },
      hints: [
        '정류장마다 탄 사람을 다시 세면 O(예약 수 × 거리) 예요.',
        '차분 배열: 타는 곳에 +인원, 내리는 곳에 −인원을 적고, 앞에서부터 누적합이 정원을 넘는지 봐요.',
        '같은 정류장에서는 −(내림)과 +(탐)를 함께 더하니 "먼저 내린 뒤 태워요"가 자동으로 맞아요.',
      ],
      concept: '구간마다 사람이 타는 문제는 "구간에 더하기" — 차분 배열(또는 이벤트 정렬 스위핑)로 O(n + 범위) 에 풀어요.',
      solution: String.raw`class Solution {
    public boolean solution(int[][] trips, int capacity) {
        int[] diff = new int[1_000_002];
        for (int[] t : trips) {
            diff[t[1]] += t[0];
            diff[t[2]] -= t[0];
        }
        long cur = 0;
        for (int i = 0; i < diff.length; i++) {
            cur += diff[i];
            if (cur > capacity) return false;
        }
        return true;
    }
}
`,
      explain: '타는 곳 +, 내리는 곳 − 를 적은 차분 배열의 누적합이 정원을 넘는지 봐요.',
    },
    {
      id: 'math-base', category: 'math', difficulty: 1, title: '서버 ID 를 n진수로',
      desc: '10진수 서버 ID `num` 을 `base` 진수로 바꾼 문자열을 return 하세요. 10 이상의 자리는 `A`(10) ~ `F`(15) 대문자로 써요.',
      constraints: ['0 ≤ `num` ≤ 1,000,000,000', '2 ≤ `base` ≤ 16'],
      method: { name: 'solution', ret: 'String', params: [{ type: 'int', name: 'num' }, { type: 'int', name: 'base' }] },
      examples: [
        { args: [255, 16], expected: 'FF' },
        { args: [10, 2], expected: '1010' },
      ],
      tests: [[0, 2], [1, 16], [1000000000, 2], [1000000000, 16], [35, 7], (R) => [R.int(0, 1000000000), R.int(2, 16)]],
      ref: (num, base) => num.toString(base).toUpperCase(),
      hints: [
        '`num % base` 가 가장 낮은 자리, `num /= base` 로 다음 자리로 가요. 나온 자리를 거꾸로 붙이면 돼요.',
        '0 은 따로 "0" 을 돌려줘야 해요 (반복문이 한 번도 안 돌아요). 자리 글자는 `"0123456789ABCDEF".charAt(d)`.',
      ],
      concept: '진법 변환은 "나머지가 자리, 몫으로 다음 자리"를 반복해요. (자바에는 `Integer.toString(num, base)` 도 있지만 소문자예요.)',
      solution: String.raw`class Solution {
    public String solution(int num, int base) {
        if (num == 0) return "0";
        String digits = "0123456789ABCDEF";
        StringBuilder sb = new StringBuilder();
        while (num > 0) {
            sb.append(digits.charAt(num % base));
            num /= base;
        }
        return sb.reverse().toString();
    }
}
`,
      explain: '나머지를 낮은 자리부터 모으고 마지막에 뒤집어요. O(log num).',
    },
    {
      id: 'math-ncr', category: 'math', difficulty: 4, title: '팀 구성 경우의 수 (조합 nCr)',
      desc: '질문 `queries[i] = [n, r]` 마다 n 명 중 r 명을 고르는 경우의 수 **nCr 을 1,000,000,007 로 나눈 나머지**를 구해 담은 배열을 return 하세요.',
      constraints: ['1 ≤ `queries` 의 길이 ≤ 100,000', '0 ≤ r ≤ n ≤ 1,000,000'],
      method: { name: 'solution', ret: 'int[]', params: [{ type: 'int[][]', name: 'queries' }] },
      examples: [
        { args: [[[5, 2], [10, 0], [10, 10], [6, 3]]], expected: [10, 1, 1, 20] },
        { args: [[[1000000, 1]]], expected: [1000000] },
      ],
      tests: [[[[0, 0]]], [[[30, 15], [50, 25]]], (R) => [range(30).map(() => { const n = R.int(0, 60); return [n, R.int(0, n)]; })]],
      big: [{ label: 'n ≤ 1,000,000 · 질문 100,000개', gen: (R) => [range(100000).map(() => { const n = R.int(0, 1000000); return [n, R.int(0, n)]; })] }],
      ref: (qs) => {
        const M = 1000000007;
        const mul = (a, b) => ((a * (b >>> 15)) % M * 32768 + a * (b & 32767)) % M;
        const pw = (a, e) => { let r = 1; while (e > 0) { if (e & 1) r = mul(r, a); a = mul(a, a); e = Math.floor(e / 2); } return r; };
        const N = Math.max(1, ...qs.map((q) => q[0]));
        const f = new Array(N + 1); f[0] = 1; for (let i = 1; i <= N; i++) f[i] = mul(f[i - 1], i);
        const inv = new Array(N + 1); inv[N] = pw(f[N], M - 2); for (let i = N; i > 0; i--) inv[i - 1] = mul(inv[i], i);
        return qs.map(([n, r]) => mul(mul(f[n], inv[r]), inv[n - r]));
      },
      hints: [
        '파스칼의 삼각형(nCr = n-1Cr-1 + n-1Cr)은 n = 1,000,000 에서 표가 너무 커요.',
        'nCr = n! / (r! (n−r)!). 나눗셈 대신 "모듈러 역원"을 곱해요: 1,000,000,007 은 소수라서 x 의 역원은 x^(M−2) (페르마의 소정리, 빠른 거듭제곱).',
        '팩토리얼 표 `fact[i]` 와 역원 표 `inv[i]` 를 한 번 만들어 두면 질문마다 O(1). `inv[i-1] = inv[i] × i` 로 역원도 한 번에 채울 수 있어요.',
      ],
      concept: '소수 모듈러에서는 나눗셈을 역원 곱셈으로 바꿔요. 전처리 O(N) + 질문당 O(1) — 경우의 수 문제의 정석이에요.',
      solution: String.raw`class Solution {
    static final long MOD = 1_000_000_007L;

    public int[] solution(int[][] queries) {
        int max = 1;
        for (int[] q : queries) max = Math.max(max, q[0]);
        long[] fact = new long[max + 1], inv = new long[max + 1];
        fact[0] = 1;
        for (int i = 1; i <= max; i++) fact[i] = fact[i - 1] * i % MOD;
        inv[max] = pow(fact[max], MOD - 2);
        for (int i = max; i > 0; i--) inv[i - 1] = inv[i] * i % MOD;
        int[] answer = new int[queries.length];
        for (int k = 0; k < queries.length; k++) {
            int n = queries[k][0], r = queries[k][1];
            answer[k] = (int) (fact[n] * inv[r] % MOD * inv[n - r] % MOD);
        }
        return answer;
    }

    long pow(long a, long e) {
        long r = 1;
        a %= MOD;
        while (e > 0) {
            if ((e & 1) == 1) r = r * a % MOD;
            a = a * a % MOD;
            e >>= 1;
        }
        return r;
    }
}
`,
      explain: '팩토리얼과 그 역원을 미리 구하고, nCr = n! × (r!)⁻¹ × ((n−r)!)⁻¹ 로 답해요.',
    },
    {
      id: 'str-anagram', category: 'string', difficulty: 1, title: '같은 글자로 만든 태그인지',
      desc: '태그 `a` 와 `b` 가 **같은 글자들을 순서만 바꿔** 만든 것(애너그램)이면 true, 아니면 false 를 return 하세요.',
      constraints: ['1 ≤ `a`, `b` 의 길이 ≤ 100,000', '영어 소문자로만 이루어져 있어요.'],
      method: { name: 'solution', ret: 'boolean', params: [{ type: 'String', name: 'a' }, { type: 'String', name: 'b' }] },
      examples: [
        { args: ['listen', 'silent'], expected: true },
        { args: ['rat', 'car'], expected: false },
      ],
      tests: [['a', 'a'], ['a', 'aa'], ['ab', 'ba'], (R) => { const s = R.str(50, 'abc'); return [s, R.shuffle(s.split('')).join('')]; }, (R) => [R.str(50, 'ab'), R.str(50, 'ab')]],
      big: [{ label: '길이 100,000', gen: (R) => { const s = R.str(100000, LOWER); return [s, R.shuffle(s.split('')).join('')]; } }],
      ref: (a, b) => { if (a.length !== b.length) return false; const c = new Array(26).fill(0); for (const ch of a) c[ch.charCodeAt(0) - 97]++; for (const ch of b) if (--c[ch.charCodeAt(0) - 97] < 0) return false; return true; },
      hints: [
        '길이가 다르면 바로 false 예요.',
        '`int[26]` 에 a 의 글자는 +1, b 의 글자는 −1 하고, 모두 0 이면 애너그램이에요.',
      ],
      concept: '글자 개수 세기(카운팅)는 정렬(O(n log n)) 없이 O(n) 에 비교해요. 글자 종류가 적을 때 특히 빨라요.',
      solution: String.raw`class Solution {
    public boolean solution(String a, String b) {
        if (a.length() != b.length()) return false;
        int[] count = new int[26];
        for (int i = 0; i < a.length(); i++) {
            count[a.charAt(i) - 'a']++;
            count[b.charAt(i) - 'a']--;
        }
        for (int c : count) if (c != 0) return false;
        return true;
    }
}
`,
      explain: '글자별 개수를 더하고 빼서 모두 0 인지 봐요. O(n).',
    },
    {
      id: 'str-border', category: 'string', difficulty: 3, title: '앞과 뒤가 같은 가장 긴 부분',
      desc: '문자열 `s` 의 **접두사(앞부분)이면서 접미사(뒷부분)**인 부분 문자열 중 가장 긴 것의 길이를 return 하세요. 단, `s` 전체는 빼요. 예: `abcab` 이면 `ab` 로 2 예요.',
      constraints: ['1 ≤ `s` 의 길이 ≤ 500,000', '`s` 는 영어 소문자로만 이루어져 있어요.'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'String', name: 's' }] },
      examples: [
        { args: ['abcab'], expected: 2 },
        { args: ['aaaa'], expected: 3 },
      ],
      tests: [['a'], ['ab'], ['abab'], ['abcd'], (R) => [R.str(30, 'ab')], (R) => { const p = R.str(50, 'ab'); return [p + R.str(100, 'ab') + p]; }],
      big: [
        { label: "'a' × 500,000", gen: () => ['a'.repeat(500000)] },
        { label: "'a' × 499,999 + 'b'", gen: () => ['a'.repeat(499999) + 'b'] },
      ],
      ref: (s) => { const n = s.length; const f = new Int32Array(n); for (let i = 1, k = 0; i < n; i++) { while (k > 0 && s[i] !== s[k]) k = f[k - 1]; if (s[i] === s[k]) k++; f[i] = k; } return f[n - 1]; },
      hints: [
        '길이 L 마다 앞 L 글자와 뒤 L 글자를 비교하면 O(n²) 이에요.',
        'KMP 의 실패 함수 `fail[i]` = "s[0..i] 의 접두사이면서 접미사인 가장 긴 길이". 답은 `fail[n-1]` 이에요.',
      ],
      concept: '실패 함수(prefix function)는 KMP 의 핵심이자, 문자열의 반복 구조를 O(n) 에 알려 줘요.',
      solution: String.raw`class Solution {
    public int solution(String s) {
        int n = s.length();
        int[] fail = new int[n];
        for (int i = 1, k = 0; i < n; i++) {
            while (k > 0 && s.charAt(i) != s.charAt(k)) k = fail[k - 1];
            if (s.charAt(i) == s.charAt(k)) k++;
            fail[i] = k;
        }
        return fail[n - 1];
    }
}
`,
      explain: 'KMP 실패 함수를 만들면 마지막 값이 답이에요. O(n).',
    },
    {
      id: 'bit-max-xor', category: 'bit', difficulty: 5, title: '가장 다른 두 해시 (최대 XOR)',
      desc: '정수 해시값 `nums` 중 두 개를 골라 XOR 한 값이 **가장 큰** 값을 return 하세요.',
      constraints: ['2 ≤ `nums` 의 길이 ≤ 100,000', '0 ≤ `nums[i]` < 2³⁰'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'int[]', name: 'nums' }] },
      examples: [
        { args: [[3, 10, 5, 25, 2, 8]], expected: 28 },
        { args: [[0, 0]], expected: 0 },
      ],
      tests: [[[1, 2]], [[7, 7, 7]], (R) => [R.arr(30, 0, 1000)], (R) => [R.arr(3000, 0, (1 << 30) - 1)]],
      big: [{ label: 'n = 100,000', gen: (R) => [R.arr(100000, 0, (1 << 30) - 1)] }],
      ref: (nums) => {
        const B = 30, cap = nums.length * (B + 1) + 2; const ch = new Int32Array(cap * 2).fill(-1); let cnt = 1;
        const ins = (x) => { let node = 0; for (let b = B - 1; b >= 0; b--) { const bit = (x >> b) & 1; if (ch[node * 2 + bit] === -1) ch[node * 2 + bit] = cnt++; node = ch[node * 2 + bit]; } };
        const best = (x) => { let node = 0, r = 0; for (let b = B - 1; b >= 0; b--) { const want = 1 - ((x >> b) & 1); if (ch[node * 2 + want] !== -1) { r |= 1 << b; node = ch[node * 2 + want]; } else node = ch[node * 2 + (1 - want)]; } return r; };
        ins(nums[0]); let ans = 0; for (let i = 1; i < nums.length; i++) { ans = Math.max(ans, best(nums[i])); ins(nums[i]); }
        return ans;
      },
      hints: [
        '모든 쌍을 보면 O(n²) = 50억 번이라 느려요.',
        'XOR 은 높은 비트부터 다를수록 커져요. 수들을 높은 비트부터 이진 트라이(0/1 두 갈래 트리)에 넣어 두세요.',
        '수 x 에 대해 트라이를 내려가면서 매 비트마다 **x 와 반대인 갈래**가 있으면 그쪽으로 가요 (그 비트가 1 이 돼요). 수 하나에 O(30).',
      ],
      concept: '이진 트라이는 "XOR 이 최대/최소인 짝" 문제의 표준 도구예요. 높은 비트의 결정이 낮은 비트 전부보다 크다는 그리디가 핵심이에요.',
      solution: String.raw`class Solution {
    int[][] child;
    int count = 1;

    public int solution(int[] nums) {
        child = new int[nums.length * 31 + 2][2];
        insert(nums[0]);
        int best = 0;
        for (int i = 1; i < nums.length; i++) {
            best = Math.max(best, query(nums[i]));
            insert(nums[i]);
        }
        return best;
    }

    void insert(int x) {
        int node = 0;
        for (int b = 29; b >= 0; b--) {
            int bit = (x >> b) & 1;
            if (child[node][bit] == 0) child[node][bit] = count++;
            node = child[node][bit];
        }
    }

    int query(int x) {
        int node = 0, r = 0;
        for (int b = 29; b >= 0; b--) {
            int want = 1 - ((x >> b) & 1);
            if (child[node][want] != 0) { r |= 1 << b; node = child[node][want]; }
            else node = child[node][1 - want];
        }
        return r;
    }
}
`,
      explain: '이진 트라이에서 매 비트 반대 갈래를 고르며 최대 XOR 을 찾아요. O(n × 30).',
    },
    {
      id: 'graph-bipartite', category: 'graph', difficulty: 3, title: '두 팀으로 나눌 수 있을까 (이분 그래프)',
      desc: '직원 `n` 명(0 ~ n−1)과 서로 **같은 팀이면 안 되는** 쌍 `conflicts[i] = [a, b]` 가 있어요. 모든 직원을 두 팀으로 나눠 충돌 쌍이 항상 다른 팀에 있게 할 수 있으면 true, 아니면 false 를 return 하세요.',
      constraints: ['1 ≤ `n` ≤ 200,000', '0 ≤ `conflicts` 의 길이 ≤ 200,000', 'a ≠ b'],
      method: { name: 'solution', ret: 'boolean', params: [{ type: 'int', name: 'n' }, { type: 'int[][]', name: 'conflicts' }] },
      examples: [
        { args: [4, [[0, 1], [1, 2], [2, 3], [3, 0]]], expected: true },
        { args: [3, [[0, 1], [1, 2], [2, 0]]], expected: false },
      ],
      tests: [[1, []], [2, [[0, 1]]], (R) => bipartiteCase(R, 10, 12, true), (R) => bipartiteCase(R, 10, 12, false), (R) => bipartiteCase(R, 2000, 3000, R.next() < 0.5)],
      big: [
        { label: 'n = 200,000 (나눌 수 있음)', gen: (R) => bipartiteCase(R, 200000, 200000, true) },
        { label: 'n = 200,000 (나눌 수 없음)', gen: (R) => bipartiteCase(R, 200000, 200000, false) },
      ],
      ref: (n, edges) => {
        const head = new Int32Array(n).fill(-1), nxt = new Int32Array(edges.length * 2), to = new Int32Array(edges.length * 2); let e = 0;
        for (const [a, b] of edges) { to[e] = b; nxt[e] = head[a]; head[a] = e++; to[e] = a; nxt[e] = head[b]; head[b] = e++; }
        const color = new Int8Array(n).fill(-1), q = new Int32Array(n);
        for (let s = 0; s < n; s++) {
          if (color[s] !== -1) continue; color[s] = 0; let h = 0, t = 0; q[t++] = s;
          while (h < t) { const u = q[h++]; for (let k = head[u]; k !== -1; k = nxt[k]) { const v = to[k]; if (color[v] === -1) { color[v] = 1 - color[u]; q[t++] = v; } else if (color[v] === color[u]) return false; } }
        }
        return true;
      },
      hints: [
        '한 명을 A 팀에 넣으면, 충돌하는 사람은 모두 B 팀이어야 해요. BFS 로 번갈아 색칠해 보세요.',
        '이웃이 이미 **같은 색**이면 나눌 수 없어요. 연결되지 않은 무리가 여러 개일 수 있으니, 아직 색칠 안 된 사람마다 BFS 를 새로 시작해요.',
      ],
      concept: '이분 그래프 판별 = 두 색으로 칠하기. "홀수 길이 순환이 있으면 불가능"과 같은 말이에요. BFS/DFS 한 번 O(n + m).',
      solution: String.raw`import java.util.*;

class Solution {
    public boolean solution(int n, int[][] conflicts) {
        List<Integer>[] g = new List[n];
        for (int i = 0; i < n; i++) g[i] = new ArrayList<>();
        for (int[] c : conflicts) { g[c[0]].add(c[1]); g[c[1]].add(c[0]); }
        int[] color = new int[n];
        Arrays.fill(color, -1);
        ArrayDeque<Integer> queue = new ArrayDeque<>();
        for (int s = 0; s < n; s++) {
            if (color[s] != -1) continue;
            color[s] = 0;
            queue.add(s);
            while (!queue.isEmpty()) {
                int u = queue.poll();
                for (int v : g[u]) {
                    if (color[v] == -1) { color[v] = 1 - color[u]; queue.add(v); }
                    else if (color[v] == color[u]) return false;
                }
            }
        }
        return true;
    }
}
`,
      explain: '연결 요소마다 BFS 로 두 색을 번갈아 칠하고, 같은 색 이웃이 나오면 false. O(n + m).',
    },
    {
      id: 'graph-spread', category: 'graph', difficulty: 3, title: '패치가 모든 서버에 퍼지는 시간',
      desc: '서버실 격자 `grid` 에서 2 는 이미 패치된 서버, 1 은 아직 패치 안 된 서버, 0 은 빈칸이에요. 매분 패치된 서버의 **상하좌우** 서버가 동시에 패치돼요. 모든 서버가 패치될 때까지 걸리는 분을 return 하세요. 끝까지 패치되지 않는 서버가 있으면 -1, 처음부터 패치할 서버가 없으면 0 이에요.',
      constraints: ['1 ≤ 행·열 개수 ≤ 500', '`grid[i][j]` 는 0, 1, 2'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'int[][]', name: 'grid' }] },
      examples: [
        { args: [[[2, 1, 1], [1, 1, 0], [0, 1, 1]]], expected: 4 },
        { args: [[[2, 1, 1], [0, 1, 1], [1, 0, 1]]], expected: -1 },
      ],
      tests: [[[[0]]], [[[1]]], [[[2, 2]]], (R) => [range(6).map(() => R.arr(7, 0, 2))], (R) => [range(50).map(() => range(60).map(() => R.pick([0, 1, 1, 1, 2])))]],
      big: [
        { label: '500 × 500 (한 곳에서 시작)', gen: () => { const g = range(500).map(() => new Array(500).fill(1)); g[0][0] = 2; return [g]; } },
        { label: '500 × 500 무작위', gen: (R) => [range(500).map(() => range(500).map(() => (R.next() < 0.001 ? 2 : R.next() < 0.1 ? 0 : 1)))] },
      ],
      ref: (g) => {
        const n = g.length, m = g[0].length; const t = g.map((r) => r.map(() => -1)); const q = []; let fresh = 0;
        for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { if (g[i][j] === 2) { t[i][j] = 0; q.push(i * m + j); } else if (g[i][j] === 1) fresh++; }
        let h = 0, best = 0; const dr = [1, -1, 0, 0], dc = [0, 0, 1, -1];
        while (h < q.length) { const k = q[h++], r = (k / m) | 0, c = k % m; for (let d = 0; d < 4; d++) { const nr = r + dr[d], nc = c + dc[d]; if (nr >= 0 && nr < n && nc >= 0 && nc < m && g[nr][nc] === 1 && t[nr][nc] < 0) { t[nr][nc] = t[r][c] + 1; best = Math.max(best, t[nr][nc]); fresh--; q.push(nr * m + nc); } } }
        return fresh > 0 ? -1 : best;
      },
      hints: [
        '패치된 서버마다 따로 BFS 를 하면 느리고 시간 계산도 꼬여요.',
        '처음 패치된 서버를 **모두 큐에 넣고 시작**하는 BFS(다중 시작점 BFS)를 하면, 각 칸에 처음 닿는 시간이 곧 패치되는 시간이에요.',
        '끝나고 아직 패치 안 된 서버(1)가 남아 있으면 -1 이에요.',
      ],
      concept: '다중 시작점 BFS: 시작점이 여러 개여도 큐에 함께 넣으면 "가장 가까운 시작점까지의 거리"를 한 번에 구해요. O(행 × 열).',
      solution: String.raw`import java.util.*;

class Solution {
    public int solution(int[][] grid) {
        int n = grid.length, m = grid[0].length, fresh = 0, best = 0;
        int[][] time = new int[n][m];
        ArrayDeque<int[]> queue = new ArrayDeque<>();
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < m; j++) {
                if (grid[i][j] == 2) queue.add(new int[] {i, j});
                else if (grid[i][j] == 1) { fresh++; time[i][j] = -1; }
            }
        }
        int[] dr = {1, -1, 0, 0}, dc = {0, 0, 1, -1};
        while (!queue.isEmpty()) {
            int[] cur = queue.poll();
            for (int d = 0; d < 4; d++) {
                int r = cur[0] + dr[d], c = cur[1] + dc[d];
                if (r < 0 || r >= n || c < 0 || c >= m || grid[r][c] != 1 || time[r][c] >= 0) continue;
                time[r][c] = time[cur[0]][cur[1]] + 1;
                best = Math.max(best, time[r][c]);
                fresh--;
                queue.add(new int[] {r, c});
            }
        }
        return fresh > 0 ? -1 : best;
    }
}
`,
      explain: '패치된 서버를 모두 시작점으로 한 BFS 로 칸마다 도달 시간을 구해요. O(nm).',
    },
    {
      id: 'tree-subtree-sum', category: 'tree', difficulty: 3, title: '팀별 예산 합계 (서브트리 합)',
      desc: '조직도 `parent`(대표는 -1, 상사 번호가 부하보다 클 수도 있어요)와 직원별 예산 `budget` 이 있어요. 각 직원마다 **자기와 모든 부하(부하의 부하 포함)의 예산 합**을 구해 담은 배열을 return 하세요.',
      constraints: ['1 ≤ 직원 수 ≤ 200,000', '0 ≤ `budget[i]` ≤ 1,000,000,000'],
      method: { name: 'solution', ret: 'long[]', params: [{ type: 'int[]', name: 'parent' }, { type: 'int[]', name: 'budget' }] },
      examples: [
        { args: [[-1, 0, 0, 1], [5, 3, 2, 4]], expected: [14, 7, 2, 4] },
        { args: [[-1], [9]], expected: [9] },
      ],
      tests: [[[1, -1], [1, 2]], (R) => [randTree(R, 10), R.arr(10, 0, 100)], (R) => { const p = randTree(R, 2000, true); return [p, R.arr(2000, 0, 1000000000)]; }],
      big: [
        { label: '한 줄로 이어진 200,000명', gen: (R) => [randTree(R, 200000, true), R.arr(200000, 0, 1000000000)] },
        { label: '무작위 200,000명', gen: (R) => [randTree(R, 200000), R.arr(200000, 0, 1000000000)] },
      ],
      ref: (p, b) => {
        const n = p.length; const head = new Int32Array(n).fill(-1), nxt = new Int32Array(n); let root = 0;
        for (let i = 0; i < n; i++) { if (p[i] < 0) root = i; else { nxt[i] = head[p[i]]; head[p[i]] = i; } }
        const order = new Int32Array(n); let h = 0, t = 0; order[t++] = root;
        while (h < t) { const u = order[h++]; for (let v = head[u]; v !== -1; v = nxt[v]) order[t++] = v; }
        const sum = b.slice(); for (let i = n - 1; i > 0; i--) { const u = order[i]; sum[p[u]] += sum[u]; }
        return sum;
      },
      hints: [
        '직원마다 부하를 모두 찾아 더하면 O(n²) 이에요. 재귀 DFS 는 한 줄짜리 조직도에서 스택이 넘칠 수 있어요.',
        'BFS 로 대표부터 방문 순서를 구한 뒤, **그 순서를 거꾸로** 훑으며 내 합을 상사 합에 더해요. 거꾸로 보면 부하가 항상 상사보다 먼저 끝나요.',
        '합은 int 를 넘을 수 있어요 (`long[]`).',
      ],
      concept: '"BFS 순서의 역순 = 자식이 부모보다 먼저"라는 성질로, 재귀 없이 서브트리 값을 모아요 (후위 순회 대신).',
      solution: String.raw`import java.util.*;

class Solution {
    public long[] solution(int[] parent, int[] budget) {
        int n = parent.length, root = 0;
        int[] head = new int[n], next = new int[n];
        Arrays.fill(head, -1);
        for (int i = 0; i < n; i++) {
            if (parent[i] < 0) root = i;
            else { next[i] = head[parent[i]]; head[parent[i]] = i; }
        }
        int[] order = new int[n];
        int h = 0, t = 0;
        order[t++] = root;
        while (h < t) {
            int u = order[h++];
            for (int v = head[u]; v != -1; v = next[v]) order[t++] = v;
        }
        long[] sum = new long[n];
        for (int i = 0; i < n; i++) sum[i] = budget[i];
        for (int i = n - 1; i > 0; i--) sum[parent[order[i]]] += sum[order[i]];
        return sum;
    }
}
`,
      explain: 'BFS 순서를 거꾸로 훑으며 자식의 합을 부모에 더해요. O(n).',
    },
    {
      id: 'tree-diameter', category: 'tree', difficulty: 4, title: '가장 먼 두 지점 (트리의 지름)',
      desc: '지점 `n` 개가 도로 `roads[i] = [a, b, 길이]` 로 이어진 트리(순환 없이 모두 연결)예요. **가장 멀리 떨어진 두 지점 사이의 거리**를 return 하세요.',
      constraints: ['1 ≤ `n` ≤ 200,000', '`roads` 의 길이 = n − 1', '1 ≤ 길이 ≤ 1,000,000'],
      method: { name: 'solution', ret: 'long', params: [{ type: 'int', name: 'n' }, { type: 'int[][]', name: 'roads' }] },
      examples: [
        { args: [5, [[0, 1, 3], [1, 2, 4], [1, 3, 2], [3, 4, 6]]], expected: 12 },
        { args: [1, []], expected: 0 },
      ],
      tests: [[2, [[0, 1, 7]]], (R) => weightedTree(R, 10), (R) => weightedTree(R, 2000)],
      big: [
        { label: 'n = 200,000 (한 줄)', gen: (R) => weightedTree(R, 200000, true) },
        { label: 'n = 200,000', gen: (R) => weightedTree(R, 200000) },
      ],
      ref: (n, roads) => {
        const head = new Int32Array(n).fill(-1), nxt = new Int32Array(2 * roads.length), to = new Int32Array(2 * roads.length), w = new Float64Array(2 * roads.length); let e = 0;
        for (const [a, b, c] of roads) { to[e] = b; w[e] = c; nxt[e] = head[a]; head[a] = e++; to[e] = a; w[e] = c; nxt[e] = head[b]; head[b] = e++; }
        const far = (s) => { const d = new Float64Array(n).fill(-1); const st = [s]; d[s] = 0; let bi = s; while (st.length) { const u = st.pop(); if (d[u] > d[bi]) bi = u; for (let k = head[u]; k !== -1; k = nxt[k]) if (d[to[k]] < 0) { d[to[k]] = d[u] + w[k]; st.push(to[k]); } } return [bi, d[bi]]; };
        const [a] = far(0); return far(a)[1];
      },
      hints: [
        '모든 지점에서 가장 먼 곳을 구하면 O(n²) 이에요.',
        '아무 지점에서 가장 먼 지점 A 를 찾고, A 에서 다시 가장 먼 지점까지의 거리가 지름이에요 (탐색 두 번).',
        '깊이가 200,000 이 될 수 있으니 재귀 대신 스택이나 큐로 거리를 구하고, 거리는 `long` 으로요.',
      ],
      concept: '"한 점에서 가장 먼 점은 지름의 한쪽 끝"이라는 트리 성질 덕분에 탐색 두 번(O(n))으로 지름을 구해요.',
      solution: String.raw`import java.util.*;

class Solution {
    int n;
    int[] head, next, to;
    long[] w;
    int found;

    public long solution(int n, int[][] roads) {
        this.n = n;
        head = new int[n];
        Arrays.fill(head, -1);
        next = new int[2 * roads.length];
        to = new int[2 * roads.length];
        w = new long[2 * roads.length];
        int e = 0;
        for (int[] r : roads) {
            to[e] = r[1]; w[e] = r[2]; next[e] = head[r[0]]; head[r[0]] = e++;
            to[e] = r[0]; w[e] = r[2]; next[e] = head[r[1]]; head[r[1]] = e++;
        }
        farthest(0);
        return farthest(found);
    }

    long farthest(int s) { // s 에서 가장 먼 거리 (그 지점은 found)
        long[] dist = new long[n];
        Arrays.fill(dist, -1);
        int[] stack = new int[n];
        int top = 0;
        stack[top++] = s;
        dist[s] = 0;
        found = s;
        while (top > 0) {
            int u = stack[--top];
            if (dist[u] > dist[found]) found = u;
            for (int k = head[u]; k != -1; k = next[k]) {
                if (dist[to[k]] < 0) { dist[to[k]] = dist[u] + w[k]; stack[top++] = to[k]; }
            }
        }
        return dist[found];
    }
}
`,
      explain: '아무 점에서 가장 먼 점 A, A 에서 가장 먼 거리 = 지름. 반복문 탐색 두 번, O(n).',
    },
    {
      id: 'dsu-equations', category: 'dsu', difficulty: 2, title: '설정 변수 등식 검사',
      desc: '설정 변수(영어 소문자 한 글자) 사이의 조건 `equations` 가 `"a==b"` 또는 `"a!=b"` 꼴로 주어져요. 모든 조건을 동시에 만족하도록 변수에 값을 줄 수 있으면 true, 아니면 false 를 return 하세요.',
      constraints: ['1 ≤ `equations` 의 길이 ≤ 10,000', '각 조건은 정확히 4글자 (`x==y` 또는 `x!=y`)'],
      method: { name: 'solution', ret: 'boolean', params: [{ type: 'String[]', name: 'equations' }] },
      examples: [
        { args: [['a==b', 'b!=a']], expected: false },
        { args: [['a==b', 'b==c', 'a!=d']], expected: true },
      ],
      tests: [[['a!=a']], [['a==a']], [['a==b', 'b==c', 'c!=a']], (R) => [range(10).map(() => R.pick(['a', 'b', 'c', 'd', 'e']) + R.pick(['==', '==', '!=']) + R.pick(['a', 'b', 'c', 'd', 'e']))], (R) => [range(500).map(() => R.str(1, LOWER) + R.pick(['==', '==', '==', '!=']) + R.str(1, LOWER))]],
      ref: (eqs) => {
        const p = range(26); const f = (x) => { while (p[x] !== x) x = p[x] = p[p[x]]; return x; };
        for (const e of eqs) if (e[1] === '=') p[f(e.charCodeAt(0) - 97)] = f(e.charCodeAt(3) - 97);
        return eqs.every((e) => e[1] === '=' || f(e.charCodeAt(0) - 97) !== f(e.charCodeAt(3) - 97));
      },
      hints: [
        '먼저 `==` 조건만으로 같은 값이어야 하는 변수들을 유니온 파인드로 묶어요.',
        '그다음 `!=` 조건의 두 변수가 같은 그룹이면 모순이에요. (`a!=a` 도 모순!)',
      ],
      concept: '"같다" 관계를 먼저 모두 합친 뒤 "다르다" 관계를 검사하는 2단계 처리가 핵심이에요. 순서를 섞으면 틀려요.',
      solution: String.raw`class Solution {
    int[] parent = new int[26];

    public boolean solution(String[] equations) {
        for (int i = 0; i < 26; i++) parent[i] = i;
        for (String e : equations)
            if (e.charAt(1) == '=') parent[find(e.charAt(0) - 'a')] = find(e.charAt(3) - 'a');
        for (String e : equations)
            if (e.charAt(1) == '!' && find(e.charAt(0) - 'a') == find(e.charAt(3) - 'a')) return false;
        return true;
    }

    int find(int x) {
        while (parent[x] != x) x = parent[x] = parent[parent[x]];
        return x;
    }
}
`,
      explain: '== 로 먼저 묶고, != 의 두 변수가 같은 그룹인지 확인해요.',
    },
    {
      id: 'dsu-islands-online', category: 'dsu', difficulty: 4, title: '새 서버를 놓을 때마다 클러스터 수',
      desc: '`rows × cols` 빈 격자에 서버를 `adds[i] = [r, c]` 순서대로 하나씩 놓아요 (이미 서버가 있는 칸이면 아무 일도 없어요). **상하좌우로 이어진 서버들**이 한 클러스터예요. 서버를 놓을 때마다 그 직후의 클러스터 수를 담은 배열을 return 하세요.',
      constraints: ['1 ≤ `rows`, `cols` ≤ 1,000', '1 ≤ `adds` 의 길이 ≤ 200,000'],
      method: { name: 'solution', ret: 'int[]', params: [{ type: 'int', name: 'rows' }, { type: 'int', name: 'cols' }, { type: 'int[][]', name: 'adds' }] },
      examples: [
        { args: [3, 3, [[0, 0], [0, 1], [1, 2], [2, 1], [1, 1]]], expected: [1, 1, 2, 3, 1] },
        { args: [1, 1, [[0, 0], [0, 0]]], expected: [1, 1] },
      ],
      tests: [(R) => islandsCase(R, 4, 5, 15), (R) => islandsCase(R, 30, 30, 600)],
      big: [{ label: '1,000 × 1,000 · 200,000번', gen: (R) => islandsCase(R, 1000, 1000, 200000) }],
      ref: (rows, cols, adds) => {
        const N = rows * cols; const par = new Int32Array(N).fill(-1); let cnt = 0;
        const f = (x) => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
        return adds.map(([r, c]) => {
          const id = r * cols + c; if (par[id] !== -1) return cnt;
          par[id] = id; cnt++;
          for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nr = r + dr, nc = c + dc; if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue; const nid = nr * cols + nc; if (par[nid] === -1) continue; const a = f(id), b = f(nid); if (a !== b) { par[a] = b; cnt--; } }
          return cnt;
        });
      },
      hints: [
        '놓을 때마다 BFS 로 클러스터를 다시 세면 O(칸 수) × 200,000 이에요.',
        '칸 번호 `r * cols + c` 로 유니온 파인드를 만들어요. 새 서버를 놓으면 클러스터 +1, 이웃 서버와 다른 그룹이면 합칠 때마다 −1.',
      ],
      concept: '격자가 점점 채워지는 "온라인 섬 개수" 문제는 유니온 파인드로 칸 하나 추가를 거의 O(1) 에 처리해요.',
      solution: String.raw`class Solution {
    int[] parent;

    public int[] solution(int rows, int cols, int[][] adds) {
        parent = new int[rows * cols];
        java.util.Arrays.fill(parent, -1);
        int[] answer = new int[adds.length];
        int[] dr = {1, -1, 0, 0}, dc = {0, 0, 1, -1};
        int count = 0;
        for (int i = 0; i < adds.length; i++) {
            int r = adds[i][0], c = adds[i][1], id = r * cols + c;
            if (parent[id] == -1) {
                parent[id] = id;
                count++;
                for (int d = 0; d < 4; d++) {
                    int nr = r + dr[d], nc = c + dc[d];
                    if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
                    int nid = nr * cols + nc;
                    if (parent[nid] == -1) continue;
                    int a = find(id), b = find(nid);
                    if (a != b) { parent[a] = b; count--; }
                }
            }
            answer[i] = count;
        }
        return answer;
    }

    int find(int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    }
}
`,
      explain: '새 칸은 +1, 이웃과 합칠 때마다 −1. 유니온 파인드로 거의 O(1) 씩.',
    },
    {
      id: 'dp-grid-paths', category: 'dp', difficulty: 2, title: '장애물을 피해 가는 경로 수',
      desc: '격자 `grid` 에서 1 은 막힌 칸, 0 은 지나갈 수 있는 칸이에요. 왼쪽 위에서 오른쪽 아래까지 **오른쪽 또는 아래로만** 움직이는 경로의 수를 1,000,000,007 로 나눈 나머지를 return 하세요. 시작이나 끝이 막혀 있으면 0 이에요.',
      constraints: ['1 ≤ 행·열 개수 ≤ 500'],
      method: { name: 'solution', ret: 'int', params: [{ type: 'int[][]', name: 'grid' }] },
      examples: [
        { args: [[[0, 0, 0], [0, 1, 0], [0, 0, 0]]], expected: 2 },
        { args: [[[0, 1], [0, 0]]], expected: 1 },
      ],
      tests: [[[[0]]], [[[1]]], [[[0, 0], [0, 1]]], (R) => [range(6).map(() => range(7).map(() => (R.next() < 0.2 ? 1 : 0)))], (R) => [range(80).map(() => range(90).map(() => (R.next() < 0.05 ? 1 : 0)))]],
      big: [{ label: '500 × 500', gen: (R) => [range(500).map(() => range(500).map(() => (R.next() < 0.02 ? 1 : 0)))] }],
      ref: (g) => {
        const M = 1000000007, n = g.length, m = g[0].length; const d = new Array(m).fill(0); d[0] = g[0][0] ? 0 : 1;
        for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { if (g[i][j]) { d[j] = 0; continue; } if (j > 0) d[j] = (d[j] + d[j - 1]) % M; }
        return d[m - 1];
      },
      hints: [
        '모든 경로를 직접 세면 경로 수가 기하급수로 많아요.',
        '`dp[i][j]` = (i, j) 에 오는 경로 수 = 위에서 오는 수 + 왼쪽에서 오는 수. 막힌 칸은 0.',
        '더할 때마다 `% 1_000_000_007` 을 해요. 한 줄 배열 하나로도 풀 수 있어요.',
      ],
      concept: '격자 경로 DP 는 "마지막 한 걸음이 어디서 왔나"로 점화식을 세우는 연습이에요. O(nm).',
      solution: String.raw`class Solution {
    public int solution(int[][] grid) {
        final int MOD = 1_000_000_007;
        int n = grid.length, m = grid[0].length;
        int[] dp = new int[m];
        dp[0] = grid[0][0] == 1 ? 0 : 1;
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < m; j++) {
                if (grid[i][j] == 1) { dp[j] = 0; continue; }
                if (j > 0) dp[j] = (dp[j] + dp[j - 1]) % MOD;
            }
        }
        return dp[m - 1];
    }
}
`,
      explain: '위(이전 줄 값)와 왼쪽 값을 더하는 DP 를 한 줄 배열로 해요. O(nm).',
    },
    {
      id: 'adv-kth-largest', category: 'adv', difficulty: 3, title: '실시간 k번째로 큰 응답 시간',
      desc: '응답 시간이 `times` 순서대로 하나씩 들어와요. 하나 들어올 때마다 **지금까지 들어온 값 중 k번째로 큰 값**을 구해 담은 배열을 return 하세요. 아직 k개가 안 됐으면 -1 이에요.',
      constraints: ['1 ≤ `k` ≤ 200,000', '1 ≤ `times` 의 길이 ≤ 200,000', '0 ≤ `times[i]` ≤ 1,000,000,000'],
      method: { name: 'solution', ret: 'int[]', params: [{ type: 'int', name: 'k' }, { type: 'int[]', name: 'times' }] },
      examples: [
        { args: [3, [4, 5, 8, 2, 3, 5, 10]], expected: [-1, -1, 4, 4, 4, 5, 5] },
        { args: [1, [3, 1, 4]], expected: [3, 3, 4] },
      ],
      tests: [[2, [5]], (R) => [R.int(1, 5), R.arr(20, 0, 30)], (R) => [R.int(1, 200), R.arr(2000, 0, 1000000)]],
      big: [{ label: 'k = 100,000 · 200,000개', gen: (R) => [100000, R.arr(200000, 0, 1000000000)] }],
      ref: (k, times) => { const h = new MinHeap(); return times.map((t) => { if (h.size < k) h.push(t); else if (t > h.a[0]) { h.pop(); h.push(t); } return h.size < k ? -1 : h.a[0]; }); },
      hints: [
        '매번 정렬하면 O(n² log n) 이에요.',
        '크기 k 의 **최소 힙**을 유지하세요: 힙에는 "지금까지 큰 값 k 개"만 두고, 힙의 맨 위(가장 작은 값)가 k번째로 큰 값이에요.',
        '새 값이 힙의 맨 위보다 크면 맨 위를 빼고 새 값을 넣어요. `PriorityQueue<Integer>` 는 기본이 최소 힙이에요.',
      ],
      concept: '"상위 k 개"는 크기 k 의 최소 힙으로 유지해요. 값마다 O(log k), 메모리 O(k).',
      solution: String.raw`import java.util.*;

class Solution {
    public int[] solution(int k, int[] times) {
        PriorityQueue<Integer> heap = new PriorityQueue<>();
        int[] answer = new int[times.length];
        for (int i = 0; i < times.length; i++) {
            if (heap.size() < k) heap.add(times[i]);
            else if (times[i] > heap.peek()) { heap.poll(); heap.add(times[i]); }
            answer[i] = heap.size() < k ? -1 : heap.peek();
        }
        return answer;
    }
}
`,
      explain: '크기 k 의 최소 힙에 큰 값 k 개만 유지하고, 맨 위를 읽어요. O(n log k).',
    },
    {
      id: 'rq-inversions', category: 'rangeq', difficulty: 4, title: '순위가 뒤바뀐 쌍 세기 (역순 쌍)',
      desc: '어제 순위대로 나열한 점수 `scores` 가 있어요. `i < j` 인데 `scores[i] > scores[j]` 인 쌍(역순 쌍)의 개수를 return 하세요.',
      constraints: ['1 ≤ `scores` 의 길이 ≤ 200,000', '-1,000,000,000 ≤ `scores[i]` ≤ 1,000,000,000'],
      method: { name: 'solution', ret: 'long', params: [{ type: 'int[]', name: 'scores' }] },
      examples: [
        { args: [[2, 4, 1, 3, 5]], expected: 3 },
        { args: [[5, 4, 3, 2, 1]], expected: 10 },
      ],
      tests: [[[1]], [[1, 1, 1]], [[3, 1, 2]], (R) => [R.arr(30, -10, 10)], (R) => [R.arr(3000, -1000000000, 1000000000)]],
      big: [
        { label: '내림차순 200,000개', gen: () => [range(200000).map((i) => 200000 - i)] },
        { label: '무작위 200,000개', gen: (R) => [R.arr(200000, -1000000000, 1000000000)] },
      ],
      ref: (a) => {
        let cnt = 0; const tmp = new Array(a.length); const b = a.slice();
        const sort = (lo, hi) => { if (hi - lo < 2) return; const mid = (lo + hi) >> 1; sort(lo, mid); sort(mid, hi); let i = lo, j = mid, k = lo; while (i < mid && j < hi) { if (b[i] <= b[j]) tmp[k++] = b[i++]; else { cnt += mid - i; tmp[k++] = b[j++]; } } while (i < mid) tmp[k++] = b[i++]; while (j < hi) tmp[k++] = b[j++]; for (let x = lo; x < hi; x++) b[x] = tmp[x]; };
        sort(0, b.length); return cnt;
      },
      hints: [
        '모든 쌍을 보면 O(n²) = 200억 번이에요.',
        '방법 1 (병합 정렬): 두 반쪽을 합칠 때 오른쪽 값이 먼저 내려가면, 왼쪽에 남은 개수만큼이 그 값과의 역순 쌍이에요.',
        '방법 2 (펜윅 트리): 값을 좌표 압축하고 왼쪽부터 보면서 "지금까지 나온 값 중 나보다 큰 개수"를 펜윅 트리로 세요. 답은 `long`.',
      ],
      concept: '역순 쌍은 "정렬이 얼마나 안 됐나"의 척도예요. 병합 정렬이나 펜윅 트리로 O(n log n) 에 세요.',
      solution: String.raw`class Solution {
    int[] tmp;
    long count = 0;

    public long solution(int[] scores) {
        int[] a = scores.clone();
        tmp = new int[a.length];
        sort(a, 0, a.length);
        return count;
    }

    void sort(int[] a, int lo, int hi) {
        if (hi - lo < 2) return;
        int mid = (lo + hi) >>> 1;
        sort(a, lo, mid);
        sort(a, mid, hi);
        int i = lo, j = mid, k = lo;
        while (i < mid && j < hi) {
            if (a[i] <= a[j]) tmp[k++] = a[i++];
            else { count += mid - i; tmp[k++] = a[j++]; }
        }
        while (i < mid) tmp[k++] = a[i++];
        while (j < hi) tmp[k++] = a[j++];
        System.arraycopy(tmp, lo, a, lo, hi - lo);
    }
}
`,
      explain: '병합 정렬에서 오른쪽 값이 먼저 내려갈 때 왼쪽에 남은 개수를 더해요. O(n log n).',
    },
    {
      id: 'rq-sparse-min', category: 'rangeq', difficulty: 4, title: '구간 최저가 빠르게 조회 (희소 테이블)',
      desc: '바뀌지 않는 날짜별 가격 `prices` 가 있어요. 질문 `queries[i] = [l, r]` 마다 l 번부터 r 번까지(포함) 가장 낮은 가격을 구해 담은 배열을 return 하세요.',
      constraints: ['1 ≤ `prices` 의 길이 ≤ 200,000', '1 ≤ `queries` 의 길이 ≤ 200,000', '0 ≤ l ≤ r < 길이', '1 ≤ 가격 ≤ 1,000,000,000'],
      method: { name: 'solution', ret: 'int[]', params: [{ type: 'int[]', name: 'prices' }, { type: 'int[][]', name: 'queries' }] },
      examples: [
        { args: [[5, 2, 8, 6, 3, 7], [[0, 2], [2, 4], [3, 3], [0, 5]]], expected: [2, 3, 6, 2] },
        { args: [[4], [[0, 0]]], expected: [4] },
      ],
      tests: [(R) => staticRangeQueries(R, 10, 20), (R) => staticRangeQueries(R, 2000, 2000)],
      big: [{ label: 'n = 200,000 · 질문 200,000개 (넓은 구간)', gen: (R) => staticRangeQueries(R, 200000, 200000, true) }],
      ref: (p, qs) => {
        const n = p.length; const lg = new Int32Array(n + 1); for (let i = 2; i <= n; i++) lg[i] = lg[i >> 1] + 1;
        const t = [Int32Array.from(p)];
        for (let k = 1; (1 << k) <= n; k++) { const prev = t[k - 1], cur = new Int32Array(n - (1 << k) + 1); for (let i = 0; i < cur.length; i++) cur[i] = Math.min(prev[i], prev[i + (1 << (k - 1))]); t.push(cur); }
        return qs.map(([l, r]) => { const k = lg[r - l + 1]; return Math.min(t[k][l], t[k][r - (1 << k) + 1]); });
      },
      hints: [
        '질문마다 구간을 훑으면 O(n × q) 예요.',
        '값이 바뀌지 않으면 희소 테이블이 좋아요: `t[k][i]` = i 부터 2ᵏ 칸의 최솟값. `t[k][i] = min(t[k-1][i], t[k-1][i + 2^(k-1)])`.',
        '[l, r] 은 길이 2ᵏ (k = ⌊log₂(r − l + 1)⌋) 짜리 두 구간 [l, l+2ᵏ) 와 (r−2ᵏ, r] 로 덮을 수 있어요. 겹쳐도 최솟값은 그대로라 질문당 O(1).',
      ],
      concept: '희소 테이블: O(n log n) 전처리로 "겹쳐도 되는 연산"(최솟값·최댓값·gcd)의 구간 질문을 O(1) 에 답해요. 값이 바뀌면 세그먼트 트리를 써요.',
      solution: String.raw`class Solution {
    public int[] solution(int[] prices, int[][] queries) {
        int n = prices.length;
        int[] log = new int[n + 1];
        for (int i = 2; i <= n; i++) log[i] = log[i / 2] + 1;
        int[][] t = new int[log[n] + 1][];
        t[0] = prices.clone();
        for (int k = 1; k <= log[n]; k++) {
            int len = n - (1 << k) + 1;
            t[k] = new int[len];
            for (int i = 0; i < len; i++) t[k][i] = Math.min(t[k - 1][i], t[k - 1][i + (1 << (k - 1))]);
        }
        int[] answer = new int[queries.length];
        for (int q = 0; q < queries.length; q++) {
            int l = queries[q][0], r = queries[q][1], k = log[r - l + 1];
            answer[q] = Math.min(t[k][l], t[k][r - (1 << k) + 1]);
        }
        return answer;
    }
}
`,
      explain: '2의 거듭제곱 길이 구간의 최솟값 표를 만들고, 두 구간으로 덮어 O(1) 에 답해요.',
    },
    {
      id: 'brute-permutations', category: 'brute', difficulty: 2, title: '배포 순서 모두 나열하기 (순열)',
      desc: '서비스 1 번부터 `n` 번까지를 배포하는 모든 순서(순열)를 **사전 순**으로 담은 2차원 배열을 return 하세요.',
      constraints: ['1 ≤ `n` ≤ 7'],
      method: { name: 'solution', ret: 'int[][]', params: [{ type: 'int', name: 'n' }] },
      examples: [
        { args: [3], expected: [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]] },
        { args: [1], expected: [[1]] },
      ],
      tests: [[2], [4], [5], [7]],
      ref: (n) => { const out = [], cur = [], used = new Array(n + 1).fill(false); const go = () => { if (cur.length === n) { out.push(cur.slice()); return; } for (let v = 1; v <= n; v++) { if (used[v]) continue; used[v] = true; cur.push(v); go(); cur.pop(); used[v] = false; } }; go(); return out; },
      hints: [
        '자리마다 아직 안 쓴 숫자를 **작은 것부터** 넣어 보는 재귀(백트래킹)를 하면 사전 순으로 나와요.',
        '`boolean[] used` 로 쓴 숫자를 표시하고, 재귀에서 돌아오면 표시를 지워요.',
      ],
      concept: '순열 생성은 백트래킹의 기본형이에요. 경우의 수가 n! 이라 n 이 작을 때만 가능해요 (7! = 5,040).',
      solution: String.raw`import java.util.*;

class Solution {
    int n;
    boolean[] used;
    int[] cur;
    List<int[]> out = new ArrayList<>();

    public int[][] solution(int n) {
        this.n = n;
        used = new boolean[n + 1];
        cur = new int[n];
        go(0);
        return out.toArray(new int[0][]);
    }

    void go(int depth) {
        if (depth == n) { out.add(cur.clone()); return; }
        for (int v = 1; v <= n; v++) {
            if (used[v]) continue;
            used[v] = true;
            cur[depth] = v;
            go(depth + 1);
            used[v] = false;
        }
    }
}
`,
      explain: '자리마다 안 쓴 숫자를 작은 것부터 넣는 백트래킹이에요. O(n × n!).',
    },
    {
      id: 'brute-word-search', category: 'brute', difficulty: 4, title: '키보드 격자에서 단어 찾기',
      desc: '글자 격자 `board`(각 문자열이 한 행)에서 `word` 를 만들 수 있으면 true, 아니면 false 를 return 하세요. 상하좌우로 인접한 칸을 따라가며 글자를 이어 붙이고, **같은 칸은 한 번만** 쓸 수 있어요.',
      constraints: ['1 ≤ 행·열 개수 ≤ 6', '1 ≤ `word` 의 길이 ≤ 15', '영어 소문자로만 이루어져 있어요.'],
      method: { name: 'solution', ret: 'boolean', params: [{ type: 'String[]', name: 'board' }, { type: 'String', name: 'word' }] },
      examples: [
        { args: [['abce', 'sfcs', 'adee'], 'abcced'], expected: true },
        { args: [['abce', 'sfcs', 'adee'], 'abcb'], expected: false },
      ],
      tests: [[['a'], 'a'], [['a'], 'aa'], [['ab', 'cd'], 'abdc'], (R) => [range(4).map(() => R.str(4, 'abc')), R.str(R.int(3, 8), 'abc')], (R) => [range(6).map(() => R.str(6, 'ab')), R.str(12, 'ab')]],
      big: [{ label: "6 × 6 모두 'a' · 단어 'a'×15+'b' (가지치기 연습)", gen: () => [range(6).map(() => 'a'.repeat(6)), 'a'.repeat(14) + 'b'] }],
      ref: (board, word) => {
        const n = board.length, m = board[0].length; const used = board.map(() => new Array(m).fill(false));
        const cnt = {}; for (const r of board) for (const ch of r) cnt[ch] = (cnt[ch] || 0) + 1;
        const need = {}; for (const ch of word) need[ch] = (need[ch] || 0) + 1;
        for (const ch in need) if ((cnt[ch] || 0) < need[ch]) return false;
        const go = (r, c, k) => { if (board[r][c] !== word[k]) return false; if (k === word.length - 1) return true; used[r][c] = true; for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nr = r + dr, nc = c + dc; if (nr >= 0 && nr < n && nc >= 0 && nc < m && !used[nr][nc] && go(nr, nc, k + 1)) { used[r][c] = false; return true; } } used[r][c] = false; return false; };
        for (let r = 0; r < n; r++) for (let c = 0; c < m; c++) if (go(r, c, 0)) return true;
        return false;
      },
      hints: [
        '모든 칸에서 시작해 DFS 로 다음 글자를 상하좌우에서 찾고, 쓴 칸은 표시했다가 돌아오며 지워요 (백트래킹).',
        '효율성 1번처럼 답이 없는데 경로가 엄청 많은 경우가 있어요. 시작 전에 "격자에 각 글자가 단어에 필요한 만큼 있나"를 세어 보면 바로 걸러져요.',
        '그 밖에도, 단어의 마지막 글자가 첫 글자보다 격자에 드물면 단어를 뒤집어서 찾는 방법도 있어요.',
      ],
      concept: '격자 백트래킹은 "방문 표시 → 재귀 → 표시 해제"가 기본이에요. 경우의 수가 폭발하는 입력은 가지치기(필요 조건 미리 검사)로 막아요.',
      solution: String.raw`class Solution {
    char[][] g;
    boolean[][] used;
    String word;
    int n, m;

    public boolean solution(String[] board, String word) {
        n = board.length;
        m = board[0].length();
        g = new char[n][];
        for (int i = 0; i < n; i++) g[i] = board[i].toCharArray();
        this.word = word;
        int[] have = new int[26], need = new int[26];
        for (char[] row : g) for (char ch : row) have[ch - 'a']++;
        for (char ch : word.toCharArray()) need[ch - 'a']++;
        for (int i = 0; i < 26; i++) if (need[i] > have[i]) return false; // 가지치기
        used = new boolean[n][m];
        for (int r = 0; r < n; r++)
            for (int c = 0; c < m; c++)
                if (dfs(r, c, 0)) return true;
        return false;
    }

    boolean dfs(int r, int c, int k) {
        if (g[r][c] != word.charAt(k)) return false;
        if (k == word.length() - 1) return true;
        used[r][c] = true;
        int[] dr = {1, -1, 0, 0}, dc = {0, 0, 1, -1};
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr >= 0 && nr < n && nc >= 0 && nc < m && !used[nr][nc] && dfs(nr, nc, k + 1)) {
                used[r][c] = false;
                return true;
            }
        }
        used[r][c] = false;
        return false;
    }
}
`,
      explain: '글자 개수로 먼저 걸러 내고, 칸마다 방문 표시 백트래킹으로 단어를 따라가요.',
    },
  ];

  // 문제 순서 = 분류 순서 → 같은 분류 안에서는 난이도 낮은 것부터 (같으면 적힌 순서). 사이드바·"다음 문제"·허브 이어하기가 이 순서를 따라요
  const catOrder = Object.fromEntries(CATEGORIES.map((c, i) => [c.id, i]));
  PROBLEMS.forEach((p, i) => { p._i = i; });
  PROBLEMS.sort((a, b) => (catOrder[a.category] - catOrder[b.category]) || (a.difficulty - b.difficulty) || (a._i - b._i));
  PROBLEMS.forEach((p) => { delete p._i; });

  root.ALGO_DATA = { CATEGORIES, PROBLEMS };
})(typeof window !== 'undefined' ? window : globalThis);
