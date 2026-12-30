window.TN = window.TN || {};

TN.State = (function() {
  let state = null;
  const listeners = new Set();

  function createNew(name, raceId, talents, customOrigin) {
    const race = TN.Races.getById(raceId);
    const now = Date.now();
    const today = new Date().toISOString().slice(0, 10);

    // Khởi tạo stats theo chủng tộc + thiên phú
    const bonusSpirit = race.startBonus.spirit || 0;
    const bonusStones = race.startBonus.stones || 30;
    const startRealm = race.startBonus.realmIndex || 0;

    return {
      version: TN.Constants.VERSION,
      player: {
        id: TN.Constants.uid("dao"),
        name: name.trim() || "Vương Tiểu Thiết",
        raceId: race.id,
        originStory: customOrigin || race.origin,
        talents: talents || [],
        title: "Nhập Đạo Tân Tu",
        age: 16,
        lifespan: 80 + (race.startBonus.lifespan || 0),
        createdAt: now,
        reincarnations: 0
      },
      realm: {
        index: startRealm,
        exp: 0,
        bottleneckHits: 0,
        tribulationsWon: 0,
        tribulationsFailed: 0,
        bloodlineStar: 0,      // Cổ Thần / Cổ Yêu / Cổ Ma Tinh Huyết (0..9)
        bloodlineExp: 0,
        mindStability: 100,    // Tâm Cảnh (0..100)
        heartDemon: 0,         // Tâm Ma tích tụ (0..100)
        pillToxin: 0           // Đan Độc tích tụ (0..100)
      },
      resources: {
        spiritStones: bonusStones,
        immortalJades: 0,
        herbs: 6,
        rareHerbs: 0,
        iron: 5,
        starOre: 0,
        soulShards: 0,
        daoDust: 0,
        warpTokens: 2,         // Lệnh Gia Tốc (Mộng Đạo 1 giờ)
        breakCharm: 1          // Hộ Tâm Phù (tăng tỷ lệ đột phá)
      },
      bead: {
        tier: race.id === "pham_nhan" ? 1 : 0, // Phàm nhân sớm kích hoạt Mộng Cảnh
        herbBuffer: 0
      },
      hpRatio: 1.0,
      inventory: {
        pills: { "ngung_khi_dan_mid": 2, "tinh_tam_dan_mid": 1 },
        artifacts: ["moc_kiem_co", ...(race.startBonus.artifact ? [race.startBonus.artifact] : [])],
        artifactUpgrades: { "moc_kiem_co": 0 },
        equipped: {
          weapon: "moc_kiem_co",
          armor: null,
          soul: null,
          domain: null,
          relic: race.startBonus.artifact || null
        },
        furnaceId: "lo_sat_pham"
      },
      techniques: {
        learned: ["dan_khi_quyet"],
        levels: { "dan_khi_quyet": 1 },
        activeMain: "dan_khi_quyet",
        daoDomains: {},        // id -> level (0..5: Sơ Ngộ -> Chân Ngã Bản Nguyên)
        daoInsight: bonusSpirit
      },
      exploration: {
        stamina: 100,
        maxStamina: 100,
        opportunitiesFound: 0,
        discoveredIds: [],
        tripsCount: 0,
        currentZoneId: "hang_nhac",
        pendingEvent: null
      },
      combat: {
        wins: 0,
        losses: 0,
        bossWins: [],
        defeatedRivals: [],
        activeBattle: null
      },
      alchemy: {
        xp: 0,
        level: 1,
        craftedCount: 0,
        immortalPillsMade: 0,
        activeSession: null
      },
      daily: {
        lastCheckInDate: "",
        streak: 0,
        questDate: today,
        quests: {
          meditate: { prog: 0, target: 25, claimed: false, reward: "120 Linh Thạch + 1 Lệnh Gia Tốc" },
          explore:  { prog: 0, target: 3,  claimed: false, reward: "8 Dược Liệu + 1 Hộ Tâm Phù" },
          alchemy:  { prog: 0, target: 2,  claimed: false, reward: "150 Linh Thạch + 3 Tinh Thiết" },
          combat:   { prog: 0, target: 2,  claimed: false, reward: "10 Hồn Phách + 1 Lệnh Gia Tốc" }
        }
      },
      stats: {
        totalClicks: 0,
        totalPlaySec: 0,
        totalExpEarned: 0,
        lastClickAt: 0,
        peakPower: 0,
        highestRank: 999
      },
      settings: {
        mode: "standard",      // "standard" (7-14 ngày) | "demo" (x12 đồ án)
        soundEnabled: true,
        fxEnabled: true,
        autoSave: true
      },
      logs: [
        { time: formatNow(), type: "break", text: `Chào mừng ${name} (${race.name}) bước chân lên con đường Nghịch Thiên tu tiên!` }
      ],
      meta: {
        activeTab: "home",
        lastTickAt: now,
        lastSaveAt: now,
        pendingOfflineReport: null
      }
    };
  }

  function formatNow() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  }

  function addLog(text, type = "info") {
    if (!state) return;
    state.logs.unshift({ time: formatNow(), type, text });
    if (state.logs.length > 90) state.logs.length = 90;
  }

  function checkDailyReset() {
    if (!state) return;
    const today = new Date().toISOString().slice(0, 10);
    if (state.daily.questDate !== today) {
      state.daily.questDate = today;
      state.daily.quests = {
        meditate: { prog: 0, target: 25, claimed: false, reward: "120 Linh Thạch + 1 Lệnh Gia Tốc" },
        explore:  { prog: 0, target: 3,  claimed: false, reward: "8 Dược Liệu + 1 Hộ Tâm Phù" },
        alchemy:  { prog: 0, target: 2,  claimed: false, reward: "150 Linh Thạch + 3 Tinh Thiết" },
        combat:   { prog: 0, target: 2,  claimed: false, reward: "10 Hồn Phách + 1 Lệnh Gia Tốc" }
      };
      addLog("Nhật nguyệt luân chuyển, Nhiệm Vụ Ngày mới đã làm mới!", "lucky");
    }
  }

  function addQuestProgress(key, amount = 1) {
    if (!state || !state.daily || !state.daily.quests[key]) return;
    const q = state.daily.quests[key];
    if (q.prog < q.target) {
      q.prog = Math.min(q.target, q.prog + amount);
    }
  }

  function notify() {
    for (const fn of listeners) fn(state);
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function set(newState) {
    state = newState;
    checkDailyReset();
    TN.Storage.save(state);
    notify();
  }

  function get() {
    return state;
  }

  function saveNow() {
    if (state) TN.Storage.save(state);
  }

  return { createNew, get, set, addLog, addQuestProgress, checkDailyReset, subscribe, notify, saveNow };
})();
