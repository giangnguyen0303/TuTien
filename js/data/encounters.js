window.TN = window.TN || {};

TN.Encounters = (function() {
  // 12 Bí Cảnh / Tinh Vực xuyên suốt nguyên tác Tiên Nghịch
  const ZONES = [
    {
      id: "hang_nhac",
      name: "Hằng Nhạc Phái · Ngoại Môn",
      minRealm: 0, staminaCost: 8, rewardMult: 1,
      enemyName: "Sói Linh Độc Nhãn", enemyPowerMult: 0.72,
      desc: "Nơi khởi đầu của Vương Lâm (Thiết Trụ), núi non linh khí loãng nhưng ẩn giấu hạt châu đá."
    },
    {
      id: "hoa_phan",
      name: "Hỏa Phần Quốc · Địa Hỏa Cốc",
      minRealm: 14, staminaCost: 10, rewardMult: 5,
      enemyName: "Tu Sĩ Đan Đỉnh Cốc", enemyPowerMult: 0.85,
      desc: "Đất nước đầy dung nham và dược thảo quý, thích hợp tôi luyện Đan Đạo."
    },
    {
      id: "quyet_minh",
      name: "Quyết Minh Cốc · Sương Độc",
      minRealm: 18, staminaCost: 12, rewardMult: 22,
      enemyName: "Đằng Gia Ám Vệ", enemyPowerMult: 0.92,
      desc: "Thung lũng cấm địa đầy độc khí và âm hồn, cất giấu bí bảo cổ đại."
    },
    {
      id: "tu_ma_hai",
      name: "Tu Ma Hải · Ngoại Hải",
      minRealm: 21, staminaCost: 14, rewardMult: 95,
      enemyName: "Hải Ma Sát Tu", enemyPowerMult: 0.98,
      desc: "Vùng biển vô tận của các tông môn ma đạo, nơi cá lớn nuốt cá bé không kiêng nể."
    },
    {
      id: "co_than_dia",
      name: "Cổ Thần Chi Địa · Đồ Ti Mộ",
      minRealm: 24, staminaCost: 16, rewardMult: 420,
      enemyName: "Huyết Thi Hộ Mộ", enemyPowerMult: 1.05,
      desc: "Thế giới xác của 8 Tinh Cổ Thần Đồ Ti! Cơ hội tuyệt vời đoạt Tinh Huyết Cổ Thần."
    },
    {
      id: "chu_tuoc",
      name: "Chu Tước Tinh · Luyện Hồn Tông",
      minRealm: 28, staminaCost: 16, rewardMult: 1800,
      enemyName: "Tứ Phái Trưởng Lão", enemyPowerMult: 1.08,
      desc: "Hành tinh tu chân cấp 6, nơi Tôn Hồn Phiên uy chấn thiên hạ."
    },
    {
      id: "thien_van",
      name: "Thiên Vận Tông · Tinh La Bàn",
      minRealm: 33, staminaCost: 18, rewardMult: 8200,
      enemyName: "Đệ Tử Thân Truyền Thiên Vận", enemyPowerMult: 1.12,
      desc: "Tông môn bí ẩn của Thiên Vận Tử, đầy rẫy cơ duyên Nhân Quả và đan phương thượng cổ."
    },
    {
      id: "yeu_linh",
      name: "Yêu Linh Chi Địa · Yêu Tướng Thành",
      minRealm: 39, staminaCost: 18, rewardMult: 38000,
      enemyName: "Yêu Tướng Hắc Hổ", enemyPowerMult: 1.15,
      desc: "Cổ Yêu hoành hành, thiên tài địa bảo vô số cho đại năng Đệ Nhị Bộ."
    },
    {
      id: "la_thien",
      name: "La Thiên Tinh Vực · Lôi Tiên Điện",
      minRealm: 45, staminaCost: 20, rewardMult: 190000,
      enemyName: "Lôi Điện Hộ Vệ", enemyPowerMult: 1.18,
      desc: "Bí cảnh Lôi Tiên Điện rèn luyện Lôi Đình Bản Nguyên và tìm kiếm Xạ Thần Xa."
    },
    {
      id: "that_thai",
      name: "Thất Thải Giới · Cửu Dương Cổ Điện",
      minRealm: 54, staminaCost: 22, rewardMult: 1100000,
      enemyName: "Cổ Ma Sứ Giả", enemyPowerMult: 1.22,
      desc: "Thế giới bảy màu ẩn chứa mảnh vỡ Chân Giả & Thực Hư Bản Nguyên."
    },
    {
      id: "gioi_ngoai",
      name: "Giới Ngoại Chiến Trường",
      minRealm: 62, staminaCost: 24, rewardMult: 6500000,
      enemyName: "Giới Ngoại Đại Tôn", enemyPowerMult: 1.28,
      desc: "Chiến trường khốc liệt giữa Tiên Cương Đại Lục và Động Phủ Giới."
    },
    {
      id: "dong_phu",
      name: "Động Phủ Giới · Đạp Thiên Kiều",
      minRealm: 72, staminaCost: 26, rewardMult: 42000000,
      enemyName: "Hư Ảnh Thiên Đạo", enemyPowerMult: 1.35,
      desc: "Đỉnh cao vũ trụ Tiên Nghịch — nơi tranh đoạt bước chân cuối cùng Đạp Thiên Cảnh!"
    }
  ];

  // Các sự kiện đa nhánh lựa chọn (A/B/C) mang đậm hương vị Tiên Nghịch
  const EVENTS = [
    {
      id: "ev_stone_bead",
      minRealm: 0, rarity: "legendary",
      title: "Hạt Châu Đá Bên Khe Suối",
      text: "Trong lúc đốn củi rơi xuống vực sâu, ngươi phát hiện một hạt châu xám xịt có hoa văn kỳ lạ, tỏa ra hơi ấm vi diệu...",
      choices: [
        { label: "Nhỏ máu nhận chủ", risk: 0.2, okText: "Hạt châu chấn động! Dòng linh lực thuần khiết rót vào đan điền!", reward: { expMult: 22, insight: 12, stones: 80, lucky: true }, failText: "Thần thức bị phản phệ nhẹ, mất ít khí huyết nhưng vẫn thu được linh thạch.", fail: { hpLoss: 0.15, stones: 30 } },
        { label: "Cẩn thận giấu đi mang về nghiên cứu", risk: 0, okText: "Sự thận trọng của ngươi tránh được nguy hiểm, đồng thời ngộ ra chút tâm đắc.", reward: { expMult: 10, insight: 8, herbs: 3 } }
      ]
    },
    {
      id: "ev_situ_nan",
      minRealm: 10, rarity: "mythic",
      title: "Tàn Hồn Đợi Ngàn Năm (Tư Đồ Nam?)",
      text: "Trong hạt châu chợt vang lên tiếng cười ngạo nghễ: "Tiểu tử, ngươi muốn nghịch thiên cải mệnh không? Đưa ta xem tư chất ngươi!"",
      choices: [
        { label: "Cung kính thỉnh giáo đạo pháp", risk: 0, okText: "Tiền bối chỉ điểm khẩu quyết tu hành và ban cho ngộ tính hiếm có!", reward: { expMult: 38, insight: 26, soulShards: 8, lucky: true } },
        { label: "Hỏi bí kíp Tôn Hồn Phiên & Đấu Pháp", risk: 0.25, okText: "Ngươi thu nhận tàn quyển Cấm Chế, chiến lực đột tăng!", reward: { expMult: 20, iron: 6, soulShards: 16, chanceArtifact: "van_hon_phien_so" }, failText: "Tiền bối chê ngươi tham lam, quất một đạo thần thức làm nhói đầu.", fail: { demon: 10, expMult: 8 } }
      ]
    },
    {
      id: "ev_pill_furnace",
      minRealm: 0, rarity: "uncommon",
      title: "Động Phủ Đan Sư Bỏ Hoang",
      text: "Lớp cấm chế cổ đã suy yếu, bên trong thoang thoảng mùi đan hương trăm năm chưa tan.",
      choices: [
        { label: "Phá trận lấy toàn bộ dược thảo", risk: 0.28, okText: "Thu hoạch đầy túi dược liệu tươi ngon và linh thảo hiếm!", reward: { herbs: 8, rareHerbs: 2, stones: 120 }, failText: "Chạm phải độc trận, cơ thể nhiễm nhẹ đan độc.", fail: { toxin: 12, herbs: 4 } },
        { label: "Chỉ thu gom ngọc giản ghi chép đan phương", risk: 0, okText: "Kinh nghiệm Luyện Đan tăng mạnh!", reward: { alchemyXp: 35, insight: 10, herbs: 3 } }
      ]
    },
    {
      id: "ev_corpse_sect",
      minRealm: 14, rarity: "rare",
      title: "Đoạt Xá Của Lão Quái Nguyên Anh",
      text: "Một đạo nguyên thần hắc ám gào thét lao tới: "Thân thể ngươi không tệ, nhường lại cho lão phu!"",
      choices: [
        { label: "Vận dụng ý chí phản sát, luyện hóa tàn hồn!", risk: 0.35, okText: "Đại thắng! Hấp thu toàn bộ ký ức và bảo vật của lão quái!", reward: { expMult: 45, soulShards: 15, stones: 280, insight: 15, lucky: true }, failText: "Đánh đuổi được nhưng đạo tâm rung động sinh Tâm Ma.", fail: { hpLoss: 0.22, demon: 14, stones: 60 } },
        { label: "Kích phát phù lục độn thổ đào thoát", risk: 0.05, okText: "Thoát thân an toàn, nhặt được ít linh thạch rơi vãi dọc đường.", reward: { stones: 75, herbs: 2 } }
      ]
    },
    {
      id: "ev_ancient_god_drop",
      minRealm: 22, rarity: "legendary",
      title: "Huyết Tinh Cổ Thần Trôi Nổi",
      text: "Giữa khe nứt không gian xuất hiện một giọt máu hoàng kim nặng tựa núi Thái Sơn!",
      choices: [
        { label: "Thôn phệ luyện hóa vào nhục thân!", risk: 0.32, okText: "Nhục thân gầm vang! Tinh huyết Cổ Thần tăng vọt!", reward: { blood: 48, expMult: 36, starOre: 4, lucky: true }, failText: "Khí huyết quá cuồng bạo làm rách kinh mạch, nhưng vẫn hấp thu được phần nhỏ.", fail: { hpLoss: 0.28, blood: 18 } },
        { label: "Dùng ngọc bình phong ấn thu lấy", risk: 0, okText: "Thu được Tinh Thiết và Dược Thảo hiếm rất quý giá.", reward: { rareHerbs: 4, starOre: 3, stones: 320 } }
      ]
    },
    {
      id: "ev_dao_tree",
      minRealm: 24, rarity: "epic",
      title: "Cổ Thụ Ngộ Đạo Dưới Vòm Tinh Không",
      text: "Mỗi chiếc lá trên cổ thụ phản chiếu một đạo sinh tử nhân quả.",
      choices: [
        { label: "Ngồi thiền 3 ngày cảm ngộ đạo vận", risk: 0, okText: "Trong lòng sáng tỏ! Ngộ Tính Đạo Tâm tăng mạnh!", reward: { insight: 32, daoDust: 2, expMult: 25, lucky: true } },
        { label: "Chặt một cành gỗ làm nguyên liệu luyện khí", risk: 0.35, okText: "Thu hoạch nguyên liệu luyện bảo quý hiếm!", reward: { starOre: 5, iron: 10, stones: 400 }, failText: "Phản phệ nhân quả! Sinh ra Tâm Ma nặng.", fail: { demon: 18, starOre: 2 } }
      ]
    },
    {
      id: "ev_mortal_karma",
      minRealm: 18, rarity: "rare",
      title: "Hóa Phàm 10 Năm — Tiệm Rèn Gỗ",
      text: "Để đột phá bình cảnh, ngươi nhớ lại lời dặn: "Hóa phàm không phải làm người thường, mà là nhìn thấu sinh lão bệnh tử."",
      choices: [
        { label: "An tĩnh khắc tượng gỗ, ngộ đạo nhân sinh", risk: 0, okText: "Tâm Cảnh viên mãn! Rửa sạch Tâm Ma & Đan Độc, tăng ngộ tính!", reward: { cleanse: 45, insight: 28, expMult: 28, lucky: true } },
        { label: "Giúp thôn làng chém yêu thú trừ hại", risk: 0.12, okText: "Công đức viên mãn, được trời đất ưu ái ban khí vận và linh thạch.", reward: { stones: 240, soulShards: 8, charm: 1 } }
      ]
    },
    {
      id: "ev_auction_secret",
      minRealm: 10, rarity: "uncommon",
      title: "Hội Đấu Giá Bí Mật Ở Thành Tu Chân",
      text: "Trên đài đấu giá xuất hiện một rương cổ chưa giám định được giá trị.",
      choices: [
        { label: "Dùng linh thạch mua đứt rương cổ", risk: 0.3, okText: "Mở ra! Bên trong là linh thảo trăm năm & lệnh gia tốc!", reward: { rareHerbs: 3, iron: 5, warpTokens: 1, lucky: true }, failText: "Chỉ là một mảnh sắt vụn... nhưng cũng rèn thêm Tinh Thiết.", fail: { iron: 2 } },
        { label: "Bỏ qua, âm thầm rời đi tránh bị để mắt", risk: 0, okText: "Tránh được tai họa giết người đoạt bảo, thu thêm ít tài nguyên an toàn.", reward: { stones: 95, herbs: 3 } }
      ]
    },
    {
      id: "ev_lightning_pool",
      minRealm: 26, rarity: "epic",
      title: "Hồ Lôi Đình Thượng Cổ",
      text: "Sấm sét tím vạn dặm tụ lại thành đầm lầy, sức mạnh hủy diệt khiến vạn vật run rẩy.",
      choices: [
        { label: "Nhảy vào hồ rèn thể & luyện Lôi Hồn", risk: 0.36, okText: "Thể phách lột xác! Thu hoạch đạo trần & kinh nghiệm khổng lồ!", reward: { expMult: 52, blood: 35, daoDust: 3, insight: 22, lucky: true }, failText: "Bị sấm đánh cháy sém da thịt, nhưng ý chí càng thêm cứng cỏi.", fail: { hpLoss: 0.3, expMult: 18 } },
        { label: "Hứng lấy tia lôi điện bên rìa hồ", risk: 0.08, okText: "Thu được Lôi tinh hóa thành linh thạch và ngộ tính.", reward: { stones: 380, insight: 14, iron: 6 } }
      ]
    },
    {
      id: "ev_heaven_bridge",
      minRealm: 60, rarity: "dao",
      title: "Hư Ảnh Đạp Thiên Kiều Hiện Thế",
      text: "Một cây cầu trắng đen bắc ngang tinh không, cuối cầu có bóng người mặc hắc bào quay lưng nhìn ngươi...",
      choices: [
        { label: "Quỳ một gối vấn đạo, lắng nghe dư âm", risk: 0, okText: "Nghe được tiếng vọng của Chân Ngã! Ngộ Tính & Đạo Trần bùng nổ!", reward: { insight: 95, daoDust: 10, expMult: 65, charm: 1, lucky: true } },
        { label: "Gầm thét xuất quyền thử uy lực", risk: 0.4, okText: "Một quyền chấn động cầu hư ảnh! Lĩnh ngộ sát lực tuyệt đỉnh!", reward: { expMult: 90, blood: 80, daoDust: 12, lucky: true }, failText: "Bị uy áp hất bay vạn dặm, trọng thương nhưng mở rộng tâm cảnh.", fail: { hpLoss: 0.35, insight: 40 } }
      ]
    },
    {
      id: "ev_immortal_herb",
      minRealm: 12, rarity: "rare",
      title: "Linh Dược Ngàn Năm Tự Sinh Linh Trí",
      text: "Một gốc thảo dược lấp lánh ánh ngọc bỏ chạy giữa khe đá, mùi thơm khiến linh lực sôi trào!",
      choices: [
        { label: "Dùng Cấm Chế vây bắt", risk: 0.18, okText: "Bắt gọn! Thu được vô số dược liệu & dược liệu hiếm!", reward: { herbs: 10, rareHerbs: 4, alchemyXp: 30, lucky: true }, failText: "Chỉ giữ lại được vài chiếc lá rụng nhưng cũng rất quý.", fail: { herbs: 4 } },
        { label: "Trồng lại vào Thiên Nghịch Châu", risk: 0, okText: "Linh dược an tâm cắm rễ, ban thưởng Lệnh Gia Tốc và Dược Liệu!", reward: { herbs: 6, rareHerbs: 2, warpTokens: 1 } }
      ]
    },
    {
      id: "ev_tomb_treasure",
      minRealm: 18, rarity: "epic",
      title: "Mộ Cổ Của Tiền Bối Phế Khư",
      text: "Một tòa cung điện chôn sâu dưới lòng đất mở cửa, trước mặt là ba đạo ánh sáng lấp lánh.",
      choices: [
        { label: "Chọn đạo ánh sáng Đỏ (Sát Phạt Cổ Bảo)", risk: 0.25, okText: "Cơ duyên ngập trời! Nhận tinh thiết, linh thạch & cơ hội ra Cổ Bảo!", reward: { stones: 320, starOre: 4, iron: 8, chanceArtifact: "thien_ti_kiem" }, failText: "Sát khí xâm nhập tâm trí, chịu chút tổn hại.", fail: { demon: 12, stones: 100 } },
        { label: "Chọn đạo ánh sáng Vàng (Truyền Thừa Luyện Đan)", risk: 0, okText: "Thu được Đan phương bí ẩn và Hộ Tâm Phù!", reward: { alchemyXp: 45, herbs: 9, rareHerbs: 3, charm: 1 } }
      ]
    }
  ];

  function getZone(id) { return ZONES.find((z) => z.id === id) || ZONES[0]; }
  function unlockedZones(realmIdx) { return ZONES.filter((z) => realmIdx >= z.minRealm); }

  function pickEvent(realmIdx) {
    const pool = EVENTS.filter((e) => realmIdx >= e.minRealm);
    return pool[Math.floor(Math.random() * pool.length)] || EVENTS[0];
  }

  return { ZONES, EVENTS, getZone, unlockedZones, pickEvent };
})();
