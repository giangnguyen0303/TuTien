window.TN = window.TN || {};

TN.LeaderboardNPCs = (function() {
  // 26 Nhân vật kinh điển nguyên tác Tiên Nghịch xếp từ Ngoại Môn -> Đạp Thiên Cảnh
  // Lực chiến khớp chặt với thuật toán TN.Ranking.computePlayerScore()
  const NPCS = [
    { id: "npc_1",  name: "Vương Hạo (Hằng Nhạc Ngoại Môn)", raceName: "Phàm Nhân Tộc", realmIndex: 7,  realmName: "Ngưng Khí Kỳ · Tầng 7", power: 420, artifactTop: "Thiết Kiếm Phàm Phẩm", daoTop: "Chưa ngộ", breakdown: { realm: 260, body: 55, dao: 0, artifact: 55, opportunity: 20, alchemy: 10, combat: 20 } },
    { id: "npc_2",  name: "Tôn Đại Trụ (Nội Môn)", raceName: "Phàm Nhân Tộc", realmIndex: 15, realmName: "Ngưng Khí Kỳ · Tầng 15", power: 2150, artifactTop: "Thanh Phong Phi Kiếm", daoTop: "Chưa ngộ", breakdown: { realm: 1250, body: 240, dao: 0, artifact: 320, opportunity: 140, alchemy: 80, combat: 120 } },
    { id: "npc_3",  name: "Lý Mộ Uyển (Đan Tông)", raceName: "Tiên Di Tộc", realmIndex: 23, realmName: "Kết Đan Kỳ · Hậu Kỳ", power: 28500, artifactTop: "Chu Tước Dược Đỉnh", daoTop: "Hỏa Chi Bản Nguyên (Sơ Ngộ)", breakdown: { realm: 16800, body: 2600, dao: 1900, artifact: 2400, opportunity: 1800, alchemy: 2400, combat: 600 } },
    { id: "npc_4",  name: "Đằng Hóa Nguyên (Lão Tổ)", raceName: "Phàm Nhân Tộc", realmIndex: 27, realmName: "Nguyên Anh Kỳ · Hậu Kỳ", power: 138000, artifactTop: "Liệt Dương Kiếm", daoTop: "Chưa thành", breakdown: { realm: 84000, body: 14000, dao: 5200, artifact: 18500, opportunity: 5600, alchemy: 3200, combat: 7500 } },
    { id: "npc_5",  name: "Hồng Điệp (Tuyết Quốc Thiên Kiêu)", raceName: "Tiên Di Tộc", realmIndex: 31, realmName: "Hóa Thần Kỳ · Hậu Kỳ", power: 685000, artifactTop: "Thiên Băng Kiếm", daoTop: "Tuyệt Tình Ý Cảnh", breakdown: { realm: 380000, body: 58000, dao: 96000, artifact: 82000, opportunity: 29000, alchemy: 16000, combat: 24000 } },
    { id: "npc_6",  name: "Tử Tâm (Vấn Đỉnh Ngoại Vi)", raceName: "Tu La Tộc", realmIndex: 35, realmName: "Anh Biến Kỳ · Hậu Kỳ", power: 2950000, artifactTop: "Tử Tâm Chiến Đao", daoTop: "Sát Lục Bản Nguyên", breakdown: { realm: 1650000, body: 280000, dao: 390000, artifact: 320000, opportunity: 120000, alchemy: 50000, combat: 140000 } },
    { id: "npc_7",  name: "Chu Dật (Chu Tước Tử)", raceName: "Tiên Di Tộc", realmIndex: 39, realmName: "Vấn Đỉnh Kỳ · Đại Viên Mãn", power: 14500000, artifactTop: "Chu Tước Vũ Y", daoTop: "Hỏa Chi Bản Nguyên (Đại Thành)", breakdown: { realm: 8200000, body: 1300000, dao: 1900000, artifact: 1800000, opportunity: 620000, alchemy: 280000, combat: 400000 } },
    { id: "npc_8",  name: "Cự Ma Tộc Trưởng", raceName: "Cổ Ma Tộc", realmIndex: 42, realmName: "Âm Hư Kỳ · Đại Thành", power: 46000000, artifactTop: "Cự Ma Chiến Phủ", daoTop: "Sát Lục Bản Nguyên (Đại Thành)", breakdown: { realm: 26000000, body: 7200000, dao: 4500000, artifact: 4800000, opportunity: 1500000, alchemy: 400000, combat: 1600000 } },
    { id: "npc_9",  name: "Linh Động Thượng Nhân", raceName: "Linh Hồn Chi Thể", realmIndex: 45, realmName: "Dương Thực Kỳ · Đại Thành", power: 185000000, artifactTop: "Dưỡng Hồn Đèn", daoTop: "Sinh Tử Ý Cảnh (Đại Thành)", breakdown: { realm: 105000000, body: 12000000, dao: 32000000, artifact: 21000000, opportunity: 8000000, alchemy: 3500000, combat: 3500000 } },
    { id: "npc_10", name: "Yêu Tướng Khô Độc", raceName: "Cổ Yêu Tộc", realmIndex: 48, realmName: "Khuy Niết Kỳ · Hậu Kỳ", power: 820000000, artifactTop: "Yêu Hoàng Nanh", daoTop: "Độc Mộc Bản Nguyên", breakdown: { realm: 480000000, body: 110000000, dao: 95000000, artifact: 76000000, opportunity: 29000000, alchemy: 11000000, combat: 19000000 } },
    { id: "npc_11", name: "Lưu Mi (Ngũ Độc Ma Nữ)", raceName: "Cổ Ma Tộc", realmIndex: 51, realmName: "Tịnh Niết Kỳ · Hậu Kỳ", power: 3600000000, artifactTop: "Lục Đạo Ma Bàn", daoTop: "Chân Giả Chi Đạo (Tiểu Thành)", breakdown: { realm: 2100000000, body: 320000000, dao: 540000000, artifact: 360000000, opportunity: 140000000, alchemy: 50000000, combat: 90000000 } },
    { id: "npc_12", name: "Chiến Thần Triệu Gia", raceName: "Tu La Tộc", realmIndex: 54, realmName: "Toái Niết Kỳ · Hậu Kỳ", power: 16500000000, artifactTop: "Diệt Thần Mâu", daoTop: "Sát Lục Bản Nguyên (Viên Mãn)", breakdown: { realm: 9800000000, body: 2200000000, dao: 1800000000, artifact: 1600000000, opportunity: 520000000, alchemy: 180000000, combat: 400000000 } },
    { id: "npc_13", name: "Tư Đồ Nam (Chu Tước Đệ Nhất Đại)", raceName: "Tu La Tộc", realmIndex: 57, realmName: "Thiên Nhân Ngũ Suy · Đệ 3 Suy", power: 92000000000, artifactTop: "Xạ Thần Xa", daoTop: "Sát Lục • Cực Cảnh (Viên Mãn)", breakdown: { realm: 56000000000, body: 10000000000, dao: 11500000000, artifact: 9000000000, opportunity: 2600000000, alchemy: 800000000, combat: 2100000000 } },
    { id: "npc_14", name: "La Thiên Tinh Chủ (Thứ Nhất)", raceName: "Tiên Di Tộc", realmIndex: 61, realmName: "Không Niết Kỳ · Hậu Kỳ", power: 580000000000, artifactTop: "La Thiên Tinh Ấn", daoTop: "Tinh Không Pháp Tắc", breakdown: { realm: 340000000000, body: 60000000000, dao: 76000000000, artifact: 62000000000, opportunity: 22000000000, alchemy: 8000000000, combat: 12000000000 } },
    { id: "npc_15", name: "Thanh Thủy (Sát Lục Tiên Quân)", raceName: "Cổ Ma Tộc", realmIndex: 64, realmName: "Không Linh Kỳ · Hậu Kỳ", power: 3200000000000, artifactTop: "Thiên Tị Kiếm", daoTop: "Sát Lục Bản Nguyên (Chân Ngã)", breakdown: { realm: 1900000000000, body: 380000000000, dao: 440000000000, artifact: 280000000000, opportunity: 95000000000, alchemy: 25000000000, combat: 80000000000 } },
    { id: "npc_16", name: "Tu La Ma Đế", raceName: "Tu La Tộc", realmIndex: 67, realmName: "Không Huyền Kỳ · Hậu Kỳ", power: 19500000000000, artifactTop: "Chí Tôn Tôn Hồn Phiên", daoTop: "Luân Hồi Đại Đạo", breakdown: { realm: 11200000000000, body: 2800000000000, dao: 2600000000000, artifact: 1800000000000, opportunity: 520000000000, alchemy: 180000000000, combat: 400000000000 } },
    { id: "npc_17", name: "Cổ Thần Đồ Ti (Bát Tinh Viễn Cổ)", raceName: "Cổ Thần Tộc", realmIndex: 70, realmName: "Không Kiếp Kỳ · Đệ 3 Kiếp", power: 115000000000000, artifactTop: "Bia Đá Cổ Thần Đồ Ti", daoTop: "Hoàng Tuyền Thể Đạo", breakdown: { realm: 64000000000000, body: 28000000000000, dao: 9500000000000, artifact: 8200000000000, opportunity: 2900000000000, alchemy: 400000000000, combat: 2000000000000 } },
    { id: "npc_18", name: "Tất Hủ Tiên Tôn", raceName: "Tiên Di Tộc", realmIndex: 73, realmName: "Không Kiếp Kỳ · Đệ 6 Kiếp", power: 680000000000000, artifactTop: "Tiên Quân Long Giáp", daoTop: "Thực Hư Bản Nguyên", breakdown: { realm: 410000000000000, body: 72000000000000, dao: 92000000000000, artifact: 65000000000000, opportunity: 21000000000000, alchemy: 9000000000000, combat: 11000000000000 } },
    { id: "npc_19", name: "Thiên Vận Tử (Hồn Phách Cửu Trọng)", raceName: "Linh Hồn Chi Thể", realmIndex: 76, realmName: "Không Kiếp Kỳ · Đại Thiên Tôn", power: 3.4e15, artifactTop: "Thiên Vận Luân Hồi Chung", daoTop: "Nhân Quả Ý Cảnh (Chân Ngã)", breakdown: { realm: 1.9e15, body: 3.1e14, dao: 6.2e14, artifact: 3.4e14, opportunity: 1.2e14, alchemy: 4e13, combat: 7e13 } },
    { id: "npc_20", name: "Cổ Tổ Diệp Mạc (Thái Cổ)", raceName: "Cổ Thần Tộc", realmIndex: 79, realmName: "Đạp Thiên Kiều · Bước 3/9", power: 1.2e16, artifactTop: "Hỗn Độn Đạo Bào", daoTop: "Thực Hư • Cổ Thần", breakdown: { realm: 7.1e15, body: 2.1e15, dao: 1.3e15, artifact: 9.5e14, opportunity: 3.1e14, alchemy: 9e13, combat: 1.5e14 } },
    { id: "npc_21", name: "Thủy Đạo Tử (Phong Giới Chí Tôn)", raceName: "Thiên Nhân Hậu Duệ", realmIndex: 82, realmName: "Đạp Thiên Kiều · Bước 6/9", power: 4.5e16, artifactTop: "Thất Thải Giới Tâm", daoTop: "Thủy • Luân Hồi (Chân Ngã)", breakdown: { realm: 2.6e16, body: 5.5e15, dao: 6.8e15, artifact: 4.2e15, opportunity: 1.4e15, alchemy: 5e14, combat: 6e14 } },
    { id: "npc_22", name: "Thất Thải Đạo Nhân", raceName: "Thiên Nhân Hậu Duệ", realmIndex: 85, realmName: "Đạp Thiên Kiều · Bước 9/9", power: 1.5e17, artifactTop: "Thất Thải Giới Tâm", daoTop: "Chân Giả Chi Đạo (Chân Ngã)", breakdown: { realm: 8.8e16, body: 1.8e16, dao: 2.3e16, artifact: 1.3e16, opportunity: 4.5e15, alchemy: 1.5e15, combat: 2.0e15 } },
    { id: "npc_23", name: "Vương Lâm (Đạp Thiên Đế Quân)", raceName: "Phàm Nhân Tộc", realmIndex: 88, realmName: "Đạp Thiên Cảnh · Đạp Thiên Viên Mãn", power: 6.8e17, artifactTop: "Thiên Nghịch Châu · Đạp Thiên Kiếm", daoTop: "Nhân Quả • Chân Giả • Luân Hồi", breakdown: { realm: 3.8e17, body: 8.5e16, dao: 1.1e17, artifact: 6.2e16, opportunity: 2.4e16, alchemy: 8e15, combat: 1.1e16 } },
    { id: "npc_24", name: "Huyền Đạo Thiên Tôn (Thái Sơ)", raceName: "Thiên Nhân Hậu Duệ", realmIndex: 89, realmName: "Đạp Thiên Cảnh · Vô Thượng Đạo Tổ", power: 1.9e18, artifactTop: "Nghịch Thiên Đạo Kiếm", daoTop: "Cửu Đại Bản Nguyên Hợp Nhất", breakdown: { realm: 1.1e18, body: 2.2e17, dao: 3.0e17, artifact: 1.7e17, opportunity: 6.0e16, alchemy: 2.0e16, combat: 3.0e16 } }
  ];

  // Đảm bảo đồng bộ chỉ số realmName với danh sách Realms thực tế nếu độ dài mảng thay đổi
  function getAll() {
    return NPCS.map((n) => {
      const r = TN.Realms.get(Math.min(n.realmIndex, TN.Realms.count() - 1));
      return {
        ...n,
        isNpc: true,
        realmIndex: r.index,
        realmName: r.fullName
      };
    });
  }

  return { getAll };
})();
