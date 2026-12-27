(function () {
  "use strict";
  const TAX_KEY = "fc_tax_settings_v1";
  const $ = id => document.getElementById(id);
  const bridge = () => window.FoodCourtAdminBridge || null;

  function loadSettings() {
    const def = { rate: 14, included: true };
    try {
      const raw = localStorage.getItem(TAX_KEY);
      if (!raw) return def;
      const parsed = JSON.parse(raw);
      const rate = Number(parsed && parsed.rate);
      return {
        rate: Number.isFinite(rate) && rate >= 0 && rate <= 100 ? rate : 14,
        included: parsed && typeof parsed.included === "boolean" ? parsed.included : true
      };
    } catch (_e) {
      return def;
    }
  }

  function formatVat(rate, included) {
    return {
      ar: included
        ? `الأسعار بالجنيه المصري وشاملة ضريبة القيمة المضافة ${rate}%`
        : `الأسعار بالجنيه المصري وغير شاملة ضريبة القيمة المضافة ${rate}%`,
      en: included
        ? `Prices in EGP, ${rate}% VAT included`
        : `Prices in EGP, ${rate}% VAT not included`
    };
  }

  function currentRate() {
    const v = Number($("taxRateInput") ? $("taxRateInput").value : 14);
    return Number.isFinite(v) && v >= 0 && v <= 100 ? v : 14;
  }

  function currentIncluded() {
    return $("taxIncludedToggle") ? Boolean($("taxIncludedToggle").checked) : true;
  }

  function updatePreview() {
    const rate = currentRate();
    const included = currentIncluded();
    const txt = formatVat(rate, included);
    if ($("taxPreviewAr")) $("taxPreviewAr").textContent = txt.ar;
    if ($("taxPreviewEn")) $("taxPreviewEn").textContent = txt.en;
    if ($("taxExampleText")) {
      const after = Math.round(100 * (1 + rate / 100));
      $("taxExampleText").textContent = `100 ج ← ${after} ج (+${rate}%)`;
    }
  }

  function saveTaxSettings() {
    const settings = { rate: currentRate(), included: currentIncluded() };
    try {
      localStorage.setItem(TAX_KEY, JSON.stringify(settings));
    } catch (_e) {}

    const b = bridge();
    const st = b && b.getState ? b.getState() : null;
    if (st) {
      st.vat_rate = settings.rate;
      st.vat_included = settings.included;
    }
    updatePreview();

    const sb = window.FC_SUPABASE;
    const btn = $("taxSaveBtn");
    if (sb && sb.saveTaxSettings) {
      if (btn) { btn.disabled = true; btn.textContent = "جاري الحفظ..."; }
      sb.saveTaxSettings(settings).then(() => {
        if (b && b.toast) {
          b.toast(settings.included
            ? `تم حفظ الضريبة على Supabase لكل العملاء (${settings.rate}% — شاملة) ✓`
            : `تم حفظ الضريبة على Supabase لكل العملاء (${settings.rate}% — غير شاملة) ✓`);
        }
      }).catch(err => {
        console.error(err);
        if (b && b.toast) b.toast("تعذر الحفظ على Supabase — تأكد من تشغيل ملف tax-settings.sql");
      }).finally(() => {
        if (btn) { btn.disabled = false; btn.textContent = "حفظ إعدادات الضريبة ✓"; }
      });
    } else if (b && b.toast) {
      b.toast("تم الحفظ محلياً فقط");
    }
  }

  function applyTaxToPrices() {
    const b = bridge();
    const st = b && b.getState ? b.getState() : null;
    if (!b || !st || !st.brands) {
      if (b && b.toast) b.toast("انتظر تحميل بيانات المنيو أولاً");
      return;
    }
    const rate = currentRate();
    if (rate <= 0) {
      b.toast("اكتب نسبة ضريبة أكبر من 0%");
      return;
    }
    const target = $("taxTargetBrand") ? $("taxTargetBrand").value : "all";
    const factor = 1 + rate / 100;
    const label = target === "all" ? "كل المطاعم (5 مطاعم)" : ((st.brands[target] && st.brands[target].brand && st.brands[target].brand.ar) || target);

    const ok = window.confirm(`سيتم إضافة ضريبة ${rate}% على أسعار ${label} (مع التقريب لأقرب جنيه). هل تريد المتابعة؟`);
    if (!ok) return;

    const brandIds = target === "all" ? Object.keys(st.brands) : [target];
    let count = 0;

    brandIds.forEach(bid => {
      const brand = st.brands[bid];
      if (!brand || !Array.isArray(brand.sections)) return;
      brand.sections.forEach(sec => {
        (sec.items || []).forEach(it => {
          if (Array.isArray(it.price_options)) {
            it.price_options.forEach(opt => {
              const p = Number(opt.price);
              if (Number.isFinite(p) && p > 0) { opt.price = Math.round(p * factor); count++; }
            });
          } else if (Array.isArray(it.prices)) {
            it.prices = it.prices.map(val => {
              const p = Number(val);
              if (Number.isFinite(p) && p > 0) { count++; return Math.round(p * factor); }
              return val;
            });
          } else if (it.price !== null && it.price !== undefined && it.price !== "") {
            const p = Number(it.price);
            if (Number.isFinite(p) && p > 0) { it.price = Math.round(p * factor); count++; }
          }
        });
      });
    });

    st.vat_rate = rate;
    st.vat_included = true;
    if ($("taxIncludedToggle")) $("taxIncludedToggle").checked = true;
    try { localStorage.setItem(TAX_KEY, JSON.stringify({ rate, included: true })); } catch (_e) {}

    if (b.markDirty) b.markDirty();
    if (b.renderEditor) b.renderEditor();
    updatePreview();
    b.toast(`تم إضافة الضريبة (${rate}%) على ${count} سعر — اضغط «حفظ التعديلات» لنشرها`);
  }

  function init() {
    if (!$("taxRateInput")) return;
    const saved = loadSettings();
    $("taxRateInput").value = String(saved.rate);
    if ($("taxIncludedToggle")) $("taxIncludedToggle").checked = saved.included;
    updatePreview();

    // Sync latest value from Supabase when panel loads
    const sb = window.FC_SUPABASE;
    if (sb && sb.fetchTaxSettings) {
      sb.fetchTaxSettings().then(remote => {
        if (!remote) return;
        $("taxRateInput").value = String(remote.rate);
        if ($("taxIncludedToggle")) $("taxIncludedToggle").checked = remote.included;
        try { localStorage.setItem(TAX_KEY, JSON.stringify(remote)); } catch (_e) {}
        updatePreview();
      });
    }

    $("taxRateInput").addEventListener("input", updatePreview);
    if ($("taxIncludedToggle")) $("taxIncludedToggle").addEventListener("change", updatePreview);
    if ($("taxSaveBtn")) $("taxSaveBtn").addEventListener("click", saveTaxSettings);
    if ($("taxCalcToggle")) {
      $("taxCalcToggle").addEventListener("change", () => {
        if ($("taxCalcBox")) $("taxCalcBox").hidden = !$("taxCalcToggle").checked;
      });
    }
    if ($("taxApplyCalcBtn")) $("taxApplyCalcBtn").addEventListener("click", applyTaxToPrices);
  }

  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
})();
