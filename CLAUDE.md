# CLAUDE.md — Unified Study Hub (DSA Exam Prep + ML Milk Research + IELTS + Q&A + Piano + Guitar)

Cổng web ôn thi & tự học thống nhất gồm **6 phần tích hợp chung 1 giao diện**, chạy phía client, lưu tiến độ bằng `localStorage`, đăng nhập Google thì đồng bộ giữa các máy qua Firebase:

1. **DSA Exam Prep** (`src/`): Ôn thi Cấu trúc dữ liệu & Giải thuật (3 tab: Lý thuyết, Luyện đề môn IT3011E gồm trắc nghiệm, lập trình và thi thử, Mô phỏng BST & Graph BFS/DFS).
2. **ML Milk Research** (`public/ml-study/index.html`, tích hợp từ repo `vietcuong1412005/eng-ai-ml-study`): Tự học Machine Learning & tái lập bài báo cảm biến điện hóa (Lộ trình & Checklist, Quiz song ngữ 20 câu, Tự đánh giá Rubric & Radar Chart, Nhật ký lỗi sai, Xuất/Nhập JSON).
3. **IELTS** (`src/components/ielts/`): 4 kỹ năng, mỗi kỹ năng có phần tóm tắt cấu trúc và cách làm (`src/data/ielts.json`) cùng sổ kinh nghiệm người học tự ghi. Chưa có đề thi.
4. **Q&A** (trên menu; trong code tên là `viva`, `src/components/viva/`): Luyện trả lời câu hỏi bảo vệ đồ án hộp giảm tốc. "Thầy" hỏi từng câu, so câu trả lời với từ khóa (`src/utils/vivaMatch.js`), chỉ ra ý còn thiếu rồi hỏi xoáy. Luyện từng phần là trắc nghiệm (`VivaChoice.tsx`, đáp án nhiễu dài ngang đáp án đúng để không đoán được). Số liệu cần thuộc học bằng hình, che số được (`VivaFacts.tsx`). Hiểu đồ án bằng hình: 15 bài ngắn (`VivaLesson.tsx`, dữ liệu `src/data/viva-lessons.json`), mỗi bài gồm hình tương tác trong `viva/sims/`, phép tính và câu tự kiểm tra; công thức và số liệu của hình ở `src/utils/liftMath.ts`. Mọi số lấy từ thuyết minh đề 4-1, không lấy từ đề khác. Mỗi câu có hình cắt từ bản vẽ (`src/assets/viva/`, `VivaFigure.tsx`) hoặc hình vẽ SVG (`VivaSketch.tsx`), trả lời xong hiện số liệu (`VivaEvidence.tsx`). Ảnh không được chứa khung tên. Dữ liệu ở `src/data/viva.json`; không ghi tên, MSSV, tên giảng viên.
5. **Piano** (`piano/`): Trang riêng ở `/piano/` (`piano/index.html`, một entry thứ hai của Vite), dùng chung `Sidebar.tsx`, `ui.tsx`, `useTheme` và Tailwind với Hub nhưng không dùng chung state. Lộ trình 43 bài trong 8 chặng, đánh số từ Bài 1; mỗi bài gồm vài bước, mỗi màn hình một việc (mô phỏng, đánh đàn theo nốt rơi, gõ nhịp, kiểm tra nhanh). 63 video và 3 sách PDF chỉ là nguồn để soạn bài, không bắt người học xem hết. Xem mục "Phần Piano" bên dưới.
6. **Guitar** (`guitar/`): Trang riêng ở `/guitar/` (`guitar/index.html`, entry thứ ba của Vite), cùng cách làm với Piano, dùng chung `Sidebar.tsx`, `ui.tsx`, `useTheme` với Hub và không dùng chung mã hay state với Piano. Lộ trình 36 bài trong 6 chặng, phòng tập (cần đàn CAGED, 20 mẫu rải đầu của Giuliani và vài bài chọn thêm, cảm âm), 120 câu trắc nghiệm, sổ tay hòa âm. Xem mục "Phần Guitar" bên dưới.

