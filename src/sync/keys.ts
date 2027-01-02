import type { Json } from './merge';

const ML_KEY = 'ml_milk_research_study_hub_v1';
export const ACCENT_KEY = 'study-hub-accent';

/**
 * Dữ liệu được đồng bộ. Thêm môn hay khóa mới thì thêm vào đây.
 * Không đồng bộ thứ thuộc về từng máy: sáng/tối, thanh bên, môn mở gần nhất, cài đặt âm thanh và độ trễ của Piano, Guitar.
 */
export const SYNC_KEYS = [
  'study-hub-study-time',
  'study-hub-recent',
  ACCENT_KEY,
  'dsa-prep-mastered-topics',
  'dsa-prep-quiz-progress',
  'dsa-prep-custom-quiz',
  'dsa-prep-coding-progress',
  'dsa-prep-mock-exam',
  'dsa-prep-study-list',
  'dsa-prep-theory-quiz',
  'ielts-notes',
  'ielts-note-drafts',
  'viva-progress',
  'viva-lessons',
  ML_KEY,
  'piano_path',
  'piano_drills',
  'piano_reading',
  'piano_rhythm',
  'piano_quiz',
  'piano_last_lesson',
  'guitar_path',
  'guitar_tasks',
  'guitar_notes',
  'guitar_patterns',
  'guitar_quiz',
  'guitar_ear',
  'guitar_last_lesson',
];

/** Thay đổi liên tục khi đang học nên gửi thưa hơn */
export const QUIET_KEYS = ['study-hub-study-time', 'study-hub-recent'];

const RUBRIC = ['data_processing', 'modeling', 'visualization', 'critique'];
const all = (value: Json) => Object.fromEntries(RUBRIC.map((id) => [id, value]));

/** Giá trị mặc định do web tự ghi, để lần gộp đầu tiên không nhầm là người học đã chọn */
export const DEFAULTS: Record<string, Json> = {
  [ACCENT_KEY]: 'moss',
  [ML_KEY]: { rubric: { scores: all(2), notes: all('') } },
};

type Dict = { [key: string]: Json };
const isDict = (value: unknown): value is Dict => typeof value === 'object' && value !== null && !Array.isArray(value);

/** Phần cần đồng bộ của một khóa. Trang ML lưu cả tab đang mở và bộ lọc, những thứ đó để riêng từng máy. */
export function pick(key: string, value: Json): Json {
  if (key !== ML_KEY || !isDict(value)) return value;
  const answers = isDict(value.quiz) ? value.quiz.answers : undefined;
  const parts = { checklist: value.checklist, answers, rubric: value.rubric, errors: value.errors };
  return Object.fromEntries(Object.entries(parts).filter((entry): entry is [string, Json] => entry[1] !== undefined));
}

export function put(key: string, current: Json | undefined, value: Json): Json {
  if (key !== ML_KEY || !isDict(value)) return value;
  const { answers, ...rest } = value;
  const state = isDict(current) ? current : {};
  return { ...state, ...rest, ...(answers === undefined ? {} : { quiz: { ...(isDict(state.quiz) ? state.quiz : {}), answers } }) };
}
