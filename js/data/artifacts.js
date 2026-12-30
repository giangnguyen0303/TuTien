window.TN = window.TN || {};

TN.Artifacts = (function() {
  // Toàn bộ Pháp Bảo, Cổ Bảo, Tiên Bảo chuẩn nguyên tác Tiên Nghịch
  const LIST = [
    // Starter / Race artifacts
    { id: "moc_kiem_co", name: "Hằng Nhạc Thiết Kiếm", slot: "weapon", rarity: "common", power: 45, atk: 18, def: 4, hp: 0, soul: 0, expPct: 0, buyPrice: 0, desc: "Binh khí cơ bản phát cho đệ tử ngoại môn Hằng Nhạc Phái." },
    { id: "thien_nghich_vo", name: "Thiên Nghịch Châu (Vỡ)", slot: "relic", rarity: "legendary", power: 260, atk: 12, def: 15, hp: 40, soul: 25, expPct: 0.12, buyPrice: 0, desc: "Hạt châu đá bí ẩn nhặt ở khe núi, ẩn chứa Mộng Cảnh và Ngũ Hành." },
    { id: "co_than_giap_manh", name: "Mảnh Giáp Cổ Thần", slot: "relic", rarity: "rare", power: 160, atk: 8, def: 32, hp: 140, soul: 0, expPct: 0, buyPrice: 0, desc: "Tàn giáp của chiến sĩ Cổ Thần, hộ thể cực mạnh." },
    { id: "yeu_hoang_nha", name: "Nanh Yêu Hoàng Sơ Cấp", slot: "relic", rarity: "rare", power: 165, atk: 34, def: 6, hp: 30, soul: 10, expPct: 0.04, buyPrice: 0, desc: "Tín vật Yêu Linh Chi Địa, tăng sát lực." },
    { id: "ma_huyet_linh", name: "Huyết Linh Châu", slot: "relic", rarity: "rare", power: 170, atk: 38, def: 0, hp: 20, soul: 18, expPct: 0.05, buyPrice: 0, desc: "Hấp thụ huyết khí thiên địa để cường hóa sát chiêu." },
    { id: "tien_ngoc_boi", name: "Tiên Di Ngọc Bội", slot: "relic", rarity: "rare", power: 160, atk: 6, def: 14, hp: 45, soul: 28, expPct: 0.10, buyPrice: 0, desc: "Tụ linh khí quanh thân, tăng tốc tu hành." },
    { id: "tu_la_nhan", name: "Tu La Nhãn Ấn", slot: "relic", rarity: "epic", power: 210, atk: 44, def: 8, hp: 45, soul: 18, expPct: 0.04, buyPrice: 0, desc: "Khơi dậy sát ý Tu La trong huyết mạch." },
    { id: "duong_hon_dang", name: "Dưỡng Hồn Đèn", slot: "relic", rarity: "legendary", power: 250, atk: 12, def: 10, hp: 20, soul: 65, expPct: 0.08, buyPrice: 0, desc: "Bảo vật nuôi dưỡng nguyên thần, rất hợp Linh Hồn Chi Thể." },
    { id: "thien_an_fragment", name: "Mảnh Ấn Thiên Nhân", slot: "relic", rarity: "mythic", power: 340, atk: 35, def: 28, hp: 100, soul: 50, expPct: 0.14, buyPrice: 0, desc: "Ấn ký cổ xưa của hậu duệ Thiên Nhân." },

    // Shop / Craftable / Lootable Weapons
    { id: "thanh_phong_kiem", name: "Thanh Phong Phi Kiếm", slot: "weapon", rarity: "uncommon", power: 140, atk: 58, def: 8, hp: 0, soul: 12, expPct: 0, buyPrice: 280, desc: "Phi kiếm trung phẩm của tu sĩ Trúc Cơ." },
    { id: "huyet_hoa_phien", name: "Hỏa Phần Xích Viêm Nhận", slot: "weapon", rarity: "rare", power: 460, atk: 185, def: 18, hp: 80, soul: 35, expPct: 0, buyPrice: 2400, desc: "Đoản nhận rèn trong địa hỏa Hỏa Phần Quốc." },
    { id: "van_kiem_quyet_linh", name: "Phá Thiên Kiếm Ý", slot: "weapon", rarity: "epic", power: 1800, atk: 680, def: 40, hp: 150, soul: 120, expPct: 0.04, buyPrice: 18000, desc: "Kiếm khí sắc bén chém rách hư không." },
    { id: "thien_ti_kiem", name: "Thiên Tị Kiếm (Mô Phỏng)", slot: "weapon", rarity: "legendary", power: 9500, atk: 3200, def: 180, hp: 800, soul: 420, expPct: 0.06, buyPrice: 140000, desc: "Lấy sát ý phá thiên, từng là trợ thủ đắc lực của Vương Lâm!" },
    { id: "tu_la_chien_phu", name: "Cổ Ma Chiến Phủ", slot: "weapon", rarity: "legendary", power: 22000, atk: 7400, def: 600, hp: 3200, soul: 300, expPct: 0.02, buyPrice: 680000, desc: "Chém nát tinh cầu trong một kích." },
    { id: "xa_than_xa", name: "Xạ Thần Xa (Cổ Bảo)", slot: "weapon", rarity: "mythic", power: 120000, atk: 38000, def: 4200, hp: 16000, soul: 3600, expPct: 0.08, buyPrice: 4800000, desc: "Cổ bảo tối cường từ Chu Tước Tinh! Bắn xuyên thần hồn đại năng!" },
    { id: "dinh_gioi_la_ban", name: "Diệt Thần Mâu", slot: "weapon", rarity: "mythic", power: 580000, atk: 180000, def: 15000, hp: 65000, soul: 24000, expPct: 0.10, buyPrice: 42000000, desc: "Chiến mâu tụ tập Lôi Đình và Sát Lục Bản Nguyên." },
    { id: "dap_thien_dao_kiem", name: "Nghịch Thiên Đạo Kiếm", slot: "weapon", rarity: "dao", power: 3800000, atk: 1200000, def: 90000, hp: 420000, soul: 180000, expPct: 0.18, buyPrice: 950000000, desc: "Thanh kiếm chém đứt xiềng xích Thiên Đạo, Đạo Bảo tuyệt thế!" },

    // Armor
    { id: "huyen_thiet_bao", name: "Huyền Thiết Pháp Bào", slot: "armor", rarity: "uncommon", power: 125, atk: 0, def: 42, hp: 160, soul: 8, expPct: 0.02, buyPrice: 240, desc: "Áo choàng thêu trận pháp phòng ngự cơ bản." },
    { id: "tran_tu_giap", name: "Quyết Minh Hắc Giáp", slot: "armor", rarity: "rare", power: 520, atk: 18, def: 195, hp: 820, soul: 25, expPct: 0.02, buyPrice: 3100, desc: "Kháng âm sát chi khí của Quyết Minh Cốc." },
    { id: "co_than_lân_y", name: "Cổ Thần Hoàng Tuyền Giáp", slot: "armor", rarity: "epic", power: 2400, atk: 110, def: 860, hp: 4200, soul: 160, expPct: 0.04, buyPrice: 24000, desc: "Giáp trụ ngưng kết từ tinh huyết Hoàng Tuyền." },
    { id: "chu_tuoc_vu_y", name: "Chu Tước Vũ Y", slot: "armor", rarity: "legendary", power: 14500, atk: 650, def: 4200, hp: 19000, soul: 900, expPct: 0.08, buyPrice: 210000, desc: "Thánh y hộ thân của thế hệ Chu Tước tử." },
    { id: "tu_la_ma_giap", name: "Tiên Quân Long Giáp", slot: "armor", rarity: "mythic", power: 165000, atk: 9000, def: 42000, hp: 220000, soul: 8500, expPct: 0.09, buyPrice: 8200000, desc: "Bảo giáp của Tiên Quân thượng cổ Động Phủ Giới." },
    { id: "hon_don_dao_bao", name: "Hỗn Độn Đạo Bào", slot: "armor", rarity: "dao", power: 2900000, atk: 120000, def: 820000, hp: 4200000, soul: 160000, expPct: 0.16, buyPrice: 680000000, desc: "Pháp y dệt từ Hỗn Độn bản nguyên, vạn pháp bất xâm." },

    // Soul / Banners (Tôn Hồn Phiên!)
    { id: "van_hon_phien_so", name: "Cấm Hồn Phiên (Vạn Hồn)", slot: "soul", rarity: "rare", power: 680, atk: 150, def: 30, hp: 80, soul: 260, expPct: 0.05, buyPrice: 3600, desc: "Pháp bảo biểu tượng của Vương Lâm — thu gom vạn du hồn." },
    { id: "ton_hon_phien_thap", name: "Thập Ức Tôn Hồn Phiên", slot: "soul", rarity: "legendary", power: 28000, atk: 5400, def: 1200, hp: 4000, soul: 9800, expPct: 0.10, buyPrice: 460000, desc: "Mười ức oán hồn rít gào, ngay cả Anh Biến/Vấn Đỉnh cũng biến sắc!" },
    { id: "loi_chi_tu_ban", name: "Chí Tôn Tôn Hồn Phiên", slot: "soul", rarity: "mythic", power: 320000, atk: 62000, def: 15000, hp: 48000, soul: 120000, expPct: 0.14, buyPrice: 16000000, desc: "Hội tụ chủ hồn Kim Sắc, trấn áp chư thiên yêu ma." },
    { id: "chan_thien_chuong", name: "Thiên Vận Luân Hồi Chung", slot: "soul", rarity: "dao", power: 3100000, atk: 420000, def: 260000, hp: 900000, soul: 950000, expPct: 0.18, buyPrice: 780000000, desc: "Một tiếng chuông lay động nhân quả luân hồi tam giới." },

    // Domain / Natal Treasures (Bản Mệnh)
    { id: "phong_tien_an", name: "Phong Tiên Ấn", slot: "domain", rarity: "epic", power: 3200, atk: 520, def: 340, hp: 1600, soul: 620, expPct: 0.08, buyPrice: 38000, desc: "Ấn ký phong ấn tiên nhân thượng cổ của Thiên Vận Tông." },
    { id: "dinh_than_thuat_ngoc", name: "Bia Đá Cổ Thần Đồ Ti", slot: "domain", rarity: "legendary", power: 36000, atk: 6200, def: 4800, hp: 22000, soul: 7200, expPct: 0.14, buyPrice: 920000, desc: "Ẩn chứa truyền thừa ký ức của 8 tinh Cổ Thần Đồ Ti!" },
    { id: "luc_dao_ma_van", name: "Lục Đạo Ma Bàn", slot: "domain", rarity: "mythic", power: 420000, atk: 88000, def: 52000, hp: 195000, soul: 95000, expPct: 0.16, buyPrice: 28000000, desc: "Cổ bảo trấn giới của Liên Minh Tu Chân." },
    { id: "that_thai_gioi_tam", name: "Thất Thải Giới Tâm", slot: "domain", rarity: "dao", power: 4600000, atk: 980000, def: 640000, hp: 2800000, soul: 1100000, expPct: 0.25, buyPrice: 1200000000, desc: "Hạt nhân Thất Thải Giới, nắm giữ chân giả thực hư!" },

    // Extra Relics
    { id: "tru_vat_dai_tien", name: "Túi Trữ Vật Không Gian", slot: "relic", rarity: "uncommon", power: 150, atk: 12, def: 12, hp: 60, soul: 15, expPct: 0.06, buyPrice: 380, desc: "Mở rộng trữ lượng linh khí quanh động phủ." },
    { id: "van_nam_co_moc", name: "Ngọc Giản Tư Đồ Nam", slot: "relic", rarity: "epic", power: 3800, atk: 420, def: 280, hp: 1200, soul: 920, expPct: 0.16, buyPrice: 46000, desc: "Ghi chép kinh nghiệm Vấn Đỉnh và Cấm Chế của Tư Đồ Nam." },
    { id: "la_thien_chi_an", name: "La Thiên Tinh Ấn", slot: "relic", rarity: "mythic", power: 280000, atk: 32000, def: 26000, hp: 120000, soul: 65000, expPct: 0.22, buyPrice: 14000000, desc: "Bằng chứng quyền năng của La Thiên Tinh Chủ." }
  ];

  function getById(id) {
    return LIST.find((a) => a.id === id);
  }

  function shopList() {
    return LIST.filter((a) => a.buyPrice > 0);
  }

  // Hệ số tăng theo cấp cường hóa (+0 -> +15)
  function upgradeMult(lvl = 0) {
    return 1 + lvl * 0.14 + Math.pow(Math.max(0, lvl - 5), 1.45) * 0.04;
  }

  function upgradeCost(artifact, curLvl = 0) {
    const rarMult = TN.Constants.RARITIES[artifact.rarity]?.mult || 1;
    return {
      stones: Math.round(120 * rarMult * Math.pow(1.62, curLvl)),
      iron: Math.max(1, Math.round((1 + curLvl * 0.7) * Math.min(4, rarMult)))
    };
  }

  return { LIST, getById, shopList, upgradeMult, upgradeCost };
})();
