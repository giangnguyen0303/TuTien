window.TN = window.TN || {};

TN.Alchemy = (function() {
  let heatTimer = null;

  function stopLoop() {
    if (heatTimer) { clearInterval(heatTimer); heatTimer = null; }
  }

  function startSession(recipeId) {
    const s = TN.State.get();
    const rec = TN.Pills.getRecipe(recipeId);
    if (!rec) return;
    if (s.realm.index < rec.minRealm) {
      TN.Effects.toast(`Cần đạt ${TN.Realms.get(rec.minRealm).fullName} để luyện ${rec.name}.`, "crimson");
      return;
    }
    if (s.resources.herbs < rec.herbCost || s.resources.rareHerbs < rec.rareHerbCost || s.resources.spiritStones < rec.stoneCost) {
      TN.Effects.toast("Không đủ Dược Liệu hoặc Linh Thạch để khai lò!", "crimson");
      return;
    }
    s.resources.herbs -= rec.herbCost;
    s.resources.rareHerbs -= rec.rareHerbCost;
    s.resources.spiritStones -= rec.stoneCost;

    const furn = TN.Pills.getFurnace(s.inventory.furnaceId);
    const width = furn.targetWidth;
    const tStart = 30 + Math.random() * (40 - Math.min(15, width * 0.4));

    s.alchemy.activeSession = {
      recipeId,
      step: 1,              // 3 nhịp hỏa hầu: Văn Hỏa -> Vũ Hỏa -> Ngưng Đan
      scores: [],
      pointer: 8,
      dir: 1,
      targetStart: tStart,
      targetEnd: Math.min(92, tStart + width),
      speed: (2.6 + Math.random() * 0.8) * furn.speed
    };

    startLoop();
    TN.Audio.click();
    TN.State.notify();
  }

  function startLoop() {
    stopLoop();
    heatTimer = setInterval(() => {
      const s = TN.State.get();
      const ses = s && s.alchemy.activeSession;
      if (!ses) { stopLoop(); return; }
      ses.pointer += ses.dir * ses.speed;
      if (ses.pointer >= 96) { ses.pointer = 96; ses.dir = -1; }
      if (ses.pointer <= 4)  { ses.pointer = 4;  ses.dir = 1; }
      const ptr = document.getElementById("heat-pointer-el");
      if (ptr) ptr.style.left = ses.pointer + "%";
    }, 32);
  }

  function strikeHeat() {
    const s = TN.State.get();
    const ses = s && s.alchemy.activeSession;
    if (!ses) return;

    const center = (ses.targetStart + ses.targetEnd) / 2;
    const half = (ses.targetEnd - ses.targetStart) / 2;
    const dist = Math.abs(ses.pointer - center);
    let score = 0;
    if (dist <= half * 0.45) { score = 100; TN.Effects.floatText("HỎA HẦU HOÀN MỸ!", "#ffdf80"); }
    else if (dist <= half)   { score = 78;  TN.Effects.floatText("ỔN ĐỊNH (+78)", "#6cf0d0"); }
    else if (dist <= half * 1.6) { score = 45; TN.Effects.floatText("LỆCH NHẸ (+45)", "#e69238"); }
    else { score = 18; TN.Effects.floatText("QUÁ LỬA!", "#ff6b6b"); }

    ses.scores.push(score);
    TN.Audio.click();

    if (ses.step < 3) {
      ses.step += 1;
      const furn = TN.Pills.getFurnace(s.inventory.furnaceId);
      const tStart = 20 + Math.random() * 48;
      ses.targetStart = tStart;
      ses.targetEnd = Math.min(92, tStart + Math.max(12, furn.targetWidth - ses.step * 2));
      ses.speed = (2.8 + ses.step * 0.65) * furn.speed;
      TN.State.notify();
    } else {
      finishSession();
    }
  }

  function finishSession() {
    stopLoop();
    const s = TN.State.get();
    const ses = s.alchemy.activeSession;
    s.alchemy.activeSession = null;
    if (!ses) return;

    const rec = TN.Pills.getRecipe(ses.recipeId);
    const race = TN.Races.getById(s.player.raceId);
    const furn = TN.Pills.getFurnace(s.inventory.furnaceId);
    const avg = ses.scores.reduce((a, b) => a + b, 0) / 3;
    const alchPower = avg + furn.qualityBonus + s.alchemy.level * 2.5 + (race.mods.alchemyBonus - 1) * 40 + s.bead.tier * 2;

    if (alchPower < 38) {
      TN.Audio.alchemyFail();
      TN.Effects.shake();
      s.alchemy.xp += 8;
      TN.State.addLog(`💨 Nổ lò! Luyện ${rec.name} thất bại, nhưng thu được kinh nghiệm đan đạo (+8 XP).`, "danger");
      TN.Effects.toast("Nổ lò! Chưa khống chế tốt hỏa hầu.", "crimson");
    } else {
      let qualId = "low";
      if (alchPower >= 122) qualId = "immortal";
      else if (alchPower >= 100) qualId = "peak";
      else if (alchPower >= 78) qualId = "high";
      else if (alchPower >= 58) qualId = "mid";

      const qual = TN.Pills.getQuality(qualId);
      const key = `${rec.id}_${qualId}`;
      s.inventory.pills[key] = (s.inventory.pills[key] || 0) + 1;
      s.alchemy.craftedCount += 1;
      s.alchemy.xp += qualId === "immortal" ? 45 : qualId === "peak" ? 28 : 16;
      if (qualId === "immortal") s.alchemy.immortalPillsMade += 1;
      while (s.alchemy.xp >= s.alchemy.level * 60) {
        s.alchemy.xp -= s.alchemy.level * 60;
        s.alchemy.level += 1;
        TN.State.addLog(`🔥 Đan Đạo tinh tiến! Đạt Cấp ${s.alchemy.level} Đan Sư!`, "alchemy");
      }
      TN.State.addQuestProgress("alchemy", 1);
      TN.Audio.alchemySuccess();
      TN.Effects.flash(qualId === "immortal" ? "gold" : "jade");
      TN.State.addLog(`✨ Luyện thành [${qual.label}] ${rec.name}! (Điểm hỏa hầu: ${Math.round(alchPower)})`, "alchemy");
      TN.Effects.toast(`Thành đan: <b style="color:${qual.color}">[${qual.label}] ${rec.name}</b>`, qualId === "immortal" ? "gold" : "jade", 4200);
    }
    TN.State.saveNow();
    TN.State.notify();
  }

  function quickCraft(recipeId) {
    // Luyện nhanh dùng khi không muốn nhấn 3 nhịp (chỉ đạt tối đa Thượng Phẩm)
    const s = TN.State.get();
    const rec = TN.Pills.getRecipe(recipeId);
    if (!rec || s.realm.index < rec.minRealm) return;
    if (s.resources.herbs < rec.herbCost || s.resources.rareHerbs < rec.rareHerbCost || s.resources.spiritStones < rec.stoneCost) {
      TN.Effects.toast("Không đủ nguyên liệu luyện đan!", "crimson");
      return;
    }
    s.resources.herbs -= rec.herbCost;
    s.resources.rareHerbs -= rec.rareHerbCost;
    s.resources.spiritStones -= rec.stoneCost;
    const furn = TN.Pills.getFurnace(s.inventory.furnaceId);
    const r = Math.random() * 100 + furn.qualityBonus * 0.5 + s.alchemy.level * 2;
    const qualId = r >= 92 ? "high" : r >= 48 ? "mid" : "low";
    const key = `${rec.id}_${qualId}`;
    s.inventory.pills[key] = (s.inventory.pills[key] || 0) + 1;
    s.alchemy.craftedCount += 1;
    s.alchemy.xp += 12;
    TN.State.addQuestProgress("alchemy", 1);
    const qual = TN.Pills.getQuality(qualId);
    TN.Audio.alchemySuccess();
    TN.State.addLog(`⚗️ Luyện nhanh thành công [${qual.label}] ${rec.name}.`, "alchemy");
    TN.State.saveNow();
    TN.State.notify();
  }

  function usePill(key) {
    const s = TN.State.get();
    if (!s.inventory.pills[key] || s.inventory.pills[key] <= 0) return;
    const parts = key.split("_");
    const qualId = parts.pop();
    const recId = parts.join("_");
    const rec = TN.Pills.getRecipe(recId);
    if (!rec) return;
    const qual = TN.Pills.getQuality(qualId);

    s.inventory.pills[key] -= 1;
    if (s.inventory.pills[key] <= 0) delete s.inventory.pills[key];

    const toxinAdd = Math.round(rec.toxin * qual.toxinMult);
    s.realm.pillToxin = Math.min(100, s.realm.pillToxin + toxinAdd);

    if (rec.kind === "exp") {
      const gain = Math.round(rec.value * qual.mult);
      TN.Cultivation.addExp(s, gain);
      TN.Effects.floatText(`+${TN.Constants.fmtNum(gain)} Tu Vi`, qual.color);
      TN.State.addLog(`💊 Phục dụng [${qual.label}] ${rec.name}: +${TN.Constants.fmtNum(gain)} Tu Vi (Đan Độc +${toxinAdd}).`, "alchemy");
    } else if (rec.kind === "cleanse") {
      const amt = Math.round(rec.value * qual.mult);
      s.realm.heartDemon = Math.max(0, s.realm.heartDemon - amt);
      s.realm.pillToxin = Math.max(0, s.realm.pillToxin - Math.round(amt * 0.85));
      s.hpRatio = Math.min(1, s.hpRatio + 0.35);
      TN.State.addLog(`💊 Phục dụng [${qual.label}] ${rec.name}: Tâm Ma -${amt}, hóa giải đan độc!`, "lucky");
    } else if (rec.kind === "hp") {
      s.hpRatio = 1;
      s.player.lifespan += Math.round(5 * qual.mult);
      TN.State.addLog(`💊 Phục dụng [${qual.label}] ${rec.name}: Hồi đầy khí huyết, thọ nguyên tăng!`, "lucky");
    } else if (rec.kind === "blood") {
      const gain = Math.round(rec.value * qual.mult);
      s.realm.bloodlineExp += gain;
      s.realm.pillToxin = Math.max(0, s.realm.pillToxin - 18);
      TN.State.addLog(`💊 Phục dụng [${qual.label}] ${rec.name}: +${gain} Tinh Huyết Cổ Tộc!`, "break");
    } else if (rec.kind === "insight") {
      const gain = Math.round(rec.value * qual.mult);
      s.techniques.daoInsight += gain;
      TN.State.addLog(`💊 Phục dụng [${qual.label}] ${rec.name}: +${gain} Ngộ Tính Đạo Tâm!`, "break");
    } else if (rec.kind === "charm") {
      s.resources.breakCharm += 1;
      TN.State.addLog(`💊 Phục dụng [${qual.label}] ${rec.name}: Ngưng tụ thành 1 Hộ Tâm Phù!`, "lucky");
    }

    TN.Audio.cultivate();
    TN.State.saveNow();
    TN.State.notify();
  }

  function buyHerb(isRare = false) {
    const s = TN.State.get();
    const mult = Math.max(1, Math.pow(1.45, Math.floor(s.realm.index / 6)));
    const cost = Math.round((isRare ? 260 : 55) * mult);
    const qty = isRare ? 1 : 3;
    if (s.resources.spiritStones < cost) { TN.Effects.toast("Không đủ Linh Thạch.", "crimson"); return; }
    s.resources.spiritStones -= cost;
    if (isRare) s.resources.rareHerbs += qty;
    else s.resources.herbs += qty;
    TN.Audio.click();
    TN.State.notify();
  }

  function buyFurnace(furnaceId) {
    const s = TN.State.get();
    const f = TN.Pills.getFurnace(furnaceId);
    if (!f) return;
    if (s.resources.spiritStones < f.cost) { TN.Effects.toast("Không đủ Linh Thạch mua Đan Lô.", "crimson"); return; }
    s.resources.spiritStones -= f.cost;
    s.inventory.furnaceId = f.id;
    TN.Audio.breakthrough();
    TN.State.addLog(`🔥 Đã thu phục Đan Lô mới: ${f.name}!`, "alchemy");
    TN.State.saveNow();
    TN.State.notify();
  }

  return { startSession, strikeHeat, finishSession, quickCraft, usePill, buyHerb, buyFurnace, stopLoop };
})();
