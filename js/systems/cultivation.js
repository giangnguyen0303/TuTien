window.TN = window.TN || {};

TN.Cultivation = (function() {
  function getTalentMods(state) {
    const out = { exp: 0, atk: 0, body: 0, soul: 0, comp: 0, alch: 0, trib: 0, demon: 0, luck: 0 };
    for (const t of (state.player.talents || [])) {
      const m = t.mod || {};
      for (const k of Object.keys(m)) out[k] = (out[k] || 0) + m[k];
    }
    return out;
  }

  function getEquippedBonuses(state) {
    const out = { atk: 0, def: 0, hp: 0, soul: 0, expPct: 0, artifactPower: 0 };
    const eq = state.inventory.equipped || {};
    for (const slotKey of Object.keys(eq)) {
      const artId = eq[slotKey];
      if (!artId) continue;
      const art = TN.Artifacts.getById(artId);
      if (!art) continue;
      const lvl = state.inventory.artifactUpgrades[artId] || 0;
      const mult = TN.Artifacts.upgradeMult(lvl);
      out.atk += art.atk * mult;
      out.def += art.def * mult;
      out.hp += art.hp * mult;
      out.soul += art.soul * mult;
      out.expPct += art.expPct * (1 + lvl * 0.05);
      out.artifactPower += art.power * mult;
    }
    return out;
  }

  function getDaoBonuses(state) {
    let atkPct = 0, defPct = 0, daoPower = 0, highest = null, highestLvl = 0;
    const domains = state.techniques.daoDomains || {};
    for (const id of Object.keys(domains)) {
      const lvl = domains[id] || 0;
      if (lvl <= 0) continue;
      const d = TN.Techniques.getDao(id);
      if (!d) continue;
      const m = TN.Techniques.DAO_LEVEL_MULT[lvl] || 1;
      atkPct += d.atkBonus * Math.pow(lvl, 0.72);
      defPct += d.defBonus * Math.pow(lvl, 0.72);
      daoPower += d.powerBase * m * (1 + state.realm.index * 0.25);
      if (lvl > highestLvl || (lvl === highestLvl && d.powerBase > (highest?.powerBase || 0))) {
        highest = d; highestLvl = lvl;
      }
    }
    const maxDaoLvl = highestLvl;
    const topDaoName = highest ? `${highest.name} (${TN.Techniques.DAO_LEVEL_NAMES[highestLvl]})` : "Chưa ngộ";
    return { atkPct, defPct, daoPower, maxDaoLvl, topDaoName };
  }

  function getDerivedStats(state) {
    const race = TN.Races.getById(state.player.raceId);
    const realm = TN.Realms.get(state.realm.index);
    const tMod = getTalentMods(state);
    const eq = getEquippedBonuses(state);
    const dao = getDaoBonuses(state);
    const skill = TN.Techniques.getSkill(state.techniques.activeMain) || TN.Techniques.SKILLS[0];
    const skillLvl = state.techniques.levels[skill.id] || 1;
    const skillMult = 1 + (skillLvl - 1) * 0.14;
    const bloodMult = 1 + state.realm.bloodlineStar * 0.22;

    const scale = realm.statScale;
    const toxinPenalty = Math.max(0.65, 1 - state.realm.pillToxin * 0.003);
    const mindBonus = 0.85 + (state.realm.mindStability / 100) * 0.25;

    const maxHp = Math.round((120 * scale * race.mods.bodyMult * (1 + tMod.body) * bloodMult + eq.hp) * (1 + dao.defPct * 0.4));
    const atk = Math.round((18 * scale * race.mods.atkMult * (1 + tMod.atk) * (1 + skill.atkPct * skillMult) * (1 + dao.atkPct) * bloodMult + eq.atk) * toxinPenalty * mindBonus);
    const def = Math.round((10 * scale * race.mods.bodyMult * (1 + tMod.body * 0.8) * (1 + skill.defPct * skillMult) * (1 + dao.defPct) * bloodMult + eq.def) * toxinPenalty);
    const soul = Math.round(14 * scale * race.mods.soulMult * (1 + tMod.soul) + eq.soul + state.techniques.daoInsight * 4);
    const luck = Math.round(10 + race.mods.luckBonus + tMod.luck + state.bead.tier * 4 + state.exploration.opportunitiesFound * 0.6);
    const comp = +(race.mods.comprehension * (1 + tMod.comp)).toFixed(2);
    const tribResist = +(race.mods.tribResist * (1 + tMod.trib) + state.realm.bloodlineStar * 0.05).toFixed(2);
    const demonResist = +(race.mods.heartDemonResist * (1 + tMod.demon)).toFixed(2);

    return { maxHp, atk, def, soul, luck, comp, tribResist, demonResist, skillMult, bloodMult, eq, dao };
  }

  function getExpPerSecond(state) {
    const race = TN.Races.getById(state.player.raceId);
    const realm = TN.Realms.get(state.realm.index);
    const bead = TN.Constants.BEAD_TIERS[state.bead.tier] || TN.Constants.BEAD_TIERS[0];
    const tMod = getTalentMods(state);
    const eq = getEquippedBonuses(state);
    const skill = TN.Techniques.getSkill(state.techniques.activeMain) || TN.Techniques.SKILLS[0];
    const skillLvl = state.techniques.levels[skill.id] || 1;
    const modeMult = TN.Constants.MODE_MULT[state.settings.mode] || 1;

    const toxinPenalty = Math.max(0.55, 1 - state.realm.pillToxin * 0.004);
    const demonPenalty = Math.max(0.6, 1 - state.realm.heartDemon * 0.0035);
    const skillExpMult = 1 + skill.expMult * (1 + (skillLvl - 1) * 0.12);
    const oppBonus = 1 + Math.min(1.5, state.exploration.opportunitiesFound * 0.03);
    const reinBonus = 1 + (state.player.reincarnations || 0) * 0.35;

    const rate = realm.baseExpPerSec
      * race.mods.expRate
      * (1 + tMod.exp)
      * bead.speedMult
      * skillExpMult
      * (1 + eq.expPct)
      * oppBonus
      * reinBonus
      * toxinPenalty
      * demonPenalty
      * modeMult;

    return Math.max(0.5, rate);
  }

  function getStonePerSecond(state) {
    const realm = TN.Realms.get(state.realm.index);
    const modeMult = TN.Constants.MODE_MULT[state.settings.mode] || 1;
    const base = Math.max(0.35, Math.pow(realm.statScale, 0.72) * 0.85);
    return base * (1 + state.bead.tier * 0.18) * modeMult;
  }

  function canBreakthrough(state) {
    const realm = TN.Realms.get(state.realm.index);
    if (state.realm.index >= TN.Realms.count() - 1) return { ok: false, reason: "Đã đạt Vô Thượng Đạp Thiên!" };
    if (state.realm.exp < realm.expReq) return { ok: false, reason: "Tu vi chưa đủ đầy." };
    const dao = getDaoBonuses(state);
    if (realm.minDaoLevel > 0 && dao.maxDaoLvl < realm.minDaoLevel) {
      return { ok: false, reason: `Cần ít nhất 1 Ý Cảnh đạt ${TN.Techniques.DAO_LEVEL_NAMES[realm.minDaoLevel]}!` };
    }
    if (realm.minBloodStar > 0 && state.realm.bloodlineStar < realm.minBloodStar) {
      return { ok: false, reason: `Cần luyện hóa Tinh Huyết Cổ Tộc đạt ${realm.minBloodStar} Tinh!` };
    }
    return { ok: true, reason: "" };
  }

  function getBreakChance(state, useCharm = false) {
    const realm = TN.Realms.get(state.realm.index);
    const st = getDerivedStats(state);
    let base = 0.94;
    if (realm.isMajorBreak) base = 0.78;
    if (realm.tribulation) base = Math.max(0.34, 0.78 - realm.tribPower * 0.24);
    const bonus = (st.tribResist - 1) * 0.22 + (state.realm.mindStability - 50) * 0.002 + state.realm.bottleneckHits * 0.08;
    const penalty = state.realm.heartDemon * 0.003 + state.realm.pillToxin * 0.002;
    const charmBonus = useCharm ? 0.18 : 0;
    return Math.max(0.2, Math.min(0.99, base + bonus - penalty + charmBonus));
  }

  function addExp(state, amount) {
    if (amount <= 0) return;
    const realm = TN.Realms.get(state.realm.index);
    const cap = realm.expReq * 1.12;
    state.realm.exp = Math.min(cap, state.realm.exp + amount);
    state.stats.totalExpEarned += amount;
  }

  function activeMeditate() {
    const s = TN.State.get();
    if (!s) return;
    const now = Date.now();
    if (now - s.stats.lastClickAt < 110) return; // chống spam quá nhanh
    s.stats.lastClickAt = now;

    const rate = getExpPerSecond(s);
    const crit = Math.random() < Math.min(0.28, 0.06 + getDerivedStats(s).luck * 0.0025);
    const gain = rate * (crit ? 6.5 : 3.2);
    const stoneGain = Math.max(1, Math.round(getStonePerSecond(s) * 2.2));
    addExp(s, gain);
    s.resources.spiritStones += stoneGain;
    s.stats.totalClicks += 1;
    TN.State.addQuestProgress("meditate", 1);

    // Xác suất nhỏ lĩnh ngộ đạo tâm & tăng Tinh Huyết
    if (Math.random() < 0.045) {
      s.techniques.daoInsight += 1;
      TN.Effects.floatText("+1 Ngộ Tính", "#bfa8ff");
    }
    if (Math.random() < 0.025 && s.realm.bloodlineStar < 9) {
      s.realm.bloodlineExp += 1 * TN.Races.getById(s.player.raceId).mods.bloodlineGain;
    }

    TN.Audio.cultivate();
    TN.Effects.floatText(
      crit ? `ĐỐN NGỘ! +${TN.Constants.fmtNum(gain)} Tu Vi` : `+${TN.Constants.fmtNum(gain)} Tu Vi`,
      crit ? "#ffdf80" : "#6cf0d0"
    );
    TN.State.notify();
  }

  function attemptBreakthrough(useCharm = false) {
    const s = TN.State.get();
    if (!s) return;
    const check = canBreakthrough(s);
    if (!check.ok) {
      TN.Effects.toast(check.reason, "crimson");
      return;
    }
    const curRealm = TN.Realms.get(s.realm.index);
    if (useCharm && s.resources.breakCharm > 0) {
      s.resources.breakCharm -= 1;
    } else {
      useCharm = false;
    }

    const chance = getBreakChance(s, useCharm);
    const roll = Math.random();
    const ok = roll <= chance;

    if (ok) {
      const nextIdx = s.realm.index + 1;
      const nextRealm = TN.Realms.get(nextIdx);
      s.realm.index = nextIdx;
      s.realm.exp = Math.max(0, s.realm.exp - curRealm.expReq);
      s.realm.bottleneckHits = 0;
      s.realm.mindStability = Math.min(100, s.realm.mindStability + 12);
      s.realm.heartDemon = Math.max(0, s.realm.heartDemon - 8);
      s.player.lifespan += nextRealm.lifespanBonus || 0;
      s.hpRatio = 1.0;

      // Thưởng đột phá đại cảnh giới
      if (curRealm.isMajorBreak) {
        s.resources.warpTokens += 1;
        s.resources.breakCharm += 1;
        s.techniques.daoInsight += 12 + curRealm.step * 8;
        s.resources.daoDust += curRealm.step >= 2 ? curRealm.step * 2 : 0;
        s.resources.spiritStones += Math.round(nextRealm.statScale * 35);
        s.resources.rareHerbs += 2;
      }

      if (curRealm.tribulation) {
        s.realm.tribulationsWon += 1;
        TN.Effects.tribulationFX(true);
        TN.State.addLog(`⚡ ĐỘ KIẾP THÀNH CÔNG! Vượt qua lôi kiếp, bước lên ${nextRealm.fullName}!`, "break");
        TN.Effects.toast(`⚡ <strong>Độ Kiếp Viên Mãn!</strong> Chào mừng tiến vào <b>${nextRealm.fullName}</b>!`, "gold", 4800);
      } else {
        TN.Effects.breakthroughFX(curRealm.isMajorBreak);
        TN.State.addLog(`✨ Đột phá thành công lên ${nextRealm.fullName}! (+${nextRealm.lifespanBonus || 0} năm thọ nguyên)`, "break");
        TN.Effects.floatText(`ĐỘT PHÁ: ${nextRealm.fullName}`, "#ffdf80");
      }
      TN.Ranking.checkMilestones(s);
    } else {
      s.realm.exp = Math.floor(curRealm.expReq * 0.72);
      s.realm.bottleneckHits += 1;
      s.realm.tribulationsFailed += 1;
      s.realm.heartDemon = Math.min(100, s.realm.heartDemon + 12);
      s.realm.mindStability = Math.max(20, s.realm.mindStability - 8);
      s.hpRatio = Math.max(0.25, s.hpRatio - 0.35);
      TN.Effects.tribulationFX(false);
      TN.State.addLog(`💥 Đột phá ${curRealm.fullName} thất bại (xác suất ${(chance * 100).toFixed(0)}%). Lần tới +8% trợ lực kinh nghiệm!`, "danger");
      TN.Effects.toast(`Đột phá thất bại! Tâm ma +12, mất 28% tu vi nhưng lần tới <b>+8% tỷ lệ</b>.`, "crimson", 4600);
    }
    TN.State.saveNow();
    TN.State.notify();
  }

  function applyOfflineGain(s, elapsedSec) {
    const bead = TN.Constants.BEAD_TIERS[s.bead.tier] || TN.Constants.BEAD_TIERS[0];
    const capSec = Math.min(TN.Constants.MAX_OFFLINE_CAP_SEC, TN.Constants.BASE_OFFLINE_CAP_SEC + bead.offlineBonusHr * 3600);
    const usedSec = Math.min(capSec, Math.max(0, elapsedSec));
    if (usedSec < 45) return null;

    const expGain = getExpPerSecond(s) * usedSec * 0.85; // Bế quan offline hiệu suất 85%
    const stoneGain = Math.floor(getStonePerSecond(s) * usedSec * 0.7);
    const herbGain = Math.floor((bead.herbRate || 0.4) * (usedSec / 3600));
    const staminaGain = Math.floor(usedSec / 45);

    addExp(s, expGain);
    s.resources.spiritStones += stoneGain;
    s.resources.herbs += herbGain;
    s.exploration.stamina = Math.min(s.exploration.maxStamina, s.exploration.stamina + staminaGain);
    s.stats.totalPlaySec += usedSec;

    return { usedSec, capped: elapsedSec > capSec, expGain, stoneGain, herbGain };
  }

  function useWarpToken() {
    const s = TN.State.get();
    if (!s || s.resources.warpTokens <= 0) {
      TN.Effects.toast("Không đủ Lệnh Gia Tốc (Mộng Đạo).", "crimson");
      return;
    }
    s.resources.warpTokens -= 1;
    const sec = 3600; // Gia tốc 1 giờ tu luyện!
    const expGain = getExpPerSecond(s) * sec;
    const stoneGain = Math.floor(getStonePerSecond(s) * sec * 0.5);
    const herbGain = Math.max(1, Math.floor((TN.Constants.BEAD_TIERS[s.bead.tier].herbRate || 1)));
    addExp(s, expGain);
    s.resources.spiritStones += stoneGain;
    s.resources.herbs += herbGain;
    s.exploration.stamina = Math.min(s.exploration.maxStamina, s.exploration.stamina + 35);

    TN.Effects.flash("gold");
    TN.Audio.lucky();
    TN.Effects.floatText(`MỘNG ĐẠO 1 GIỜ: +${TN.Constants.fmtNum(expGain)}`, "#ffdf80");
    TN.State.addLog(`⏳ Kích hoạt Thiên Nghịch Châu · Mộng Đạo (1 giờ): +${TN.Constants.fmtNum(expGain)} Tu Vi, +${TN.Constants.fmtNum(stoneGain)} Linh Thạch, +${herbGain} Dược Liệu!`, "break");
    TN.State.saveNow();
    TN.State.notify();
  }

  function upgradeBead() {
    const s = TN.State.get();
    const nextTier = s.bead.tier + 1;
    const info = TN.Constants.BEAD_TIERS[nextTier];
    if (!info) { TN.Effects.toast("Thiên Nghịch Châu đã viên mãn!", "gold"); return; }
    if (s.realm.index < info.reqRealm) {
      TN.Effects.toast(`Cần đạt ${TN.Realms.get(info.reqRealm).fullName} để khai mở tầng này!`, "crimson");
      return;
    }
    if (s.resources.spiritStones < info.costStones) {
      TN.Effects.toast("Linh Thạch chưa đủ để khai mở cấm chế hạt châu.", "crimson");
      return;
    }
    s.resources.spiritStones -= info.costStones;
    s.bead.tier = nextTier;
    TN.Effects.breakthroughFX(true);
    TN.State.addLog(`🔮 Khai mở ${info.name}! Tốc độ tu luyện x${info.speedMult}, dược điền +${info.herbRate}/giờ!`, "break");
    TN.Effects.toast(`🔮 Đã thăng cấp <b>${info.name}</b>!`, "gold", 4200);
    TN.State.saveNow();
    TN.State.notify();
  }

  function refineBloodline() {
    const s = TN.State.get();
    if (s.realm.bloodlineStar >= 9) { TN.Effects.toast("Đã đạt Cửu Tinh Cổ Thần / Cổ Tộc Viên Mãn!", "gold"); return; }
    const req = Math.round(40 * Math.pow(1.9, s.realm.bloodlineStar));
    if (s.realm.bloodlineExp < req) {
      TN.Effects.toast(`Cần ${req} điểm Tinh Huyết để ngưng tụ Tinh thứ ${s.realm.bloodlineStar + 1}.`, "crimson");
      return;
    }
    s.realm.bloodlineExp -= req;
    s.realm.bloodlineStar += 1;
    TN.Effects.breakthroughFX(true);
    TN.State.addLog(`🌟 Ngưng tụ thành công Tinh Huyết thứ ${s.realm.bloodlineStar} sao! Thể phách & lực chiến tăng vọt!`, "break");
    TN.State.saveNow();
    TN.State.notify();
  }

  function buyBloodlinePack() {
    const s = TN.State.get();
    const cost = Math.round(350 * Math.pow(2.4, s.realm.bloodlineStar));
    if (s.resources.spiritStones < cost) { TN.Effects.toast("Không đủ Linh Thạch.", "crimson"); return; }
    s.resources.spiritStones -= cost;
    const gain = Math.round(22 * TN.Races.getById(s.player.raceId).mods.bloodlineGain);
    s.realm.bloodlineExp += gain;
    TN.Audio.cultivate();
    TN.State.addLog(`🩸 Hấp thụ Cổ Thần Tinh Lực, nhận +${gain} Tinh Huyết.`, "lucky");
    TN.State.notify();
  }

  function meditateCleanse() {
    const s = TN.State.get();
    const cost = 40 + s.realm.index * 15;
    if (s.resources.spiritStones < cost) { TN.Effects.toast("Không đủ Linh Thạch bày Tĩnh Tâm Trận.", "crimson"); return; }
    s.resources.spiritStones -= cost;
    s.realm.heartDemon = Math.max(0, s.realm.heartDemon - 20);
    s.realm.pillToxin = Math.max(0, s.realm.pillToxin - 14);
    s.realm.mindStability = Math.min(100, s.realm.mindStability + 15);
    s.hpRatio = Math.min(1, s.hpRatio + 0.35);
    TN.Effects.flash("jade");
    TN.Audio.alchemySuccess();
    TN.State.addLog("🧘 Tĩnh tọa tẩy trần: Tâm Ma -20, Đan Độc -14, Tâm Cảnh +15!", "lucky");
    TN.State.notify();
  }

  function claimDailyCheckIn() {
    const s = TN.State.get();
    const today = new Date().toISOString().slice(0, 10);
    if (s.daily.lastCheckInDate === today) {
      TN.Effects.toast("Đạo hữu đã điểm danh hôm nay rồi!", "jade");
      return;
    }
    s.daily.lastCheckInDate = today;
    s.daily.streak += 1;
    const dayBonus = Math.min(7, s.daily.streak);
    const stoneGift = Math.round(Math.max(150, getStonePerSecond(s) * 260) * (1 + dayBonus * 0.25));
    s.resources.spiritStones += stoneGift;
    s.resources.warpTokens += dayBonus >= 3 ? 2 : 1;
    s.resources.breakCharm += 1;
    s.resources.herbs += 5 + dayBonus;
    s.resources.rareHerbs += Math.ceil(dayBonus / 2);
    s.techniques.daoInsight += 6 + dayBonus * 2;
    TN.Audio.lucky();
    TN.Effects.flash("gold");
    TN.State.addLog(`🎁 Điểm danh ngày ${s.daily.streak}: +${TN.Constants.fmtNum(stoneGift)} Linh Thạch, +${dayBonus >= 3 ? 2 : 1} Lệnh Gia Tốc, +1 Hộ Tâm Phù!`, "lucky");
    TN.Effects.toast(`Điểm danh ngày <b>${s.daily.streak}</b> thành công!`, "gold");
    TN.State.saveNow();
    TN.State.notify();
  }

  function claimQuest(key) {
    const s = TN.State.get();
    const q = s.daily.quests[key];
    if (!q || q.claimed || q.prog < q.target) return;
    q.claimed = true;
    if (key === "meditate") { s.resources.spiritStones += Math.max(120, Math.round(getStonePerSecond(s) * 180)); s.resources.warpTokens += 1; }
    if (key === "explore")  { s.resources.herbs += 8; s.resources.breakCharm += 1; }
    if (key === "alchemy")  { s.resources.spiritStones += Math.max(150, Math.round(getStonePerSecond(s) * 220)); s.resources.iron += 3; }
    if (key === "combat")   { s.resources.soulShards += 10; s.resources.warpTokens += 1; }
    TN.Audio.lucky();
    TN.State.addLog(`✅ Hoàn thành nhiệm vụ ngày: Nhận ${q.reward}!`, "lucky");
    TN.State.saveNow();
    TN.State.notify();
  }

  function tick(dtSec) {
    const s = TN.State.get();
    if (!s) return;
    const expGain = getExpPerSecond(s) * dtSec;
    addExp(s, expGain);
    s.resources.spiritStones += getStonePerSecond(s) * dtSec;
    s.stats.totalPlaySec += dtSec;

    // Sinh trưởng dược thảo từ Thiên Nghịch Châu
    const bead = TN.Constants.BEAD_TIERS[s.bead.tier] || TN.Constants.BEAD_TIERS[0];
    if (bead.herbRate > 0) {
      s.bead.herbBuffer += (bead.herbRate / 3600) * dtSec * (TN.Constants.MODE_MULT[s.settings.mode] || 1);
      if (s.bead.herbBuffer >= 1) {
        const gain = Math.floor(s.bead.herbBuffer);
        s.bead.herbBuffer -= gain;
        s.resources.herbs += gain;
      }
    }

    // Hồi phục thể lực lịch luyện (1 điểm mỗi 28s hoặc nhanh hơn ở demo)
    const stamRate = (1 / 28) * (s.settings.mode === "demo" ? 5 : 1);
    if (s.exploration.stamina < s.exploration.maxStamina) {
      s.exploration.stamina = Math.min(s.exploration.maxStamina, s.exploration.stamina + stamRate * dtSec);
    }

    // Hồi máu nhẹ theo giây ngoài trận đấu
    if (!s.combat.activeBattle && s.hpRatio < 1) {
      s.hpRatio = Math.min(1, s.hpRatio + 0.015 * dtSec);
    }
  }

  return {
    getDerivedStats, getEquippedBonuses, getDaoBonuses,
    getExpPerSecond, getStonePerSecond,
    canBreakthrough, getBreakChance,
    addExp, activeMeditate, attemptBreakthrough, applyOfflineGain,
    useWarpToken, upgradeBead, refineBloodline, buyBloodlinePack,
    meditateCleanse, claimDailyCheckIn, claimQuest, tick
  };
})();
