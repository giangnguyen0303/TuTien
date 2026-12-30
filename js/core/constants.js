window.TN = window.TN || {};

TN.Constants = {
  GAME_TITLE: "Tiên Nghịch: Tu Tiên Ký",
  VERSION: "2.0.0",
  SAVE_KEY: "tien_nghich_save_v2",
  FRIENDS_KEY: "tien_nghich_friends_v2",
  SERVER_URL_KEY: "tien_nghich_server_url_v2",

  // Giới hạn thời gian bế quan offline cơ bản (giây) — tăng dần theo Thiên Nghịch Châu
  BASE_OFFLINE_CAP_SEC: 24 * 3600, // 24 giờ
  MAX_OFFLINE_CAP_SEC: 72 * 3600,  // 72 giờ

  // Hệ số tốc độ chế độ
  MODE_MULT: {
    standard: 1,  // Chính đạo: 7–14 ngày để chạm đỉnh Đạp Thiên
    demo: 12      // Thử nghiệm đồ án: trình diễn nhanh cho giảng viên
  },

  // Độ hiếm chuẩn
  RARITIES: {
    common:    { label: "Phàm Phẩm",   color: "#9ea5b4", mult: 1.0 },
    uncommon:  { label: "Linh Phẩm",   color: "#49c27e", mult: 1.35 },
    rare:      { label: "Địa Phẩm",    color: "#4da3ff", mult: 1.85 },
    epic:      { label: "Thiên Phẩm",  color: "#b37fff", mult: 2.6 },
    legendary: { label: "Cổ Bảo",      color: "#f2b749", mult: 3.8 },
    mythic:    { label: "Tiên Bảo",    color: "#ff5b6e", mult: 5.5 },
    dao:       { label: "Đạo Bảo",     color: "#ffdf80", mult: 8.5 }
  },

  // 5 phẩm chất đan dược khi luyện đan
  PILL_QUALITIES: [
    { id: "low",      label: "Hạ Phẩm",  mult: 0.75, toxinMult: 1.4, color: "#9ea5b4" },
    { id: "mid",      label: "Trung Phẩm", mult: 1.0,  toxinMult: 1.0, color: "#49c27e" },
    { id: "high",     label: "Thượng Phẩm", mult: 1.38, toxinMult: 0.65, color: "#4da3ff" },
    { id: "peak",     label: "Cực Phẩm", mult: 1.85, toxinMult: 0.25, color: "#b37fff" },
    { id: "immortal", label: "Đan Văn Tiên Phẩm", mult: 2.6, toxinMult: 0.0, color: "#ffdf80" }
  ],

  // Các cấp bậc Thiên Nghịch Châu
  BEAD_TIERS: [
    { tier: 0, name: "Hạt Châu Thạch Phàm (Chưa Khai)", speedMult: 1.0, herbRate: 0, offlineBonusHr: 0, costStones: 0, costExp: 0, reqRealm: 0, desc: "Hạt châu đá nhặt được ở Hằng Nhạc Phái, còn phong ấn sâu dày." },
    { tier: 1, name: "Thiên Nghịch Châu · Mộng Cảnh", speedMult: 1.45, herbRate: 1, offlineBonusHr: 6, costStones: 180, costExp: 0, reqRealm: 5, desc: "Khai mở Mộng Đạo không gian, thời gian bên trong gấp 10 lần bên ngoài." },
    { tier: 2, name: "Thiên Nghịch Châu · Mộc Hành", speedMult: 1.9, herbRate: 2, offlineBonusHr: 12, costStones: 1400, costExp: 0, reqRealm: 16, desc: "Ngưng tụ Mộc Linh lực, dược điền sinh trưởng cực nhanh mỗi giờ." },
    { tier: 3, name: "Thiên Nghịch Châu · Thủy Hỏa", speedMult: 2.5, herbRate: 3, offlineBonusHr: 18, costStones: 12000, costExp: 0, reqRealm: 24, desc: "Thủy Hỏa dung hợp, hỗ trợ hóa giải đan độc và tăng xác suất Cực Phẩm." },
    { tier: 4, name: "Thiên Nghịch Châu · Ngũ Hành Viên Mãn", speedMult: 3.3, herbRate: 5, offlineBonusHr: 24, costStones: 95000, costExp: 0, reqRealm: 34, desc: "Năm luồng ngũ hành xoay chuyển không ngừng, linh khí thuần khiết gấp bội." },
    { tier: 5, name: "Thiên Nghịch Châu · Không Gian Chi Đạo", speedMult: 4.5, herbRate: 7, offlineBonusHr: 32, costStones: 650000, costExp: 0, reqRealm: 44, desc: "Không gian tự thành một giới, tránh được phần lớn uy áp Thiên Kiếp." },
    { tier: 6, name: "Thiên Nghịch Châu · Thời Gian Pháp Tắc", speedMult: 6.2, herbRate: 10, offlineBonusHr: 40, costStones: 4800000, costExp: 0, reqRealm: 55, desc: "Nắm giữ dòng chảy năm tháng, mỗi giây bế quan sánh ngang cả ngày tu luyện." },
    { tier: 7, name: "Thiên Nghịch Châu · Sinh Tử Luân Hồi", speedMult: 8.8, herbRate: 14, offlineBonusHr: 48, costStones: 38000000, costExp: 0, reqRealm: 68, desc: "Chuyển hóa sinh tử nhân quả, ngay cả Đệ Tam Bộ lão quái cũng phải e dè." },
    { tier: 8, name: "Thiên Nghịch Châu · Nghịch Đạo Chí Bảo", speedMult: 13.0, herbRate: 20, offlineBonusHr: 48, costStones: 320000000, costExp: 0, reqRealm: 80, desc: "Chí bảo viễn cổ viên mãn, trợ lực bước qua Đạp Thiên Kiều!" }
  ],

  // Các ô trang bị Pháp Bảo
  EQUIP_SLOTS: [
    { key: "weapon", label: "Sát Phạt Chi Bảo" },
    { key: "armor",  label: "Hộ Thân Cổ Bảo" },
    { key: "soul",   label: "Hồn Khí / Phiên" },
    { key: "domain", label: "Bản Mệnh Chí Bảo" },
    { key: "relic",  label: "Dị Bảo / Phụ Trợ" }
  ],

  // Định dạng số lớn kiểu Tu Tiên
  fmtNum(n) {
    if (!isFinite(n)) return "∞";
    const abs = Math.abs(n);
    const sign = n < 0 ? "-" : "";
    if (abs >= 1e15) return sign + (abs / 1e15).toFixed(2) + "Q";
    if (abs >= 1e12) return sign + (abs / 1e12).toFixed(2) + "T";
    if (abs >= 1e9)  return sign + (abs / 1e9).toFixed(2) + "B";
    if (abs >= 1e6)  return sign + (abs / 1e6).toFixed(2) + "M";
    if (abs >= 1e4)  return sign + (abs / 1e3).toFixed(1) + "K";
    return sign + Math.floor(abs).toLocaleString("vi-VN");
  },

  fmtDuration(sec) {
    sec = Math.max(0, Math.floor(sec));
    const d = Math.floor(sec / 86400);
    const h = Math.floor((sec % 86400) / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (d > 0) return `${d}n ${h}g ${m}p`;
    if (h > 0) return `${h}g ${m}p`;
    if (m > 0) return `${m}p ${s}s`;
    return `${s}s`;
  },

  uid(prefix = "id") {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }
};
