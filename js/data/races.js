window.TN = window.TN || {};

TN.Races = (function() {
  const LIST = [
    {
      id: "pham_nhan",
      name: "Phàm Nhân Tộc",
      tier: "common",
      weight: 34,
      icon: "🪨",
      badge: "Nghịch Thiên Nguyên Bản",
      origin: "Xuất thân sơn thôn hẻo lánh Triệu Quốc, không có linh căn xuất chúng, chỉ có ý chí sắt đá và cơ duyên nhặt được hạt châu đá thần bí.",
      desc: "Tư chất khởi đầu bình phàm nhưng không bị trói buộc bởi thiên đạo. Khởi đầu mở sẵn Thiên Nghịch Châu · Mộng Cảnh!",
      mods: {
        expRate: 1.0, bodyMult: 1.0, atkMult: 1.0, soulMult: 1.05,
        luckBonus: 8, comprehension: 1.28, alchemyBonus: 1.05, tribResist: 1.22,
        heartDemonResist: 1.35, bloodlineGain: 1.0
      },
      startBonus: { stones: 40, spirit: 10, lifespan: 10, realmIndex: 0, artifact: "thien_nghich_vo" },
      traitText: "+28% Ngộ Tính • +22% Kháng Lôi Kiếp • +35% Kháng Tâm Ma • Khởi đầu có Thiên Nghịch Châu (Vỡ)"
    },
    {
      id: "co_than",
      name: "Cổ Thần Tộc",
      tier: "rare",
      weight: 14,
      icon: "🗿",
      badge: "Huyết Mạch Đồ Ti",
      origin: "Hậu duệ Cổ Thần viễn cổ mang dấu ấn Tinh Thần giữa mi tâm. Không tranh linh khí phù du mà lấy tinh lực trời đất rèn nhục thân bất diệt.",
      desc: "Sức mạnh thể phách vô địch, khí huyết cuồn cuộn, cực kỳ kháng Lôi Kiếp nhưng tốc độ tu luyện Đan Đạo hơi chậm.",
      mods: {
        expRate: 1.02, bodyMult: 1.65, atkMult: 1.28, soulMult: 0.92,
        luckBonus: 4, comprehension: 0.95, alchemyBonus: 0.85, tribResist: 1.35,
        heartDemonResist: 1.1, bloodlineGain: 1.6
      },
      startBonus: { stones: 50, spirit: 5, lifespan: 40, realmIndex: 0, artifact: "co_than_giap_manh" },
      traitText: "+65% Thể Phách/HP • +28% Công • +35% Kháng Kiếp • +60% Tinh Huyết Cổ Tộc"
    },
    {
      id: "co_yeu",
      name: "Cổ Yêu Tộc",
      tier: "uncommon",
      weight: 16,
      icon: "🐉",
      badge: "Yêu Linh Chi Địa",
      origin: "Sinh ra giữa Yêu Linh Chi Địa hồng hoang, mang tinh huyết Yêu Hoàng cổ đại, linh giác nhạy bén với thiên tài địa bảo.",
      desc: "Công kích sắc bén, khí vận thịnh vượng, luyện hóa đan dược và tìm cơ duyên bí cảnh cực thuận lợi.",
      mods: {
        expRate: 1.08, bodyMult: 1.22, atkMult: 1.35, soulMult: 1.0,
        luckBonus: 16, comprehension: 1.02, alchemyBonus: 1.12, tribResist: 1.02,
        heartDemonResist: 0.95, bloodlineGain: 1.35
      },
      startBonus: { stones: 65, spirit: 8, lifespan: 30, realmIndex: 0, artifact: "yeu_hoang_nha" },
      traitText: "+35% Công • +22% Thể • +16 Khí Vận • +12% Luyện Đan"
    },
    {
      id: "co_ma",
      name: "Cổ Ma Tộc",
      tier: "rare",
      weight: 12,
      icon: "🩸",
      badge: "Tu Ma Hải Sát Đạo",
      origin: "Tu hành giữa huyết hải Tu Ma Hải, tôn sùng quy luật cá lớn nuốt cá bé, lấy sát lục ngưng tụ Ma Đạo Ý Cảnh.",
      desc: "Sát lực cực mạnh và thu lợi cao khi Đấu Pháp, nhưng Tâm Ma tích tụ nhanh hơn nếu không giữ vững đạo tâm.",
      mods: {
        expRate: 1.1, bodyMult: 1.18, atkMult: 1.52, soulMult: 1.15,
        luckBonus: 2, comprehension: 1.06, alchemyBonus: 0.92, tribResist: 0.95,
        heartDemonResist: 0.8, bloodlineGain: 1.3
      },
      startBonus: { stones: 55, spirit: 12, lifespan: 25, realmIndex: 0, artifact: "ma_huyet_linh" },
      traitText: "+52% Công • +15% Thần Thức • +10% Tu Vi • Đấu Pháp thưởng lớn (dễ sinh Tâm Ma)"
    },
    {
      id: "tien_di",
      name: "Tiên Di Tộc",
      tier: "uncommon",
      weight: 14,
      icon: "🪷",
      badge: "Động Phủ Tiên Tộc",
      origin: "Mang trong mình huyết mạch tiên nhân thời thượng cổ còn sót lại trong Động Phủ Giới, trời sinh thân cận linh khí và đan đạo.",
      desc: "Tốc độ hấp thụ linh khí và thành tựu Luyện Đan đứng đầu chư tộc, khởi đầu thẳng Ngưng Khí Tầng 2.",
      mods: {
        expRate: 1.24, bodyMult: 0.95, atkMult: 1.0, soulMult: 1.18,
        luckBonus: 10, comprehension: 1.15, alchemyBonus: 1.38, tribResist: 1.05,
        heartDemonResist: 1.1, bloodlineGain: 1.0
      },
      startBonus: { stones: 90, spirit: 18, lifespan: 35, realmIndex: 2, artifact: "tien_ngoc_boi" },
      traitText: "+24% Tu Vi • +38% Luyện Đan • +18% Thần Thức • Khởi đầu Ngưng Khí Tầng 2"
    },
    {
      id: "tu_la",
      name: "Tu La Tộc",
      tier: "epic",
      weight: 5,
      icon: "⚔️",
      badge: "Huyết Chiến Bất Khuất",
      origin: "Tộc nhân Tu La sinh tồn trong chiến loạn liên miên, càng đứng trước ranh giới sinh tử chiến ý càng bộc phát kinh thiên.",
      desc: "Chuyên tinh Sát Phạt & Đấu Pháp, phá giáp mạnh mẽ và dễ lĩnh ngộ Sát Lục Ý Cảnh.",
      mods: {
        expRate: 1.08, bodyMult: 1.32, atkMult: 1.48, soulMult: 1.08,
        luckBonus: 6, comprehension: 1.1, alchemyBonus: 0.9, tribResist: 1.12,
        heartDemonResist: 0.92, bloodlineGain: 1.25
      },
      startBonus: { stones: 75, spirit: 15, lifespan: 25, realmIndex: 1, artifact: "tu_la_nhan" },
      traitText: "+48% Công • +32% Thể • +12% Kháng Kiếp • Chiến ý càng thấp máu càng hung hãn"
    },
    {
      id: "linh_hon",
      name: "Linh Hồn Chi Thể",
      tier: "legendary",
      weight: 3,
      icon: "👻",
      badge: "Đoạt Xá Cổ Hồn",
      origin: "Một tàn hồn đại năng thời viễn cổ thoát khỏi Luân Hồi, nương nhờ thân xác mới để tái nhập đạo lộ.",
      desc: "Thần thức và ngộ tính siêu phàm, lĩnh ngộ Ý Cảnh nhanh gấp bội nhưng nhục thân yếu mỏng.",
      mods: {
        expRate: 1.2, bodyMult: 0.78, atkMult: 1.12, soulMult: 1.7,
        luckBonus: 12, comprehension: 1.45, alchemyBonus: 1.25, tribResist: 0.92,
        heartDemonResist: 1.25, bloodlineGain: 0.9
      },
      startBonus: { stones: 100, spirit: 35, lifespan: 50, realmIndex: 2, artifact: "duong_hon_dang" },
      traitText: "+70% Thần Thức • +45% Ngộ Tính • +25% Luyện Đan • Nhục thân mỏng (-22% Thể)"
    },
    {
      id: "thien_nhan",
      name: "Thiên Nhân Hậu Duệ",
      tier: "mythic",
      weight: 2,
      icon: "🌌",
      badge: "Cực Hiếm · Đạp Thiên Chi Mạch",
      origin: "Huyết mạch Thiên Nhân hiếm hoi sót lại sau đại kiếp Giới Ngoại, trời đất ưu ái, vạn pháp quy tâm.",
      desc: "Chủng tộc truyền thuyết! Toàn diện mọi phương diện từ tốc độ tu luyện, ngộ đạo bản nguyên đến kháng lôi kiếp.",
      mods: {
        expRate: 1.32, bodyMult: 1.28, atkMult: 1.28, soulMult: 1.38,
        luckBonus: 22, comprehension: 1.35, alchemyBonus: 1.22, tribResist: 1.32,
        heartDemonResist: 1.25, bloodlineGain: 1.4
      },
      startBonus: { stones: 150, spirit: 30, lifespan: 60, realmIndex: 3, artifact: "thien_an_fragment" },
      traitText: "+32% Tu Vi • +35% Ngộ Tính • +32% Kháng Kiếp • +22 Khí Vận • Khởi đầu Ngưng Khí Tầng 3"
    }
  ];

  const TALENTS = [
    { id: "cuc_canh_phoi", name: "Cực Cảnh Phôi Thai", tier: "mythic", desc: "Công kích +20%, dễ ngộ Cực Cảnh Huyết Lôi.", mod: { atk: 0.2, comp: 0.1 } },
    { id: "nghich_thien_chi_tu", name: "Nghịch Thiên Chi Tử", tier: "legendary", desc: "Tốc độ tu luyện +18%, kháng Lôi Kiếp +15%.", mod: { exp: 0.18, trib: 0.15 } },
    { id: "dan_tam_thong", name: "Đan Tâm Thông Minh", tier: "rare", desc: "Hiệu quả luyện đan +25%, giảm đan độc.", mod: { alch: 0.25 } },
    { id: "khi_van_chi_vuong", name: "Khí Vận Chi Vương", tier: "epic", desc: "Khí Vận +18, tăng tỷ lệ gặp kỳ ngộ lớn.", mod: { luck: 18 } },
    { id: "co_than_cot", name: "Cổ Thần Cốt Cách", tier: "epic", desc: "Thể phách +22%, tích lũy Tinh Huyết +25%.", mod: { body: 0.22 } },
    { id: "sat_than_menh", name: "Độc Cô Sát Tinh", tier: "rare", desc: "Công kích +15%, phần thưởng Đấu Pháp +20%.", mod: { atk: 0.15 } },
    { id: "cam_che_ky_tai", name: "Cấm Chế Kỳ Tài", tier: "rare", desc: "Lĩnh ngộ Ý Cảnh +20%, Thần Thức +15%.", mod: { soul: 0.15, comp: 0.2 } },
    { id: "tam_nhu_chi_thuy", name: "Tâm Như Chỉ Thủy", tier: "uncommon", desc: "Tâm Cảnh ổn định, kháng Tâm Ma +30%.", mod: { demon: 0.3 } },
    { id: "loi_dao_than_the", name: "Lôi Đạo Thần Thể", tier: "epic", desc: "Kháng Lôi Kiếp +25%, Tu Vi +10%.", mod: { trib: 0.25, exp: 0.1 } },
    { id: "thanh_van_tu_chat", name: "Linh Căn Song Tu", tier: "uncommon", desc: "Tu Vi +12%, linh thạch thu nhập +15%.", mod: { exp: 0.12 } },
    { id: "thuy_moc_cu_tuc", name: "Mộc Linh Dược Thể", tier: "uncommon", desc: "Sinh trưởng dược thảo +25%, Hồi phục +15%.", mod: { alch: 0.15, body: 0.1 } },
    { id: "can_cu_bu_thong_minh", name: "Bền Bỉ Vững Tâm", tier: "common", desc: "Kháng Tâm Ma +15%, giảm tiêu hao thể lực lịch luyện.", mod: { demon: 0.15, luck: 5 } }
  ];

  function rollRace() {
    const total = LIST.reduce((s, r) => s + r.weight, 0);
    let r = Math.random() * total;
    for (const item of LIST) {
      r -= item.weight;
      if (r <= 0) return item;
    }
    return LIST[0];
  }

  function rollTalents(count = 3) {
    const pool = [...TALENTS];
    const picked = [];
    for (let i = 0; i < count && pool.length > 0; i++) {
      const idx = Math.floor(Math.random() * pool.length);
      picked.push(pool.splice(idx, 1)[0]);
    }
    return picked;
  }

  function getById(id) {
    return LIST.find((r) => r.id === id) || LIST[0];
  }

  function getTalentById(id) {
    return TALENTS.find((t) => t.id === id);
  }

  return { LIST, TALENTS, rollRace, rollTalents, getById, getTalentById };
})();
