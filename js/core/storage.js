window.TN = window.TN || {};

TN.Storage = (function() {
  function encodeUtf8Base64(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function decodeUtf8Base64(b64) {
    const bin = atob(b64.trim());
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function save(state) {
    try {
      state.meta.lastSaveAt = Date.now();
      localStorage.setItem(TN.Constants.SAVE_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      console.error("Save failed", e);
      return false;
    }
  }

  function load() {
    try {
      const raw = localStorage.getItem(TN.Constants.SAVE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) {
      console.error("Load failed", e);
      return null;
    }
  }

  function clear() {
    localStorage.removeItem(TN.Constants.SAVE_KEY);
  }

  function exportCode(state) {
    const payload = { v: TN.Constants.VERSION, t: Date.now(), s: state };
    return "TN2:" + encodeUtf8Base64(JSON.stringify(payload));
  }

  function importCode(code) {
    if (!code || typeof code !== "string") throw new Error("Mã lưu trữ trống.");
    let raw = code.trim();
    if (raw.startsWith("TN2:")) raw = raw.slice(4);
    const parsed = JSON.parse(decodeUtf8Base64(raw));
    if (!parsed || !parsed.s || !parsed.s.player) throw new Error("Định dạng mã lưu không hợp lệ.");
    return parsed.s;
  }

  function exportRankCard(state) {
    const score = TN.Ranking.computePlayerScore(state);
    const card = {
      id: state.player.id,
      name: state.player.name,
      raceId: state.player.raceId,
      raceName: TN.Races.getById(state.player.raceId).name,
      realmIndex: state.realm.index,
      realmName: TN.Realms.get(state.realm.index).fullName,
      power: score.total,
      breakdown: score.breakdown,
      artifactTop: score.topArtifactName,
      daoTop: score.topDaoName,
      mode: state.settings.mode,
      stats: TN.Cultivation.getDerivedStats(state),
      updatedAt: new Date().toISOString()
    };
    return "TNR:" + encodeUtf8Base64(JSON.stringify(card));
  }

  function importRankCard(code) {
    if (!code || typeof code !== "string") throw new Error("Mã Chiến Thư trống.");
    let raw = code.trim();
    if (raw.startsWith("TNR:")) raw = raw.slice(4);
    const card = JSON.parse(decodeUtf8Base64(raw));
    if (!card || !card.name || typeof card.power !== "number") throw new Error("Mã Chiến Thư không hợp lệ.");
    return card;
  }

  function loadFriends() {
    try {
      return JSON.parse(localStorage.getItem(TN.Constants.FRIENDS_KEY) || "[]");
    } catch (e) {
      return [];
    }
  }

  function saveFriends(list) {
    localStorage.setItem(TN.Constants.FRIENDS_KEY, JSON.stringify(list));
  }

  function getServerUrl() {
    return localStorage.getItem(TN.Constants.SERVER_URL_KEY) || "";
  }

  function setServerUrl(url) {
    localStorage.setItem(TN.Constants.SERVER_URL_KEY, (url || "").trim().replace(/\/+$/, ""));
  }

  function downloadJson(state) {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `tien-nghich-save-${(state.player.name || "daohuu").replace(/\s+/g, "_")}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  return {
    save, load, clear,
    exportCode, importCode,
    exportRankCard, importRankCard,
    loadFriends, saveFriends,
    getServerUrl, setServerUrl,
    downloadJson
  };
})();
