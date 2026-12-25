import type { Lang } from "./types";

const dict = {
  nav_project: { vi: "Dự án", en: "Project" },
  nav_support: { vi: "Hỗ trợ", en: "Support" },
  nav_collapse: { vi: "Thu gọn", en: "Collapse" },
  nav_expand: { vi: "Mở rộng thanh bên", en: "Expand sidebar" },
  nav_open: { vi: "Mở menu", en: "Open menu" },
  nav_close: { vi: "Đóng menu", en: "Close menu" },
  search: { vi: "Tìm bài học, công cụ, node…", en: "Search lessons, tools, manual pages…" },
  search_ph: { vi: "Gõ tên lệnh, node, hoặc tiếng Việt như “đèn trời”", en: "Type to search…" },
  theme_dark: { vi: "Chuyển sang giao diện sáng", en: "Switch to light theme" },
  theme_light: { vi: "Chuyển sang giao diện tối", en: "Switch to dark theme" },
  progress: { vi: "Tiến độ", en: "Progress" },
  minutes: { vi: "phút", en: "min" },
  draft_tag: { vi: "Đang soạn", en: "Being written, manual links" },
  coming_soon: { vi: "Sắp có", en: "Coming soon" },
  done: { vi: "Đã xong", en: "Done" },
  mark_done: { vi: "Đánh dấu đã học xong", en: "Mark as done" },
  quiz_check: { vi: "Kiểm tra", en: "Check" },
  quiz_correct: { vi: "Chính xác!", en: "Correct!" },
  quiz_wrong: { vi: "Chưa đúng, thử lại nhé.", en: "Not quite, try again." },
  quiz_reveal: { vi: "Xem đáp án", en: "Show answer" },
  quiz_answer: { vi: "Đáp án", en: "Answer" },
  quiz_press: { vi: "Bấm vào đây rồi gõ phím (hoặc bấm chuột)", en: "Click here, then press the keys (or click the mouse)" },
  quiz_reset: { vi: "Làm lại", en: "Reset" },
  quiz_score: { vi: "câu đúng", en: "correct" },
  level_intro: { vi: "Nhập môn", en: "Intro" },
  level_basic: { vi: "Cơ bản", en: "Basic" },
  level_intermediate: { vi: "Trung cấp", en: "Intermediate" },
  level_advanced: { vi: "Nâng cao", en: "Advanced" },
  tag_project: { vi: "Dự án", en: "Project" },
  tag_new53: { vi: "Mới", en: "New in 5.3" },
  module: { vi: "Module", en: "Module" },
  lessons: { vi: "bài", en: "lessons" },
  in_your_track: { vi: "Trong lộ trình của bạn", en: "In your track" },
  not_in_track: { vi: "Ngoài lộ trình", en: "Outside your track" },
  // onboarding
  ob_title: { vi: "Chào bạn! Mình làm quen chút nhé", en: "Hi! Let's get to know you" },
  ob_sub: { vi: "3 câu hỏi nhanh để ứng dụng xếp lộ trình hợp với bạn. Bạn đổi lại được bất cứ lúc nào.", en: "Four quick questions so C4D Hub can shape your path. You can change them any time." },
  ob_q_exp: { vi: "Bạn đã dùng Cinema 4D chưa?", en: "Have you used Cinema 4D before?" },
  ob_exp_none: { vi: "Chưa bao giờ", en: "Never" },
  ob_exp_some: { vi: "Đã mở thử vài lần", en: "Opened it a few times" },
  ob_exp_other: { vi: "Đã dùng phần mềm 3D khác", en: "I've used other 3D software" },
  ob_q_engine: { vi: "Bạn render bằng gì?", en: "Which renderer do you use?" },
  ob_q_goal: { vi: "Bạn muốn làm gì với Cinema 4D?", en: "What do you want to make?" },
  ob_back: { vi: "Quay lại", en: "Back" },
  ob_next: { vi: "Tiếp", en: "Next" },
  ob_finish: { vi: "Xếp lộ trình cho tôi", en: "Build my path" },
  ob_ref_only: { vi: "Tôi chỉ cần tra cứu", en: "I just want to look things up" },
  ob_skip: { vi: "Bỏ qua, xem lộ trình chung", en: "Skip, show the general path" },
  // dashboard
  // overview (Buddini-style)
  ov_h_welcome: { vi: "Chào mừng bạn. Bắt đầu hành trình Cinema 4D nào.", en: "Welcome. Let's start your Cinema 4D journey." },
  ov_h_keep: { vi: "Học tiếp nào, bạn đang đi đúng hướng.", en: "Keep going, you're on the right track." },
  ov_h_done: { vi: "Bạn đã học hết các bài hiện có.", en: "You've finished the foundations of this path." },
  set_eyebrow: { vi: "Cài đặt", en: "Settings" },
  set_personalise: { vi: "Cá nhân hóa lộ trình", en: "Personalise your path" },
  set_all_lessons: { vi: "Tất cả", en: "All" },
  ov_who_none: { vi: "Người mới", en: "New to 3D" },
  ov_who_some: { vi: "Đã thử Cinema 4D", en: "Tried Cinema 4D before" },
  ov_who_other: { vi: "Từ phần mềm 3D khác", en: "Coming from other 3D apps" },
  db_track: { vi: "Lộ trình", en: "Track" },
  // modes
  path_title: { vi: "Lộ trình học", en: "Learning path" },
  path_sub: { vi: "Học Cinema 4D trước, rồi nguyên lý render chung, sau đó mới rẽ sang Redshift hoặc Octane. Chặng cuối là các chuyên đề, chọn bài nào cần thì học.", en: "13 modules from first steps to production. The MVP covers M0–M3." },
  path_filter_track: { vi: "Chỉ hiện lộ trình của tôi", en: "Only my track" },
} as const;

export type DictKey = keyof typeof dict;

export function t(lang: Lang, key: DictKey, vars?: Record<string, string | number>): string {
  let s: string = dict[key][lang];
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
  return s;
}

export const levelKey = (l: string) => `level_${l}` as DictKey;
