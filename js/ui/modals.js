window.TN = window.TN || {};

TN.Modals = (function() {
  let creationDraft = null;

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function close() {
    const root = document.getElementById("modal-root");
    if (root) root.innerHTML = "";
  }

  function openHtml(innerHtml, wide = false) {
    const root = document.getElementById("modal-root");
    if (!root) return;
    root.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) TN.Modals.close()">
        <div class="modal-box ${wide ? "wide" : ""}">
          ${innerHtml}
        </div>
      </div>
    `;
  }

  function initCreationDraft() {
    creationDraft = {
      name: "Vương Tiểu Thiết",
      race: TN.Races.rollRace(),
      talents: TN.Races.rollTalents(3),
      rollsLeft: 5,
      mode: "standard"
    };
  }

  function renderCreationScreen() {
    if (!creationDraft) initCreationDraft();
    const d = creationDraft;
    const rar = TN.Constants.RARITIES[d.race.tier] || TN.Constants.RARITIES.common;
    const root = document.getElementById("app-root");

    root.innerHTML = `
      <div class="creation-screen">
        <div class="creation-card">
          <div class="flex-between flex-wrap mb-3">
            <div class="brand-group">
              <div class="brand-seal">逆</div>
              <div>
                <div class="brand-title" style="font-size:22px;">Tiên Nghịch: Tu Tiên Ký</div>
                <div class="card-subtitle">Nhập vai tu tiên dài hạn • Đầy đủ 4 Bộ & Bảng Phong Thần</div>
              </div>
            </div>
            <span class="badge badge-gold">Phiên Bản ${TN.Constants.VERSION}</span>
          </div>

          <div class="divider"></div>

          <div class="grid-2 mt-3" style="gap:18px; align-items:start;">
            <div class="stack-md">
              <div>
                <label class="small text-gold"><b>Đạo Hiệu (Tên Nhân Vật)</b></label>
                <input id="create-name-input" class="input mt-1" maxlength="28" value="${esc(d.name)}"
                  oninput="TN.Modals.setDraftName(this.value)" placeholder="Nhập tên đạo hữu..." />
              </div>

              <div>
                <label class="small text-gold"><b>Nhịp Độ Tu Luyện</b></label>
                <div class="grid-2 mt-1">
                  <button class="btn ${d.mode === "standard" ? "btn-primary" : "btn-ghost"} btn-sm"
                    onclick="TN.Modals.setDraftMode('standard')">
                    ⏳ Chính Đạo (7–14 Ngày)
                  </button>
                  <button class="btn ${d.mode === "demo" ? "btn-violet" : "btn-ghost"} btn-sm"
                    onclick="TN.Modals.setDraftMode('demo')">
                    ⚡ Thử Nghiệm (x12)
                  </button>
                </div>
                <div class="xs text-muted mt-1">
                  ${d.mode === "standard"
                    ? "Cân bằng chuẩn chơi lâu dài qua bế quan offline + luyện đan + lịch luyện."
                    : "Chế độ tăng tốc trình diễn đồ án (gắn nhãn [Thử Nghiệm] trên bảng xếp hạng)."}
                </div>
              </div>

              <div class="notice notice-gold">
                <div class="small"><b>Thiên Đạo Khai Mạch</b> (Còn <b class="text-gold">${d.rollsLeft}</b> lượt chuyển sinh ngẫu nhiên)</div>
                <button class="btn btn-jade btn-block mt-2" onclick="TN.Modals.rerollDestiny()" ${d.rollsLeft <= 0 ? "disabled" : ""}>
                  🎲 Đảo Chuyển Thiên Mệnh (Quay Lại Chủng Tộc)
                </button>
              </div>

              <div class="card" style="padding:12px;">
                <div class="small text-sec mb-2">Hoặc <b>nhập Mã Lưu Trữ</b> từ máy khác để chơi tiếp:</div>
                <textarea id="create-import-code" class="textarea" placeholder="Dán mã TN2:... vào đây"></textarea>
                <button class="btn btn-ghost btn-sm mt-2 btn-block" onclick="TN.Modals.importFromCreation()">
                  📥 Khôi Phục Bản Lưu
                </button>
              </div>
            </div>

            <div class="card card-gold stack-md">
              <div class="flex-between">
                <span class="badge badge-gold">Huyết Mạch Xuất Thế</span>
                <span class="badge" style="color:${rar.color}; border-color:${rar.color}55;">${rar.label}</span>
              </div>
              <div style="display:flex; gap:12px; align-items:center;">
                <div style="font-size:44px; line-height:1;">${d.race.icon}</div>
                <div>
                  <div class="serif" style="font-size:22px; color:${rar.color}; font-weight:800;">${esc(d.race.name)}</div>
                  <div class="xs text-gold">${esc(d.race.badge)}</div>
                </div>
              </div>
              <p class="small text-sec">${esc(d.race.origin)}</p>
              <div class="notice" style="font-size:12px; border-color:${rar.color}44;">
                <b>Đặc tính:</b> ${esc(d.race.traitText)}
              </div>

              <div>
                <div class="xs text-gold mb-2"><b>THIÊN PHÚ ĐỘC NHẤT (3 NGẪU NHIÊN):</b></div>
                <div class="stack-sm">
                  ${d.talents.map((t) => {
                    const tr = TN.Constants.RARITIES[t.tier] || TN.Constants.RARITIES.common;
                    return `<div class="item-card rarity-${t.tier}" style="padding:8px 10px;">
                      <div class="flex-between">
                        <b style="color:${tr.color}; font-size:12.5px;">${esc(t.name)}</b>
                        <span class="xs" style="color:${tr.color};">${tr.label}</span>
                      </div>
                      <div class="xs text-sec">${esc(t.desc)}</div>
                    </div>`;
                  }).join("")}
                </div>
              </div>

              <button class="btn btn-primary btn-lg btn-block" onclick="TN.Modals.confirmCreation()">
                ✨ Đạp Lên Tiên Lộ — Bắt Đầu Tu Hành!
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function setDraftName(v) { if (creationDraft) creationDraft.name = v; }
  function setDraftMode(m) { if (creationDraft) { creationDraft.mode = m; renderCreationScreen(); } }

  function rerollDestiny() {
    if (!creationDraft || creationDraft.rollsLeft <= 0) return;
    creationDraft.rollsLeft -= 1;
    creationDraft.race = TN.Races.rollRace();
    creationDraft.talents = TN.Races.rollTalents(3);
    TN.Audio.lucky();
    TN.Effects.flash(creationDraft.race.tier === "mythic" || creationDraft.race.tier === "legendary" ? "gold" : "jade");
    renderCreationScreen();
  }

  function confirmCreation() {
    if (!creationDraft) return;
    const nm = (creationDraft.name || "").trim() || "Vương Tiểu Thiết";
    const s = TN.State.createNew(nm, creationDraft.race.id, creationDraft.talents);
    s.settings.mode = creationDraft.mode;
    TN.Audio.breakthrough();
    TN.Effects.flash("gold");
    TN.State.set(s);
    TN.Renderer.renderApp();
  }

  function importFromCreation() {
    const el = document.getElementById("create-import-code");
    try {
      const s = TN.Storage.importCode(el.value);
      TN.State.set(s);
      TN.Effects.toast("Khôi phục bản lưu thành công!", "jade");
      TN.Renderer.renderApp();
    } catch (e) {
      TN.Effects.toast("Lỗi nhập mã: " + e.message, "crimson");
    }
  }

  function showOfflineReport(report) {
    openHtml(`
      <div class="stack-md">
        <div class="card-header">
          <div class="card-title">🌙 Thu Hoạch Bế Quan Tự Động</div>
          <button class="btn btn-ghost btn-sm" onclick="TN.Modals.close()">✕</button>
        </div>
        <div class="notice notice-gold">
          Đạo hữu đã bế quan rời khỏi động phủ <b>${TN.Constants.fmtDuration(report.usedSec)}</b>${report.capped ? " (đạt giới hạn thời gian tích lũy)" : ""}.
        </div>
        <div class="grid-3">
          <div class="stat-box"><div class="stat-label">Tu Vi Hấp Thu</div><div class="stat-val text-jade">+${TN.Constants.fmtNum(report.expGain)}</div></div>
          <div class="stat-box"><div class="stat-label">Linh Thạch</div><div class="stat-val text-gold">+${TN.Constants.fmtNum(report.stoneGain)}</div></div>
          <div class="stat-box"><div class="stat-label">Dược Liệu</div><div class="stat-val text-violet">+${report.herbGain}</div></div>
        </div>
        <button class="btn btn-primary btn-block" onclick="TN.Modals.close()">Thu Nạp Linh Lực & Tiếp Tục</button>
      </div>
    `);
  }

  function showRankInspect(entryId) {
    const s = TN.State.get();
    const list = TN.Ranking.getCombinedLeaderboard(s, TN.Tabs.getOnlineList());
    const target = list.find((x) => x.id === entryId);
    const me = list.find((x) => x.isPlayer);
    if (!target) return;

    const labels = [
      ["realm", "Tu Vi & Cảnh Giới", "#f4d07d"],
      ["body", "Thể Tu & Cổ Tộc", "#6cf0d0"],
      ["dao", "Ý Cảnh & Thần Thức", "#bfa8ff"],
      ["artifact", "Pháp Bảo & Châu", "#58a6ff"],
      ["opportunity", "Cơ Duyên Kỳ Ngộ", "#49c27e"],
      ["alchemy", "Đan Đạo & Độ Kiếp", "#e69238"],
      ["combat", "Chiến Tích Đấu Pháp", "#ff6b6b"]
    ];

    const bd = target.breakdown || {};
    const myBd = me ? (me.breakdown || {}) : {};
    const maxVal = Math.max(1, ...labels.map(([k]) => Math.max(bd[k] || 0, myBd[k] || 0)));

    openHtml(`
      <div class="stack-md">
        <div class="card-header">
          <div>
            <div class="card-title">🏆 Hạng #${target.rank} • ${esc(target.name)}</div>
            <div class="xs text-sec">${esc(target.raceName)} • ${esc(target.realmName)}</div>
          </div>
          <button class="btn btn-ghost btn-sm" onclick="TN.Modals.close()">✕</button>
        </div>

        <div class="grid-2">
          <div class="stat-box">
            <div class="stat-label">Tổng Lực Chiến</div>
            <div class="stat-val text-gold" style="font-size:20px;">${TN.Constants.fmtNum(target.power)}</div>
          </div>
          <div class="stat-box">
            <div class="stat-label">Pháp Bảo Chí Tôn</div>
            <div class="small text-jade"><b>${esc(target.artifactTop || "Không rõ")}</b></div>
            <div class="xs text-violet mt-1">${esc(target.daoTop || "")}</div>
          </div>
        </div>

        <div class="stack-sm">
          <div class="xs text-gold"><b>SO SÁNH 7 TRỤ CỘT VỚI BẠN (Vàng: Mục Tiêu | Xanh: Bạn)</b></div>
          ${labels.map(([k, lbl, col]) => {
            const tv = bd[k] || 0;
            const mv = myBd[k] || 0;
            return `
              <div>
                <div class="flex-between xs">
                  <span>${lbl}</span>
                  <span class="mono"><span style="color:${col};">${TN.Constants.fmtNum(tv)}</span> vs <span class="text-jade">${TN.Constants.fmtNum(mv)}</span></span>
                </div>
                <div class="progress-wrap" style="height:7px; margin-top:2px;">
                  <div class="progress-fill gold" style="width:${Math.min(100, (tv / maxVal) * 100)}%;"></div>
                </div>
                <div class="progress-wrap" style="height:5px; margin-top:2px;">
                  <div class="progress-fill" style="width:${Math.min(100, (mv / maxVal) * 100)}%;"></div>
                </div>
              </div>
            `;
          }).join("")}
        </div>

        <div class="flex-row" style="justify-content:flex-end;">
          ${!target.isPlayer ? `<button class="btn btn-break" onclick="TN.Modals.challengeById('${esc(target.id)}')">⚔️ Khiêu Chiến / Luận Đạo</button>` : ""}
          <button class="btn btn-ghost" onclick="TN.Modals.close()">Đóng</button>
        </div>
      </div>
    `, true);
  }

  function challengeById(id) {
    const s = TN.State.get();
    const list = TN.Ranking.getCombinedLeaderboard(s, TN.Tabs.getOnlineList());
    const t = list.find((x) => x.id === id);
    if (!t) return;
    close();
    TN.Combat.startRivalDuel(t);
  }

  function confirmReincarnate() {
    openHtml(`
      <div class="stack-md">
        <div class="card-header">
          <div class="card-title">🔄 Luân Hồi Chuyển Thế</div>
          <button class="btn btn-ghost btn-sm" onclick="TN.Modals.close()">✕</button>
        </div>
        <p class="small text-sec">
          Chuyển thế sẽ đưa nhân vật về khởi điểm mới (quay lại Chủng Tộc ngẫu nhiên), <b>nhưng vĩnh viễn giữ lại +35% tốc độ tu luyện</b> cho mỗi kiếp Luân Hồi!
        </p>
        <div class="flex-row" style="justify-content:flex-end;">
          <button class="btn btn-ghost" onclick="TN.Modals.close()">Hủy</button>
          <button class="btn btn-break" onclick="TN.Modals.doReincarnate()">Chuyển Thế Ngay</button>
        </div>
      </div>
    `);
  }

  function doReincarnate() {
    const old = TN.State.get();
    const bonus = (old ? (old.player.reincarnations || 0) : 0) + 1;
    creationDraft = {
      name: old ? old.player.name : "Vương Tiểu Thiết",
      race: TN.Races.rollRace(),
      talents: TN.Races.rollTalents(3),
      rollsLeft: 5,
      mode: old ? old.settings.mode : "standard",
      reincarnations: bonus
    };
    close();
    // Ghi đè confirmCreation để giữ số lần Luân Hồi
    const origClear = () => {
      const s = TN.State.createNew(creationDraft.name, creationDraft.race.id, creationDraft.talents);
      s.player.reincarnations = bonus;
      s.settings.mode = creationDraft.mode;
      TN.State.set(s);
    };
    TN.Storage.clear();
    TN.Modals.renderCreationScreen();
    window._pendingReinCount = bonus;
  }

  // Patch confirmCreation to respect _pendingReinCount
  const _origConfirm = confirmCreation;
  function confirmCreationPatched() {
    if (!creationDraft) return;
    const nm = (creationDraft.name || "").trim() || "Vương Tiểu Thiết";
    const s = TN.State.createNew(nm, creationDraft.race.id, creationDraft.talents);
    s.settings.mode = creationDraft.mode;
    s.player.reincarnations = window._pendingReinCount || 0;
    window._pendingReinCount = 0;
    TN.Audio.breakthrough();
    TN.Effects.flash("gold");
    TN.State.set(s);
    TN.Renderer.renderApp();
  }

  return {
    esc, close, openHtml,
    renderCreationScreen, setDraftName, setDraftMode, rerollDestiny,
    confirmCreation: confirmCreationPatched,
    importFromCreation, showOfflineReport, showRankInspect, challengeById,
    confirmReincarnate, doReincarnate
  };
})();
