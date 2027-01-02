/**
 * Gộp dữ liệu của hai máy. `base` là bản mà máy này và trên mạng từng giống nhau:
 * bên nào khác base là bên đó vừa sửa. Chưa có base (lần đầu đăng nhập) thì giữ cả hai.
 */
export type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
type Maybe = Json | undefined;
type Dict = { [key: string]: Json };

const isDict = (value: Maybe): value is Dict => typeof value === 'object' && value !== null && !Array.isArray(value);

export function same(a: Maybe, b: Maybe): boolean {
  if (a === b) return true;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((item, i) => same(item, b[i]));
  if (isDict(a) && isDict(b)) {
    const keys = Object.keys(a);
    return keys.length === Object.keys(b).length && keys.every((key) => key in b && same(a[key], b[key]));
  }
  return false;
}

export const isEmpty = (value: Maybe) =>
  value === undefined || value === null || value === '' || (typeof value === 'object' && Object.keys(value).length === 0);

const TIMES = ['updatedAt', 'lastAttemptAt', 'addedAt'];
const LONG_TEXT = 40;

function mergeText(base: Maybe, mine: string, theirs: string): string {
  if (Math.max(mine.length, theirs.length) <= LONG_TEXT) return base === undefined ? theirs : mine;
  if (mine.includes(theirs)) return mine;
  if (theirs.includes(mine)) return theirs;
  // Ghi chú bị sửa ở cả hai máy thì giữ cả hai đoạn
  return `${theirs}\n\n${mine}`;
}

/** Số đếm cộng dồn (giờ học, số lần đúng sai) thì cộng phần tăng thêm của cả hai máy */
function mergeValue(base: Maybe, mine: Maybe, theirs: Maybe, sum: boolean): Maybe {
  if (same(mine, theirs)) return theirs;
  if (typeof mine === 'number' && typeof theirs === 'number' && sum) return Math.max(0, mine + theirs - (typeof base === 'number' ? base : 0));
  if (same(mine, base)) return theirs;
  if (same(theirs, base)) return mine;
  // Một bên xóa, một bên sửa: giữ bên sửa
  if (mine === undefined) return theirs;
  if (theirs === undefined) return mine;

  if (isDict(mine) && isDict(theirs)) {
    for (const key of TIMES) {
      const a = mine[key];
      const b = theirs[key];
      if (typeof a === 'string' && typeof b === 'string' && a !== b) return a > b ? mine : theirs;
    }
    const old = isDict(base) ? base : {};
    const result: Dict = {};
    for (const key of new Set([...Object.keys(theirs), ...Object.keys(mine)])) {
      const value = mergeValue(old[key], mine[key], theirs[key], sum);
      if (value !== undefined) result[key] = value;
    }
    return result;
  }

  if (Array.isArray(mine) && Array.isArray(theirs)) {
    const idOf = (item: Json) => (isDict(item) ? String(item.id) : JSON.stringify(item));
    const index = (list: Maybe) => new Map((Array.isArray(list) ? list : []).map((item) => [idOf(item), item]));
    const [old, a, b] = [index(base), index(mine), index(theirs)];
    return [...new Set([...a.keys(), ...b.keys()])].flatMap((id) => {
      const value = mergeValue(old.get(id), a.get(id), b.get(id), sum);
      return value === undefined ? [] : [value];
    });
  }

  if (typeof mine === 'string' && typeof theirs === 'string') return mergeText(base, mine, theirs);
  if (base === undefined) {
    if (isEmpty(mine)) return theirs;
    if (isEmpty(theirs)) return mine;
    if (typeof mine === 'number' && typeof theirs === 'number') return Math.max(mine, theirs);
    if (typeof mine === 'boolean' && typeof theirs === 'boolean') return mine || theirs;
    return theirs;
  }
  return mine;
}

// Bài thi và bộ đề tự thêm là một khối, trộn từng phần sẽ hỏng

function mergeExam(base: Maybe, mine: Maybe, theirs: Maybe): Maybe {
  if (same(mine, theirs) || same(mine, base)) return theirs;
  if (same(theirs, base)) return mine;
  if (!isDict(theirs)) return mine;
  if (!isDict(mine)) return base === undefined ? theirs : mine;
  if (mine.startedAt !== theirs.startedAt) return Number(mine.startedAt) > Number(theirs.startedAt) ? mine : theirs;
  return theirs.submittedAt ? theirs : mine;
}

function mergeWhole(base: Maybe, mine: Maybe, theirs: Maybe): Maybe {
  if (same(mine, theirs) || same(mine, base)) return theirs;
  if (same(theirs, base)) return mine;
  return isEmpty(mine) && base === undefined ? theirs : mine;
}

function mergeRecent(base: Maybe, mine: Maybe, theirs: Maybe): Maybe {
  if (same(mine, theirs) || same(mine, base)) return theirs;
  if (same(theirs, base)) return mine;
  const list = [...(Array.isArray(mine) ? mine : []), ...(Array.isArray(theirs) ? theirs : [])].filter(isDict);
  return list.filter((item, i) => list.findIndex((other) => other.href === item.href) === i).slice(0, 5);
}

const COUNTERS = ['study-hub-study-time', 'piano_reading', 'guitar_ear'];

export function merge(key: string, base: Maybe, mine: Maybe, theirs: Maybe): Maybe {
  if (key === 'dsa-prep-mock-exam') return mergeExam(base, mine, theirs);
  if (key === 'dsa-prep-custom-quiz') return mergeWhole(base, mine, theirs);
  if (key === 'study-hub-recent') return mergeRecent(base, mine, theirs);
  return mergeValue(base, mine, theirs, COUNTERS.includes(key));
}
