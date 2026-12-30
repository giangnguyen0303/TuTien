window.TN = window.TN || {};

TN.Techniques = (function() {
  // Công Pháp chủ tu — nâng cấp bằng Linh Thạch & Hồn Phách
  const SKILLS = [
    { id: "dan_khi_quyet", name: "Dẫn Khí Quyết", rarity: "common", minRealm: 0, expMult: 0.12, atkPct: 0.05, defPct: 0.05, buyCost: 0, desc: "Khẩu quyết nhập môn của Hằng Nhạc Phái." },
    { id: "bang_van_tam_phap", name: "Thiên Đạo Băng Vân Tâm Pháp", rarity: "uncommon", minRealm: 10, expMult: 0.25, atkPct: 0.08, defPct: 0.12, buyCost: 480, desc: "Tâm pháp thanh tâm giúp ổn định linh lực Trúc Cơ." },
    { id: "hoang_tuyen_quyet", name: "Hoàng Tuyền Ma Quyết", rarity: "rare", minRealm: 16, expMult: 0.42, atkPct: 0.22, defPct: 0.08, buyCost: 4200, desc: "Bí pháp hấp thu âm khí Tu Ma Hải, sát lực kinh người." },
    { id: "luyen_hon_chi_thu", name: "Luyện Hồn Chi Thuật", rarity: "rare", minRealm: 20, expMult: 0.50, atkPct: 0.28, defPct: 0.10, buyCost: 14000, desc: "Chuyên dụng cùng Tôn Hồn Phiên, tăng mạnh thần thức & công kích." },
    { id: "co_than_luyen_the", name: "Cổ Thần Quyết (Đồ Ti Truyền Thừa)", rarity: "epic", minRealm: 24, expMult: 0.65, atkPct: 0.35, defPct: 0.45, buyCost: 58000, desc: "Công pháp rèn nhục thân chí tôn của Cổ Thần Tộc." },
    { id: "chu_tuoc_tan_hoa", name: "Chu Tước Phá Thiên Quyết", rarity: "legendary", minRealm: 29, expMult: 0.90, atkPct: 0.55, defPct: 0.35, buyCost: 280000, desc: "Truyền thừa bí ẩn từ Chu Tước Mộ, hỏa diễm đốt cháy chư thiên." },
    { id: "thai_co_tinh_than", name: "Thái Cổ Thần Lôi Quyết", rarity: "legendary", minRealm: 35, expMult: 1.25, atkPct: 0.72, defPct: 0.45, buyCost: 1400000, desc: "Triệu hoán Thái Cổ Thần Lôi, kháng Thiên Kiếp cực mạnh." },
    { id: "thien_van_toan_menh", name: "Thiên Vận Nhân Quả Thiên", rarity: "mythic", minRealm: 44, expMult: 1.75, atkPct: 0.95, defPct: 0.85, buyCost: 9500000, desc: "Đại pháp tối cao của Thiên Vận Tông, thấu thị nhân quả." },
    { id: "luc_dao_luan_hoi", name: "Lục Đạo Luân Hồi Chân Kinh", rarity: "mythic", minRealm: 55, expMult: 2.40, atkPct: 1.35, defPct: 1.15, buyCost: 72000000, desc: "Dẫn động lục đạo luân hồi, nghịch chuyển sinh tử." },
    { id: "dap_thien_dao_kinh", name: "Đạp Thiên Vô Thượng Chân Kinh", rarity: "dao", minRealm: 70, expMult: 3.60, atkPct: 2.20, defPct: 1.90, buyCost: 850000000, desc: "Kinh văn của Đạo Tổ Đệ Tứ Bộ, vạn pháp quy nhất!" }
  ];

  // Ý Cảnh & Cửu Đại Bản Nguyên chuẩn Tiên Nghịch!
  // Cấp 0: Chưa ngộ | 1: Sơ Ngộ | 2: Tiểu Thành | 3: Đại Thành | 4: Viên Mãn | 5: Chân Ngã Bản Nguyên
  const DAO_LEVEL_NAMES = ["Chưa Ngộ", "Sơ Ngộ", "Tiểu Thành", "Đại Thành", "Viên Mãn", "Chân Ngã Bản Nguyên"];
  const DAO_LEVEL_MULT = [0, 1, 2.2, 4.5, 8.5, 16];

  const DAOS = [
    { id: "cuc_canh", name: "Cực Cảnh (Huyết Lôi)", type: "Ý Cảnh Nghịch Thiên", rarity: "mythic", insightCost: 30, atkBonus: 0.24, defBonus: 0.06, powerBase: 1400, desc: "Bá đạo nhất Đệ Nhất Bộ! Chỉ xuất hiện khi thần thức vượt qua cực hạn, nhất kích tất sát!" },
    { id: "sat_luc", name: "Sát Lục Bản Nguyên", type: "Bản Nguyên", rarity: "legendary", insightCost: 24, atkBonus: 0.20, defBonus: 0.05, powerBase: 1100, desc: "Hóa giải vạn pháp bằng sát khí vô biên, càng đánh càng cuồng bạo." },
    { id: "sinh_tu", name: "Sinh Tử Ý Cảnh", type: "Bản Nguyên", rarity: "legendary", insightCost: 28, atkBonus: 0.14, defBonus: 0.16, powerBase: 1200, desc: "Nắm giữ ranh giới sinh và tử, hồi phục kiên cường trong trận chiến." },
    { id: "loi_dao", name: "Lôi Đình Bản Nguyên", type: "Bản Nguyên", rarity: "epic", insightCost: 22, atkBonus: 0.18, defBonus: 0.08, powerBase: 1050, desc: "Hấp thụ Thiên Kiếp hóa thành lực lượng của riêng mình!" },
    { id: "hoa_ban_nguyen", name: "Hỏa Chi Bản Nguyên", type: "Ngũ Hành Bản Nguyên", rarity: "rare", insightCost: 18, atkBonus: 0.16, defBonus: 0.04, powerBase: 850, desc: "Nền tảng luyện đan và đốt cháy linh lực đối thủ." },
    { id: "thuy_ban_nguyen", name: "Thủy Chi Bản Nguyên", type: "Ngũ Hành Bản Nguyên", rarity: "rare", insightCost: 18, atkBonus: 0.08, defBonus: 0.14, powerBase: 850, desc: "Nhu khắc cương, hóa giải đan độc và nâng đỡ Tâm Cảnh." },
    { id: "nhan_qua", name: "Nhân Quả Ý Cảnh", type: "Ý Cảnh Chí Cao", rarity: "dao", insightCost: 42, atkBonus: 0.22, defBonus: 0.22, powerBase: 1850, desc: "Đạo của Vương Lâm & Thiên Vận Tử! Trồng nhân gặt quả, nghịch chuyển mệnh số." },
    { id: "chan_gia", name: "Chân Giả Chi Đạo", type: "Ý Cảnh Chí Cao", rarity: "dao", insightCost: 45, atkBonus: 0.24, defBonus: 0.24, powerBase: 1950, desc: "Lấy giả thành chân, trong mộng ngộ đạo bảy vạn năm." },
    { id: "thuc_hu", name: "Thực Hư Bản Nguyên", type: "Ý Cảnh Chí Cao", rarity: "dao", insightCost: 48, atkBonus: 0.26, defBonus: 0.20, powerBase: 2050, desc: "Hư hóa thực, thực hóa hư — bước đệm tối thượng lên Đạp Thiên Cảnh!" },
    { id: "luan_hoi", name: "Luân Hồi Đại Đạo", type: "Hỗn Độn Bản Nguyên", rarity: "dao", insightCost: 55, atkBonus: 0.30, defBonus: 0.28, powerBase: 2400, desc: "Chưởng khống vòng xoáy Luân Hồi, thọ nguyên và chiến lực bùng nổ." }
  ];

  function getSkill(id) { return SKILLS.find((s) => s.id === id); }
  function getDao(id) { return DAOS.find((d) => d.id === id); }

  function upgradeDaoCost(dao, currentLvl) {
    return {
      insight: Math.round(dao.insightCost * Math.pow(2.2, currentLvl)),
      daoDust: Math.max(0, currentLvl >= 2 ? currentLvl * 2 : 0)
    };
  }

  return { SKILLS, DAOS, DAO_LEVEL_NAMES, DAO_LEVEL_MULT, getSkill, getDao, upgradeDaoCost };
})();
