window.TN = window.TN || {};

TN.Exploration = (function() {
  function selectZone(zoneId) {
    const s = TN.State.get();
    const z = TN.Encounters.getZone(zoneId);
    if (s.realm.index < z.minRealm) {
      TN.Effects.toast(`Cần đạt ${TN.Realms.get(z.minRealm).fullName} để tiến vào bí cảnh này!`, "crimson");
      return;
    }
    s.exploration.currentZoneId = z.id;
    TN.Audio.click();
    TN.State.notify();
  }

  function explore() {
    const s = TN.State.get();
    const z = TN.Encounters.getZone(s.exploration.currentZoneId);
    if (s.exploration.pendingEvent) {
      TN.Effects.toast("Hãy xử lý kỳ ngộ trước mắt trước đã!", "gold");
      return;
    }
    if (s.exploration.stamina < z.staminaCost) {
      TN.Effects.toast(`Thể lực chưa đủ (cần ${z.staminaCost}). Hãy chờ hồi phục hoặc dùng Lệnh Gia Tốc!`, "crimson");
      return;
    }
    s.exploration.stamina -= z.staminaCost;
    s.exploration.tripsCount += 1;
    TN.State.addQuestProgress("explore", 1);

    const st = TN.Cultivation.getDerivedStats(s);
    const eventChance = Math.min(0.68, 0.34 + st.luck * 0.004);
    const r = Math.random();

    if (r < eventChance) {
      const ev = TN.Encounters.pickEvent(s.realm.index);
      s.exploration.pendingEvent = { ...ev, zoneId: z.id };
      TN.Audio.lucky();
      TN.Effects.toast(`🌟 Kỳ Ngộ Xuất Hiện: <b>${ev.title}</b>`, "gold", 3800);
      TN.State.notify();
      return;
    }

    // Lịch luyện thu hoạch thường hoặc chạm trán yêu thú
    if (r < eventChance + 0.28) {
      const stoneGain = Math.round(z.rewardMult * 42 * (0.85 + Math.random() * 0.55));
      const herbGain = 1 + Math.floor(Math.random() * 3);
      const rareGain = Math.random() < 0.25 ? 1 : 0;
      const ironGain = Math.random() < 0.45 ? 1 + Math.floor(Math.random() * 2) : 0;
      const expGain = TN.Cultivation.getExpPerSecond(s) * (18 + Math.random() * 24);
      s.resources.spiritStones += stoneGain;
      s.resources.herbs += herbGain;
      s.resources.rareHerbs += rareGain;
      s.resources.iron += ironGain;
      TN.Cultivation.addExp(s, expGain);
      TN.Audio.cultivate();
      TN.Effects.floatText(`+${TN.Constants.fmtNum(stoneGain)} Linh Thạch`, "#f4d07d");
      TN.State.addLog(`🧭 Du ngoạn ${z.name}: +${TN.Constants.fmtNum(expGain)} Tu Vi, +${TN.Constants.fmtNum(stoneGain)} Linh Thạch, +${herbGain} Dược Liệu${rareGain ? ", +1 Linh Thảo Hiếm" : ""}${ironGain ? `, +${ironGain} Tinh Thiết` : ""}.`, "lucky");
    } else {
      // Đụng độ yêu thú / tu sĩ địch
      TN.State.addLog(`⚔️ Gặp phải ${z.enemyName} tại ${z.name}! Chuyển sang chế độ Đấu Pháp...`, "combat");
      TN.Combat.startZoneBattle(z);
      s.meta.activeTab = "combat";
    }
    TN.State.saveNow();
    TN.State.notify();
  }

  function applyRewardBundle(s, bundle, mult = 1) {
    const z = TN.Encounters.getZone(s.exploration.currentZoneId);
    const msgs = [];
    if (bundle.expMult) {
      const g = Math.round(TN.Cultivation.getExpPerSecond(s) * bundle.expMult);
      TN.Cultivation.addExp(s, g);
      msgs.push(`+${TN.Constants.fmtNum(g)} Tu Vi`);
    }
    if (bundle.stones) {
      const g = Math.round(bundle.stones * Math.max(1, z.rewardMult * 0.4));
      s.resources.spiritStones += g;
      msgs.push(`+${TN.Constants.fmtNum(g)} Linh Thạch`);
    }
    if (bundle.herbs) { s.resources.herbs += bundle.herbs; msgs.push(`+${bundle.herbs} Dược Liệu`); }
    if (bundle.rareHerbs) { s.resources.rareHerbs += bundle.rareHerbs; msgs.push(`+${bundle.rareHerbs} Linh Thảo Hiếm`); }
    if (bundle.iron) { s.resources.iron += bundle.iron; msgs.push(`+${bundle.iron} Tinh Thiết`); }
    if (bundle.starOre) { s.resources.starOre += bundle.starOre; msgs.push(`+${bundle.starOre} Tinh Thần Quặng`); }
    if (bundle.soulShards) { s.resources.soulShards += bundle.soulShards; msgs.push(`+${bundle.soulShards} Hồn Phách`); }
    if (bundle.daoDust) { s.resources.daoDust += bundle.daoDust; msgs.push(`+${bundle.daoDust} Đạo Trần`); }
    if (bundle.insight) { s.techniques.daoInsight += bundle.insight; msgs.push(`+${bundle.insight} Ngộ Tính`); }
    if (bundle.blood) { s.realm.bloodlineExp += bundle.blood; msgs.push(`+${bundle.blood} Tinh Huyết`); }
    if (bundle.alchemyXp) { s.alchemy.xp += bundle.alchemyXp; msgs.push(`+${bundle.alchemyXp} Đan Đạo XP`); }
    if (bundle.charm) { s.resources.breakCharm += bundle.charm; msgs.push(`+${bundle.charm} Hộ Tâm Phù`); }
    if (bundle.warpTokens) { s.resources.warpTokens += bundle.warpTokens; msgs.push(`+${bundle.warpTokens} Lệnh Gia Tốc`); }
    if (bundle.cleanse) {
      s.realm.heartDemon = Math.max(0, s.realm.heartDemon - bundle.cleanse);
      s.realm.pillToxin = Math.max(0, s.realm.pillToxin - Math.round(bundle.cleanse * 0.7));
      msgs.push(`Thanh trừ Tâm Ma & Đan Độc`);
    }
    if (bundle.chanceArtifact && Math.random() < 0.35 && !s.inventory.artifacts.includes(bundle.chanceArtifact)) {
      const art = TN.Artifacts.getById(bundle.chanceArtifact);
      if (art) {
        s.inventory.artifacts.push(art.id);
        s.inventory.artifactUpgrades[art.id] = 0;
        msgs.push(`NHẬN PHÁP BẢO: ${art.name}!`);
        TN.Effects.breakthroughFX(true);
      }
    }
    if (bundle.hpLoss) s.hpRatio = Math.max(0.18, s.hpRatio - bundle.hpLoss);
    if (bundle.demon) s.realm.heartDemon = Math.min(100, s.realm.heartDemon + bundle.demon);
    if (bundle.toxin) s.realm.pillToxin = Math.min(100, s.realm.pillToxin + bundle.toxin);
    return msgs;
  }

  function resolveChoice(choiceIdx) {
    const s = TN.State.get();
    const ev = s.exploration.pendingEvent;
    if (!ev) return;
    const ch = ev.choices[choiceIdx] || ev.choices[0];
    const st = TN.Cultivation.getDerivedStats(s);
    const luckMit = Math.min(0.16, st.luck * 0.002);
    const success = Math.random() >= Math.max(0, (ch.risk || 0) - luckMit);

    s.exploration.pendingEvent = null;
    if (success) {
      s.exploration.opportunitiesFound += 1;
      if (!s.exploration.discoveredIds.includes(ev.id)) s.exploration.discoveredIds.push(ev.id);
      const msgs = applyRewardBundle(s, ch.reward || {});
      TN.Effects.flash("jade");
      TN.Audio.lucky();
      TN.State.addLog(`🎁 [${ev.title}] ${ch.okText} (${msgs.join(", ")})`, "lucky");
      TN.Effects.toast(`<b>${ev.title}</b>: ${msgs.join(" • ")}`, "jade", 4800);
    } else {
      const msgs = applyRewardBundle(s, ch.fail || {});
      TN.Effects.shake();
      TN.Audio.hit();
      TN.State.addLog(`⚠️ [${ev.title}] ${ch.failText} (${msgs.join(", ")})`, "danger");
      TN.Effects.toast(`<b>Trắc trở:</b> ${ch.failText}`, "crimson", 4600);
    }
    TN.State.saveNow();
    TN.State.notify();
  }

  return { selectZone, explore, resolveChoice };
})();
