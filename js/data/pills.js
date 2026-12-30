window.TN = window.TN || {};

TN.Pills = (function() {
  const FURNACES = [
    { id: "lo_sat_pham", name: "Thiết Đan Lô", rarity: "common", qualityBonus: 0, targetWidth: 18, speed: 1.0, cost: 0, desc: "Đan lô bằng sắt đen thường gặp ở ngoại môn Hằng Nhạc Phái." },
    { id: "lo_thanh_dong", name: "Thanh Đồng Dược Đỉnh", rarity: "uncommon", qualityBonus: 8, targetWidth: 22, speed: 0.96, cost: 650, desc: "Ổn định hỏa hầu khá tốt, tăng tỷ lệ thành phẩm Thượng Phẩm." },
    { id: "lo_chu_tuoc", name: "Chu Tước Địa Hỏa Đỉnh", rarity: "rare", qualityBonus: 18, targetWidth: 26, speed: 0.92, cost: 18000, desc: "Lấy lửa địa tâm Hỏa Phần Quốc rèn đúc, hương đan nồng đậm." },
    { id: "lo_co_than_dinh", name: "Thái Cổ Thần Đỉnh", rarity: "legendary", qualityBonus: 30, targetWidth: 31, speed: 0.88, cost: 650000, desc: "Từng dùng luyện chế đan dược cho đại năng Đệ Nhị Bộ." },
    { id: "lo_nghich_thien", name: "Đạo Tổ Luân Hồi Lô", rarity: "dao", qualityBonus: 46, targetWidth: 36, speed: 0.82, cost: 28000000, desc: "Đan lô huyền thoại, cực dễ luyện ra Đan Văn Tiên Phẩm!" }
  ];

  // Danh sách đan dược phong phú — dùng cho luyện đan & túi đan
  const RECIPES = [
    { id: "ngung_khi_dan", name: "Ngưng Khí Đan", minRealm: 0, herbCost: 2, rareHerbCost: 0, stoneCost: 20, toxin: 6, kind: "exp", value: 180, desc: "Bồi bổ đan điền, tăng 180 Tu Vi cơ bản." },
    { id: "tinh_tam_dan", name: "Tĩnh Tâm Đan", minRealm: 0, herbCost: 2, rareHerbCost: 0, stoneCost: 30, toxin: 0, kind: "cleanse", value: 28, desc: "Giảm Tâm Ma (-28) & Đan Độc (-18), hồi 35% HP." },
    { id: "ho_mach_dan", name: "Hộ Mạch Đan", minRealm: 5, herbCost: 3, rareHerbCost: 0, stoneCost: 85, toxin: 5, kind: "hp", value: 100, desc: "Hồi đầy 100% sinh lực và tăng nhẹ tuổi thọ (+5 năm)." },
    { id: "truc_co_dan", name: "Trúc Cơ Đan", minRealm: 10, herbCost: 5, rareHerbCost: 0, stoneCost: 220, toxin: 9, kind: "exp", value: 4200, desc: "Linh đan trợ lực Ngưng Khí tiến giai Trúc Cơ, +4.2K Tu Vi." },
    { id: "tay_tuy_dan", name: "Tẩy Tủy Đan", minRealm: 14, herbCost: 4, rareHerbCost: 1, stoneCost: 350, toxin: 0, kind: "blood", value: 25, desc: "Tẩy sạch tạp chất nhục thân, +25 Tinh Huyết & -30 Đan Độc." },
    { id: "ket_dan_linh_dan", name: "Tụ Linh Kết Đan", minRealm: 17, herbCost: 7, rareHerbCost: 1, stoneCost: 900, toxin: 10, kind: "exp", value: 36000, desc: "Ngưng tụ thiên địa tinh hoa, tăng +36K Tu Vi." },
    { id: "ket_anh_dan", name: "Kết Anh Đan", minRealm: 21, herbCost: 9, rareHerbCost: 2, stoneCost: 3800, toxin: 12, kind: "exp", value: 210000, desc: "Hỗ trợ đột phá Nguyên Anh, tăng +210K Tu Vi." },
    { id: "hoa_than_dan", name: "Hóa Thần Đan", minRealm: 25, herbCost: 12, rareHerbCost: 3, stoneCost: 15000, toxin: 13, kind: "exp", value: 1350000, desc: "Đan dược của đại năng Tu Chân Quốc cấp cao, +1.35M Tu Vi." },
    { id: "ngo_dao_tra_dan", name: "Ngộ Đạo Linh Đan", minRealm: 24, herbCost: 6, rareHerbCost: 3, stoneCost: 18000, toxin: 2, kind: "insight", value: 45, desc: "Khơi thông thần trí, nhận +45 Ngộ Tính Đạo Tâm!" },
    { id: "thanh_doc_tien_dan", name: "Thanh Hư Giải Độc Đan", minRealm: 22, herbCost: 5, rareHerbCost: 2, stoneCost: 9000, toxin: 0, kind: "cleanse", value: 65, desc: "Hóa giải hoàn toàn đan độc (-65) và trấn áp Tâm Ma." },
    { id: "anh_bien_tien_dan", name: "Tụ Tiên Đan", minRealm: 29, herbCost: 15, rareHerbCost: 5, stoneCost: 68000, toxin: 12, kind: "exp", value: 7800000, desc: "Tiên đan trân quý giúp tích lũy Tiên Lực, +7.8M Tu Vi." },
    { id: "van_dinh_dan", name: "Vấn Đỉnh Đan", minRealm: 33, herbCost: 18, rareHerbCost: 7, stoneCost: 290000, toxin: 14, kind: "exp", value: 42000000, desc: "Đan dược cực phẩm Đệ Nhất Bộ, +42M Tu Vi." },
    { id: "am_duong_dan", name: "Âm Dương Hóa Hư Đan", minRealm: 37, herbCost: 22, rareHerbCost: 9, stoneCost: 1200000, toxin: 14, kind: "exp", value: 260000000, desc: "Cân bằng âm hư dương thực, tăng +260M Tu Vi." },
    { id: "thuy_hoa_than_dan", name: "Thủy Hỏa Cổ Thần Đan", minRealm: 40, herbCost: 16, rareHerbCost: 8, stoneCost: 950000, toxin: 4, kind: "blood", value: 90, desc: "Ngưng tụ sức mạnh tinh thần Cổ Thần, +90 Tinh Huyết." },
    { id: "niet_ban_dan", name: "Khuy Niết Tiên Đan", minRealm: 43, herbCost: 26, rareHerbCost: 12, stoneCost: 5200000, toxin: 12, kind: "exp", value: 2.2e9, desc: "Tiên đan Đệ Nhị Bộ, tăng +2.2B Tu Vi." },
    { id: "toai_niet_dan", name: "Toái Niết Đạo Đan", minRealm: 49, herbCost: 30, rareHerbCost: 16, stoneCost: 28000000, toxin: 12, kind: "exp", value: 4.5e10, desc: "Chứa mảnh vỡ đạo tắc, tăng +45B Tu Vi." },
    { id: "ngu_suy_ho_dan", name: "Độ Suy Hộ Đạo Đan", minRealm: 52, herbCost: 28, rareHerbCost: 18, stoneCost: 65000000, toxin: 3, kind: "charm", value: 1, desc: "Ngưng luyện thành 1 Hộ Tâm Phù +15% tỷ lệ Độ Kiếp!" },
    { id: "khong_canh_dan", name: "Không Linh Thần Đan", minRealm: 57, herbCost: 35, rareHerbCost: 22, stoneCost: 180000000, toxin: 11, kind: "exp", value: 3.5e12, desc: "Luyện từ tinh hạch hư không, tăng +3.5T Tu Vi." },
    { id: "khong_huyen_dan", name: "Huyền Đạo Hỗn Nguyên Đan", minRealm: 63, herbCost: 42, rareHerbCost: 28, stoneCost: 950000000, toxin: 10, kind: "exp", value: 9.2e13, desc: "Đan dược của đại năng Không Huyền, tăng +92T Tu Vi." },
    { id: "khong_kiep_dan", name: "Thiên Tôn Bất Diệt Đan", minRealm: 68, herbCost: 50, rareHerbCost: 36, stoneCost: 5e9, toxin: 8, kind: "exp", value: 6.5e15, desc: "Chứa khí tức Thiên Tôn, tăng +6.5Q Tu Vi." },
    { id: "dap_thien_dan", name: "Đạp Thiên Luân Hồi Đan", minRealm: 78, herbCost: 65, rareHerbCost: 50, stoneCost: 2.5e10, toxin: 2, kind: "exp", value: 3.2e17, desc: "Chí tôn tiên đan truyền thuyết, trợ lực bước qua Đạp Thiên Kiều!" },
    { id: "van_nam_ngo_dao", name: "Hồng Mông Ngộ Đạo Đan", minRealm: 48, herbCost: 20, rareHerbCost: 18, stoneCost: 18000000, toxin: 0, kind: "insight", value: 180, desc: "Tăng vọt +180 Ngộ Tính Đạo Tâm để lĩnh ngộ Bản Nguyên!" }
  ];

  function getRecipe(id) {
    return RECIPES.find((r) => r.id === id);
  }

  function getFurnace(id) {
    return FURNACES.find((f) => f.id === id) || FURNACES[0];
  }

  function getQuality(id) {
    return TN.Constants.PILL_QUALITIES.find((q) => q.id === id) || TN.Constants.PILL_QUALITIES[1];
  }

  return { FURNACES, RECIPES, getRecipe, getFurnace, getQuality };
})();
