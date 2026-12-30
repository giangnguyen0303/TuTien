window.TN = window.TN || {};

TN.Realms = (function() {
  // Xây dựng ĐẦY ĐỦ 4 BỘ TU VI TIÊN NGHỊCH (> 85 bậc chi tiết)
  // Thiết kế tốc độ cân bằng: Người chơi tích cực + bế quan offline + luyện đan + Thiên Nghịch Châu
  // sẽ đạt Trúc Cơ trong phiên đầu (~20p), Hóa Thần ngày 2-3, Vấn Đỉnh ngày 4-5,
  // Toái Niết ngày 6-7, Không Kiếp ngày 9-11, Đạp Thiên ngày 12-15!
  const STAGES = [];

  function push(major, sub, step, opts = {}) {
    const idx = STAGES.length;
    const isMajorBreak = !!opts.isMajorBreak;
    const isTrib = !!opts.tribulation;
    STAGES.push({
      index: idx,
      major,
      sub,
      fullName: sub ? `${major} · ${sub}` : major,
      step,                // 0: Phàm Nhân, 1..4: Đệ Nhất/Nhị/Tam/Tứ Bộ
      stepLabel: step === 0 ? "Phàm Trần" : step === 1 ? "Đệ Nhất Bộ" : step === 2 ? "Đệ Nhị Bộ" : step === 3 ? "Đệ Tam Bộ" : "Đệ Tứ Bộ",
      expReq: opts.expReq || 100,
      baseExpPerSec: opts.baseRate || 1,
      statScale: opts.statScale || 1,
      lifespanBonus: opts.lifespanBonus || 0,
      isMajorBreak,
      tribulation: isTrib,
      tribPower: opts.tribPower || 0,
      minDaoLevel: opts.minDaoLevel || 0,
      minBloodStar: opts.minBloodStar || 0,
      realmPower: opts.realmPower || 10,
      desc: opts.desc || ""
    });
  }

  // ===== PHÀM TRẦN =====
  push("Phàm Nhân", "Luyện Thể Sơ Cơ", 0, {
    expReq: 90, baseRate: 2.2, statScale: 1, realmPower: 20, lifespanBonus: 0,
    desc: "Phàm nhân chưa dẫn khí nhập thể, thọ nguyên trăm năm."
  });

  // ===== ĐỆ NHẤT BỘ: NGƯNG KHÍ 15 TẦNG =====
  for (let i = 1; i <= 15; i++) {
    const req = Math.round(130 * Math.pow(1.31, i - 1));
    push("Ngưng Khí Kỳ", `Tầng ${i}`, 1, {
      expReq: req,
      baseRate: +(2.8 * Math.pow(1.19, i - 1)).toFixed(2),
      statScale: +(1.25 * Math.pow(1.16, i - 1)).toFixed(2),
      realmPower: Math.round(60 * Math.pow(1.24, i - 1)),
      lifespanBonus: i === 15 ? 40 : 4,
      isMajorBreak: i === 15,
      tribulation: false,
      desc: i === 1 ? "Dẫn thiên địa linh khí nhập đan điền, chính thức nhập môn tu tiên."
           : i === 15 ? "Ngưng Khí đại viên mãn, đan điền tràn đầy sương khí, chuẩn bị Trúc Cơ!"
           : `Tích tụ linh khí ở tầng thứ ${i} (nguyên tác Hằng Nhạc Phái phân 15 tầng).`
    });
  }

  // Hàm sinh đại cảnh giới 4 tiểu tầng (Sơ/Trung/Hậu/Đại Viên Mãn)
  const SUBS_4 = ["Sơ Kỳ", "Trung Kỳ", "Hậu Kỳ", "Đại Viên Mãn"];
  const SUBS_3 = ["Sơ Kỳ", "Trung Kỳ", "Hậu Kỳ"];

  function addMajorGroup(major, step, subs, baseReq, reqGrow, baseRate, rateGrow, baseStat, statGrow, basePower, powerGrow, opts = {}) {
    subs.forEach((sub, j) => {
      const isLast = j === subs.length - 1;
      push(major, sub, step, {
        expReq: Math.round(baseReq * Math.pow(reqGrow, j)),
        baseRate: +(baseRate * Math.pow(rateGrow, j)).toFixed(2),
        statScale: +(baseStat * Math.pow(statGrow, j)).toFixed(2),
        realmPower: Math.round(basePower * Math.pow(powerGrow, j)),
        lifespanBonus: opts.lifePerSub ? opts.lifePerSub : (isLast ? (opts.lifeBonus || 0) : 0),
        isMajorBreak: isLast,
        tribulation: isLast && !!opts.tribEnd,
        tribPower: isLast ? (opts.tribPower || 0) : 0,
        minDaoLevel: isLast ? (opts.minDao || 0) : 0,
        minBloodStar: isLast ? (opts.minBlood || 0) : 0,
        desc: opts.desc ? `${opts.desc} (${sub})` : `${major} ${sub}`
      });
    });
  }

  // Trúc Cơ (Phiên 1 -> Đầu Ngày 1)
  addMajorGroup("Trúc Cơ Kỳ", 1, SUBS_4, 12000, 1.55, 16, 1.24, 14, 1.22, 1800, 1.32, {
    lifePerSub: 25, tribEnd: false,
    desc: "Linh khí hóa dịch, xây dựng nền móng đạo cơ bất hoại."
  });

  // Kết Đan (Ngày 1)
  addMajorGroup("Kết Đan Kỳ", 1, SUBS_4, 85000, 1.65, 58, 1.25, 38, 1.24, 8200, 1.34, {
    lifePerSub: 55, tribEnd: true, tribPower: 0.45,
    desc: "Linh dịch ngưng tụ thành Kim Đan trong đan điền, thọ nguyên đại tăng."
  });

  // Nguyên Anh (Ngày 2)
  addMajorGroup("Nguyên Anh Kỳ", 1, SUBS_4, 520000, 1.72, 195, 1.26, 105, 1.26, 36000, 1.36, {
    lifePerSub: 130, tribEnd: true, tribPower: 0.55,
    desc: "Phá đan thành anh, nguyên thần bất diệt ngay cả khi nhục thân tổn hại."
  });

  // Hóa Thần (Ngày 3) — yêu cầu ngộ Ý Cảnh sơ khai!
  addMajorGroup("Hóa Thần Kỳ", 1, SUBS_4, 2800000, 1.78, 640, 1.28, 290, 1.28, 160000, 1.38, {
    lifePerSub: 260, tribEnd: true, tribPower: 0.65, minDao: 1,
    desc: "Hóa thần quy đạo, phải ngộ ra Ý Cảnh mới có thể dung nạp Tiên Khí."
  });

  // Anh Biến (Ngày 4)
  addMajorGroup("Anh Biến Kỳ", 1, SUBS_4, 14500000, 1.82, 2100, 1.29, 820, 1.28, 720000, 1.4, {
    lifePerSub: 480, tribEnd: true, tribPower: 0.72,
    desc: "Chuyển hóa toàn bộ linh lực thành Tiên Lực thuần khiết, lột xác siêu phàm."
  });

  // Vấn Đỉnh (Ngày 5)
  addMajorGroup("Vấn Đỉnh Kỳ", 1, SUBS_4, 76000000, 1.88, 6800, 1.3, 2400, 1.3, 3300000, 1.42, {
    lifePerSub: 900, tribEnd: true, tribPower: 0.82, minDao: 2,
    desc: "Đỉnh phong Đệ Nhất Bộ, một chưởng dời núi lấp biển, vấn đỉnh thiên địa!"
  });

  // ===== CHUYỂN TIẾP: ÂM HƯ & DƯƠNG THỰC (Ngày 6) =====
  addMajorGroup("Âm Hư Kỳ", 2, ["Sơ Kỳ", "Trung Kỳ", "Đại Thành"], 420000000, 1.9, 22000, 1.32, 6800, 1.3, 15000000, 1.44, {
    lifePerSub: 1500, tribEnd: true, tribPower: 0.88,
    desc: "Nguyên thần thoát khỏi ràng buộc âm dương, bước chân vào cửa ngõ Đệ Nhị Bộ."
  });
  addMajorGroup("Dương Thực Kỳ", 2, ["Sơ Kỳ", "Trung Kỳ", "Đại Thành"], 1900000000, 1.95, 68000, 1.32, 18500, 1.32, 68000000, 1.45, {
    lifePerSub: 2200, tribEnd: true, tribPower: 0.94, minDao: 3,
    desc: "Âm hư hóa Dương thực, ngưng luyện Tiên Thể Chân Chính."
  });

  // ===== ĐỆ NHỊ BỘ: NIẾT BÀN TAM CẢNH (Ngày 7-8) =====
  addMajorGroup("Khuy Niết Kỳ", 2, SUBS_3, 8.8e9, 2.0, 215000, 1.34, 52000, 1.34, 3.1e8, 1.48, {
    lifePerSub: 3500, tribEnd: true, tribPower: 1.0,
    desc: "Dòm ngó Niết Bàn thiên đạo, bắt đầu chuyển hóa nguyên lực thành đạo tắc."
  });
  addMajorGroup("Tịnh Niết Kỳ", 2, SUBS_3, 4.2e10, 2.05, 680000, 1.35, 148000, 1.34, 1.4e9, 1.5, {
    lifePerSub: 5000, tribEnd: true, tribPower: 1.05, minBlood: 2,
    desc: "Tịnh hóa bản nguyên, đạo tâm kiên cố không nhiễm hồng trần."
  });
  addMajorGroup("Toái Niết Kỳ", 2, SUBS_3, 2.1e11, 2.1, 2200000, 1.35, 420000, 1.35, 6.8e9, 1.52, {
    lifePerSub: 8000, tribEnd: true, tribPower: 1.12, minDao: 4,
    desc: "Nghiền nát Niết Bàn cũ, chuẩn bị đối mặt Thiên Nhân Ngũ Suy kinh hồn!"
  });

  // ===== THIÊN NHÂN NGŨ SUY (5 KIẾP) =====
  for (let s = 1; s <= 5; s++) {
    push("Thiên Nhân Ngũ Suy", `Đệ ${s} Suy`, 2, {
      expReq: Math.round(1.1e12 * Math.pow(1.68, s - 1)),
      baseRate: +(7.5e6 * Math.pow(1.32, s - 1)).toFixed(0),
      statScale: Math.round(1.2e6 * Math.pow(1.26, s - 1)),
      realmPower: Math.round(3.4e10 * Math.pow(1.42, s - 1)),
      lifespanBonus: 12000,
      isMajorBreak: s === 5,
      tribulation: true,
      tribPower: 1.15 + s * 0.06,
      desc: `Suy kiếp thứ ${s}/5 để phá vỡ lồng giam tinh không, bước vào Đệ Tam Bộ.`
    });
  }

  // ===== ĐỆ TAM BỘ: KHÔNG CẢNH TỨ TRỌNG (Ngày 9-12) =====
  addMajorGroup("Không Niết Kỳ", 3, SUBS_3, 1.2e13, 2.1, 2.9e7, 1.36, 4.4e6, 1.35, 2.2e11, 1.52, {
    lifePerSub: 25000, tribEnd: true, tribPower: 1.25,
    desc: "Bước vào Không Cảnh, cảm ngộ hư vô trong tinh không vô tận."
  });
  addMajorGroup("Không Linh Kỳ", 3, SUBS_3, 6.8e13, 2.15, 9.8e7, 1.37, 1.3e7, 1.36, 1.2e12, 1.54, {
    lifePerSub: 45000, tribEnd: true, tribPower: 1.32, minBlood: 4,
    desc: "Linh thức hòa quyện không gian, một ý niệm chấn động cả tinh vực."
  });
  addMajorGroup("Không Huyền Kỳ", 3, SUBS_3, 4.1e14, 2.2, 3.3e8, 1.38, 3.9e7, 1.36, 6.8e12, 1.55, {
    lifePerSub: 80000, tribEnd: true, tribPower: 1.4, minDao: 5,
    desc: "Đứng trên đỉnh cao Đệ Tam Bộ, mở khóa Hắc Bạch Thiên Nhân Kiều."
  });

  // ===== KHÔNG KIẾP 9 KIẾP =====
  for (let k = 1; k <= 9; k++) {
    const label = k === 9 ? "Đệ Cửu Kiếp · Đại Thiên Tôn" : `Đệ ${k} Kiếp`;
    push("Không Kiếp Kỳ", label, 3, {
      expReq: Math.round(2.6e15 * Math.pow(1.62, k - 1)),
      baseRate: Math.round(1.15e9 * Math.pow(1.28, k - 1)),
      statScale: Math.round(1.15e8 * Math.pow(1.25, k - 1)),
      realmPower: Math.round(4.0e13 * Math.pow(1.38, k - 1)),
      lifespanBonus: 120000,
      isMajorBreak: k === 9,
      tribulation: k >= 3,
      tribPower: 1.35 + k * 0.05,
      desc: k === 9 ? "Chí tôn của Động Phủ Giới, Đại Thiên Tôn bán bộ Đạp Thiên!" : `Vượt qua kiếp thứ ${k}/9 trong Không Kiếp.`
    });
  }

  // ===== ĐẠP THIÊN KIỀU 9 BƯỚC (Ngày 12-14) =====
  for (let b = 1; b <= 9; b++) {
    push("Đạp Thiên Kiều", `Bước Thứ ${b}/9`, 4, {
      expReq: Math.round(1.2e17 * Math.pow(1.52, b - 1)),
      baseRate: Math.round(1.3e10 * Math.pow(1.26, b - 1)),
      statScale: Math.round(1.1e9 * Math.pow(1.23, b - 1)),
      realmPower: Math.round(9.5e14 * Math.pow(1.34, b - 1)),
      lifespanBonus: 300000,
      isMajorBreak: b === 9,
      tribulation: b === 9 || b === 5,
      tribPower: 1.6 + b * 0.04,
      desc: `Mỗi bước trên Đạp Thiên Kiều là một lần nghịch thiên cải mệnh (${b}/9).`
    });
  }

  // ===== ĐỆ TỨ BỘ: ĐẠP THIÊN CẢNH =====
  addMajorGroup("Đạp Thiên Cảnh", 4, ["Sơ Đạp Thiên", "Thiên Tôn Đạp Thiên", "Đạp Thiên Viên Mãn", "Vô Thượng Đạo Tổ"], 2.8e18, 2.2, 1.5e11, 1.45, 9.5e9, 1.45, 2.2e16, 1.65, {
    lifePerSub: 9999999, tribEnd: false,
    desc: "Chân chính bước qua Thiên Đạo, sống cùng năm tháng, vĩnh hằng bất diệt!"
  });

  function get(idx) {
    return STAGES[Math.max(0, Math.min(STAGES.length - 1, idx))];
  }

  function count() {
    return STAGES.length;
  }

  function groupedByMajor() {
    const map = [];
    for (const s of STAGES) {
      let g = map.find((x) => x.major === s.major);
      if (!g) {
        g = { major: s.major, step: s.step, stepLabel: s.stepLabel, stages: [] };
        map.push(g);
      }
      g.stages.push(s);
    }
    return map;
  }

  return { STAGES, get, count, groupedByMajor };
})();
