window.TN = window.TN || {};

TN.Tabs = (function() {
  let onlineList = [];
  let artSubTab = "artifacts"; // "artifacts" | "skills" | "dao"

  function esc(v) { return TN.Modals.esc(v); }
  function getOnlineList() { return onlineList; }
  function setOnlineList(list) { onlineList = Array.isArray(list) ? list : []; }
  function setArtSubTab(t) { artSubTab = t; TN.State.notify(); }

  function renderActiveTab(s) {
    const box = document.getElementById("tab-content");
    if (!box) return;
    const tab = s.meta.activeTab || "home";
    let html = "";
    switch (tab) {
      case "home":        html = renderHome(s); break;
      case "realms":      html = renderRealms(s); break;
      case "alchemy":     html = renderAlchemy(s); break;
      case "artifacts":   html = renderArtifacts(s); break;
      case "explore":     html = renderExplore(s); break;
      case "combat":      html = renderCombat(s); break;
      case "leaderboard": html = renderLeaderboard(s); break;
      case "wiki":        html = renderWiki(); break;
      case "settings":    html = renderSettings(s); break;
      default:            html = renderHome(s);
    }
    box.innerHTML = html;
  }

  // ===== TAB 1: ĐỘNG PHỦ =====
  function renderHome(s) {
    const realm = TN.Realms.get(s.realm.index);
    const nextRealm = s.realm.index < TN.Realms.count() - 1 ? TN.Realms.get(s.realm.index + 1) : null;
    const pct = Math.min(100, (s.realm.exp / Math.max(1, realm.expReq)) * 100);
    const rate = TN.Cultivation.getExpPerSecond(s);
    const brkCheck = TN.Cultivation.canBreakthrough(s);
    const brkChance = Math.round(TN.Cultivation.getBreakChance(s, false) * 100);
    const brkCharmChance = Math.round(TN.Cultivation.getBreakChance(s, true) * 100);
    const bead = TN.Constants.BEAD_TIERS[s.bead.tier] || TN.Constants.BEAD_TIERS[0];
    const nextBead = TN.Constants.BEAD_TIERS[s.bead.tier + 1];
    const etaSec = realm.expReq > s.realm.exp ? (realm.expReq - s.realm.exp) / Math.max(0.1, rate) : 0;

    return `
      <div class="realm-hero stack-md">
        <div class="flex-between flex-wrap">
          <div>
            <div class="realm-step-label">${esc(realm.stepLabel)} • BẬC ${realm.index + 1}/${TN.Realms.count()}</div>
            <div class="realm-name-big">${esc(realm.fullName)}</div>
            <div class="small text-sec">${esc(realm.desc)}</div>
          </div>
          <div style="text-align:right;">
            <div class="xs text-muted">Cảnh giới kế tiếp</div>
            <div class="small text-gold"><b>${nextRealm ? esc(nextRealm.fullName) : "Đã Đăng Đỉnh"}</b></div>
            ${realm.tribulation ? `<span class="badge badge-crimson mt-1">⚡ Có Thiên Kiếp</span>` : realm.isMajorBreak ? `<span class="badge badge-gold mt-1">✨ Đại Bình Cảnh</span>` : ""}
          </div>
        </div>

        <div>
          <div class="flex-between xs mb-2">
            <span>Tu Vi Hiện Tại: <b class="mono text-jade">${TN.Constants.fmtNum(s.realm.exp)} / ${TN.Constants.fmtNum(realm.expReq)}</b></span>
            <span class="mono text-muted">${etaSec > 0 ? "Dự kiến đầy sau: " + TN.Constants.fmtDuration(etaSec) : "ĐÃ ĐẦY — SẴN SÀNG ĐỘT PHÁ!"}</span>
          </div>
          <div class="progress-wrap lg">
            <div class="progress-fill ${pct >= 100 ? "gold" : ""}" style="width:${pct}%"></div>
            <div class="progress-text">${pct.toFixed(1)}%</div>
          </div>
        </div>

        ${!brkCheck.ok && s.realm.exp >= realm.expReq ? `<div class="notice notice-crimson">⚠️ Bình Cảnh Phong Tỏa: <b>${esc(brkCheck.reason)}</b></div>` : ""}

        <div class="grid-3">
          <button class="btn btn-jade btn-lg" onclick="TN.Cultivation.activeMeditate()">
            🧘 Đả Tọa Hấp Linh
          </button>
          <button class="btn btn-break btn-lg" onclick="TN.Cultivation.attemptBreakthrough(false)" ${brkCheck.ok ? "" : "disabled"}>
            ⚡ Đột Phá (${brkChance}%)
          </button>
          <button class="btn btn-primary btn-lg" onclick="TN.Cultivation.attemptBreakthrough(true)" ${brkCheck.ok && s.resources.breakCharm > 0 ? "" : "disabled"}>
            🛡️ Dùng Phù Đột Phá (${brkCharmChance}%)
          </button>
        </div>

        <div class="flex-between flex-wrap small text-sec">
          <span>Tự động bế quan: <b class="text-jade">+${TN.Constants.fmtNum(rate)} Tu Vi/giây</b> • <b class="text-gold">+${TN.Constants.fmtNum(TN.Cultivation.getStonePerSecond(s))} LT/giây</b></span>
          <span>Phím tắt: <kbd class="mono badge">Space</kbd> Đả Tọa</span>
        </div>
      </div>

      <div class="grid-2">
        <div class="card card-gold stack-sm">
          <div class="card-header">
            <div class="card-title">🔮 Thiên Nghịch Châu</div>
            <span class="badge badge-jade">Tầng ${s.bead.tier}/8</span>
          </div>
          <div class="small text-gold"><b>${esc(bead.name)}</b></div>
          <p class="xs text-sec">${esc(bead.desc)}</p>
          <div class="stat-grid mt-1">
            <div class="stat-box"><div class="stat-label">Gia Tốc Tu Vi</div><div class="stat-val text-jade">x${bead.speedMult}</div></div>
            <div class="stat-box"><div class="stat-label">Dược Điền</div><div class="stat-val text-gold">+${bead.herbRate}/giờ</div></div>
          </div>
          <div class="grid-2 mt-2">
            <button class="btn btn-violet btn-sm" onclick="TN.Cultivation.useWarpToken()" ${s.resources.warpTokens <= 0 ? "disabled" : ""}>
              ⏳ Mộng Đạo 1 Giờ (${s.resources.warpTokens})
            </button>
            ${nextBead
              ? `<button class="btn btn-primary btn-sm" onclick="TN.Cultivation.upgradeBead()">
                   Khai Mở (${TN.Constants.fmtNum(nextBead.costStones)} LT)
                 </button>`
              : `<span class="badge badge-gold" style="justify-content:center;">Đã Viên Mãn</span>`}
          </div>
          ${nextBead ? `<div class="xs text-muted">Kế tiếp: ${esc(nextBead.name)} (Yêu cầu: ${esc(TN.Realms.get(nextBead.reqRealm).fullName)})</div>` : ""}
        </div>

        <div class="card stack-sm">
          <div class="card-header">
            <div class="card-title">🧘 Tĩnh Tâm & Thể Tu</div>
            <span class="badge badge-gold">Tâm Cảnh ${s.realm.mindStability}%</span>
          </div>
          <div class="xs text-sec">Tâm Ma và Đan Độc tích tụ làm giảm tốc độ hấp thụ linh khí và tỷ lệ đột phá.</div>
          <div class="stat-grid mt-1">
            <div class="stat-box"><div class="stat-label">Đan Độc</div><div class="stat-val ${s.realm.pillToxin > 40 ? "text-crimson" : "text-jade"}">${s.realm.pillToxin}/100</div></div>
            <div class="stat-box"><div class="stat-label">Tâm Ma</div><div class="stat-val ${s.realm.heartDemon > 40 ? "text-crimson" : "text-jade"}">${s.realm.heartDemon}/100</div></div>
          </div>
          <div class="grid-2 mt-2">
            <button class="btn btn-jade btn-sm" onclick="TN.Cultivation.meditateCleanse()">
              🪷 Tẩy Trần (${40 + s.realm.index * 15} LT)
            </button>
            <button class="btn btn-break btn-sm" onclick="TN.Combat.startDemonTrial()" ${s.combat.activeBattle ? "disabled" : ""}>
              ⚔️ Trảm Tâm Ma
            </button>
          </div>
          <div class="divider"></div>
          <div class="flex-between xs">
            <span>Luyện Đan Cấp <b>${s.alchemy.level}</b></span>
            <span>Độ Kiếp thắng: <b class="text-gold">${s.realm.tribulationsWon}</b></span>
            <span>Luân Hồi: <b class="text-violet">${s.player.reincarnations}</b></span>
          </div>
        </div>
      </div>

      <div class="card stack-sm">
        <div class="card-header">
          <div class="card-title">✨ Thiên Phú Bản Mệnh</div>
          <span class="xs text-muted">${esc(TN.Races.getById(s.player.raceId).badge)}</span>
        </div>
        <div class="grid-3">
          ${(s.player.talents || []).map((t) => {
            const tr = TN.Constants.RARITIES[t.tier] || TN.Constants.RARITIES.common;
            return `<div class="item-card rarity-${t.tier}" style="padding:10px;">
              <div class="flex-between">
                <b style="color:${tr.color}; font-size:12.5px;">${esc(t.name)}</b>
                <span class="xs" style="color:${tr.color};">${tr.label}</span>
              </div>
              <div class="xs text-sec">${esc(t.desc)}</div>
            </div>`;
          }).join("")}
        </div>
      </div>
    `;
  }

  // ===== TAB 2: CẢNH GIỚI & HUYẾT MẠCH =====
  function renderRealms(s) {
    const groups = TN.Realms.groupedByMajor();
    const cur = s.realm.index;
    const bloodReq = Math.round(40 * Math.pow(1.9, s.realm.bloodlineStar));
    const bloodCost = Math.round(350 * Math.pow(2.4, s.realm.bloodlineStar));

    return `
      <div class="card card-gold stack-md">
        <div class="card-header">
          <div class="card-title">🩸 Tu Luyện Huyết Mạch Cổ Tộc (1 → 9 Tinh)</div>
          <span class="badge badge-gold">★ ${s.realm.bloodlineStar}/9 Tinh</span>
        </div>
        <p class="small text-sec">
          Song tu nhục thân Cổ Thần/Cổ Yêu/Cổ Ma! Mỗi sao Tinh Huyết tăng mạnh <b>+22% HP/Công/Thủ</b> và <b>+5% kháng Lôi Kiếp</b>.
        </p>
        <div class="progress-wrap lg">
          <div class="progress-fill crimson" style="width:${s.realm.bloodlineStar >= 9 ? 100 : Math.min(100, (s.realm.bloodlineExp / bloodReq) * 100)}%"></div>
          <div class="progress-text">${s.realm.bloodlineStar >= 9 ? "CỬU TINH VIÊN MÃN" : `${Math.floor(s.realm.bloodlineExp)} / ${bloodReq} Tinh Huyết`}</div>
        </div>
        <div class="grid-2">
          <button class="btn btn-primary btn-sm" onclick="TN.Cultivation.refineBloodline()" ${s.realm.bloodlineStar >= 9 ? "disabled" : ""}>
            🌟 Ngưng Tụ Tinh Thứ ${Math.min(9, s.realm.bloodlineStar + 1)}
          </button>
          <button class="btn btn-ghost btn-sm" onclick="TN.Cultivation.buyBloodlinePack()" ${s.realm.bloodlineStar >= 9 ? "disabled" : ""}>
            💎 Mua Tinh Lực Cổ Thần (${TN.Constants.fmtNum(bloodCost)} LT)
          </button>
        </div>
      </div>

      <div class="card stack-md">
        <div class="card-header">
          <div class="card-title">📜 Toàn Bộ ${TN.Realms.count()} Bậc Tu Vi Tiên Nghịch</div>
          <span class="badge badge-jade">Hiện tại: ${cur + 1}/${TN.Realms.count()}</span>
        </div>
        <div class="stack-sm">
          ${groups.map((g) => {
            const firstIdx = g.stages[0].index;
            const lastIdx = g.stages[g.stages.length - 1].index;
            const doneGroup = cur > lastIdx;
            const activeGroup = cur >= firstIdx && cur <= lastIdx;
            return `
              <div class="realm-group" style="${activeGroup ? "border-color:var(--gold); background:rgba(217,170,85,0.06);" : ""}">
                <div class="flex-between flex-wrap">
                  <div>
                    <span class="badge ${g.step === 4 ? "badge-crimson" : g.step === 3 ? "badge-violet" : g.step === 2 ? "badge-azure" : "badge-gold"}">${esc(g.stepLabel)}</span>
                    <b class="serif ml-1" style="margin-left:6px; color:${activeGroup ? "var(--gold-bright)" : doneGroup ? "var(--jade-bright)" : "var(--text-primary)"};">${esc(g.major)}</b>
                  </div>
                  <span class="xs text-muted">${doneGroup ? "✓ Đã vượt qua" : activeGroup ? "★ Đang tu luyện" : "Chưa đạt tới"}</span>
                </div>
                <div class="stage-chips">
                  ${g.stages.map((st) => {
                    const cls = st.index < cur ? "done" : st.index === cur ? "current" : "";
                    return `<span class="stage-chip ${cls}" title="Cần ${TN.Constants.fmtNum(st.expReq)} Tu Vi">${esc(st.sub)}${st.tribulation ? " ⚡" : ""}</span>`;
                  }).join("")}
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }

  // ===== TAB 3: LUYỆN ĐAN =====
  function renderAlchemy(s) {
    const furn = TN.Pills.getFurnace(s.inventory.furnaceId);
    const ses = s.alchemy.activeSession;
    const herbMult = Math.max(1, Math.pow(1.45, Math.floor(s.realm.index / 6)));
    const hCost = Math.round(55 * herbMult);
    const rhCost = Math.round(260 * herbMult);

    const bagEntries = Object.entries(s.inventory.pills || {});

    return `
      <div class="card card-gold stack-md">
        <div class="card-header">
          <div>
            <div class="card-title">⚗️ Đan Phòng — Đan Sư Cấp ${s.alchemy.level}</div>
            <div class="xs text-sec">Lò đang dùng: <b class="text-gold">${esc(furn.name)}</b> (+${furn.qualityBonus} chất lượng) • XP: ${s.alchemy.xp}/${s.alchemy.level * 60}</div>
          </div>
          <div class="flex-row">
            <button class="btn btn-jade btn-sm" onclick="TN.Alchemy.buyHerb(false)">+3 Dược Liệu (${TN.Constants.fmtNum(hCost)} LT)</button>
            <button class="btn btn-violet btn-sm" onclick="TN.Alchemy.buyHerb(true)">+1 Thảo Hiếm (${TN.Constants.fmtNum(rhCost)} LT)</button>
          </div>
        </div>

        ${ses ? `
          <div class="furnace-stage fx-furnace-active">
            <div class="badge badge-gold">Nhịp ${ses.step}/3: ${ses.step === 1 ? "Văn Hỏa Dẫn Dược" : ses.step === 2 ? "Vũ Hỏa Dung Hợp" : "Ngưng Đan Kết Văn"}</div>
            <div class="serif mt-2" style="font-size:20px; color:var(--gold-bright);">Đang luyện: ${esc(TN.Pills.getRecipe(ses.recipeId).name)}</div>
            <div class="heat-gauge">
              <div class="heat-target" style="left:${ses.targetStart}%; width:${ses.targetEnd - ses.targetStart}%;"></div>
              <div id="heat-pointer-el" class="heat-pointer" style="left:${ses.pointer}%;"></div>
            </div>
            <div class="xs text-sec mb-3">Canh đúng kim trắng dừng vào <b>vùng sáng</b> rồi bấm Khống Hỏa! Điểm các nhịp: [${ses.scores.join(", ") || "—"}]</div>
            <button class="btn btn-break btn-lg" onclick="TN.Alchemy.strikeHeat()">🔥 KHỐNG HỎA — NHỊP ${ses.step}!</button>
          </div>
        ` : `
          <div class="notice notice-jade small">
            Gợi ý: Luyện thủ công 3 nhịp có thể đạt <b>Cực Phẩm</b> & <b class="text-gold">Đan Văn Tiên Phẩm (0 Đan Độc, hiệu quả x2.6)</b>! Hoặc bấm Luyện Nhanh để tiết kiệm thời gian.
          </div>
        `}
      </div>

      <div class="grid-2">
        <div class="card stack-sm">
          <div class="card-title">💊 Túi Đan Dược (${bagEntries.length} loại)</div>
          ${bagEntries.length === 0
            ? `<div class="xs text-muted">Túi đan trống. Hãy chọn đan phương bên dưới để khai lò!</div>`
            : `<div class="stack-sm" style="max-height:260px; overflow-y:auto;">
              ${bagEntries.map(([key, qty]) => {
                const parts = key.split("_");
                const qualId = parts.pop();
                const rec = TN.Pills.getRecipe(parts.join("_"));
                if (!rec) return "";
                const q = TN.Pills.getQuality(qualId);
                return `<div class="item-card" style="padding:8px 10px; border-left:3px solid ${q.color};">
                  <div class="flex-between">
                    <div>
                      <b style="color:${q.color}; font-size:12.5px;">[${q.label}] ${esc(rec.name)}</b>
                      <span class="badge ml-1">x${qty}</span>
                      <div class="xs text-sec">${esc(rec.desc)}</div>
                    </div>
                    <button class="btn btn-jade btn-sm" onclick="TN.Alchemy.usePill('${esc(key)}')">Phục Dụng</button>
                  </div>
                </div>`;
              }).join("")}
            </div>`}
        </div>

        <div class="card stack-sm">
          <div class="card-title">🔥 Nâng Cấp Đan Lô</div>
          <div class="stack-sm" style="max-height:260px; overflow-y:auto;">
            ${TN.Pills.FURNACES.map((f) => {
              const owned = s.inventory.furnaceId === f.id;
              return `<div class="item-card rarity-${f.rarity}" style="padding:8px 10px;">
                <div class="flex-between">
                  <div>
                    <b class="small">${esc(f.name)}</b> <span class="xs text-gold">+${f.qualityBonus}đ</span>
                    <div class="xs text-muted">${esc(f.desc)}</div>
                  </div>
                  ${owned
                    ? `<span class="badge badge-jade">Đang Dùng</span>`
                    : `<button class="btn btn-primary btn-sm" onclick="TN.Alchemy.buyFurnace('${f.id}')">${TN.Constants.fmtNum(f.cost)} LT</button>`}
                </div>
              </div>`;
            }).join("")}
          </div>
        </div>
      </div>

      <div class="card stack-sm">
        <div class="card-title">📜 Đan Phương (${TN.Pills.RECIPES.length} loại chuẩn Tiên Nghịch)</div>
        <div class="grid-2">
          ${TN.Pills.RECIPES.map((r) => {
            const locked = s.realm.index < r.minRealm;
            const canAfford = s.resources.herbs >= r.herbCost && s.resources.rareHerbs >= r.rareHerbCost && s.resources.spiritStones >= r.stoneCost;
            return `<div class="item-card" style="opacity:${locked ? 0.55 : 1};">
              <div class="flex-between">
                <b class="text-gold small">${esc(r.name)}</b>
                <span class="xs text-muted">${locked ? "Cần: " + esc(TN.Realms.get(r.minRealm).fullName) : "Độc: +" + r.toxin}</span>
              </div>
              <div class="xs text-sec">${esc(r.desc)}</div>
              <div class="xs mono text-muted">Cần: ${r.herbCost} Dược${r.rareHerbCost ? ` • ${r.rareHerbCost} Hiếm` : ""} • ${TN.Constants.fmtNum(r.stoneCost)} LT</div>
              <div class="grid-2 mt-1">
                <button class="btn btn-primary btn-sm" onclick="TN.Alchemy.startSession('${r.id}')" ${locked || !canAfford || !!ses ? "disabled" : ""}>🔥 Khai Lò (3 Nhịp)</button>
                <button class="btn btn-ghost btn-sm" onclick="TN.Alchemy.quickCraft('${r.id}')" ${locked || !canAfford || !!ses ? "disabled" : ""}>⚡ Luyện Nhanh</button>
              </div>
            </div>`;
          }).join("")}
        </div>
      </div>
    `;
  }

  // ===== TAB 4: PHÁP BẢO, CÔNG PHÁP & Ý CẢNH =====
  function renderArtifacts(s) {
    return `
      <div class="nav-tabs" style="padding:5px;">
        <button class="nav-tab ${artSubTab === "artifacts" ? "active" : ""}" onclick="TN.Tabs.setArtSubTab('artifacts')">🗡️ Pháp Bảo & Cổ Bảo</button>
        <button class="nav-tab ${artSubTab === "skills" ? "active" : ""}" onclick="TN.Tabs.setArtSubTab('skills')">📘 Công Pháp Tu Luyện</button>
        <button class="nav-tab ${artSubTab === "dao" ? "active" : ""}" onclick="TN.Tabs.setArtSubTab('dao')">🌌 Ý Cảnh & Bản Nguyên</button>
      </div>
      ${artSubTab === "artifacts" ? renderArtifactsSub(s) : artSubTab === "skills" ? renderSkillsSub(s) : renderDaoSub(s)}
    `;
  }

  function renderArtifactsSub(s) {
    const eq = s.inventory.equipped || {};
    return `
      <div class="card card-gold stack-sm">
        <div class="card-header">
          <div class="card-title">⚔️ Pháp Bảo Đang Trang Bị</div>
          <span class="xs text-muted">Tinh Thiết: <b>${s.resources.iron}</b></span>
        </div>
        <div class="grid-3">
          ${TN.Constants.EQUIP_SLOTS.map((sl) => {
            const artId = eq[sl.key];
            const art = artId ? TN.Artifacts.getById(artId) : null;
            const lvl = art ? (s.inventory.artifactUpgrades[art.id] || 0) : 0;
            const rar = art ? TN.Constants.RARITIES[art.rarity] : null;
            return `<div class="stat-box">
              <div class="xs text-gold">${esc(sl.label)}</div>
              ${art
                ? `<div class="small mt-1" style="color:${rar.color}; font-weight:700;">${esc(art.name)} ${lvl > 0 ? `+${lvl}` : ""}</div>
                   <div class="xs text-muted">Uy lực: ${TN.Constants.fmtNum(art.power * TN.Artifacts.upgradeMult(lvl))}</div>`
                : `<div class="xs text-muted mt-1">Chưa trang bị</div>`}
            </div>`;
          }).join("")}
        </div>
      </div>

      <div class="card stack-sm">
        <div class="card-title">🎒 Kho Pháp Bảo Đang Sở Hữu (${s.inventory.artifacts.length})</div>
        <div class="grid-2">
          ${s.inventory.artifacts.map((id) => {
            const a = TN.Artifacts.getById(id);
            if (!a) return "";
            const lvl = s.inventory.artifactUpgrades[id] || 0;
            const isEq = Object.values(eq).includes(id);
            const cost = TN.Artifacts.upgradeCost(a, lvl);
            const rar = TN.Constants.RARITIES[a.rarity];
            return `<div class="item-card rarity-${a.rarity}">
              <div class="flex-between">
                <b style="color:${rar.color};">${esc(a.name)} ${lvl > 0 ? `+${lvl}` : ""}</b>
                <span class="badge">${rar.label}</span>
              </div>
              <div class="xs text-sec">${esc(a.desc)}</div>
              <div class="xs mono text-muted">Công +${TN.Constants.fmtNum(a.atk * TN.Artifacts.upgradeMult(lvl))} • Thủ +${TN.Constants.fmtNum(a.def * TN.Artifacts.upgradeMult(lvl))} • HP +${TN.Constants.fmtNum(a.hp * TN.Artifacts.upgradeMult(lvl))}${a.expPct ? ` • Tu Vi +${Math.round(a.expPct * 100)}%` : ""}</div>
              <div class="grid-2 mt-1">
                <button class="btn ${isEq ? "btn-ghost" : "btn-jade"} btn-sm" onclick="TN.App.equipArtifact('${a.id}')">${isEq ? "✓ Đang Trang Bị" : "Trang Bị"}</button>
                <button class="btn btn-primary btn-sm" onclick="TN.App.upgradeArtifact('${a.id}')" ${lvl >= 15 ? "disabled" : ""}>
                  ${lvl >= 15 ? "MAX +15" : `Cường Hóa (${TN.Constants.fmtNum(cost.stones)} LT • ${cost.iron} Thiết)`}
                </button>
              </div>
            </div>`;
          }).join("")}
        </div>
      </div>

      <div class="card stack-sm">
        <div class="card-title">🏪 Tàng Bảo Các (Mua Pháp Bảo & Cổ Bảo)</div>
        <div class="grid-2">
          ${TN.Artifacts.shopList().filter((a) => !s.inventory.artifacts.includes(a.id)).map((a) => {
            const rar = TN.Constants.RARITIES[a.rarity];
            return `<div class="item-card rarity-${a.rarity}">
              <div class="flex-between">
                <b style="color:${rar.color};">${esc(a.name)}</b>
                <span class="xs" style="color:${rar.color};">${rar.label}</span>
              </div>
              <div class="xs text-sec">${esc(a.desc)}</div>
              <div class="xs mono text-muted">Lực chiến gốc: ${TN.Constants.fmtNum(a.power)} • Công +${TN.Constants.fmtNum(a.atk)} • Thủ +${TN.Constants.fmtNum(a.def)}</div>
              <button class="btn btn-primary btn-sm mt-1" onclick="TN.App.buyArtifact('${a.id}')">Mua (${TN.Constants.fmtNum(a.buyPrice)} Linh Thạch)</button>
            </div>`;
          }).join("")}
        </div>
      </div>
    `;
  }

  function renderSkillsSub(s) {
    return `
      <div class="card stack-sm">
        <div class="card-title">📘 Công Pháp Chủ Tu (${s.techniques.learned.length}/${TN.Techniques.SKILLS.length})</div>
        <div class="grid-2">
          ${TN.Techniques.SKILLS.map((sk) => {
            const learned = s.techniques.learned.includes(sk.id);
            const isActive = s.techniques.activeMain === sk.id;
            const lvl = s.techniques.levels[sk.id] || 0;
            const upCost = Math.round(Math.max(120, sk.buyCost * 0.4) * Math.pow(1.65, lvl));
            const rar = TN.Constants.RARITIES[sk.rarity];
            return `<div class="item-card rarity-${sk.rarity}">
              <div class="flex-between">
                <b style="color:${rar.color};">${esc(sk.name)} ${learned ? `· Tầng ${lvl}` : ""}</b>
                <span class="badge">${rar.label}</span>
              </div>
              <div class="xs text-sec">${esc(sk.desc)}</div>
              <div class="xs mono text-muted">Tu Vi +${Math.round(sk.expMult * 100)}% • Công +${Math.round(sk.atkPct * 100)}% • Thủ +${Math.round(sk.defPct * 100)}%</div>
              ${learned ? `
                <div class="grid-2 mt-1">
                  <button class="btn ${isActive ? "btn-ghost" : "btn-jade"} btn-sm" onclick="TN.App.activateSkill('${sk.id}')">${isActive ? "✓ Đang Chủ Tu" : "Chuyển Chủ Tu"}</button>
                  <button class="btn btn-primary btn-sm" onclick="TN.App.upgradeSkill('${sk.id}')">Tu Luyện (${TN.Constants.fmtNum(upCost)} LT)</button>
                </div>
              ` : `
                <button class="btn btn-primary btn-sm mt-1" onclick="TN.App.buySkill('${sk.id}')" ${s.realm.index < sk.minRealm ? "disabled" : ""}>
                  ${s.realm.index < sk.minRealm ? `Cần ${TN.Realms.get(sk.minRealm).fullName}` : `Lĩnh Hội (${TN.Constants.fmtNum(sk.buyCost)} LT)`}
                </button>
              `}
            </div>`;
          }).join("")}
        </div>
      </div>
    `;
  }

  function renderDaoSub(s) {
    return `
      <div class="card card-gold stack-sm">
        <div class="card-header">
          <div class="card-title">🌌 Lĩnh Ngộ Ý Cảnh & Cửu Đại Bản Nguyên</div>
          <div class="flex-row">
            <span class="badge badge-violet">🧠 ${s.techniques.daoInsight} Ngộ Tính</span>
            <span class="badge badge-gold">✨ ${s.resources.daoDust} Đạo Trần</span>
          </div>
        </div>
        <p class="xs text-sec">
          Hóa Thần, Vấn Đỉnh, Dương Thực, Toái Niết và Không Huyền đều yêu cầu cấp độ <b>Ý Cảnh</b> nhất định. Nâng lên cấp 5 sẽ thành tựu <b>Chân Ngã Bản Nguyên</b>!
        </p>
        <div class="grid-2">
          ${TN.Techniques.DAOS.map((d) => {
            const lvl = s.techniques.daoDomains[d.id] || 0;
            const cost = TN.Techniques.upgradeDaoCost(d, lvl);
            const rar = TN.Constants.RARITIES[d.rarity];
            return `<div class="item-card rarity-${d.rarity}">
              <div class="flex-between">
                <b style="color:${rar.color};">${esc(d.name)}</b>
                <span class="badge badge-violet">${TN.Techniques.DAO_LEVEL_NAMES[lvl]}</span>
              </div>
              <div class="xs text-muted">${esc(d.type)}</div>
              <div class="xs text-sec">${esc(d.desc)}</div>
              <div class="xs mono text-muted">Công +${Math.round(d.atkBonus * 100)}%/bậc • Thủ +${Math.round(d.defBonus * 100)}%/bậc</div>
              <button class="btn btn-violet btn-sm mt-1" onclick="TN.App.upgradeDao('${d.id}')" ${lvl >= 5 ? "disabled" : ""}>
                ${lvl >= 5 ? "CHÂN NGÃ VIÊN MÃN" : `${lvl === 0 ? "Khai Ngộ" : "Đề Thăng"} (${cost.insight} Ngộ Tính${cost.daoDust ? ` • ${cost.daoDust} Đạo Trần` : ""})`}
              </button>
            </div>`;
          }).join("")}
        </div>
      </div>
    `;
  }

  // ===== TAB 5: LỊCH LUYỆN & CƠ DUYÊN =====
  function renderExplore(s) {
    const curZ = TN.Encounters.getZone(s.exploration.currentZoneId);
    const ev = s.exploration.pendingEvent;
    const stamPct = Math.min(100, (s.exploration.stamina / s.exploration.maxStamina) * 100);

    return `
      <div class="card card-gold stack-md">
        <div class="card-header">
          <div>
            <div class="card-title">🧭 Lịch Luyện Bí Cảnh & Tinh Vực</div>
            <div class="xs text-sec">Đã gặp <b>${s.exploration.opportunitiesFound}</b> cơ duyên • Đã du ngoạn <b>${s.exploration.tripsCount}</b> chuyến</div>
          </div>
          <span class="badge badge-jade">Thể lực: ${Math.floor(s.exploration.stamina)}/${s.exploration.maxStamina}</span>
        </div>
        <div class="progress-wrap">
          <div class="progress-fill" style="width:${stamPct}%"></div>
        </div>

        ${ev ? `
          <div class="card" style="border-color:var(--gold-bright); background:linear-gradient(155deg, rgba(48,34,16,0.7), rgba(14,18,30,0.95));">
            <div class="flex-between mb-2">
              <span class="badge badge-gold">🌟 CƠ DUYÊN KỲ NGỘ</span>
              <span class="badge" style="color:${TN.Constants.RARITIES[ev.rarity].color};">${TN.Constants.RARITIES[ev.rarity].label}</span>
            </div>
            <div class="serif" style="font-size:19px; color:var(--gold-bright); font-weight:700;">${esc(ev.title)}</div>
            <p class="small text-primary mt-2 mb-3">${esc(ev.text)}</p>
            <div class="stack-sm">
              ${ev.choices.map((c, idx) => `
                <button class="btn btn-primary btn-block" style="justify-content:space-between; text-align:left;" onclick="TN.Exploration.resolveChoice(${idx})">
                  <span>▸ ${esc(c.label)}</span>
                  <span class="xs" style="opacity:0.8;">${c.risk > 0 ? `Rủi ro ~${Math.round(c.risk * 100)}%` : "An toàn"}</span>
                </button>
              `).join("")}
            </div>
          </div>
        ` : `
          <div class="flex-between flex-wrap" style="gap:10px;">
            <div>
              <div class="small text-gold"><b>Đang chọn: ${esc(curZ.name)}</b></div>
              <div class="xs text-sec">${esc(curZ.desc)}</div>
            </div>
            <button class="btn btn-jade btn-lg" onclick="TN.Exploration.explore()">
              🧭 Xuất Hành Lịch Luyện (-${curZ.staminaCost} Thể Lực)
            </button>
          </div>
        `}
      </div>

      <div class="card stack-sm">
        <div class="card-title">🗺️ Bản Đồ 12 Tinh Vực & Bí Cảnh Nguyên Tác</div>
        <div class="grid-3">
          ${TN.Encounters.ZONES.map((z) => {
            const locked = s.realm.index < z.minRealm;
            const selected = s.exploration.currentZoneId === z.id;
            return `<div class="item-card" style="opacity:${locked ? 0.5 : 1}; border-color:${selected ? "var(--gold-bright)" : ""};">
              <div class="flex-between">
                <b class="small text-gold">${esc(z.name)}</b>
              </div>
              <div class="xs text-sec">${esc(z.desc)}</div>
              <div class="xs mono text-muted">Phần thưởng x${TN.Constants.fmtNum(z.rewardMult)} • Thể lực: ${z.staminaCost}</div>
              <button class="btn ${selected ? "btn-primary" : "btn-ghost"} btn-sm mt-1" onclick="TN.Exploration.selectZone('${z.id}')" ${locked ? "disabled" : ""}>
                ${locked ? `Cần ${TN.Realms.get(z.minRealm).fullName}` : selected ? "✓ Đang Chọn" : "Chọn Bí Cảnh"}
              </button>
            </div>`;
          }).join("")}
        </div>
      </div>
    `;
  }

  // ===== TAB 6: ĐẤU PHÁP =====
  function renderCombat(s) {
    const b = s.combat.activeBattle;
    const z = TN.Encounters.getZone(s.exploration.currentZoneId);
    if (!b) {
      return `
        <div class="card card-gold stack-md">
          <div class="card-header">
            <div class="card-title">⚔️ Đấu Pháp & Thí Luyện</div>
            <span class="badge badge-gold">Thắng: ${s.combat.wins} • Bại: ${s.combat.losses} • Đánh bại cao thủ: ${s.combat.defeatedRivals.length}</span>
          </div>
          <p class="small text-sec">Chọn đối thủ để rèn luyện sát pháp, đoạt Hồn Phách, Tinh Thiết và Ngộ Tính!</p>
          <div class="grid-3">
            <button class="btn btn-jade btn-lg" onclick="TN.Combat.startZoneBattle(TN.Encounters.getZone('${z.id}'))">
              🐺 Săn Yêu Thú<br/><span class="xs">${esc(z.enemyName)}</span>
            </button>
            <button class="btn btn-break btn-lg" onclick="TN.Combat.startDemonTrial()">
              👁️ Trảm Tâm Ma<br/><span class="xs">Xóa sạch Tâm Ma</span>
            </button>
            <button class="btn btn-primary btn-lg" onclick="TN.App.switchTab('leaderboard')">
              🏆 Khiêu Chiến<br/><span class="xs">Bảng Phong Thần</span>
            </button>
          </div>
        </div>
      `;
    }

    const pPct = Math.max(0, (b.playerHp / b.playerMaxHp) * 100);
    const ePct = Math.max(0, (b.enemyHp / b.enemyMaxHp) * 100);

    return `
      <div class="card card-gold stack-md">
        <div class="card-header">
          <div class="card-title">⚔️ Đấu Pháp · Hiệp ${b.rounds + 1}</div>
          <span class="badge badge-crimson">${b.type === "rival" ? "Luận Đạo Phong Thần" : b.type === "demon" ? "Tâm Ma Kiếp" : "Săn Yêu Thú"}</span>
        </div>
        <div class="grid-2">
          <div class="stat-box" style="border-color:rgba(61,199,167,0.4);">
            <div class="flex-between"><b class="text-jade">${esc(s.player.name)}</b><span class="xs mono">${TN.Constants.fmtNum(b.playerHp)}/${TN.Constants.fmtNum(b.playerMaxHp)}</span></div>
            <div class="progress-wrap lg mt-2"><div class="progress-fill" style="width:${pPct}%"></div><div class="progress-text">${Math.round(pPct)}%</div></div>
          </div>
          <div class="stat-box" style="border-color:rgba(209,69,69,0.5);">
            <div class="flex-between"><b class="text-crimson">${esc(b.enemyName)}</b><span class="xs mono">${TN.Constants.fmtNum(b.enemyHp)}/${TN.Constants.fmtNum(b.enemyMaxHp)}</span></div>
            <div class="xs text-muted">${esc(b.enemyRealm)}</div>
            <div class="progress-wrap lg mt-1"><div class="progress-fill crimson" style="width:${ePct}%"></div><div class="progress-text">${Math.round(ePct)}%</div></div>
          </div>
        </div>

        <div class="grid-4">
          <button class="btn btn-primary" onclick="TN.Combat.action('attack')">⚔️ Công Kích</button>
          <button class="btn btn-violet" onclick="TN.Combat.action('dao')" ${b.cdDao > 0 ? "disabled" : ""}>🌌 Ý Cảnh ${b.cdDao > 0 ? `(${b.cdDao})` : ""}</button>
          <button class="btn btn-jade" onclick="TN.Combat.action('artifact')" ${b.cdArtifact > 0 ? "disabled" : ""}>🔮 Pháp Bảo ${b.cdArtifact > 0 ? `(${b.cdArtifact})` : ""}</button>
          <button class="btn btn-ghost" onclick="TN.Combat.action('heal')">💚 Hồi Linh</button>
        </div>
        <button class="btn btn-ghost btn-sm" onclick="TN.Combat.action('flee')">🏃 Độn Thuật Đào Tẩu</button>

        <div class="log-list" style="max-height:240px;">
          ${b.log.map((ln) => `<div class="log-item combat">${esc(ln)}</div>`).join("")}
        </div>
      </div>
    `;
  }

  // ===== TAB 7: BẢNG XẾP HẠNG PHONG THẦN =====
  function renderLeaderboard(s) {
    const board = TN.Ranking.getCombinedLeaderboard(s, onlineList);
    const me = board.find((x) => x.isPlayer);
    const srvUrl = TN.Storage.getServerUrl();

    return `
      <div class="card card-gold stack-md">
        <div class="flex-between flex-wrap">
          <div>
            <div class="card-title" style="font-size:18px;">🏆 Bảng Phong Thần — Sức Mạnh Toàn Giới</div>
            <div class="xs text-sec">Xếp hạng theo Tổng Lực Chiến (7 chiều: Tu Vi, Thể Tu, Ý Cảnh, Pháp Bảo, Cơ Duyên, Đan Đạo, Chiến Tích)</div>
          </div>
          <div class="flex-row flex-wrap">
            <button class="btn btn-primary btn-sm" onclick="TN.App.copyRankCard()">📋 Copy Mã Chiến Thư</button>
            ${srvUrl ? `<button class="btn btn-jade btn-sm" onclick="TN.App.syncOnlineBoard()">🌐 Đồng Bộ Server</button>` : ""}
          </div>
        </div>

        <div class="grid-3">
          <div class="stat-box"><div class="stat-label">Hạng Hiện Tại</div><div class="stat-val text-gold">#${me ? me.rank : "?"} / ${board.length}</div></div>
          <div class="stat-box"><div class="stat-label">Tổng Lực Chiến</div><div class="stat-val text-jade">${TN.Constants.fmtNum(me ? me.power : 0)}</div></div>
          <div class="stat-box"><div class="stat-label">Kỷ Lục Cao Nhất</div><div class="stat-val text-violet">#${s.stats.highestRank < 999 ? s.stats.highestRank : (me ? me.rank : "?")}</div></div>
        </div>

        <div class="card" style="padding:10px 12px;">
          <div class="flex-between flex-wrap" style="gap:8px;">
            <input id="friend-rank-input" class="input" style="flex:1; min-width:220px;" placeholder="Dán Mã Chiến Thư bạn bè (TNR:...) để thêm vào bảng so tài..." />
            <button class="btn btn-jade btn-sm" onclick="TN.App.addFriendRankCard()">➕ Thêm Bạn Bè</button>
          </div>
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Hạng</th>
                <th>Tu Sĩ</th>
                <th>Cảnh Giới</th>
                <th>Pháp Bảo Chí Tôn</th>
                <th>Lực Chiến</th>
                <th>Thao Tác</th>
              </tr>
            </thead>
            <tbody>
              ${board.map((row) => {
                const rCls = row.rank === 1 ? "rank-1" : row.rank === 2 ? "rank-2" : row.rank === 3 ? "rank-3" : "";
                const tag = row.isPlayer ? `<span class="badge badge-gold">BẠN</span>`
                          : row.isOnline ? `<span class="badge badge-jade">ONLINE</span>`
                          : row.isFriend ? `<span class="badge badge-azure">ĐẠO HỮU</span>` : "";
                const demoTag = row.mode === "demo" ? `<span class="badge badge-violet">x12</span>` : "";
                return `<tr class="${row.isPlayer ? "player-row" : ""}">
                  <td class="rank-num ${rCls}">#${row.rank}</td>
                  <td>
                    <div><b>${esc(row.name)}</b> ${tag} ${demoTag}</div>
                    <div class="xs text-muted">${esc(row.raceName)}</div>
                  </td>
                  <td class="small">${esc(row.realmName)}</td>
                  <td class="xs text-sec">${esc(row.artifactTop || "—")}</td>
                  <td class="mono text-gold"><b>${TN.Constants.fmtNum(row.power)}</b></td>
                  <td>
                    <div class="flex-row">
                      <button class="btn btn-ghost btn-sm" onclick="TN.Modals.showRankInspect('${esc(row.id)}')">So Sánh</button>
                      ${!row.isPlayer ? `<button class="btn btn-break btn-sm" onclick="TN.Modals.challengeById('${esc(row.id)}')">Đấu</button>` : ""}
                    </div>
                  </td>
                </tr>`;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // ===== TAB 8: BÁCH KHOA TIÊN NGHỊCH =====
  function renderWiki() {
    return `
      <div class="card card-gold stack-md">
        <div class="card-title" style="font-size:18px;">📖 Bách Khoa Toàn Thư — Hệ Thống Tu Tiên Tiên Nghịch</div>
        <div class="stack-md">
          ${TN.Encyclopedia.SECTIONS.map((sec) => `
            <div class="card" style="background:rgba(255,255,255,0.025);">
              <div class="serif text-gold mb-2" style="font-size:15.5px; font-weight:700;">${sec.title}</div>
              <div class="small text-sec" style="line-height:1.65;">${sec.content}</div>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  // ===== TAB 9: LƯU TRỮ & HỆ THỐNG =====
  function renderSettings(s) {
    const code = TN.Storage.exportCode(s);
    const srvUrl = TN.Storage.getServerUrl();
    return `
      <div class="card card-gold stack-md">
        <div class="card-title" style="font-size:18px;">💾 Lưu Trữ Đa Thiết Bị & Hệ Thống</div>
        <p class="small text-sec">
          Game tự động lưu vào trình duyệt mỗi 10 giây. Để chuyển sang điện thoại/máy tính khác mà giữ nguyên tu vi, hãy <b>Copy Mã Lưu Trữ</b> bên dưới rồi dán vào máy kia!
        </p>

        <div class="grid-3">
          <button class="btn btn-primary" onclick="TN.App.quickSave()">💾 Lưu Ngay</button>
          <button class="btn btn-jade" onclick="TN.App.copySaveCode()">📋 Copy Mã Save (TN2)</button>
          <button class="btn btn-ghost" onclick="TN.Storage.downloadJson(TN.State.get())">📥 Tải File .JSON</button>
        </div>

        <div>
          <label class="xs text-gold"><b>Mã Lưu Trữ Hiện Tại:</b></label>
          <textarea class="textarea mt-1" readonly onclick="this.select()">${code}</textarea>
        </div>

        <div class="divider"></div>

        <div>
          <label class="xs text-gold"><b>Khôi Phục Từ Mã Save Khác:</b></label>
          <textarea id="import-save-area" class="textarea mt-1" placeholder="Dán mã TN2:... vào đây"></textarea>
          <button class="btn btn-jade btn-sm mt-2" onclick="TN.App.importSaveFromSettings()">📥 Nhập Bản Lưu Này</button>
        </div>
      </div>

      <div class="grid-2">
        <div class="card stack-sm">
          <div class="card-title">⚙️ Tùy Chọn Trải Nghiệm</div>
          <button class="btn btn-ghost btn-sm btn-block" onclick="TN.App.toggleSound()">
            Âm Thanh Web Audio: <b>${s.settings.soundEnabled ? "BẬT" : "TẮT"}</b>
          </button>
          <button class="btn btn-ghost btn-sm btn-block" onclick="TN.App.toggleFX()">
            Hiệu Ứng Hình Ảnh: <b>${s.settings.fxEnabled ? "BẬT" : "TẮT"}</b>
          </button>
          <button class="btn btn-violet btn-sm btn-block" onclick="TN.App.toggleMode()">
            Nhịp Độ: <b>${s.settings.mode === "demo" ? "Thử Nghiệm Đồ Án (x12)" : "Chính Đạo (7–14 Ngày)"}</b>
          </button>
          <div class="divider"></div>
          <button class="btn btn-break btn-sm btn-block" onclick="TN.Modals.confirmReincarnate()">
            🔄 Luân Hồi Chuyển Thế (+35% Tốc Độ Vĩnh Viễn)
          </button>
        </div>

        <div class="card stack-sm">
          <div class="card-title">🌐 Kết Nối Server Node.js (Tùy Chọn)</div>
          <div class="xs text-sec">
            Mặc định trên GitHub Pages, Bảng Phong Thần chạy hoàn toàn không cần server. Nếu muốn Bảng Xếp Hạng Online chung giữa nhiều người chơi, hãy triển khai thư mục <code>server/</code> lên Render/Railway rồi dán URL vào đây:
          </div>
          <input id="srv-url-input" class="input" value="${esc(srvUrl)}" placeholder="https://tien-nghich-api.onrender.com" />
          <div class="grid-2">
            <button class="btn btn-jade btn-sm" onclick="TN.App.saveServerUrl()">Lưu URL</button>
            <button class="btn btn-primary btn-sm" onclick="TN.App.syncOnlineBoard()">Đồng Bộ Ngay</button>
          </div>
        </div>
      </div>
    `;
  }

  return { renderActiveTab, getOnlineList, setOnlineList, setArtSubTab };
})();
