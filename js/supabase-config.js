/* ==========================================================
   FOOD COURT – Zamalek Promenade
   Shared Supabase REST & Storage Client (Zero heavy deps)
   ========================================================== */
(function () {
  const SUPABASE_URL = "https://armxlfhlyrwfloyesdoi.supabase.co";
  const SUPABASE_KEY = "sb_publishable_-EuXgfxpWix0YiVxy49Z0A_ejsqUd5X";
  const BUCKET = "food-court-images";

  if (window.supabase && typeof window.supabase.createClient === "function" && !window.supabaseClient) {
    window.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  }

    function getAdminBearerToken() {
    try {
      if (window.FoodCourtAdminAuth && typeof window.FoodCourtAdminAuth.getAccessToken === "function") {
        const t = window.FoodCourtAdminAuth.getAccessToken();
        if (t) return t;
      }
      const raw = localStorage.getItem("fc_admin_session_v1");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.access_token) return parsed.access_token;
      }
    } catch (_e) {}
    return SUPABASE_KEY;
  }
  function publicHeaders(extra) {
    return Object.assign(
      {
        apikey: SUPABASE_KEY,
        "Content-Type": "application/json"
      },
      extra || {}
    );
  }
  function headers(extra) {
    const token = getAdminBearerToken();
    const base = {
      apikey: SUPABASE_KEY,
      "Content-Type": "application/json"
    };
    // Only send Authorization when we have a real JWT (never send sb_publishable_* as Bearer!)
    if (token && token !== SUPABASE_KEY && token.indexOf(".") > -1) {
      base.Authorization = "Bearer " + token;
    }
    return Object.assign(base, extra || {});
  }

  function ensureFreshAdminToken() {
    if (window.FoodCourtAdminAuth && typeof window.FoodCourtAdminAuth.getSession === "function") {
      return window.FoodCourtAdminAuth.getSession().then(function (st) {
        if (st && st.session && st.session.access_token) return st.session.access_token;
        return null;
      }).catch(function () { return null; });
    }
    return Promise.resolve(getAdminBearerToken());
  }

  function adminFetch(url, options) {
    return ensureFreshAdminToken().then(function (token) {
      if (!token || token === SUPABASE_KEY || token.indexOf(".") === -1) {
        throw new Error("انتهت جلسة الدخول — اعمل تسجيل دخول تاني في لوحة الأدمن.");
      }
      const opts = Object.assign({}, options || {});
      opts.headers = Object.assign({}, opts.headers || {}, {
        apikey: SUPABASE_KEY,
        Authorization: "Bearer " + token
      });
      return fetch(url, opts);
    });
  }

  function dataUrlToBlob(dataUrl) {
    const parts = dataUrl.split(",");
    const mimeMatch = (parts[0] || "").match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : "image/jpeg";
    const bin = atob(parts[1] || "");
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: mime });
  }

  // Upload a base64 dataUrl (or Blob) to Supabase Storage and return its permanent public URL
  function uploadImage(dataUrlOrBlob, path) {
    const blob = typeof dataUrlOrBlob === "string" ? dataUrlToBlob(dataUrlOrBlob) : dataUrlOrBlob;
    const contentType = blob.type || "image/jpeg";
    const cleanPath = String(path || "").replace(/^\/+/, "");
    return adminFetch(SUPABASE_URL + "/storage/v1/object/" + BUCKET + "/" + cleanPath, {
      method: "POST",
      headers: {
        "Content-Type": contentType,
        "x-upsert": "true",
        "cache-control": "public, max-age=31536000"
      },
      body: blob
    }).then(function (res) {
      if (!res.ok) {
        return res.text().then(function (txt) {
          throw new Error("Storage upload failed (" + res.status + "): " + txt);
        });
      }
      return SUPABASE_URL + "/storage/v1/object/public/" + BUCKET + "/" + cleanPath + "?t=" + Date.now();
    });
  }

  // Fetch all menu_items rows (optionally filtered by brand_id)
  function fetchMenuItems(brandId) {
    const filter = brandId ? "&brand_id=eq." + encodeURIComponent(brandId) : "";
    return fetch(SUPABASE_URL + "/rest/v1/menu_items?select=*&order=sort_order.asc.nullslast" + filter, {
      headers: publicHeaders(),
      cache: "no-store"
    }).then(function (res) {
      if (!res.ok) return [];
      return res.json();
    }).catch(function () {
      return [];
    });
  }

  // Merge live Supabase menu_items rows onto a single brand object
  function applyMenuRowsToBrand(brandObj, rows) {
    if (!brandObj || !Array.isArray(rows) || rows.length === 0) return brandObj;
    const sections = Object.create(null);
    const items = Object.create(null);
    brandObj.sections = Array.isArray(brandObj.sections) ? brandObj.sections : [];
    brandObj.sections.forEach(function (sec) {
      if (!sec || !sec.id) return;
      sections[sec.id] = sec;
      sec.items = Array.isArray(sec.items) ? sec.items : [];
      sec.items.forEach(function (it) { if (it && it.id) items[it.id] = it; });
    });

    function normalizePriceOptions(options) {
      if (!Array.isArray(options)) return [];
      return options.filter(function (option) {
        return option && typeof option === "object" &&
          typeof option.size === "string" && option.size.length > 0 &&
          option.price !== null && option.price !== undefined && option.price !== "" &&
          Number.isFinite(Number(option.price));
      }).map(function (option) {
        return { size: option.size, price: Number(option.price) };
      });
    }

    function applyRow(item, row) {
      item.name = item.name || { ar: "", en: "" };
      if (typeof row.name_ar === "string") item.name.ar = row.name_ar;
      if (typeof row.name_en === "string") item.name.en = row.name_en;
      item.desc = item.desc || { ar: "", en: "" };
      if (typeof row.desc_ar === "string") item.desc.ar = row.desc_ar;
      if (typeof row.desc_en === "string") item.desc.en = row.desc_en;

      const priceOptions = normalizePriceOptions(row.price_options);
      if (priceOptions.length > 0) {
        item.price_options = priceOptions;
        delete item.prices;
        delete item.price;
      } else if (Array.isArray(row.prices) && row.prices.length > 0) {
        item.prices = row.prices.map(function (price) {
          return typeof price === "number" ? price : Number(price);
        });
        delete item.price_options;
        delete item.price;
      } else if (row.price !== null && row.price !== undefined) {
        item.price = Number(row.price);
        delete item.prices;
        delete item.price_options;
      }

      if (row.badge) item.badge = row.badge;
      else delete item.badge;
      item.image = row.image_url || null;
      item.available = row.available !== false;
      item.odoo_id = row.odoo_id || null;
    }

    rows.forEach(function (row) {
      if (!row || !row.id) return;
      let section = row.section_id ? sections[row.section_id] : null;
      if (!section && row.section_id) {
        const titleAr = row.section_title_ar || row.section_id;
        section = {
          id: row.section_id,
          title: {
            ar: titleAr,
            en: row.section_title_en || titleAr
          },
          items: []
        };
        sections[row.section_id] = section;
        brandObj.sections.push(section);
      }

      let item = items[row.id];
      if (!item && section) {
        item = {
          id: row.id,
          name: {
            ar: row.name_ar || row.name_en || "",
            en: row.name_en || row.name_ar || ""
          },
          desc: { ar: row.desc_ar || "", en: row.desc_en || "" }
        };
        section.items.push(item);
        items[row.id] = item;
      }
      if (item) applyRow(item, row);
    });
    return brandObj;
  }

  // Upsert array of menu_items rows to Supabase
  function upsertMenuItems(rows) {
    return adminFetch(SUPABASE_URL + "/rest/v1/menu_items?on_conflict=id", {
      method: "POST",
      headers: { "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify(rows)
    }).then(function (res) {
      if (!res.ok) {
        return res.text().then(function (txt) {
          throw new Error("DB save failed (" + res.status + "): " + txt);
        });
      }
      return true;
    });
  }

  // Offers CRUD
  function fetchOffers() {
    return fetch(SUPABASE_URL + "/rest/v1/offers?select=*&order=created_at.desc&limit=30", {
      headers: publicHeaders(),
      cache: "no-store"
    }).then(function (res) {
      if (!res.ok) return [];
      return res.json();
    }).catch(function () {
      return [];
    });
  }

  function createOffer(offerRow) {
    return adminFetch(SUPABASE_URL + "/rest/v1/offers", {
      method: "POST",
      headers: { "Content-Type": "application/json", Prefer: "return=representation" },
      body: JSON.stringify(offerRow)
    }).then(function (res) {
      if (!res.ok) {
        return res.text().then(function (txt) {
          throw new Error("Offer save failed (" + res.status + "): " + txt);
        });
      }
      return res.json();
    });
  }

  function deleteOffer(id) {
    return adminFetch(SUPABASE_URL + "/rest/v1/offers?id=eq." + encodeURIComponent(id), {
      method: "DELETE",
      headers: { "Content-Type": "application/json" }
    }).then(function (res) {
      if (!res.ok) throw new Error("Offer delete failed (" + res.status + ")");
      return true;
    });
  }

  function deleteAllOffers() {
    return adminFetch(SUPABASE_URL + "/rest/v1/offers?id=not.is.null", {
      method: "DELETE",
      headers: { "Content-Type": "application/json", Prefer: "return=minimal" }
    }).then(function (res) {
      if (!res.ok) {
        return res.text().then(function (txt) {
          throw new Error("Offer delete failed (" + res.status + "): " + txt);
        });
      }
      return true;
    });
  }

  // Site-wide Tax/VAT settings (synced to all customer devices)
  function fetchTaxSettings() {
    return fetch(SUPABASE_URL + "/rest/v1/site_settings?id=eq.default&select=vat_rate,vat_included", {
      headers: publicHeaders(),
      cache: "no-store"
    }).then(function (res) {
      if (!res.ok) return null;
      return res.json();
    }).then(function (rows) {
      if (!Array.isArray(rows) || !rows.length) return null;
      const r = rows[0];
      const rate = Number(r.vat_rate);
      return {
        rate: Number.isFinite(rate) && rate >= 0 && rate <= 100 ? rate : 14,
        included: typeof r.vat_included === "boolean" ? r.vat_included : true
      };
    }).catch(function () {
      return null;
    });
  }

  function saveTaxSettings(settings) {
    const rate = Number(settings && settings.rate);
    const body = {
      id: "default",
      vat_rate: Number.isFinite(rate) && rate >= 0 && rate <= 100 ? rate : 14,
      vat_included: Boolean(settings && settings.included),
      updated_at: new Date().toISOString()
    };
    return adminFetch(SUPABASE_URL + "/rest/v1/site_settings?on_conflict=id", {
      method: "POST",
      headers: { "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify(body)
    }).then(function (res) {
      if (!res.ok) {
        return res.text().then(function (txt) {
          throw new Error("Tax save failed (" + res.status + "): " + txt);
        });
      }
      return true;
    });
  }


  // Customer profile sync (uses the logged-in customer's JWT — RLS enforces auth.uid() = id)
  function syncCustomerUser(session) {
    const user = session && session.user;
    const token = session && session.access_token;
    if (!user || !token || token.indexOf(".") === -1) return Promise.resolve(false);
    const meta = user.user_metadata || {};
    const body = {
      id: user.id,
      email: user.email || null,
      name: meta.full_name || meta.name || user.email || null,
      photo_url: meta.avatar_url || meta.picture || null,
      provider: (user.app_metadata && user.app_metadata.provider) || "google",
      last_login_at: new Date().toISOString()
    };
    return fetch(SUPABASE_URL + "/rest/v1/customer_users?on_conflict=id", {
      method: "POST",
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=minimal"
      },
      body: JSON.stringify(body)
    }).then(function (res) {
      return res.ok;
    }).catch(function () {
      return false;
    });
  }

  // Admin-only: fetch list of customers who signed in (RLS blocks non-admin tokens)
  function fetchCustomerUsers() {
    return adminFetch(SUPABASE_URL + "/rest/v1/customer_users?select=*&order=last_login_at.desc&limit=500", {
      method: "GET",
      headers: { "Content-Type": "application/json" }
    }).then(function (res) {
      if (!res.ok) {
        return res.text().then(function (txt) {
          throw new Error("Users fetch failed (" + res.status + "): " + txt);
        });
      }
      return res.json();
    });
  }

  window.FC_SUPABASE = {
    url: SUPABASE_URL,
    key: SUPABASE_KEY,
    bucket: BUCKET,
    uploadImage: uploadImage,
    fetchMenuItems: fetchMenuItems,
    applyMenuRowsToBrand: applyMenuRowsToBrand,
    upsertMenuItems: upsertMenuItems,
    fetchOffers: fetchOffers,
    createOffer: createOffer,
    deleteOffer: deleteOffer,
    deleteAllOffers: deleteAllOffers,
    fetchTaxSettings: fetchTaxSettings,
    saveTaxSettings: saveTaxSettings,
    syncCustomerUser: syncCustomerUser,
    fetchCustomerUsers: fetchCustomerUsers
  };
})();
