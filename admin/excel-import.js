(function () {
  "use strict";
  const COST_RE = [/تكلف/i, /تقييم/i, /هامش/i, /ربح/i, /نسبة/i, /cost/i, /margin/i, /profit/i];
  const RULES = {
    category: [/فئة|قسم|تصنيف/i, /category|section|group/i],
    nameAr: [/اسم\s*الصنف.*عرب|الصنف.*عرب/i, /اسم\s*الصنف|اسم\s*المنتج|الصنف|المنتج/i, /name_?ar|product\s*name|item\s*name|^name$/i],
    nameEn: [/اسم.*انجل|اسم.*إنجل|name_?en|title_?en|english/i],
    price: [/سعر\s*البيع|السعر\s*النهائي|^السعر$|^سعر$/i, /selling\s*price|sale\s*price|^price$/i],
    priceM: [/سعر\s*m|مقاس\s*m|price_?m|medium/i],
    priceL: [/سعر\s*l|مقاس\s*l|price_?l|large/i],
    descAr: [/وصف.*عرب|desc_?ar|^الوصف$|^وصف$/i],
    descEn: [/وصف.*انجل|وصف.*إنجل|desc_?en/i],
    available: [/متاح|متوفر|available/i],
    odooId: [/odoo|كود|sku|code/i]
  };
  let headers = [], rows = [], preview = null, selectedBrand = "";
  const $ = id => document.getElementById(id);
  const bridge = () => window.FoodCourtAdminBridge || null;
  const norm = v => String(v == null ? "" : v).replace(/\s+/g, " ").trim();
  const key = v => norm(v).toLowerCase().replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[^a-z0-9\u0621-\u064a]+/g, "");
  const slug = v => norm(v).toLowerCase().replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/[^a-z0-9\u0621-\u064a]+/g, "-").replace(/^-+|-+$/g, "") || ("sec-" + Date.now().toString(36));
  const isCost = h => COST_RE.some(r => r.test(norm(h)));
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const num = v => {
    if (v === null || v === undefined || v === "") return null;
    if (typeof v === "number") return Number.isFinite(v) ? v : null;
    const s = String(v).replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[^\d.,-]/g, "").replace(/,/g, "");
    return s && Number.isFinite(Number(s)) ? Number(s) : null;
  };
  const avail = v => !/^(0|false|no|لا|غير\s*متاح|موقوف|لاغي)$/i.test(norm(v));
  const fmtPrice = it => Array.isArray(it.price_options) && it.price_options.length ? it.price_options.map(o => o.size + ": " + o.price).join(" | ") : (Array.isArray(it.prices) ? it.prices.join(" / ") : String(it.price ?? "—"));

  function switchTab(name) {
    document.querySelectorAll(".admin-nav__btn").forEach(btn => {
      btn.classList.toggle("is-active", btn.dataset.tab === name);
    });
    document.querySelectorAll(".admin-panel").forEach(panel => {
      panel.hidden = panel.dataset.panel !== name;
    });
  }

  function detect(pats, used) {
    for (const p of pats) for (let i = 0; i < headers.length; i++) {
      if (!used.has(i) && headers[i] && !isCost(headers[i]) && p.test(headers[i])) return i;
    }
    return -1;
  }
  function fillSel(id, sel) {
    const el = $(id); if (!el) return;
    el.innerHTML = `<option value="-1">— تجاهل —</option>` + headers.map((h, i) => `<option value="${i}">${esc(h || "عمود " + (i + 1))}${isCost(h) ? " (تكلفة)" : ""}</option>`).join("");
    el.value = String(sel);
  }
  function getMap() {
    const g = id => Number($(id) ? $(id).value : -1);
    return { category: g("xlMapCategory"), nameAr: g("xlMapNameAr"), nameEn: g("xlMapNameEn"), price: g("xlMapPrice"), priceM: g("xlMapPriceM"), priceL: g("xlMapPriceL"), descAr: g("xlMapDescAr"), descEn: g("xlMapDescEn"), available: g("xlMapAvailable"), odooId: g("xlMapOdooId") };
  }
  function getActions() {
    return {
      onNew: $("xlActNew") ? $("xlActNew").value : "apply",
      onUpdate: $("xlActUpdate") ? $("xlActUpdate").value : "apply",
      onSame: $("xlActSame") ? $("xlActSame").value : "keep",
      onMissing: $("xlActMissing") ? $("xlActMissing").value : "keep"
    };
  }
  function syncBrandChips() {
    document.querySelectorAll(".xl-brand-chip").forEach(btn => {
      btn.classList.toggle("is-active", btn.dataset.brand === selectedBrand);
    });
    if ($("xlBrandSelect")) $("xlBrandSelect").value = selectedBrand;
  }
  function resetImporter(showMsg) {
    headers = [];
    rows = [];
    preview = null;
    selectedBrand = "";
    if ($("xlFileInput")) $("xlFileInput").value = "";
    if ($("xlFileMeta")) { $("xlFileMeta").hidden = true; $("xlFileMeta").textContent = ""; }
    if ($("xlBrandPrompt")) $("xlBrandPrompt").hidden = true;
    if ($("xlActionsBox")) $("xlActionsBox").hidden = true;
    if ($("xlMappingDetails")) { $("xlMappingDetails").hidden = true; $("xlMappingDetails").open = false; }
    if ($("xlPreviewWrap")) $("xlPreviewWrap").hidden = true;
    if ($("xlPreviewBody")) $("xlPreviewBody").innerHTML = "";
    if ($("xlSummary")) $("xlSummary").innerHTML = "";
    if ($("xlWarnings")) { $("xlWarnings").hidden = true; $("xlWarnings").innerHTML = ""; }
    if ($("xlActNew")) $("xlActNew").value = "apply";
    if ($("xlActUpdate")) $("xlActUpdate").value = "apply";
    if ($("xlActSame")) $("xlActSame").value = "keep";
    if ($("xlActMissing")) $("xlActMissing").value = "keep";
    if ($("xlApplyBtn")) $("xlApplyBtn").disabled = true;
    if ($("xlApplySaveBtn")) $("xlApplySaveBtn").disabled = true;
    syncBrandChips();
    if (showMsg && bridge()) bridge().toast("تم إلغاء استيراد الملف");
  }
  function selectBrand(bid) {
    selectedBrand = bid || "";
    syncBrandChips();
    if (!selectedBrand) {
      if ($("xlActionsBox")) $("xlActionsBox").hidden = true;
      if ($("xlMappingDetails")) $("xlMappingDetails").hidden = true;
      if ($("xlPreviewWrap")) $("xlPreviewWrap").hidden = true;
      preview = null;
      return;
    }
    if (rows.length) {
      if ($("xlActionsBox")) $("xlActionsBox").hidden = false;
      if ($("xlMappingDetails")) $("xlMappingDetails").hidden = false;
      buildPreview();
    }
  }
  function buildPreview() {
    const b = bridge(), st = b && b.getState(), bid = selectedBrand, brand = st && st.brands && st.brands[bid];
    if (!rows.length || !brand) {
      if ($("xlPreviewWrap")) $("xlPreviewWrap").hidden = true;
      preview = null;
      return;
    }
    const m = getMap(), acts = getActions();
    const wrap = $("xlPreviewWrap"), tbody = $("xlPreviewBody"), sum = $("xlSummary"), warn = $("xlWarnings");
    wrap.hidden = false;
    if (m.nameAr < 0 || (m.price < 0 && m.priceM < 0 && m.priceL < 0)) {
      sum.innerHTML = `<span class="xl-badge xl-badge--warn">افتح «تعديل مطابقة الأعمدة يدوياً» واختر عمود الاسم وسعر البيع</span>`;
      tbody.innerHTML = ""; $("xlApplyBtn").disabled = $("xlApplySaveBtn").disabled = true; return;
    }
    const costWarn = [m.price, m.priceM, m.priceL].filter(i => i >= 0 && isCost(headers[i])).map(i => headers[i]);
    const byName = {}, byOdoo = {}, all = [], matched = new Set();
    (brand.sections || []).forEach(sec => (sec.items || []).forEach(it => {
      all.push(it);
      if (it.name && it.name.ar) byName[key(it.name.ar)] = it;
      if (it.name && it.name.en && !byName[key(it.name.en)]) byName[key(it.name.en)] = it;
      if (it.odoo_id) byOdoo[key(it.odoo_id)] = it;
    }));
    const parsed = [], warns = []; let lastCat = "عام", cNew = 0, cUpd = 0, cSame = 0, cSkip = 0, cIgnored = 0;
    rows.forEach((r, idx) => {
      const cat = m.category >= 0 ? norm(r[m.category]) : ""; if (cat) lastCat = cat;
      const nAr = norm(r[m.nameAr]), nEn = m.nameEn >= 0 ? norm(r[m.nameEn]) : "";
      if (!nAr && !nEn) return;
      const dAr = m.descAr >= 0 ? norm(r[m.descAr]) : "", dEn = m.descEn >= 0 ? norm(r[m.descEn]) : "";
      const oid = m.odooId >= 0 ? norm(r[m.odooId]) : "", av = m.available >= 0 ? avail(r[m.available]) : true;
      const p1 = m.price >= 0 ? num(r[m.price]) : null, pM = m.priceM >= 0 ? num(r[m.priceM]) : null, pL = m.priceL >= 0 ? num(r[m.priceL]) : null;
      let po = null, pv = null;
      if (pM !== null || pL !== null) { po = []; if (pM >= 0) po.push({ size: "M", price: pM }); if (pL >= 0) po.push({ size: "L", price: pL }); }
      else if (p1 !== null && p1 >= 0) pv = p1;
      if (!po && pv === null) {
        cSkip++; warns.push(`صف ${idx + 2}: «${nAr || nEn}» بدون سعر صالح`);
        parsed.push({ status: "skip", actionText: "تجاهل", ignored: true, cat: lastCat, nAr: nAr || nEn, oldP: "—", newP: "غير صالح" });
        return;
      }
      const newP = po ? po.map(o => o.size + ": " + o.price).join(" | ") : String(pv);
      const hit = (oid && byOdoo[key(oid)]) || byName[key(nAr || nEn)] || (nEn && byName[key(nEn)]);
      if (hit) {
        matched.add(hit.id);
        const oldP = fmtPrice(hit);
        const changed = oldP !== newP || (hit.available !== false) !== av || (dAr && dAr !== (hit.desc && hit.desc.ar || "")) || (dEn && dEn !== (hit.desc && hit.desc.en || ""));
        if (changed) {
          const ign = acts.onUpdate === "ignore";
          if (ign) cIgnored++; else cUpd++;
          parsed.push({ status: "update", ignored: ign, actionText: ign ? "تجاهل" : "سيُحدَّث", cat: lastCat, nAr: nAr || nEn, nEn: nEn || nAr, dAr, dEn, pv, po, av, oid, oldP, newP, hit });
        } else {
          const ign = acts.onSame === "ignore";
          if (ign) cIgnored++; else cSame++;
          parsed.push({ status: "same", ignored: ign, actionText: ign ? "تجاهل" : "إبقاء", cat: lastCat, nAr: nAr || nEn, oldP, newP });
        }
      } else {
        const ign = acts.onNew === "ignore";
        if (ign) cIgnored++; else cNew++;
        parsed.push({ status: "new", ignored: ign, actionText: ign ? "تجاهل" : "سيُضاف", cat: lastCat, nAr: nAr || nEn, nEn: nEn || nAr, dAr, dEn, pv, po, av, oid, oldP: "—", newP });
      }
    });
    const toHide = acts.onMissing === "hide" ? all.filter(it => !matched.has(it.id) && it.available !== false) : [];
    const targetName = (brand.brand && brand.brand.ar) || bid;
    preview = { brandId: bid, targetName, parsed, toHide, cNew, cUpd, cSame, cSkip, cIgnored, costWarn };
    sum.innerHTML =
      `<span class="xl-badge xl-badge--target">المطعم: ${esc(targetName)}</span>` +
      `<span class="xl-badge xl-badge--new">جديد: ${cNew}</span>` +
      `<span class="xl-badge xl-badge--update">تحديث: ${cUpd}</span>` +
      `<span class="xl-badge xl-badge--same">مطابق: ${cSame}</span>` +
      (cIgnored ? `<span class="xl-badge xl-badge--warn">تجاهل: ${cIgnored}</span>` : "") +
      (toHide.length ? `<span class="xl-badge xl-badge--hide">سيُخفى: ${toHide.length}</span>` : "") +
      (cSkip ? `<span class="xl-badge xl-badge--warn">بدون سعر: ${cSkip}</span>` : "");

    const wl = costWarn.length ? [`تحذير: عمود السعر المختار عمود تكلفة (${costWarn.join("، ")})!`].concat(warns) : warns;
    warn.hidden = !wl.length; warn.innerHTML = wl.slice(0, 6).map(x => `<div>• ${esc(x)}</div>`).join("");
    const lbl = { new: ["جديد", "new"], update: ["تحديث", "update"], same: ["مطابق", "same"], skip: ["بدون سعر", "warn"] };
    tbody.innerHTML = parsed.slice(0, 120).map(r => {
      const cls = r.ignored ? " class='xl-row-ignored'" : "";
      const priceHtml = r.status === "update" && r.oldP !== r.newP ? `<span class="xl-old-price">${esc(r.oldP)}</span> ← <strong>${esc(r.newP)}</strong>` : esc(r.newP);
      const actBadge = r.ignored ? "warn" : lbl[r.status][1];
      return `<tr${cls}><td><span class="xl-badge xl-badge--${lbl[r.status][1]}">${lbl[r.status][0]}</span></td><td>${esc(r.cat)}</td><td><strong>${esc(r.nAr)}</strong></td><td>${priceHtml}</td><td><span class="xl-badge xl-badge--${actBadge}">${esc(r.actionText)}</span></td></tr>`;
    }).join("");
    const hasWork = (cNew + cUpd + toHide.length) > 0;
    $("xlApplyBtn").disabled = $("xlApplySaveBtn").disabled = !hasWork;
  }
  function apply(saveNow) {
    const b = bridge(); if (!b || !preview) return;
    if (preview.costWarn.length && !confirm("تحذير: عمود السعر يبدو كعمود تكلفة. متأكد؟")) return;
    const brand = b.getState().brands[preview.brandId];
    brand.sections = brand.sections || [];
    const secMap = {}; brand.sections.forEach(s => { secMap[key(s.title && s.title.ar)] = secMap[key(s.id)] = s; });
    const getSec = t => {
      const k = key(t); if (secMap[k]) return secMap[k];
      let id = slug(t), n = 1; while (brand.sections.some(s => s.id === id)) id = slug(t) + "-" + (n++);
      const s = { id, title: { ar: t, en: t }, items: [] }; brand.sections.push(s); secMap[k] = secMap[key(id)] = s; return s;
    };
    preview.parsed.forEach(r => {
      if (r.ignored) return;
      if (r.status === "update" && r.hit) {
        if (r.po) { r.hit.price_options = r.po; delete r.hit.price; delete r.hit.prices; } else { r.hit.price = r.pv; delete r.hit.price_options; delete r.hit.prices; }
        r.hit.available = r.av; if (r.dAr) { r.hit.desc = r.hit.desc || {}; r.hit.desc.ar = r.dAr; } if (r.dEn) { r.hit.desc = r.hit.desc || {}; r.hit.desc.en = r.dEn; } if (r.oid) r.hit.odoo_id = r.oid;
      } else if (r.status === "new") {
        const s = getSec(r.cat || "عام");
        const it = { id: preview.brandId + "_" + s.id + "_xl_" + Date.now().toString(36) + "_" + (s.items.length + 1), name: { ar: r.nAr, en: r.nEn }, desc: { ar: r.dAr, en: r.dEn }, available: r.av, image: null, odoo_id: r.oid || null };
        if (r.po) it.price_options = r.po; else it.price = r.pv; s.items.push(it);
      }
    });
    preview.toHide.forEach(it => it.available = false);
    b.setActiveBrand(preview.brandId); b.markDirty(); b.renderTabs(); b.renderEditor();
    b.toast(`تم التطبيق على ${preview.targetName}: +${preview.cNew} جديد، ${preview.cUpd} محدّث`);
    if (saveNow) {
      b.save();
    } else {
      switchTab("menu");
    }
    buildPreview();
  }
  function loadFile(f) {
    if (!f) return;
    if (!window.XLSX) return bridge() && bridge().toast("تأكد من الإنترنت لتحميل مكتبة Excel");
    const fr = new FileReader();
    fr.onload = e => {
      try {
        const wb = XLSX.read(e.target.result, { type: "array" }), sh = wb.SheetNames[0];
        const mat = XLSX.utils.sheet_to_json(wb.Sheets[sh], { header: 1, defval: "" });
        const hIdx = Math.max(0, mat.findIndex(r => r.filter(c => norm(c) !== "").length >= 2));
        headers = (mat[hIdx] || []).map(norm); while (headers.length && !headers[headers.length - 1]) headers.pop();
        rows = mat.slice(hIdx + 1).filter(r => r.some(c => norm(c) !== ""));
        selectedBrand = "";
        syncBrandChips();
        $("xlFileMeta").hidden = false;
        $("xlFileMeta").textContent = `تم قراءة الملف: ${f.name} • ${rows.length} صف`;
        const used = new Set(), pick = k => { const i = detect(RULES[k], used); if (i >= 0) used.add(i); return i; };
        Object.keys(RULES).forEach(k => fillSel("xlMap" + k[0].toUpperCase() + k.slice(1), pick(k)));
        if ($("xlBrandPrompt")) $("xlBrandPrompt").hidden = false;
        if ($("xlActionsBox")) $("xlActionsBox").hidden = true;
        if ($("xlMappingDetails")) { $("xlMappingDetails").hidden = true; $("xlMappingDetails").open = false; }
        if ($("xlPreviewWrap")) $("xlPreviewWrap").hidden = true;
      } catch (_err) {
        bridge() && bridge().toast("تعذر قراءة الملف — تأكد إنه بصيغة .xlsx أو .csv سليمة");
      }
    };
    fr.readAsArrayBuffer(f);
  }
  function downloadTpl() {
    if (!window.XLSX) return;
    const ws = XLSX.utils.aoa_to_sheet([["القسم", "اسم الصنف بالعربي", "اسم الصنف بالإنجليزي", "الوصف بالعربي", "الوصف بالإنجليزي", "سعر البيع", "سعر M", "سعر L", "متاح", "كود Odoo"], ["الباستا", "بيني ألفريدو", "Penne Alfredo", "فراخ، مشروم، صوص أبيض", "Chicken, mushroom, white sauce", 220, "", "", "نعم", ""]]);
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, "Menu"); XLSX.writeFile(wb, "food-court-menu-template.xlsx");
  }
  function init() {
    document.querySelectorAll(".admin-nav__btn").forEach(btn => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });
    if ($("gotoExcelBtn")) $("gotoExcelBtn").addEventListener("click", () => switchTab("excel"));

    if (!$("xlFileInput")) return;
    $("xlFileInput").addEventListener("change", e => { loadFile(e.target.files[0]); e.target.value = ""; });
    document.querySelectorAll(".xl-brand-chip").forEach(btn => {
      btn.addEventListener("click", () => selectBrand(btn.dataset.brand));
    });
    if ($("xlBrandSelect")) $("xlBrandSelect").addEventListener("change", e => selectBrand(e.target.value));
    [
      "xlActNew", "xlActUpdate", "xlActSame", "xlActMissing",
      "xlMapCategory", "xlMapNameAr", "xlMapNameEn", "xlMapPrice", "xlMapPriceM", "xlMapPriceL", "xlMapDescAr", "xlMapDescEn", "xlMapAvailable", "xlMapOdooId"
    ].forEach(id => $(id) && $(id).addEventListener("change", buildPreview));
    $("xlApplyBtn").addEventListener("click", () => apply(false));
    $("xlApplySaveBtn").addEventListener("click", () => apply(true));
    $("xlDownloadTemplateBtn").addEventListener("click", downloadTpl);
    if ($("xlCancelBtn")) $("xlCancelBtn").addEventListener("click", () => resetImporter(true));
    if ($("xlCancelPromptBtn")) $("xlCancelPromptBtn").addEventListener("click", () => resetImporter(true));
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
})();
