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
  function headers(extra) {
    return Object.assign(
      {
        apikey: SUPABASE_KEY,
        Authorization: "Bearer " + getAdminBearerToken(),
        "Content-Type": "application/json"
      },
      extra || {}
    );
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
    return fetch(SUPABASE_URL + "/storage/v1/object/" + BUCKET + "/" + cleanPath, {
      method: "POST",
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: "Bearer " + getAdminBearerToken(),
        "Content-Type": contentType,
        "x-upsert": "true"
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
    return fetch(SUPABASE_URL + "/rest/v1/menu_items?select=*" + filter, {
      headers: headers(),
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
    const map = {};
    rows.forEach(function (r) { if (r && r.id) map[r.id] = r; });

    (brandObj.sections || []).forEach(function (sec) {
      (sec.items || []).forEach(function (it) {
        const r = map[it.id];
        if (!r) return;
        if (r.name_ar) it.name.ar = r.name_ar;
        if (r.name_en) it.name.en = r.name_en;
        it.desc = it.desc || { ar: "", en: "" };
        if (typeof r.desc_ar === "string") it.desc.ar = r.desc_ar;
        if (typeof r.desc_en === "string") it.desc.en = r.desc_en;
        if (Array.isArray(r.prices) && r.prices.length > 0) {
          it.prices = r.prices.map(Number);
        } else if (r.price !== null && r.price !== undefined) {
          it.price = Number(r.price);
        }
        if (r.badge) it.badge = r.badge;
        else delete it.badge;
        it.image = r.image_url || null;
        it.available = r.available !== false;
        it.odoo_id = r.odoo_id || null;
      });
    });
    return brandObj;
  }

  // Upsert array of menu_items rows to Supabase
  function upsertMenuItems(rows) {
    return fetch(SUPABASE_URL + "/rest/v1/menu_items?on_conflict=id", {
      method: "POST",
      headers: headers({ Prefer: "resolution=merge-duplicates,return=minimal" }),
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
      headers: headers(),
      cache: "no-store"
    }).then(function (res) {
      if (!res.ok) return [];
      return res.json();
    }).catch(function () {
      return [];
    });
  }

  function createOffer(offerRow) {
    return fetch(SUPABASE_URL + "/rest/v1/offers", {
      method: "POST",
      headers: headers({ Prefer: "return=representation" }),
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
    return fetch(SUPABASE_URL + "/rest/v1/offers?id=eq." + encodeURIComponent(id), {
      method: "DELETE",
      headers: headers()
    }).then(function (res) {
      if (!res.ok) throw new Error("Offer delete failed (" + res.status + ")");
      return true;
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
    deleteOffer: deleteOffer
  };
})();