## Tech Stack & Commands
- **Framework**: React 19 + Vite 6 (`base: './'`) + TypeScript + Tailwind CSS v4 (`@tailwindcss/vite`) + `lucide-react`
- **Dev server**: `npm run dev` (mặc định `http://localhost:5173/`)
- **Typecheck & Build**: `npm run build` (`tsc -b && vite build`) — **luôn chạy lệnh này sau khi sửa code để đảm bảo 0 lỗi TypeScript/Vite.**
- **Kiểm tra dữ liệu**: `npm run check:data`, chạy sau khi sửa `src/data/quiz/`, `src/data/coding/`, `src/data/knowledge.json`, `src/data/theory-quiz.json`, `src/data/review.json` `src/data/viva.json`, `src/data/viva-lessons.json` `piano/data/` hoặc `guitar/data/` (hai phần đàn do `scripts/validate-piano.mjs` và `scripts/validate-guitar.mjs` kiểm tra).
- **Deploy lên link online (GitHub Pages)**: `npm run deploy` (tự build `dist/` và push lên nhánh `gh-pages` để cập nhật `https://vietcuong1412005.github.io/studyhub/`).

## Quy tắc kiến trúc quan trọng
1. **Tách biệt hoàn toàn dữ liệu khỏi UI (phần DSA)**:
   - Lý thuyết Big-O, nguyên lý, công thức & code mẫu C/C++: `src/data/cheatsheet.json`.
   - Trắc nghiệm: mỗi bộ đề một file trong `src/data/quiz/`, tự nạp qua `src/utils/practiceData.ts`. Giữ nguyên `id` câu hỏi cũ vì tiến độ lưu theo id. Câu chữ tiếng Anh của Quiz 1, 2, 3, 4, 6 lấy nguyên văn từ PDF trong `docs/`.
   - Bài lập trình: `src/data/coding/problems.json` và `src/data/coding/solutions/<id>.cpp`.
   - Không đưa dữ liệu cá nhân của sinh viên (họ tên, ngày sinh, MSSV, điểm) vào repo.
   - Schema chi tiết xem tại `src/data/SCHEMA.md` và interfaces tại `src/types/dsa.ts`.
   - Không hardcode nội dung lý thuyết hay câu hỏi vào trong component React.
2. **Tích hợp ML Milk Research không xung đột**:
   - Toàn bộ ứng dụng ML nằm ở `public/ml-study/index.html` và được nhúng same-origin trong `src/components/ml/MlStudyView.tsx` (tránh xung đột CSS với Tailwind v4 và giữ nguyên 100% tính năng gốc).
   - Khi muốn sửa nội dung/giao diện ML Milk Research, sửa trực tiếp `public/ml-study/index.html`.
3. **Đồng bộ Dark/Light Mode 2 chiều**:
   - Header cha dùng Tailwind v4 (`class="dark"` trên `<html>`, hook `src/hooks/useTheme.ts`).
   - Màu chủ đạo do người dùng chọn trong Cài đặt (`AccentPicker.tsx`, khóa `study-hub-accent`): 5 tông xanh khai báo ở `public/accents.css`, `public/accent.js` áp dụng cho cả 4 trang (Hub, ML, Piano, Guitar). Ngoài ra chỉ dùng đen, trắng, xám trung tính và đỏ (`rose`) cho sai, cảnh báo; không viết mã màu xanh vào component. Mặc định là xanh rêu. Nút chính dùng `bg-brand`; tab, mục đang chọn chỉ tô nhạt bằng `bg-brand-tint text-brand-tint-ink`. Nền `bg-brand` luôn đi với chữ `text-on-brand`, không dùng `text-black`; chữ và nét mảnh dùng `brand-line`, `brand-ink`, `ink`; phím đàn và hình vẽ dùng `brand-key`, `brand-mid` với chữ đen. Piano: tay phải `brand-key`, tay trái xám (`slate-400`), đánh đúng hoặc đang bấm `brand-mid`.
   - `MlStudyView.tsx` gửi `postMessage({ type: 'STUDY_HUB_THEME', theme })` vào iframe và lắng nghe `ML_HUB_THEME_CHANGED` ngược lại để cả 2 môn luôn đồng bộ Sáng/Tối.
4. **Lưu trạng thái `localStorage` tách biệt (không bao giờ đè nhau)**:
   - Hub & DSA: `study-hub-active-course`, `study-hub-study-time`, `study-hub-sidebar`, `study-hub-recent`, `study-hub-accent`, `dsa-prep-theme`, `dsa-prep-mastered-topics`, `dsa-prep-quiz-progress`, `dsa-prep-custom-quiz`, `dsa-prep-coding-progress`, `dsa-prep-mock-exam`, `dsa-prep-study-list`, `dsa-prep-theory-quiz`.
   - IELTS: `ielts-notes`, `ielts-note-drafts`.
   - Viva: `viva-progress`, `viva-lessons`.
   - ML Milk Research: `ml_milk_research_study_hub_v1`.
   - Piano: mọi khóa bắt đầu bằng `piano_` (`piano/lib/storage.ts`). Chế độ sáng/tối dùng chung `dsa-prep-theme`.
   - Guitar: mọi khóa bắt đầu bằng `guitar_` (`guitar/lib/storage.ts`), xuất và nhập JSON ở trang Cài đặt Guitar.
