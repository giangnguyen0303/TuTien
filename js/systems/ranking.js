window.TN = window.TN || {};

TN.Ranking = (function() {
  // Công thức Tổng Lực Chiến (7 chiều cấu thành minh bạch)
  function computePlayerScore(state) {
    const realm = TN.Realms.get(state.realm.index);
    const st = TN.Cultivation.getDerivedStats(state);
    const race = TN.Races.getById(state.player.raceId);

    // 1. Tu Vi & Cảnh Giới
    const progressRatio = Math.min(1, state.realm.exp / Math.max(1, realm.expReq));
    const realmScore = Math.round(realm.realmPower * (1 + progressRatio * 0.28));

    // 2. Thể Tu & Huyết Mạch Cổ Tộc
    const bodyScore = Math.round((st.maxHp * 0.22 + st.def * 1.9) * (1 + state.realm.bloodlineStar * 0.14));

    // 3. Thần Thức, Ý Cảnh & Công Pháp
    const daoScore = Math.round(st.dao.daoPower + st.soul * 1.6);

    // 4. Pháp Bảo & Thiên Nghịch Châu
    const beadFactor = 1 + state.bead.tier * 0.35;
    const artifactScore = Math.round((st.eq.artifactPower * 1.8 + state.inventory.artifacts.length * 45) * beadFactor);

    // 5. Cơ Duyên & Kỳ Ngộ
    const oppScore = Math.round(realm.realmPower * 0.04 * Math.min(25, state.exploration.opportunitiesFound) + state.exploration.opportunitiesFound * 180 + state.exploration.discoveredIds.length * 240);

    // 6. Đan Đạo & Tâm Cảnh
    const alchemyScore = Math.round((state.alchemy.level * 120 + state.alchemy.immortalPillsMade * 420 + state.realm.tribulationsWon * 650) * (0.85 + state.realm.mindStability * 0.002) * (1 + state.realm.index * 0.15));

    // 7. Chiến Tích Đấu Pháp
    const combatScore = Math.round((state.combat.wins * 95 + state.combat.defeatedRivals.length * 450) * (1 + realm.step * 0.8 + state.realm.index * 0.08));

    const total = Math.round((realmScore + bodyScore + daoScore + artifactScore + oppScore + alchemyScore + combatScore) * (1 + (race.tier === "mythic" ? 0.05 : 0)));

    // Pháp bảo mạnh nhất đang sở hữu
    let topArt = null;
    for (const id of state.inventory.artifacts) {
      const a = TN.Artifacts.getById(id);
      if (a && (!topArt || a.power > topArt.power)) topArt = a;
    }

    return {
      total,
      breakdown: {
        realm: realmScore,
        body: bodyScore,
        dao: daoScore,
        artifact: artifactScore,
        opportunity: oppScore,
        alchemy: alchemyScore,
        combat: combatScore
      },
      topArtifactName: topArt ? topArt.name : "Chưa có",
      topDaoName: st.dao.topDaoName
    };
  }

  function getCombinedLeaderboard(state, onlineExtras = []) {
    const myScore = computePlayerScore(state);
    const race = TN.Races.getById(state.player.raceId);
    const realm = TN.Realms.get(state.realm.index);

    const playerEntry = {
      id: state.player.id,
      isPlayer: true,
      name: state.player.name,
      raceName: race.name,
      realmIndex: state.realm.index,
      realmName: realm.fullName,
      power: myScore.total,
      breakdown: myScore.breakdown,
      artifactTop: myScore.topArtifactName,
      daoTop: myScore.topDaoName,
      mode: state.settings.mode
    };

    const npcs = TN.LeaderboardNPCs.getAll();
    const friends = TN.Storage.loadFriends().map((f) => ({ ...f, isFriend: true }));

    // Gộp không trùng id (ưu tiên player hiện tại)
    const map = new Map();
    for (const n of npcs) map.set(n.id, n);
    for (const f of friends) if (f.id !== playerEntry.id) map.set(f.id, f);
    for (const o of onlineExtras) if (o.id !== playerEntry.id) map.set(o.id, { ...o, isOnline: true });
    map.set(playerEntry.id, playerEntry);

    const sorted = Array.from(map.values()).sort((a, b) => (b.power || 0) - (a.power || 0));
    return sorted.map((e, i) => ({ ...e, rank: i + 1 }));
  }

  function checkMilestones(state) {
    const sc = computePlayerScore(state);
    if (sc.total > (state.stats.peakPower || 0)) state.stats.peakPower = sc.total;
    const board = getCombinedLeaderboard(state);
    const me = board.find((x) => x.isPlayer);
    if (me && me.rank < (state.stats.highestRank || 999)) {
      const old = state.stats.highestRank;
      state.stats.highestRank = me.rank;
      if (old < 999) {
        TN.State.addLog(`🏆 Thứ hạng Bảng Phong Thần thăng tiến: Hạng #${me.rank}!`, "break");
      }
    }
  }

  // Kết nối API Node.js nếu người dùng cấu hình URL Server
  async function syncWithServer(state) {
    const base = TN.Storage.getServerUrl();
    if (!base) throw new Error("Chưa cấu hình URL Server Node.js ở tab Lưu Trữ.");
    const sc = computePlayerScore(state);
    const payload = {
      id: state.player.id,
      name: state.player.name,
      raceId: state.player.raceId,
      raceName: TN.Races.getById(state.player.raceId).name,
      realmName: TN.Realms.get(state.realm.index).fullName,
      realmIndex: state.realm.index,
      power: sc.total,
      breakdown: sc.breakdown,
      artifactTop: sc.topArtifactName,
      daoTop: sc.topDaoName,
      mode: state.settings.mode
    };
    const resPost = await fetch(`${base}/api/leaderboard`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!resPost.ok) throw new Error("Không thể gửi điểm lên server.");
    const resGet = await fetch(`${base}/api/leaderboard`);
    if (!resGet.ok) throw new Error("Không thể tải bảng xếp hạng.");
    const data = await resGet.json();
    return data.players || [];
  }

  return { computePlayerScore, getCombinedLeaderboard, checkMilestones, syncWithServer };
})();
