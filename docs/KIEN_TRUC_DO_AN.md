# Tài Liệu Phân Tích Thiết Kế Hệ Thống — Tiên Nghịch: Tu Tiên Ký

## 1. Mục tiêu đồ án
Xây dựng một ứng dụng web game nhập vai văn bản (Text-based Cultivation RPG) lấy bối cảnh tiểu thuyết *Tiên Nghịch*, đáp ứng đồng thời:
- Chơi được **ngay trên trình duyệt** (Static Hosting GitHub Pages / mở file trực tiếp, không yêu cầu build toolchain).
- Kiến trúc **phân tầng rõ ràng (Data – Core – Systems – UI – Optional Backend API)** thuận tiện mở rộng và thuyết trình bảo vệ đồ án.
- Vòng lặp **dài hạn 7–14 ngày** kết hợp Active Gameplay + Offline Idle Progression.

## 2. Kiến trúc tổng thể (Layered Modular Architecture)

```mermaid
flowchart TD
    UI[UI Layer: renderer.js / tabs.js / modals.js] --> APP[Controller: app.js]
    APP --> SYS[Systems: cultivation, alchemy, exploration, combat, ranking]
    SYS --> STATE[Core State Store & Auto-Save]
    SYS --> DATA[Lore Data: races, realms, pills, artifacts, techniques, encounters]
    STATE --> LS[(LocalStorage / Export TN2 Base64)]
    SYS -. Optional REST API .-> NODE[Node.js Express Server: /api/leaderboard & /api/save]
```

## 3. Thuật toán cân bằng lộ trình 7–14 ngày
Mỗi bậc cảnh giới $i$ định nghĩa cặp tham số `(expReq_i, baseExpPerSec_i)`. Thời gian hoàn thành tự nhiên một cảnh giới được kiểm soát bằng tỷ lệ:
$$T_i = \frac{\text{expReq}_i}{\text{baseExpPerSec}_i \times M_{\text{bead}} \times M_{\text{skill}} \times M_{\text{race}} \times M_{\text{mode}}}$$
- Đệ Nhất Bộ: Phiên đầu 15–30 phút (Ngưng Khí 1→15, Trúc Cơ), Ngày 1–5 (Kết Đan → Vấn Đỉnh).
- Đệ Nhị Bộ: Ngày 6–8 (Âm Hư → Toái Niết → Thiên Nhân Ngũ Suy).
- Đệ Tam & Tứ Bộ: Ngày 9–14+ (Không Cảnh → Đạp Thiên Kiều → Đạp Thiên Cảnh).
- Chế độ `demo` (`MODE_MULT.demo = 12`) hỗ trợ giảng viên/người chấm trải nghiệm nhanh toàn bộ cơ chế.

## 4. Công thức Bảng Xếp Hạng Sức Mạnh (7 Trụ Cột)
$$TLC = (S_{\text{realm}} + S_{\text{body}} + S_{\text{dao}} + S_{\text{artifact}} + S_{\text{opp}} + S_{\text{alchemy}} + S_{\text{combat}}) \times M_{\text{bloodline}}$$
Trong đó:
- $S_{\text{realm}}$: Điểm nền tảng theo cảnh giới hiện tại và % hoàn thành tu vi.
- $S_{\text{body}}$: Điểm HP tối đa, phòng ngự và số Tinh Huyết Cổ Tộc (0–9 Tinh).
- $S_{\text{dao}}$: Tổng điểm Ý Cảnh / Bản Nguyên và Thần Thức.
- $S_{\text{artifact}}$: Điểm trang bị (kể cả cường hóa `+0` đến `+15`) × hệ số cấp Thiên Nghịch Châu.
- $S_{\text{opp}}$: Điểm cơ duyên & kỳ ngộ đã khám phá.
- $S_{\text{alchemy}}$: Điểm đẳng cấp Đan Sư, số Đan Văn Tiên Phẩm đã luyện và số lần Độ Kiếp thành công.
- $S_{\text{combat}}$: Chiến tích đánh bại yêu thú và cao thủ Bảng Phong Thần.

## 5. Bảo mật & Tính toàn vẹn dữ liệu
- Toàn bộ chuỗi hiển thị do người dùng nhập (`player.name`, `friend.name`, mã chiến thư) được escape HTML qua `TN.Modals.esc()` chống XSS.
- Dữ liệu lưu trữ/trao đổi đa thiết bị sử dụng UTF-8 safe Base64 (`TextEncoder`/`TextDecoder`) kèm tiền tố phiên bản (`TN2:` cho bản lưu, `TNR:` cho Mã Chiến Thư).
- Các phiên luyện đan, đột phá và đấu pháp kiểm tra điều kiện tài nguyên ở tầng System trước khi thay đổi trạng thái.

## 6. REST API Backend tùy chọn (`server/server.js`)
| Endpoint | Method | Chức năng |
|---|---|---|
| `/api/health` | GET | Kiểm tra trạng thái server |
| `/api/leaderboard` | GET | Lấy top 100 người chơi theo `power` giảm dần |
| `/api/leaderboard` | POST | Gửi/cập nhật lực chiến nhân vật |
| `/api/save/:code` | POST | Lưu Cloud Save theo mã đồng bộ |
| `/api/save/:code` | GET | Khôi phục Cloud Save |
