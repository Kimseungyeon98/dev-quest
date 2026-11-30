/* 시나리오 순서 정리 (시나리오 파일을 모두 불러온 뒤 마지막에 실행돼요).
 * 분류 순서 → 같은 분류 안에서는 난이도(level) 낮은 것부터, 같으면 적힌 순서. 사이드바·"다음 시나리오"·허브가 이 순서를 따라요. */
(function (root) {
  'use strict';
  const GP = root.GP;
  const catOrder = Object.fromEntries(GP.categories.map((c, i) => [c.id, i]));
  const at = new Map(GP.scenarios.map((s, i) => [s, i]));
  GP.scenarios.sort((a, b) => ((catOrder[a.cat] ?? 99) - (catOrder[b.cat] ?? 99)) || (a.level - b.level) || (at.get(a) - at.get(b)));
})(typeof window !== 'undefined' ? window : globalThis);
