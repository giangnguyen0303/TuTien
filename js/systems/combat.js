window.TN = window.TN || {};

TN.Combat = (function() {
  function startZoneBattle(zone) {
    const s = TN.State.get();
    const st = TN.Cultivation.getDerivedStats(s);
    const scale = zone.enemyPowerMult * (0.9 + Math.random() * 0.25);
    const maxHp = Math.round(st.maxHp * scale * 1.15);
    s.combat.activeBattle = {
      type: "zone",
      zoneId: zone.id,
      enemyName: zone.enemyName,
      enemyRealm: TN.Realms.get(Math.max(s.realm.index - 1, zone.minRealm)).fullName,
      enemyMaxHp: maxHp,
      enemyHp: maxHp,
      enemyAtk: Math.round(st.atk * scale * 0.85),
      enemyDef: Math.round(st.def * scale * 0.78),
      playerHp: Math.max(Math.round(st.maxHp * 0.25), Math.round(st.maxHp * s.hpRatio)),
      playerMaxHp: st.maxHp,
      cdDao: 0,
      cdArtifact: 0,
      rounds: 0,
      rewardMult: zone.rewardMult,
      log: [`⚔️ Đối thủ ${zone.enemyName} hiện thân, sát khí ngập trời!`]
    };
    TN.State.notify();
  }

  function startDemonTrial() {
    const s = TN.State.get();
    if (s.combat.activeBattle) return;
    const st = TN.Cultivation.getDerivedStats(s);
    const mult = 1.05 + (s.realm.heartDemon * 0.008);
    s.combat.activeBattle = {
      type: "demon",
      enemyName: "Tâm Ma Huyễn Ảnh (Chính Ngã)",
      enemyRealm: TN.Realms.get(s.realm.index).fullName,
      enemyMaxHp: Math.round(st.maxHp * mult),
      enemyHp: Math.round(st.maxHp * mult),
      enemyAtk: Math.round(st.atk * mult * 0.92),
      enemyDef: Math.round(st.def * mult * 0.85),
      playerHp: st.maxHp,
      playerMaxHp: st.maxHp,
      cdDao: 0,
      cdArtifact: 0,
      rounds: 0,
      log: ["👁️ Tâm Ma hóa thân giống hệt ngươi! Chiến thắng để gột rửa đạo tâm!"]
    };
    s.meta.activeTab = "combat";
    TN.Audio.thunder();
    TN.State.notify();
  }

  function startRivalDuel(entry) {
    const s = TN.State.get();
    if (!entry) return;
    const st = TN.Cultivation.getDerivedStats(s);
    const myPower = TN.Ranking.computePlayerScore(s).total;
    const ratio = Math.max(0.15, Math.min(8, entry.power / Math.max(10, myPower)));

    const enemyMaxHp = Math.round(st.maxHp * Math.pow(ratio, 0.72));
    const enemyAtk = Math.round(st.atk * Math.pow(ratio, 0.65));
    const enemyDef = Math.round(st.def * Math.pow(ratio, 0.62));

    s.combat.activeBattle = {
      type: "rival",
      rivalId: entry.id,
      enemyName: entry.name,
      enemyRealm: entry.realmName,
      enemyPower: entry.power,
      enemyMaxHp: Math.max(50, enemyMaxHp),
      enemyHp: Math.max(50, enemyMaxHp),
      enemyAtk: Math.max(8, enemyAtk),
      enemyDef: Math.max(4, enemyDef),
      playerHp: st.maxHp,
      playerMaxHp: st.maxHp,
      cdDao: 0,
      cdArtifact: 0,
      rounds: 0,
      log: [`🏆 Khiêu chiến ${entry.name} (${entry.realmName}) trên Bảng Phong Thần!`]
    };
    s.meta.activeTab = "combat";
    TN.Audio.thunder();
    TN.State.notify();
  }

  function action(kind) {
    const s = TN.State.get();
    const b = s.combat.activeBattle;
    if (!b) return;
    const st = TN.Cultivation.getDerivedStats(s);

    if (kind === "flee") {
      b.log.unshift("🏃 Ngươi thi triển độn thuật rút lui khỏi chiến trường.");
      s.combat.activeBattle = null;
      TN.State.addLog("Đã rút lui khỏi trận đấu pháp.", "info");
      TN.State.notify();
      return;
    }

    b.rounds += 1;
    b.cdDao = Math.max(0, b.cdDao - 1);
    b.cdArtifact = Math.max(0, b.cdArtifact - 1);

    let mult = 1.0;
    let label = "Bình Thường Công Kích";
    if (kind === "dao") {
      if (b.cdDao > 0) return;
      mult = 2.05 + st.dao.maxDaoLvl * 0.25;
      label = st.dao.maxDaoLvl > 0 ? `Ý Cảnh Tuyệt Kỹ [${st.dao.topDaoName}]` : "Huyền Linh Tụ Lực";
      b.cdDao = 2;
      TN.Effects.flash("gold");
    } else if (kind === "artifact") {
      if (b.cdArtifact > 0) return;
      mult = 1.75 + (st.eq.artifactPower > 0 ? 0.55 : 0);
      label = "Kích Phát Pháp Bảo Trấn Áp";
      b.cdArtifact = 2;
      TN.Effects.flash("jade");
    } else if (kind === "heal") {
      const heal = Math.round(b.playerMaxHp * 0.38);
      b.playerHp = Math.min(b.playerMaxHp, b.playerHp + heal);
      b.log.unshift(`💚 Hấp thu linh lực hồi phục +${TN.Constants.fmtNum(heal)} HP!`);
      mult = 0;
    }

    if (mult > 0) {
      const isCrit = Math.random() < Math.min(0.4, 0.14 + st.luck * 0.003);
      // Tu La Tộc càng thấp máu càng hung hãn
      const lowHpBoost = s.player.raceId === "tu_la" ? (1 + (1 - b.playerHp / b.playerMaxHp) * 0.65) : 1;
      const raw = st.atk * mult * lowHpBoost * (isCrit ? 1.65 : 1) * (0.9 + Math.random() * 0.2);
      const dmg = Math.max(1, Math.round(raw - b.enemyDef * 0.32));
      b.enemyHp = Math.max(0, b.enemyHp - dmg);
      if (isCrit) TN.Audio.crit(); else TN.Audio.hit();
      b.log.unshift(`${isCrit ? "💥 BẠO KÍCH! " : "⚔️ "}${label} gây ${TN.Constants.fmtNum(dmg)} sát thương!`);
    }

    // Kiểm tra thắng
    if (b.enemyHp <= 0) {
      finishVictory(s, b);
      return;
    }

    // Lượt địch phản công
    const eRaw = b.enemyAtk * (0.88 + Math.random() * 0.24);
    const eDmg = Math.max(1, Math.round(eRaw - st.def * 0.42));
    b.playerHp = Math.max(0, b.playerHp - eDmg);
    b.log.unshift(`🩸 ${b.enemyName} phản kích gây ${TN.Constants.fmtNum(eDmg)} sát thương.`);
    if (b.log.length > 14) b.log.length = 14;

    if (b.playerHp <= 0) {
      s.combat.losses += 1;
      s.hpRatio = 0.2;
      s.realm.heartDemon = Math.min(100, s.realm.heartDemon + 6);
      TN.Effects.shake();
      TN.State.addLog(`💀 Bại trận trước ${b.enemyName}! Trọng thương lui về động phủ tĩnh dưỡng.`, "danger");
      TN.Effects.toast(`Bại trận trước <b>${b.enemyName}</b>!`, "crimson");
      s.combat.activeBattle = null;
      TN.State.saveNow();
    }
    TN.State.notify();
  }

  function finishVictory(s, b) {
    s.combat.wins += 1;
    s.hpRatio = Math.max(0.25, b.playerHp / b.playerMaxHp);
    TN.State.addQuestProgress("combat", 1);
    TN.Effects.breakthroughFX(b.type === "rival" || b.type === "demon");

    const raceBonus = s.player.raceId === "co_ma" ? 1.35 : 1.0;

    if (b.type === "zone") {
      const stone = Math.round(b.rewardMult * 68 * raceBonus);
      const soul = Math.round((2 + Math.floor(Math.random() * 4)) * raceBonus);
      const exp = Math.round(TN.Cultivation.getExpPerSecond(s) * 28 * raceBonus);
      const iron = Math.random() < 0.55 ? 2 : 1;
      s.resources.spiritStones += stone;
      s.resources.soulShards += soul;
      s.resources.iron += iron;
      TN.Cultivation.addExp(s, exp);
      TN.State.addLog(`🏆 Trảm sát ${b.enemyName}! +${TN.Constants.fmtNum(exp)} Tu Vi, +${TN.Constants.fmtNum(stone)} Linh Thạch, +${soul} Hồn Phách, +${iron} Tinh Thiết.`, "combat");
      TN.Effects.toast(`Chiến thắng <b>${b.enemyName}</b>!`, "gold");
    } else if (b.type === "demon") {
      s.realm.heartDemon = 0;
      s.realm.mindStability = 100;
      s.techniques.daoInsight += 22;
      TN.State.addLog(`🌟 Chém tan Tâm Ma! Đạo tâm viên mãn, Tâm Ma về 0, +22 Ngộ Tính!`, "break");
      TN.Effects.toast("Đạo tâm thông suốt! Tâm Ma đã bị trảm diệt!", "gold");
    } else if (b.type === "rival") {
      const isNew = !s.combat.defeatedRivals.includes(b.rivalId);
      if (isNew) s.combat.defeatedRivals.push(b.rivalId);
      const insight = isNew ? 25 : 8;
      const stones = Math.round(TN.Cultivation.getStonePerSecond(s) * (isNew ? 180 : 60));
      s.techniques.daoInsight += insight;
      s.resources.spiritStones += stones;
      s.resources.daoDust += isNew ? 2 : 0;
      TN.State.addLog(`🏆 Luận đạo đánh bại ${b.enemyName}! (+${insight} Ngộ Tính, +${TN.Constants.fmtNum(stones)} Linh Thạch${isNew ? ", +2 Đạo Trần" : ""})`, "break");
      TN.Effects.toast(`🏆 Đã đánh bại cao thủ <b>${b.enemyName}</b>!`, "gold", 4600);
    }

    s.combat.activeBattle = null;
    TN.State.saveNow();
    TN.State.notify();
  }

  return { startZoneBattle, startDemonTrial, startRivalDuel, action };
})();
