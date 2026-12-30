window.TN = window.TN || {};

TN.App = (function() {
  let tickTimer = null;
  let saveCounter = 0;

  function boot() {
    TN.Effects.initAmbient();
    const loaded = TN.Storage.load();
    if (loaded && loaded.player && loaded.realm) {
      // Đảm bảo dữ liệu không thiếu field khi nâng cấp phiên bản
      loaded.meta = loaded.meta || { activeTab: "home", lastTickAt: Date.now(), lastSaveAt: Date.now() };
      loaded.settings = loaded.settings || { mode: "standard", soundEnabled: true, fxEnabled: true, autoSave: true };
      TN.State.set(loaded);

      // Tính thu hoạch Bế Quan Offline
      const elapsedSec = Math.floor((Date.now() - (loaded.meta.lastSaveAt || Date.now())) / 1000);
      const report = TN.Cultivation.applyOfflineGain(loaded, elapsedSec);
      TN.Renderer.renderApp();
      if (report) {
        TN.State.addLog(`🌙 Bế quan offline ${TN.Constants.fmtDuration(report.usedSec)}: +${TN.Constants.fmtNum(report.expGain)} Tu Vi, +${TN.Constants.fmtNum(report.stoneGain)} Linh Thạch!`, "lucky");
        TN.Modals.showOfflineReport(report);
      }
    } else {
      TN.Modals.renderCreationScreen();
    }

    TN.State.subscribe(() => {
      TN.Renderer.renderApp();
    });

    // Game Loop mỗi 1 giây
    let lastTs = Date.now();
    tickTimer = setInterval(() => {
      const s = TN.State.get();
      if (!s) { lastTs = Date.now(); return; }
      const now = Date.now();
      const dt = Math.min(10, Math.max(0.2, (now - lastTs) / 1000));
      lastTs = now;
      TN.Cultivation.tick(dt);
      saveCounter += 1;
      if (saveCounter >= 10) {
        saveCounter = 0;
        TN.Ranking.checkMilestones(s);
        TN.State.saveNow();
      }
      // Cập nhật mượt header/progress/sidebar mà không phá hủy input đang gõ
      if (!document.activeElement || !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
        TN.Renderer.updateHeader(s);
        TN.Renderer.updateLeftSidebar(s);
        const tab = s.meta.activeTab;
        if (tab === "home") TN.Tabs.renderActiveTab(s);
      }
    }, 1000);

    // Phím tắt Space = Đả Tọa ở tab Động Phủ
    document.addEventListener("keydown", (e) => {
      const s = TN.State.get();
      if (!s) return;
      if (e.code === "Space" && !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) {
        if (s.meta.activeTab === "home") {
          e.preventDefault();
          TN.Cultivation.activeMeditate();
        }
      }
    });

    window.addEventListener("beforeunload", () => TN.State.saveNow());
  }

  function switchTab(tabId) {
    const s = TN.State.get();
    if (!s) return;
    if (tabId !== "alchemy") TN.Alchemy.stopLoop();
    s.meta.activeTab = tabId;
    TN.Audio.click();
    TN.State.notify();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function quickSave() {
    TN.State.saveNow();
    TN.Audio.click();
    TN.Effects.toast("💾 Đã lưu tiến trình vào trình duyệt!", "jade", 2200);
  }

  function toggleSound() {
    const s = TN.State.get();
    s.settings.soundEnabled = !s.settings.soundEnabled;
    TN.State.saveNow();
    TN.State.notify();
  }

  function toggleFX() {
    const s = TN.State.get();
    s.settings.fxEnabled = !s.settings.fxEnabled;
    TN.State.saveNow();
    TN.State.notify();
  }

  function toggleMode() {
    const s = TN.State.get();
    s.settings.mode = s.settings.mode === "demo" ? "standard" : "demo";
    TN.State.addLog(`Chuyển nhịp độ tu luyện sang: ${s.settings.mode === "demo" ? "Thử Nghiệm Đồ Án (x12)" : "Chính Đạo (7–14 Ngày)"}.`, "info");
    TN.State.saveNow();
    TN.State.notify();
  }

  // Pháp Bảo & Công Pháp & Ý Cảnh
  function buyArtifact(id) {
    const s = TN.State.get();
    const a = TN.Artifacts.getById(id);
    if (!a || s.inventory.artifacts.includes(id)) return;
    if (s.resources.spiritStones < a.buyPrice) { TN.Effects.toast("Không đủ Linh Thạch!", "crimson"); return; }
    s.resources.spiritStones -= a.buyPrice;
    s.inventory.artifacts.push(id);
    s.inventory.artifactUpgrades[id] = 0;
    s.inventory.equipped[a.slot] = id;
    TN.Audio.breakthrough();
    TN.Effects.flash("gold");
    TN.State.addLog(`🗡️ Đã mua và trang bị Pháp Bảo: ${a.name}!`, "break");
    TN.State.saveNow();
    TN.State.notify();
  }

  function equipArtifact(id) {
    const s = TN.State.get();
    const a = TN.Artifacts.getById(id);
    if (!a) return;
    s.inventory.equipped[a.slot] = id;
    TN.Audio.click();
    TN.State.notify();
  }

  function upgradeArtifact(id) {
    const s = TN.State.get();
    const a = TN.Artifacts.getById(id);
    if (!a) return;
    const lvl = s.inventory.artifactUpgrades[id] || 0;
    if (lvl >= 15) return;
    const c = TN.Artifacts.upgradeCost(a, lvl);
    if (s.resources.spiritStones < c.stones || s.resources.iron < c.iron) {
      TN.Effects.toast("Cần thêm Linh Thạch hoặc Tinh Thiết để cường hóa!", "crimson");
      return;
    }
    s.resources.spiritStones -= c.stones;
    s.resources.iron -= c.iron;
    s.inventory.artifactUpgrades[id] = lvl + 1;
    TN.Audio.alchemySuccess();
    TN.Effects.floatText(`${a.name} +${lvl + 1}!`, "#f4d07d");
    TN.State.addLog(`🔨 Cường hóa ${a.name} thành công lên +${lvl + 1}!`, "break");
    TN.State.saveNow();
    TN.State.notify();
  }

  function buySkill(id) {
    const s = TN.State.get();
    const sk = TN.Techniques.getSkill(id);
    if (!sk || s.techniques.learned.includes(id)) return;
    if (s.resources.spiritStones < sk.buyCost) { TN.Effects.toast("Không đủ Linh Thạch!", "crimson"); return; }
    s.resources.spiritStones -= sk.buyCost;
    s.techniques.learned.push(id);
    s.techniques.levels[id] = 1;
    s.techniques.activeMain = id;
    TN.Audio.breakthrough();
    TN.State.addLog(`📘 Lĩnh hội công pháp mới: ${sk.name}!`, "break");
    TN.State.saveNow();
    TN.State.notify();
  }

  function activateSkill(id) {
    const s = TN.State.get();
    if (!s.techniques.learned.includes(id)) return;
    s.techniques.activeMain = id;
    TN.Audio.click();
    TN.State.notify();
  }

  function upgradeSkill(id) {
    const s = TN.State.get();
    const sk = TN.Techniques.getSkill(id);
    if (!sk) return;
    const lvl = s.techniques.levels[id] || 1;
    const cost = Math.round(Math.max(120, sk.buyCost * 0.4) * Math.pow(1.65, lvl));
    if (s.resources.spiritStones < cost) { TN.Effects.toast("Không đủ Linh Thạch!", "crimson"); return; }
    s.resources.spiritStones -= cost;
    s.techniques.levels[id] = lvl + 1;
    TN.Audio.cultivate();
    TN.State.addLog(`📘 Đề thăng ${sk.name} lên Tầng ${lvl + 1}!`, "lucky");
    TN.State.saveNow();
    TN.State.notify();
  }

  function upgradeDao(id) {
    const s = TN.State.get();
    const d = TN.Techniques.getDao(id);
    if (!d) return;
    const lvl = s.techniques.daoDomains[id] || 0;
    if (lvl >= 5) return;
    const cost = TN.Techniques.upgradeDaoCost(d, lvl);
    if (s.techniques.daoInsight < cost.insight || s.resources.daoDust < cost.daoDust) {
      TN.Effects.toast(`Cần ${cost.insight} Ngộ Tính${cost.daoDust ? ` và ${cost.daoDust} Đạo Trần` : ""}!`, "crimson");
      return;
    }
    s.techniques.daoInsight -= cost.insight;
    s.resources.daoDust -= cost.daoDust;
    s.techniques.daoDomains[id] = lvl + 1;
    TN.Effects.breakthroughFX(lvl >= 3);
    TN.State.addLog(`🌌 Lĩnh ngộ ${d.name} đạt cấp ${TN.Techniques.DAO_LEVEL_NAMES[lvl + 1]}!`, "break");
    TN.State.saveNow();
    TN.State.notify();
  }

  // Save / Rank Card / Online Server
  function copyText(txt, msg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(() => TN.Effects.toast(msg, "jade")).catch(() => prompt("Copy mã dưới đây:", txt));
    } else {
      prompt("Copy mã dưới đây:", txt);
    }
  }

  function copySaveCode() {
    copyText(TN.Storage.exportCode(TN.State.get()), "📋 Đã copy Mã Lưu Trữ (TN2)!");
  }

  function copyRankCard() {
    copyText(TN.Storage.exportRankCard(TN.State.get()), "📋 Đã copy Mã Chiến Thư (TNR) để gửi bạn bè so tài!");
  }

  function importSaveFromSettings() {
    const el = document.getElementById("import-save-area");
    try {
      const s = TN.Storage.importCode(el.value);
      TN.State.set(s);
      TN.Effects.toast("Khôi phục bản lưu thành công!", "jade");
      TN.Renderer.renderApp();
    } catch (e) {
      TN.Effects.toast("Lỗi: " + e.message, "crimson");
    }
  }

  function addFriendRankCard() {
    const el = document.getElementById("friend-rank-input");
    try {
      const card = TN.Storage.importRankCard(el.value);
      const list = TN.Storage.loadFriends();
      const idx = list.findIndex((x) => x.id === card.id);
      if (idx >= 0) list[idx] = card; else list.push(card);
      TN.Storage.saveFriends(list);
      el.value = "";
      TN.Effects.toast(`Đã thêm <b>${TN.Modals.esc(card.name)}</b> vào Bảng Phong Thần!`, "jade");
      TN.State.notify();
    } catch (e) {
      TN.Effects.toast("Lỗi mã Chiến Thư: " + e.message, "crimson");
    }
  }

  function saveServerUrl() {
    const el = document.getElementById("srv-url-input");
    TN.Storage.setServerUrl(el.value);
    TN.Effects.toast("Đã lưu URL Server Node.js!", "jade");
    TN.State.notify();
  }

  async function syncOnlineBoard() {
    try {
      const players = await TN.Ranking.syncWithServer(TN.State.get());
      TN.Tabs.setOnlineList(players);
      TN.Effects.toast(`🌐 Đã đồng bộ <b>${players.length}</b> đạo hữu từ Server Online!`, "jade");
      TN.State.notify();
    } catch (e) {
      TN.Effects.toast("Không kết nối được server: " + e.message, "crimson");
    }
  }

  document.addEventListener("DOMContentLoaded", boot);

  return {
    switchTab, quickSave, toggleSound, toggleFX, toggleMode,
    buyArtifact, equipArtifact, upgradeArtifact,
    buySkill, activateSkill, upgradeSkill, upgradeDao,
    copySaveCode, copyRankCard, importSaveFromSettings,
    addFriendRankCard, saveServerUrl, syncOnlineBoard
  };
})();
