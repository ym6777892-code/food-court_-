(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  let cachedUsers = [];
  let loadedOnce = false;

  function fmtDate(iso) {
    if (!iso) return "—";
    try {
      const d = new Date(iso);
      return d.toLocaleString("ar-EG", {
        year: "numeric", month: "short", day: "numeric",
        hour: "2-digit", minute: "2-digit"
      });
    } catch (_e) {
      return String(iso);
    }
  }

  function renderList(filterText) {
    const body = $("usersTableBody");
    const countEl = $("usersCountBadge");
    const emptyEl = $("usersEmptyState");
    if (!body) return;

    const q = String(filterText || "").trim().toLowerCase();
    const list = q
      ? cachedUsers.filter(u =>
          String(u.name || "").toLowerCase().includes(q) ||
          String(u.email || "").toLowerCase().includes(q)
        )
      : cachedUsers;

    if (countEl) countEl.textContent = String(cachedUsers.length);
    body.textContent = "";

    if (!list.length) {
      if (emptyEl) emptyEl.hidden = false;
      return;
    }
    if (emptyEl) emptyEl.hidden = true;

    list.forEach(u => {
      const tr = document.createElement("tr");

      const tdUser = document.createElement("td");
      tdUser.style.cssText = "display:flex;align-items:center;gap:10px;";
      if (u.photo_url && /^https?:\/\//i.test(u.photo_url)) {
        const img = document.createElement("img");
        img.src = u.photo_url;
        img.alt = "";
        img.style.cssText = "width:34px;height:34px;border-radius:50%;object-fit:cover;flex:none;border:1px solid rgba(0,0,0,.1);";
        img.referrerPolicy = "no-referrer";
        tdUser.appendChild(img);
      } else {
        const dot = document.createElement("span");
        dot.textContent = (u.name || u.email || "?").slice(0, 1).toUpperCase();
        dot.style.cssText = "width:34px;height:34px;border-radius:50%;background:#f3efe9;display:inline-grid;place-items:center;font-weight:800;flex:none;";
        tdUser.appendChild(dot);
      }
      const nameSpan = document.createElement("strong");
      nameSpan.textContent = u.name || "بدون اسم";
      tdUser.appendChild(nameSpan);

      const tdEmail = document.createElement("td");
      tdEmail.dir = "ltr";
      tdEmail.textContent = u.email || "—";

      const tdProvider = document.createElement("td");
      tdProvider.textContent = u.provider || "google";

      const tdLast = document.createElement("td");
      tdLast.textContent = fmtDate(u.last_login_at);

      tr.appendChild(tdUser);
      tr.appendChild(tdEmail);
      tr.appendChild(tdProvider);
      tr.appendChild(tdLast);
      body.appendChild(tr);
    });
  }

  function loadUsers() {
    const status = $("usersStatusText");
    if (!window.FC_SUPABASE || typeof window.FC_SUPABASE.fetchCustomerUsers !== "function") {
      if (status) status.textContent = "تعذّر الاتصال بـ Supabase.";
      return;
    }
    if (status) status.textContent = "جاري تحميل قائمة العملاء...";
    window.FC_SUPABASE.fetchCustomerUsers()
      .then(rows => {
        cachedUsers = Array.isArray(rows) ? rows : [];
        loadedOnce = true;
        if (status) status.textContent = "تم التحديث — إجمالي العملاء المسجلين: " + cachedUsers.length;
        renderList($("usersSearchInput") ? $("usersSearchInput").value : "");
      })
      .catch(err => {
        const msg = err && err.message ? err.message : "";
        if (status) {
          status.textContent = msg.includes("404") || msg.includes("does not exist")
            ? "جدول customer_users مش موجود لسه — شغّل ملف supabase/customer-users.sql في Supabase SQL Editor."
            : "تعذّر تحميل العملاء: " + msg;
        }
      });
  }

  function init() {
    const tabBtn = document.querySelector('.admin-nav__btn[data-tab="users"]');
    const refreshBtn = $("usersRefreshBtn");
    const searchInput = $("usersSearchInput");

    if (tabBtn) {
      tabBtn.addEventListener("click", () => {
        if (!loadedOnce) loadUsers();
      });
    }
    if (refreshBtn) refreshBtn.addEventListener("click", loadUsers);
    if (searchInput) searchInput.addEventListener("input", () => renderList(searchInput.value));
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