5. **Đồng bộ giữa các máy** (`src/sync/`, đăng nhập Google ở Cài đặt của Hub, chạy trên cả Hub, Piano và Guitar): web vẫn chạy hoàn toàn bằng `localStorage`, khi đã đăng nhập thì chép thêm lên Firestore của dự án Firebase `website-24186` tại `users/{uid}/data/{khóa}`.
   - Thêm khóa `localStorage` mới cho tiến độ học thì thêm vào `SYNC_KEYS` ở `src/sync/keys.ts`; cài đặt riêng của từng máy (sáng/tối, âm lượng, độ trễ) thì không.
   - `merge.ts` gộp ba bên (bản đồng bộ gần nhất, máy này, trên mạng); danh sách đối tượng cần có `id`, số đếm cộng dồn khai báo ở `COUNTERS`. `engine.ts` chỉ được tải khi cần vì Firebase nặng. Khóa `study-hub-sync-on` và `study-hub-sync-<uid>` do phần này tự quản lý.
   - Đọc `localStorage` vào state thì phải nghe sự kiện `storage` (như `useLocalStorage`, `createStore`) để hiện bài từ máy khác mà không ghi đè ngược lại.
   - `firestore.rules` là bản sao của Rules đang chạy; sửa thì phải dán lên Firebase Console. Thử trên máy: bật Firebase emulator rồi build với `VITE_SYNC_EMULATOR=1`.

## Cấu trúc mã nguồn chính
- `src/App.tsx` & `src/components/layout/Header.tsx`: Thanh trên cùng; thanh bên (`Sidebar.tsx`, dùng chung với trang Piano và Guitar) có nút đóng, lùi, tới, danh sách môn và 5 bài mở gần đây; màn hình từ 1280px thì gắn cố định bên trái và đóng mở được, hẹp hơn thì là ngăn kéo mở bằng nút ba gạch; nút đồng hồ mở trang Thời gian học (`StudyTimePage.tsx`, đếm ở `src/hooks/useStudyTimer.ts`) và nút răng cưa mở trang Cài đặt (`SettingsPage.tsx`, có chế độ tối). Khi mở hai trang này, môn học bên dưới chỉ bị ẩn để không mất bài đang làm dở.
- `src/hooks/useRoute.ts`: mỗi mục có địa chỉ riêng sau dấu `#` (`#/dsa/ly-thuyet/quick-sort`, `#/q-a/bai/thanh-rang/tinh`…) để nút quay lại của trình duyệt dùng được. Mở mục bằng `navigate()`, nút về mục cha bằng `goUp()`; không dùng `useState` để chuyển trang. Thêm mục mới thì thêm tên tab ở `src/utils/routeTitle.ts`.
- `src/components/layout/ExamCountdown.tsx`: Đếm ngược đến giờ thi DSA; đổi ngày thi tại `src/data/exam.json`.
- `src/components/cheatsheet/`: Tab Lý thuyết. `CheatSheetTab.tsx` (danh mục bên trái, mỗi lần mở một chủ đề), `BigOTables.tsx` (bảng so sánh), `TopicDetail.tsx`, `ComplexityValue.tsx`.
- `src/components/layout/ui.tsx`: Kiểu nút, ô chọn, khung và `Segmented` dùng chung; giữ giao diện DSA gọn, tùy chọn ít dùng đặt trong nút "Tùy chọn".
- `src/components/practice/PracticeTab.tsx`: Khung tab Luyện đề, chuyển giữa các phần dưới đây.
  - `src/components/quiz/`: Trắc nghiệm. `QuizSetList.tsx` (màn hình đầu, chọn chương hoặc đề), `ReviewList.tsx` (mục Ôn tập, dữ liệu ở `src/data/review.json`), `QuizTab.tsx` (bộ trên 15 câu tự chia phần khoảng 10 câu, `src/utils/quizParts.ts`), `QuizCard.tsx` (chế độ `practice`, `exam`, `review`), `QuestionPalette.tsx`, `WrongAnswersTab.tsx`.
  - `src/components/coding/`: 12 bài HUSTack. `CodingTab.tsx` (danh sách), `CodingProblemDetail.tsx`.
  - `src/components/mock/`: Thi thử. `MockExamTab.tsx` (trạng thái), `MockExamSetup.tsx`, `MockExamRunner.tsx`, `MockExamResult.tsx`; bốc câu tại `src/utils/mockExam.ts`.
  - `src/components/study/`: Cần học. `StudyListContext.tsx` (danh sách đã lưu và nút "Lưu kiến thức" ở mọi `QuizCard`), `StudyListTab.tsx`; kiến thức theo chủ đề ở `src/data/knowledge.json`.
