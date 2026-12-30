window.TN = window.TN || {};

TN.Renderer = (function() {
  const TAB_DEFS = [
    { id: "home",        icon: "🏔️", label: "Động Phủ" },
    { id: "realms",      icon: "📜", label: "Cảnh Giới" },
    { id: "alchemy",     icon: "⚗️", label: "Luyện Đan" },
    { id: "artifacts",   icon: "🗡️", label: "Pháp Bảo & Đạo" },
    { id: "explore",     icon: "🧭", label: "Lịch Luyện" },
    { id: "combat",      icon: "⚔️", label: "Đấu Pháp" },
    { id: "leaderboard", icon: "🏆", label: "Bảng Xếp Hạng" },
    { id: "wiki",        icon: "📖", label: "Bách Khoa" },
    { id: "settings",    icon: "💾", label: "Lưu Trữ" }
  ];

  function esc(v) { return TN.Modals.esc(v); }

  function renderApp() {
    const s = TN.State.get();
    if (!s) {
      TN.Modals.renderCreationScreen();
      return;
    }

    const root = document.getElementById("app-root");
    if (!document.getElementById("game-shell-root")) {
      buildShell(root);
    }
    updateHeader(s);
    updateNav(s);
    updateLeftSidebar(s);
    updateRightSidebar(s);
    TN.Tabs.renderActiveTab(s);
  }

  function buildShell(root) {
    root.innerHTML = `
      <header class="top-header">
        <div class="brand-group">
          <div class="brand-seal">逆</div>
          <div style="min-width:0;">
            <div class="brand-title">Tiên Nghịch: Tu Tiên Ký</div>
            <div class="brand-sub" id="hdr-sub">—</div>
          </div>
        </div>
        <div class="header-resources" id="hdr-resources"></div>
        <div class="header-actions" id="hdr-actions"></div>
      </header>

      <div class="game-shell" id="game-shell-root">
        <aside class="sidebar-left" id="sidebar-left"></aside>
        <main class="main-workspace">
          <nav class="nav-tabs" id="nav-tabs"></nav>
          <div id="tab-content" class="stack-md"></div>
        </main>
        <aside class="sidebar-right" id="sidebar-right"></aside>
      </div>

      <nav class="mobile-bottom-nav" id="mob-nav"></nav>
    `;
  }

  function updateHeader(s) {
    const realm = TN.Realms.get(s.realm.index);
    const race = TN.Races.getById(s.player.raceId);
    const sc = TN.Ranking.computePlayerScore(s);
    document.getElementById("hdr-sub").textContent = `${race.icon} ${s.player.name} • ${realm.stepLabel} • ${realm.fullName}`;

    document.getElementById("hdr-resources").innerHTML = `
      <span class="res-pill gold" title="Linh Thạch">💎 <strong>${TN.Constants.fmtNum(s.resources.spiritStones)}</strong></span>
      <span class="res-pill jade" title="Dược Liệu / Linh Thảo Hiếm">🌿 <strong>${s.resources.herbs}</strong>/${s.resources.rareHerbs}</span>
      <span class="res-pill violet" title="Ngộ Tính Đạo Tâm">🧠 <strong>${s.techniques.daoInsight}</strong></span>
      <span class="res-pill crimson" title="Tổng Lực Chiến">🔥 <strong>${TN.Constants.fmtNum(sc.total)}</strong></span>
    `;

    document.getElementById("hdr-actions").innerHTML = `
      ${s.settings.mode === "demo" ? `<span class="badge badge-violet">x12 Thử Nghiệm</span>` : ""}
      <button class="btn btn-ghost btn-sm" title="Bật/tắt âm thanh" onclick="TN.App.toggleSound()">
        ${s.settings.soundEnabled ? "🔊" : "🔇"}
      </button>
      <button class="btn btn-ghost btn-sm" title="Lưu ngay" onclick="TN.App.quickSave()">💾</button>
    `;
  }

  function updateNav(s) {
    const active = s.meta.activeTab || "home";
    const canBreak = TN.Cultivation.canBreakthrough(s).ok;
    const hasEvent = !!s.exploration.pendingEvent;
    const hasBattle = !!s.combat.activeBattle;

    document.getElementById("nav-tabs").innerHTML = TAB_DEFS.map((t) => {
      const dot = (t.id === "home" && canBreak) || (t.id === "explore" && hasEvent) || (t.id === "combat" && hasBattle);
      return `<button class="nav-tab ${active === t.id ? "active" : ""}" onclick="TN.App.switchTab('${t.id}')">
        <span>${t.icon}</span><span>${t.label}</span>${dot ? `<span class="tab-dot"></span>` : ""}
      </button>`;
    }).join("");

    const mobTabs = ["home", "alchemy", "explore", "combat", "leaderboard", "settings"];
    document.getElementById("mob-nav").innerHTML = mobTabs.map((id) => {
      const t = TAB_DEFS.find((x) => x.id === id);
      return `<button class="mob-btn ${active === id ? "active" : ""}" onclick="TN.App.switchTab('${id}')">
        <span class="mob-icon">${t.icon}</span><span>${t.label.split(" ")[0]}</span>
      </button>`;
    }).join("");
  }

  function updateLeftSidebar(s) {
    const race = TN.Races.getById(s.player.raceId);
    const realm = TN.Realms.get(s.realm.index);
    const st = TN.Cultivation.getDerivedStats(s);
    const sc = TN.Ranking.computePlayerScore(s);
    const rate = TN.Cultivation.getExpPerSecond(s);
    const board = TN.Ranking.getCombinedLeaderboard(s, TN.Tabs.getOnlineList());
    const myRank = (board.find((x) => x.isPlayer) || {}).rank || "?";
    const hpPct = Math.round(s.hpRatio * 100);
    const bead = TN.Constants.BEAD_TIERS[s.bead.tier] || TN.Constants.BEAD_TIERS[0];

    document.getElementById("sidebar-left").innerHTML = `
      <div class="card card-gold stack-sm">
        <div class="flex-between">
          <span class="badge badge-gold">Hạng #${myRank}</span>
          <span class="xs text-muted">${esc(race.name)}</span>
        </div>
        <div class="flex-row" style="margin-top:4px;">
          <div style="font-size:32px; line-height:1;">${race.icon}</div>
          <div style="min-width:0;">
            <div class="serif" style="font-size:17px; font-weight:800; color:var(--gold-bright);">${esc(s.player.name)}</div>
            <div class="xs text-jade">${esc(realm.fullName)}</div>
          </div>
        </div>
        <div class="divider"></div>
        <div class="flex-between small">
          <span class="text-sec">Tổng Lực Chiến</span>
          <strong class="mono text-gold">${TN.Constants.fmtNum(sc.total)}</strong>
        </div>
        <div class="flex-between xs">
          <span class="text-sec">Tu Vi / giây</span>
          <strong class="mono text-jade">+${TN.Constants.fmtNum(rate)}/s</strong>
        </div>
        <div class="flex-between xs">
          <span class="text-sec">Thọ Nguyên</span>
          <span class="mono">${s.player.lifespan > 1000000 ? "Vĩnh Hằng" : TN.Constants.fmtNum(s.player.lifespan) + " năm"}</span>
        </div>
        <div class="mt-1">
          <div class="flex-between xs"><span>Sinh Lực (HP)</span><span class="mono">${hpPct}%</span></div>
          <div class="progress-wrap mt-1"><div class="progress-fill crimson" style="width:${hpPct}%"></div></div>
        </div>
      </div>

      <div class="card stack-sm">
        <div class="card-title" style="font-size:13.5px;">📊 Chỉ Số Cơ Bản</div>
        <div class="stat-grid">
          <div class="stat-box"><div class="stat-label">Công Kích</div><div class="stat-val text-crimson">${TN.Constants.fmtNum(st.atk)}</div></div>
          <div class="stat-box"><div class="stat-label">Phòng Ngự</div><div class="stat-val text-jade">${TN.Constants.fmtNum(st.def)}</div></div>
          <div class="stat-box"><div class="stat-label">Thần Thức</div><div class="stat-val text-violet">${TN.Constants.fmtNum(st.soul)}</div></div>
          <div class="stat-box"><div class="stat-label">Khí Vận</div><div class="stat-val text-gold">${st.luck}</div></div>
        </div>
        <div class="stat-grid mt-1">
          <div class="stat-box"><div class="stat-label">Tâm Ma</div><div class="stat-val ${s.realm.heartDemon >= 50 ? "text-crimson" : "text-sec"}">${s.realm.heartDemon}/100</div></div>
          <div class="stat-box"><div class="stat-label">Đan Độc</div><div class="stat-val ${s.realm.pillToxin >= 50 ? "text-crimson" : "text-sec"}">${s.realm.pillToxin}/100</div></div>
        </div>
        <div class="flex-between xs mt-1">
          <span class="text-sec">Huyết Mạch Cổ Tộc</span>
          <span class="text-gold">★ ${s.realm.bloodlineStar}/9 Tinh</span>
        </div>
        <div class="flex-between xs">
          <span class="text-sec">Thiên Nghịch Châu</span>
          <span class="text-jade">Tầng ${s.bead.tier}/8</span>
        </div>
        <div class="xs text-muted">${esc(bead.name)}</div>
      </div>

      <div class="card stack-sm">
        <div class="card-title" style="font-size:13.5px;">🎒 Tài Nguyên Trân Quý</div>
        <div class="flex-between xs"><span>💎 Linh Thạch</span><b class="mono text-gold">${TN.Constants.fmtNum(s.resources.spiritStones)}</b></div>
        <div class="flex-between xs"><span>🌿 Dược Liệu / Hiếm</span><b class="mono">${s.resources.herbs} / ${s.resources.rareHerbs}</b></div>
        <div class="flex-between xs"><span>🔩 Tinh Thiết / Quặng</span><b class="mono">${s.resources.iron} / ${s.resources.starOre}</b></div>
        <div class="flex-between xs"><span>👻 Hồn Phách</span><b class="mono">${s.resources.soulShards}</b></div>
        <div class="flex-between xs"><span>✨ Đạo Trần</span><b class="mono text-violet">${s.resources.daoDust}</b></div>
        <div class="flex-between xs"><span>⏳ Lệnh Gia Tốc (1g)</span><b class="mono text-jade">${s.resources.warpTokens}</b></div>
        <div class="flex-between xs"><span>🛡️ Hộ Tâm Phù</span><b class="mono text-gold">${s.resources.breakCharm}</b></div>
      </div>
    `;
  }

  function updateRightSidebar(s) {
    const today = new Date().toISOString().slice(0, 10);
    const checked = s.daily.lastCheckInDate === today;

    document.getElementById("sidebar-right").innerHTML = `
      <div class="card stack-sm">
        <div class="card-title" style="font-size:13.5px;">📅 Nhiệm Vụ & Điểm Danh</div>
        <button class="btn ${checked ? "btn-ghost" : "btn-primary"} btn-sm btn-block"
          onclick="TN.Cultivation.claimDailyCheckIn()" ${checked ? "disabled" : ""}>
          ${checked ? `✓ Đã điểm danh (Chuỗi ${s.daily.streak} ngày)` : "🎁 Điểm Danh Ngày Mới (+Lệnh Gia Tốc)"}
        </button>
        <div class="stack-sm mt-1">
          ${Object.entries(s.daily.quests).map(([k, q]) => {
            const labels = { meditate: "Đả Tọa", explore: "Lịch Luyện", alchemy: "Luyện Đan", combat: "Đấu Pháp" };
            const done = q.prog >= q.target;
            return `<div class="stat-box" style="padding:7px 9px;">
              <div class="flex-between xs">
                <b>${labels[k]} (${q.prog}/${q.target})</b>
                ${q.claimed
                  ? `<span class="text-jade">✓ Đã nhận</span>`
                  : done
                    ? `<button class="btn btn-primary btn-sm" style="padding:2px 7px; font-size:10.5px;" onclick="TN.Cultivation.claimQuest('${k}')">Nhận</button>`
                    : `<span class="text-muted">${esc(q.reward.split("+")[0])}</span>`}
              </div>
              <div class="progress-wrap mt-1" style="height:5px;">
                <div class="progress-fill ${done ? "gold" : ""}" style="width:${Math.min(100, (q.prog / q.target) * 100)}%"></div>
              </div>
            </div>`;
          }).join("")}
        </div>
      </div>

      <div class="card stack-sm" style="flex:1;">
        <div class="card-title" style="font-size:13.5px;">📖 Tu Tiên Nhật Ký</div>
        <div class="log-list">
          ${(s.logs || []).slice(0, 35).map((l) => `
            <div class="log-item ${l.type || ""}">
              <span class="log-time">[${esc(l.time)}]</span>${esc(l.text)}
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  return { renderApp, updateHeader, updateLeftSidebar, updateRightSidebar, updateNav };
})();
