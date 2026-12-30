# Tiên Nghịch: Tu Tiên Ký — Web RPG Tu Tiên Dài Hạn

Dự án web game nhập vai tu tiên lấy cảm hứng từ tiểu thuyết **Tiên Nghịch (Nhĩ Căn)**, thiết kế theo kiến trúc đa module rõ ràng (HTML5 / CSS3 / Modular JS + Backend Node.js/Express tùy chọn), phù hợp làm **đồ án sinh viên năm 3**.

Chơi lâu dài **7–14 ngày** (kết hợp đả tọa chủ động, bế quan offline 24h–72h, luyện đan 3 nhịp, Thiên Nghịch Châu gia tốc, 12 bí cảnh & cơ duyên đa nhánh, hơn 85+ bậc tu vi từ Phàm Nhân đến Đạp Thiên Cảnh và Bảng Phong Thần 7 trụ cột).

---

## Cách đưa lên GitHub Pages (chỉ cần tải về, đẩy lên, KHÔNG cần cài đặt gì)

1. **Giải nén** file `tien-nghich-tu-tien-ky.zip`.
2. Vào [GitHub](https://github.com) → tạo **New repository** (chọn chế độ **Public**).
3. Bấm **uploading an existing file** → kéo thả **toàn bộ file & thư mục BÊN TRONG** `tien-nghich-tu-tien-ky/` (sao cho `index.html` nằm ở thư mục gốc của repository) → bấm **Commit changes**.
4. Vào **Settings → Pages**:
   - Mục **Source**: chọn `Deploy from a branch`.
   - Mục **Branch**: chọn `main` và `/ (root)` → bấm **Save**.
5. Chờ khoảng 1 phút, GitHub cấp link công khai dạng:
   `https://<ten-tai-khoan>.github.io/<ten-repo>/`
   Gửi link đó cho máy tính hoặc điện thoại khác là mở chơi được ngay!

> **Chơi offline trên máy tính:** Không cần web server — chỉ cần mở trực tiếp file `index.html` bằng Chrome/Edge/Firefox.

---

## Cấu trúc thư mục dự án

```
tien-nghich-tu-tien-ky/
├── index.html                  # Giao diện chính (Zero-build)
├── .nojekyll                   # Đảm bảo GitHub Pages tải chuẩn toàn bộ tài nguyên
├── css/
│   ├── variables.css           # Design tokens (bảng màu Tiên Nghịch, font chữ)
│   ├── layout.css              # Layout 3 cột desktop + bottom nav mobile
│   ├── components.css          # Card, thanh tiến độ, bảng xếp hạng, modal, nút bấm
│   └── effects.css             # Hiệu ứng Lôi Kiếp, Đột Phá, Đan Lô, Chữ bay
├── js/
│   ├── core/                   # constants, audio (Web Audio), effects, storage, state
│   ├── data/                   # races, realms, pills, artifacts, techniques, encounters, leaderboard_npcs
│   ├── systems/                # cultivation, alchemy, exploration, combat, ranking, encyclopedia
│   ├── ui/                     # modals, renderer, tabs
│   └── app.js                  # Game Loop 1s, phím tắt, kết nối sự kiện
├── server/                     # (Tùy chọn) Backend Node.js + Express REST API thật sự
│   ├── package.json
│   ├── server.js               # API /api/leaderboard, /api/save/:code, /api/health
│   └── data/scores.json
└── docs/
    └── KIEN_TRUC_DO_AN.md      # Tài liệu phân tích thiết kế & cân bằng phục vụ bảo vệ đồ án
```

---

## Tính năng nổi bật

- **8 Chủng Tộc ngẫu nhiên lúc khởi tạo:** Phàm Nhân Tộc, Cổ Thần Tộc, Cổ Yêu Tộc, Cổ Ma Tộc, Tiên Di Tộc, Tu La Tộc, Linh Hồn Chi Thể, Thiên Nhân Hậu Duệ + 3 Thiên Phú ngẫu nhiên.
- **Đầy đủ Tứ Bộ Tu Vi (90 bậc chi tiết):**
  - *Phàm Nhân* → *Ngưng Khí 15 tầng* → *Trúc Cơ* → *Kết Đan* → *Nguyên Anh* → *Hóa Thần* → *Anh Biến* → *Vấn Đỉnh* → *Âm Hư / Dương Thực* → *Khuy / Tịnh / Toái Niết* → *Thiên Nhân Ngũ Suy (5 kiếp)* → *Không Niết / Linh / Huyền* → *Không Kiếp (9 kiếp)* → *Đạp Thiên Kiều (9 bước)* → *Đạp Thiên Cảnh (4 cảnh)*.
- **Cân bằng chơi lâu dài (7–14 ngày)** + Bế quan tự động (Offline) + Chế độ **Thử Nghiệm Đồ Án (x12 tốc độ)** tiện demo với giảng viên.
- **Luyện Đan mini-game 3 nhịp hỏa hầu** tạo 5 phẩm chất (*Hạ → Trung → Thượng → Cực → Đan Văn Tiên Phẩm*).
- **Bảng Phong Thần (Bảng Xếp Hạng Sức Mạnh):** So tài với 24 cao thủ nguyên tác Tiên Nghịch + nhập **Mã Chiến Thư (`TNR:...`)** để thách đấu trực tiếp build của bạn bè trên máy khác!
- **Lưu trữ đa thiết bị:** Auto-save `localStorage`, xuất/nhập mã Base64 (`TN2:...`) và tải file `.json`.

---

## (Tùy chọn) Chạy Backend Node.js để có Bảng Xếp Hạng Online chung

Mặc định game chạy 100% không cần server trên GitHub Pages. Nếu muốn nhiều người chơi cùng lên chung 1 bảng xếp hạng trực tuyến khi báo cáo đồ án:

```bash
cd server
npm install
npm start
# Server chạy tại http://localhost:3001
```
Hoặc deploy thư mục `server/` lên **Render.com** (miễn phí), sau đó dán URL server vào mục **Lưu Trữ → Kết Nối Server Node.js** trong game.