- `src/components/lesson/`: bài học tương tác (hình dung, tự đoán, phá thử, chốt lại), khai báo trong `LESSONS` ở `CheatSheetTab.tsx`. Hiện có Quick Sort (bản thử), thuật toán ở `src/utils/quickSort.ts` theo Partition trong slide của lớp.
- `src/components/cheatsheet/TheoryQuiz.tsx`: quiz 5 câu cuối mỗi mục Lý thuyết, dữ liệu ở `src/data/theory-quiz.json` (không tính vào 187 câu Luyện đề).
- `src/components/layout/RichText.tsx`: Hiển thị `code`, số mũ, chỉ số dưới và khối code trong câu hỏi.
- `src/components/visualizer/`: `BstVisualizer.tsx` (`bstEngine.ts`), `GraphVisualizer.tsx` (`graphEngine.ts`), `StepControls.tsx`.
- `src/components/ml/MlStudyView.tsx` + `public/ml-study/index.html`: Module ML Milk Research.
- `docs/`: Tài liệu DSA gốc (5 PDF Quiz + 6 ảnh đề 50 câu).

## Phần Piano (`piano/`)
- **Nguyên tắc nội dung**: người học muốn nhìn và làm thử, không muốn đọc chữ hay xem hết video. Mỗi bước chỉ một hai câu ngắn, còn lại để mô phỏng giải thích. Không liệt kê cả 63 video thành bài học.
- **Dữ liệu ở `piano/data/`**, không viết nội dung bài vào component. Kiểu dữ liệu ở `piano/types.ts`.
  - `path.json`: lộ trình. Số bài là vị trí trong file, tiến độ lưu theo `id` và số thứ tự bước, nên giữ nguyên `id`, không đổi thứ tự bước của bài đã có. Mỗi bước có đúng một trong `sim` (kèm `config`), `drill`, `rhythm`, `quiz`.
  - `videos.json`: kết luận cho từng video: `watch` (nên xem, có `why`), `song` (bài còn bản quyền, xem khi muốn tập), `skip` (bài học đã thay thế). Chọn theo tên, loại bài và độ dài, chưa dựa vào nội dung video.
  - `lessons.json`: danh sách 63 video gốc, giữ nguyên. `stages.json`: sổ tay 8 chặng để tra lại. `drills.json`, `rhythms.json`: bản nhạc ngắn. `quiz.json`: giữ nguyên `id` câu hỏi cũ.
  - Nhạc viết bằng chuỗi, mỗi ô nhịp cách nhau bởi `|`; cú pháp ghi ở đầu `piano/lib/notation.js` (trang web và script kiểm tra dùng chung file này).
- **Mô phỏng ở `piano/components/sims/`**, khai báo trong `sims/index.tsx`. Mỗi mô phỏng nhận `config` và gọi `onDone` khi người học làm xong. Thêm loại mới thì thêm cả hình nhỏ ở `path/Thumb.tsx` và phần kiểm tra `config` trong `SIMS` của `scripts/validate-piano.mjs`.
- **Bản quyền**: chỉ chép nhạc đã thuộc phạm vi công cộng. Bài còn bản quyền (Làng Tôi, Ánh Trăng Hòa Bình…) chỉ để link video, không chép giai điệu. Không đưa PDF sách vào repo. Sổ tay và câu hỏi dựa trên Open Music Theory nên theo giấy phép CC BY-SA 4.0, ghi nguồn ở trang Cài đặt Piano.
- **Không mô tả nội dung video**, vì video chưa được xem lại.
- `piano/PianoApp.tsx`: khung trang và địa chỉ sau dấu `#` (trang chủ là lộ trình, `#/bai/3/2` là bài 3 bước 2, `#/chang/4` là sổ tay, `#/luyen-ngon/<id>`, `#/thi-tau/m3`, `#/tiet-tau/<id>`, `#/dan`, `#/trac-nghiem/2`, `#/video`, `#/cai-dat`). Dùng `piano/lib/route.ts`, không dùng `src/hooks/useRoute.ts`.
- `piano/lib/`: `audio.ts` (Web Audio), `transport.ts` (lịch phát theo phách, mỗi lúc chỉ một cái chạy; tạo cái mới thì cái cũ gọi `onStop`, nên đặt state sau khi tạo), `input.ts` (chuột, bàn phím máy tính và MIDI chung một luồng nốt), `storage.ts` (tiến độ bài ở khóa `piano_path`), `course.ts`, `music.ts`, `glyphs.ts` (ký hiệu Bravura).
- `piano/components/`: `path/` (trang chủ, trang bài học, trang video), `sims/`, `staff/` (dàn trang khuông nhạc SVG), `keyboard/` (đàn ảo, `PianoDock` dính cuối màn hình), `practice/` (phòng tập, `FallingNotes.tsx` là nốt rơi), `course/` (sổ tay), `quiz/`, `settings/`.

