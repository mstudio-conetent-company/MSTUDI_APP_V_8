import { Article } from "../types";

export function applyPinSorting(articleList: Article[]): Article[] {
  if (!articleList || articleList.length === 0) return [];

  const pinnedMap = new Map<number, Article>(); // 1..20 position -> article
  const unpinned: Article[] = [];

  for (const item of articleList) {
    if (item.pinPosition && item.pinPosition >= 1 && item.pinPosition <= 20) {
      pinnedMap.set(item.pinPosition, item);
    } else {
      unpinned.push(item);
    }
  }

  if (pinnedMap.size === 0) return articleList;

  const result: Article[] = [];
  let unpinnedIdx = 0;
  const maxPos = Math.max(articleList.length, 20);

  for (let pos = 1; pos <= maxPos; pos++) {
    if (pinnedMap.has(pos)) {
      result.push(pinnedMap.get(pos)!);
    } else if (unpinnedIdx < unpinned.length) {
      result.push(unpinned[unpinnedIdx]);
      unpinnedIdx++;
    }
  }

  while (unpinnedIdx < unpinned.length) {
    result.push(unpinned[unpinnedIdx]);
    unpinnedIdx++;
  }

  return result;
}