## Phần Guitar (`guitar/`)
- **Nguyên tắc nội dung** giống Piano: nhìn và làm thử, mỗi màn hình một việc, mỗi bước một hai câu ngắn.
- **Dữ liệu ở `guitar/data/`**, không viết nội dung bài vào component. Kiểu dữ liệu ở `guitar/types.ts`.
  - `path.json`: lộ trình 36 bài. Số bài là vị trí trong file, tiến độ lưu theo `id` và số thứ tự bước, nên giữ nguyên `id`, không đổi thứ tự bước của bài đã có. Mỗi bước có đúng một trong `sim` (kèm `config`) và `quiz` (danh sách id câu hỏi).
  - `stages.json`: 6 chặng, checklist tập với đàn (`bpm` là mục tiêu, `tool` là địa chỉ phòng tập). `books` viết cùng thứ tự với `localPdfs` trong `resources.json`.
  - `resources.json`: video, link và tên file PDF của người học, giữ nguyên danh sách gốc. `patterns.json`: 20 mẫu đầu của Giuliani (khớp file `00_Giuliani_20_MauDau.pdf` của người học), 10 bài chọn thêm và mẫu `bossa`; `id` là số bài trong sách. `schemas.json`: vòng hợp âm viết bằng bậc La Mã. `quiz.json`: câu hỏi theo 6 chủ đề. `notes.json`: sổ tay, cột `play` của bảng bấm nghe được.
  - Ký hiệu hợp âm trong trường dữ liệu dùng `#` và `b` (`C7#9`, `Bbmaj7`); câu chữ tiếng Việt viết thẳng ♯ ♭.
- **Nhạc lý ở `guitar/lib/theory.js`** (kèm `.d.ts`): nốt, bậc, hợp âm, thế bấm, hình CAGED, âm giai. Trang web và script kiểm tra dùng chung file này, nên thêm loại hợp âm mới ở đây trước. Tiếng đàn tổng hợp ở `pluck.js` (Karplus–Strong), phát ở `audio.ts`.
- **Mô phỏng ở `guitar/components/sims/`**, khai báo trong `sims/index.tsx`. Thêm loại mới thì thêm hình nhỏ ở `path/Thumb.tsx` và phần kiểm tra `config` trong `SIMS` của `scripts/validate-guitar.mjs`.
- **Kiểu chấm theo bậc thống nhất** ở `components/neck/tones.ts`, chỉ dùng bảng màu chung: gốc đen đặc, bậc 3 `brand`, bậc 5 xám, bậc 7 viền đậm, bậc mở rộng viền đứt. Ngón tay phải dùng lại bốn kiểu đó (p, i, m, a) ở `practice/PatternPlayer.tsx`.
- **Bản quyền**: bài học, sổ tay và câu hỏi hòa âm dựa trên Open Music Theory nên theo CC BY-SA 4.0, ghi nguồn ở trang Cài đặt Guitar. Tên bài hát chỉ làm ví dụ, không chép giai điệu. 30 mẫu rải lấy từ 120 bài của Giuliani Op. 1a (phạm vi công cộng), nốt theo bản TAB trên classtab.org; ngón tay do trang ghi theo quy tắc chung (p dây trầm, i dây 3, m dây 2, a dây 1). Mẫu `bossa` là tự soạn. Không đưa PDF sách vào repo.
- **Không mô tả nội dung video**, vì video chưa được xem lại.
- `guitar/GuitarApp.tsx`: khung trang và địa chỉ sau dấu `#` (trang chủ là lộ trình, `#/bai/3/2` là bài 3 bước 2, `#/chang/4` là checklist, BPM, video và ghi chú của chặng, `#/can-dan`, `#/tay-phai/6`, `#/cam-am/quang`, `#/trac-nghiem/2`, `#/so-tay/blues`, `#/cai-dat`). Dùng `guitar/lib/route.ts`.
