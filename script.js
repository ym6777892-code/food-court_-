/* ==========================================================
   FOOD COURT – Zamalek Promenade (Option 2: Quiet Top Bar + Bottom Nav)
   ==========================================================
   Includes:
   - Unified cross-restaurant shopping cart (localStorage)
   - Customer Profile + Google Sign-In (Supabase Auth)
   - Supabase Offers Inbox
   - Real Browser/Phone Notification API + Service Worker (sw.js)
   ========================================================== */
const CONFIG = {
  logo: "food_court_logo.jpg",
  instagramUrl: "https://www.instagram.com/foodcourt.zamalek?exln=MXZrZWxxeTUwZHdmNA==",

  // Future real DB / Google OAuth / Web Push VAPID config
  auth: {
    enabled: false,
    provider: "google",
    backendUrl: "",
    vapidPublicKey: ""
  },

  restaurants: [
    {
      id: "go-crispy",
      name: { ar: "GO CRISPY", en: "GO CRISPY" },
      tag: { ar: "فراخ كريسبي", en: "Crispy chicken" },
      url: "menus/go-crispy/index.html",
      image: "go_crispy_logo_.jpg",
      iconBg: "#ffffff",
      storageKey: "gc-lang",
      langBtnSelector: "#langBtn"
    },
    {
      id: "e3genha",
      name: { ar: "أعجنها", en: "E3GENHA" },
      tag: { ar: "بيتزا وفطير", en: "Pizza & feteer" },
      url: "menus/e3genha/index.html",
      image: "e3genha_logo_.jpg",
      iconBg: "#65350f",
      storageKey: "e3genha-lang",
      langBtnSelector: "#langBtn"
    },
    {
      id: "5-burger",
      name: { ar: "5 BURGER", en: "5 BURGER" },
      tag: { ar: "برجر", en: "Burgers" },
      url: "menus/5-burger/index.html",
      image: "5-burger_logo.jpg",
      iconBg: "#161616",
      storageKey: "5b-lang",
      langBtnSelector: "#langBtn"
    },
    {
      id: "batatsaya",
      name: { ar: "بطاطساية", en: "BATATSAYA" },
      tag: { ar: "بطاطس ووافل", en: "Fries & waffles" },
      url: "menus/batatsaya/index.html",
      image: "batatsay_logo.jpg",
      iconBg: "#fdf0dc",
      storageKey: "batatsaya-lang",
      langBtnSelector: "#langBtn"
    },
    {
      id: "mabhara",
      name: { ar: "مبهرة", en: "MABHARA" },
      tag: { ar: "باستا ونودلز", en: "Pasta & noodles" },
      url: "menus/mabhara/index.html",
      image: "mubhara_logo.jpg",
      iconBg: "#ffffff",
      storageKey: "mabhara-lang",
      langBtnSelector: "#langBtn"
    }
  ]
};

const I18N = {
  ar: {
    location: "ممشى الزمالك",
    langBtn: "EN",
    langAria: "Switch language to English",
    instagramText: "إنستجرام",
    logoAlt: "شعار FOOD COURT ممشى الزمالك",
    pickLabel: "اختر مطعمك",
    opensHere: "يفتح داخل نفس الصفحة",
    backBtn: "المطاعم",
    backAria: "الرجوع إلى قائمة المطاعم",
    loadingMenu: "جاري تحميل المنيو...",
    footer: "FOOD COURT – ممشى الزمالك",
    title: "FOOD COURT | ممشى الزمالك",
    navHome: "المطاعم",
    navOffers: "العروض",
    navCart: "السلة",
    navProfile: "حسابي",
    cartAria: "سلة الطلبات",
    cartTitle: "سلة الطلبات",
    clearCart: "تفريغ",
    closeCartAria: "إغلاق السلة",
    emptyCart: "السلة فاضية دلوقتي — اختار مطعمك وضيف أصنافك!",
    noteLabel: "ملاحظات الطلب / رقم الطاولة",
    notePlaceholder: "مثال: طاولة 5 — بدون بصل",
    totalLabel: "الإجمالي",
    vatNote: "شامل ضريبة القيمة المضافة 14%",
    copyOrderBtn: "نسخ ملخص الطلب",
    currency: "ج.م",
    itemsWord: "أصناف",
    itemWord: "صنف",
    copiedToast: "تم نسخ ملخص الطلب ✓",
    clearedToast: "تم تفريغ السلة",
    profileAria: "حسابي والعروض",
    profileTitle: "حسابي والعروض",
    closeProfileAria: "إغلاق الحساب",
    guestTitle: "خلي العروض توصلك أول بأول",
    guestDesc: "التسجيل اختياري بالكامل — تقدر تتصفح وتطلب كضيف عادي. سجّل دخول عشان تحط صورتك وتستقبل إشعارات العروض والخصومات من الـ 5 مطاعم.",
    googleLoginBtn: "المتابعة باستخدام Google",
    previewOffersBtn: "مشاهدة العروض بدون تسجيل",
    tabAccount: "حسابي",
    tabOffers: "العروض والإشعارات",
    changePhotoBtn: "تغيير الصورة",
    removePhotoBtn: "حذف",
    nameLabel: "الاسم",
    emailLabel: "البريد الإلكتروني (Google)",
    notifPrefLabel: "استقبال إشعارات العروض على الموبايل",
    saveProfileBtn: "حفظ التغييرات",
    logoutBtn: "تسجيل الخروج",
    offersSub: "أحدث العروض من المطاعم",
    offersEmpty: "لا توجد عروض حالياً",
    markAllRead: "تحديد الكل كمقروء",
    savedProfileToast: "تم حفظ بيانات البروفايل ✓",
    logoutToast: "تم تسجيل الخروج",
    pushEnableHint: "فعّل إشعارات الموبايل عشان توصلك العروض فوراً",
    pushEnabledText: "إشعارات الموبايل مفعّلة ✓",
    pushBlockedText: "الإشعارات مقفولة من إعدادات المتصفح",
    pushUnsupportedText: "المتصفح ده لا يدعم إشعارات النظام",
    enablePushBtn: "تفعيل الإشعارات",
    testPushBtn: "تجربة إشعار"
  },
  en: {
    location: "Zamalek Promenade",
    langBtn: "ع",
    langAria: "التبديل إلى اللغة العربية",
    instagramText: "Instagram",
    logoAlt: "FOOD COURT Zamalek Promenade logo",
    pickLabel: "Choose your restaurant",
    opensHere: "opens inside this page",
    backBtn: "Restaurants",
    backAria: "Back to restaurants list",
    loadingMenu: "Loading menu...",
    footer: "FOOD COURT – Zamalek Promenade",
    title: "FOOD COURT | Zamalek Promenade",
    navHome: "Menus",
    navOffers: "Offers",
    navCart: "Cart",
    navProfile: "Profile",
    cartAria: "Shopping cart",
    cartTitle: "Your Order",
    clearCart: "Clear",
    closeCartAria: "Close cart",
    emptyCart: "Your cart is empty — pick a restaurant and add items!",
    noteLabel: "Order note / Table number",
    notePlaceholder: "e.g. Table 5 — no onions",
    totalLabel: "Total",
    vatNote: "Includes 14% VAT",
    copyOrderBtn: "Copy order summary",
    currency: "EGP",
    itemsWord: "items",
    itemWord: "item",
    copiedToast: "Order summary copied ✓",
    clearedToast: "Cart cleared",
    profileAria: "My profile & offers",
    profileTitle: "Profile & Offers",
    closeProfileAria: "Close profile",
    guestTitle: "Get offers delivered first",
    guestDesc: "Sign-in is completely optional — browse and order as a guest anytime. Sign in to add your photo and receive promo notifications from all 5 restaurants.",
    googleLoginBtn: "Continue with Google",
    previewOffersBtn: "Preview offers without signing in",
    tabAccount: "Account",
    tabOffers: "Offers & Alerts",
    changePhotoBtn: "Change photo",
    removePhotoBtn: "Remove",
    nameLabel: "Name",
    emailLabel: "Email (Google)",
    notifPrefLabel: "Receive offer alerts on phone",
    saveProfileBtn: "Save changes",
    logoutBtn: "Sign out",
    offersSub: "Latest offers from our restaurants",
    offersEmpty: "There are no offers right now.",
    markAllRead: "Mark all read",
    savedProfileToast: "Profile saved ✓",
    logoutToast: "Signed out",
    pushEnableHint: "Enable phone notifications to get offers instantly",
    pushEnabledText: "Phone notifications enabled ✓",
    pushBlockedText: "Notifications are blocked in browser settings",
    pushUnsupportedText: "This browser doesn't support system notifications",
    enablePushBtn: "Enable alerts",
    testPushBtn: "Test alert"
  }
};

const STORAGE_KEY = "foodcourt-lang";
const CART_KEY = "foodcourt-cart";
const CUSTOMER_KEY = "foodcourt-customer";
const READ_OFFERS_KEY = "foodcourt-read-offers";
const EXTS = ["jpg", "jpeg", "png", "webp"];
let lang = "ar";
let activeRestaurantId = null;
let swReg = null;

function readLang() {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === "en" || v === "ar" ? v : "ar";
  } catch (e) {
    return "ar";
  }
}

function saveLang(v) {
  try {
    localStorage.setItem(STORAGE_KEY, v);
    CONFIG.restaurants.forEach(function (r) {
      if (r.storageKey) localStorage.setItem(r.storageKey, v);
    });
  } catch (e) {}
}

/* ---------- Service Worker & Real Phone Notifications ---------- */
function registerSW() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").then(function (reg) {
      swReg = reg;
    }).catch(function () {});
  }
}

function updatePushUi() {
  const card = document.getElementById("push-perm-card");
  const status = document.getElementById("push-perm-status");
  const enBtn = document.getElementById("enable-push-btn");
  const testBtn = document.getElementById("test-push-btn"); if (testBtn) testBtn.hidden = true;
  if (!card || !status || !enBtn) return;

  const t = I18N[lang];
  if (!("Notification" in window)) {
    card.classList.remove("is-on");
    status.textContent = t.pushUnsupportedText;
    enBtn.hidden = true;
    return;
  }

  if (Notification.permission === "granted") {
    card.classList.add("is-on");
    status.textContent = t.pushEnabledText;
    enBtn.hidden = true;
  } else if (Notification.permission === "denied") {
    card.classList.remove("is-on");
    status.textContent = t.pushBlockedText;
    enBtn.hidden = true;
  } else {
    card.classList.remove("is-on");
    status.textContent = t.pushEnableHint;
    enBtn.hidden = false;
  }
}

function requestPushPermission() {
  if (!("Notification" in window)) {
    showHubToast(I18N[lang].pushUnsupportedText);
    return;
  }
  Notification.requestPermission().then(function (perm) {
    updatePushUi();
    if (perm === "granted") {
      showHubToast(I18N[lang].pushEnabledText);
      const offers = getOffers();
      // disabled
    } else if (perm === "denied") {
      showHubToast(I18N[lang].pushBlockedText);
    }
  }).catch(function () {});
}

function fireNativeNotification(offer) {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  const user = readCustomer();
  if (user && user.notifications === false) return;

  const brandLabel = offer.brand ? (offer.brand[lang] || offer.brand.ar || offer.brand.en) : "FOOD COURT";
  const titleText = brandLabel + " — " + (offer.title[lang] || offer.title.ar || offer.title.en);
  const opts = {
    body: offer.desc[lang] || offer.desc.ar || offer.desc.en || "",
    icon: "food_court_logo.jpg",
    badge: "food_court_logo.jpg",
    image: offer.image || undefined,
    dir: lang === "ar" ? "rtl" : "ltr",
    lang: lang,
    data: { url: offer.brandId ? "./#" + offer.brandId : "./" }
  };

  if (swReg && swReg.showNotification) {
    swReg.showNotification(titleText, opts).catch(function () {
      try { new Notification(titleText, opts); } catch (e) {}
    });
  } else {
    try { new Notification(titleText, opts); } catch (e) {}
  }
}

/* ---------- Supabase Offers ---------- */
let liveOffersCache = [];
let seenOfferIds = new Set();

function formatRelativeTime(iso) {
  if (!iso) return { ar: "الآن", en: "Now" };
  const diffMin = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (diffMin < 2) return { ar: "الآن", en: "Just now" };
  if (diffMin < 60) return { ar: "منذ " + diffMin + " د", en: diffMin + "m ago" };
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return { ar: "منذ " + diffH + " س", en: diffH + "h ago" };
  const diffD = Math.floor(diffH / 24);
  return { ar: "منذ " + diffD + " يوم", en: diffD + "d ago" };
}

function getOffers() {
  return liveOffersCache;
}

function syncOffersFromSupabase(isInitial) {
  if (!window.FC_SUPABASE || !window.FC_SUPABASE.fetchOffers) return;
  window.FC_SUPABASE.fetchOffers().then(function (rows) {
    const mapped = (Array.isArray(rows) ? rows : []).map(function (r) {
      return {
        id: r.id,
        brandId: r.brand_id,
        brand: { ar: r.brand_ar || r.brand_id, en: r.brand_en || r.brand_id },
        time: formatRelativeTime(r.created_at),
        title: { ar: r.title || "", en: r.title || "" },
        desc: { ar: r.description || "", en: r.description || "" },
        image: r.image_url || null
      };
    });
    const newest = mapped[0];
    if (!isInitial && newest && !seenOfferIds.has(newest.id)) {
      fireNativeNotification(newest);
      showHubToast(lang === "ar" ? "🔔 وصل عرض جديد!" : "🔔 New offer received!");
    }
    mapped.forEach(function (m) { seenOfferIds.add(m.id); });
    liveOffersCache = mapped;
    updateProfileUi();
  }).catch(function (error) {
    liveOffersCache = [];
    updateProfileUi();
    showHubToast(error.message || (lang === "ar" ? "تعذر تحميل العروض" : "Could not load offers"));
  });
}

function readReadOffers() {
  try {
    const raw = localStorage.getItem(READ_OFFERS_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (e) {
    return [];
  }
}

function writeReadOffers(arr) {
  try { localStorage.setItem(READ_OFFERS_KEY, JSON.stringify(arr)); } catch (e) {}
  updateProfileUi();
}

function getUnreadOffersCount() {
  const readSet = new Set(readReadOffers());
  return getOffers().filter(function (o) { return !readSet.has(o.id); }).length;
}

/* ---------- Customer Profile ---------- */
function readCustomer() {
  try {
    const raw = localStorage.getItem(CUSTOMER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function writeCustomer(profile) {
  try {
    if (profile) localStorage.setItem(CUSTOMER_KEY, JSON.stringify(profile));
    else localStorage.removeItem(CUSTOMER_KEY);
  } catch (e) {}
  updateProfileUi();
}

function syncCustomerFromAuthSession(session) {
  const authUser = session && session.user;
  if (!authUser) {
    writeCustomer(null);
    return;
  }

  const current = readCustomer();
  const profile = current && current.id === authUser.id ? current : null;
  const metadata = authUser.user_metadata || {};
  writeCustomer({
    id: authUser.id,
    provider: (authUser.app_metadata && authUser.app_metadata.provider) || "google",
    name: (profile && profile.name) || metadata.full_name || metadata.name || authUser.email || "",
    email: authUser.email || "",
    photo: (profile && profile.photo) || metadata.avatar_url || metadata.picture || null,
    notifications: profile ? profile.notifications !== false : true
  });
  if (window.FC_SUPABASE && typeof window.FC_SUPABASE.syncCustomerUser === "function") {
    window.FC_SUPABASE.syncCustomerUser(session);
  }
}

function syncCustomerFromAuth() {
  const client = window.supabaseClient;
  if (!client || !client.auth || typeof client.auth.getSession !== "function") return;

  client.auth.getSession().then(function (result) {
    if (result.error) {
      showHubToast(result.error.message || (lang === "ar" ? "تعذر تحميل الحساب" : "Could not load account"));
      return;
    }
    syncCustomerFromAuthSession(result.data && result.data.session);
  }).catch(function (error) {
    showHubToast(error.message || (lang === "ar" ? "تعذر تحميل الحساب" : "Could not load account"));
  });

  if (typeof client.auth.onAuthStateChange === "function") {
    client.auth.onAuthStateChange(function (event, session) {
      if (event === "INITIAL_SESSION" || event === "SIGNED_IN" || event === "SIGNED_OUT") {
        syncCustomerFromAuthSession(session);
      }
    });
  }
}

const DEFAULT_USER_SVG =
  '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';

const DEFAULT_USER_LG_SVG =
  '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';

function updateProfileUi() {
  const user = readCustomer();
  const btnAvatar = document.getElementById("profile-btn-avatar");
  const notifDot = document.getElementById("notif-dot");
  const tabBadge = document.getElementById("offers-tab-badge");
  const bnavBadge = document.getElementById("bnav-offers-badge");
  const unread = getUnreadOffersCount();

  if (btnAvatar) {
    if (user && user.photo) {
      btnAvatar.innerHTML = "";
      const img = document.createElement("img");
      img.src = user.photo;
      img.alt = "";
      btnAvatar.appendChild(img);
    } else {
      btnAvatar.innerHTML = DEFAULT_USER_SVG;
    }
  }

  const showDot = unread > 0 && (!user || user.notifications !== false);
  if (notifDot) notifDot.hidden = !showDot;
  if (tabBadge) {
    tabBadge.textContent = String(unread);
    tabBadge.hidden = unread <= 0;
  }
  if (bnavBadge) {
    bnavBadge.textContent = String(unread);
    bnavBadge.hidden = !showDot;
  }

  const guestView = document.getElementById("profile-guest");
  const memberView = document.getElementById("profile-member");
  if (user) {
    guestView.hidden = true;
    memberView.hidden = false;
    const prev = document.getElementById("profile-avatar-preview");
    const rmBtn = document.getElementById("profile-remove-photo");
    if (user.photo) {
      prev.innerHTML = "";
      const img = document.createElement("img");
      img.src = user.photo;
      img.alt = "";
      prev.appendChild(img);
      rmBtn.hidden = false;
    } else {
      prev.innerHTML = DEFAULT_USER_LG_SVG;
      rmBtn.hidden = true;
    }
    document.getElementById("profile-name-input").value = user.name || "";
    document.getElementById("profile-email-input").value = user.email || "";
    document.getElementById("profile-notif-toggle").checked = user.notifications !== false;
  } else {
    guestView.hidden = false;
    memberView.hidden = true;
  }

  updatePushUi();
  renderOffersList();
}

function switchProfileTab(tabName) {
  document.querySelectorAll(".profile-tab").forEach(function (btn) {
    btn.classList.toggle("is-active", btn.dataset.ptab === tabName);
  });
  document.getElementById("ptab-account").hidden = tabName !== "account";
  document.getElementById("ptab-offers").hidden = tabName !== "offers";
  if (tabName === "offers") updatePushUi();
}

function setBottomNavActive(id) {
  document.querySelectorAll(".bnav-item").forEach(function (el) {
    el.classList.toggle("is-active", el.id === id);
  });
}

function renderOffersList() {
  const list = document.getElementById("offers-list");
  if (!list) return;
  const offers = getOffers();
  const readSet = new Set(readReadOffers());
  list.innerHTML = "";

  if (offers.length === 0) {
    const empty = document.createElement("p");
    empty.className = "offers-empty";
    empty.textContent = I18N[lang].offersEmpty;
    list.appendChild(empty);
    return;
  }

  offers.forEach(function (offer) {
    const isUnread = !readSet.has(offer.id);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "offer-card" + (isUnread ? " is-unread" : "");

    if (offer.image) {
      const img = document.createElement("img");
      img.className = "offer-card__img"; img.loading = "lazy"; img.decoding = "async";
      img.src = offer.image;
      img.alt = "";
      btn.appendChild(img);
    }

    const body = document.createElement("div");
    body.className = "offer-card__body";

    const top = document.createElement("div");
    top.className = "offer-card__top";
    const br = document.createElement("span");
    br.className = "offer-card__brand";
    br.textContent = (offer.brand && (offer.brand[lang] || offer.brand.ar || offer.brand.en)) || "FOOD COURT";
    const tm = document.createElement("span");
    tm.className = "offer-card__time";
    tm.textContent = (offer.time && (offer.time[lang] || offer.time.ar || offer.time.en)) || "";
    top.appendChild(br);
    top.appendChild(tm);

    const title = document.createElement("div");
    title.className = "offer-card__title";
    title.textContent = (offer.title && (offer.title[lang] || offer.title.ar || offer.title.en)) || "";

    const desc = document.createElement("div");
    desc.className = "offer-card__desc";
    desc.textContent = (offer.desc && (offer.desc[lang] || offer.desc.ar || offer.desc.en)) || "";

    body.appendChild(top);
    body.appendChild(title);
    if (desc.textContent) body.appendChild(desc);
    btn.appendChild(body);

    btn.addEventListener("click", function () {
      const next = readReadOffers();
      if (!next.includes(offer.id)) {
        next.push(offer.id);
        writeReadOffers(next);
      }
      closeProfileDrawer();
      if (offer.brandId) navigateToRestaurant(offer.brandId);
    });

    list.appendChild(btn);
  });
}

function openProfileDrawer(startTab) {
  const drawer = document.getElementById("profile-drawer");
  if (!drawer) return;
  updateProfileUi();
  if (startTab === "offers") {
    document.getElementById("profile-guest").hidden = true;
    document.getElementById("profile-member").hidden = false;
    switchProfileTab("offers");
    setBottomNavActive("bnav-offers");
  } else {
    if (readCustomer()) switchProfileTab("account");
    setBottomNavActive("bnav-profile");
  }
  drawer.hidden = false;
  document.body.classList.add("profile-open");
}

function closeProfileDrawer() {
  const drawer = document.getElementById("profile-drawer");
  if (!drawer || drawer.hidden) return;
  drawer.hidden = true;
  document.body.classList.remove("profile-open");
  setBottomNavActive("bnav-home");
}

function compressAvatarFile(file, cb) {
  const reader = new FileReader();
  reader.onload = function () {
    const img = new Image();
    img.onload = function () {
      const size = 240;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      const scale = Math.max(size / img.naturalWidth, size / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.drawImage(img, (size - dw) / 2, (size - dh) / 2, dw, dh);
      cb(canvas.toDataURL("image/jpeg", 0.82));
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

/* ---------- Unified Shopping Cart ---------- */
function readCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function writeCart(cart) {
  try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {}
  updateCartBadges();
  const drawer = document.getElementById("cart-drawer");
  if (drawer && !drawer.hidden) renderCartDrawer();
  const frame = document.getElementById("viewer-frame");
  if (frame && frame.contentWindow) {
    try { frame.contentWindow.postMessage({ type: "fc-cart-sync" }, window.location.origin); } catch (e) {}
  }
}

function showHubToast(msg) {
  const t = document.getElementById("hub-toast");
  if (!t) return;
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(showHubToast._tm);
  showHubToast._tm = setTimeout(function () { t.hidden = true; }, 2200);
}

function updateCartBadges() {
  const count = readCart().reduce(function (s, it) { return s + (Number(it.qty) || 0); }, 0);
  ["cart-badge", "viewer-cart-badge"].forEach(function (id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = String(count);
    el.hidden = count <= 0;
  });
}

function openCartDrawer() {
  const drawer = document.getElementById("cart-drawer");
  if (!drawer) return;
  renderCartDrawer();
  drawer.hidden = false;
  document.body.classList.add("cart-open");
  setBottomNavActive("bnav-cart");
}

function closeCartDrawer() {
  const drawer = document.getElementById("cart-drawer");
  if (!drawer || drawer.hidden) return;
  drawer.hidden = true;
  document.body.classList.remove("cart-open");
  setBottomNavActive("bnav-home");
}

function formatMoney(n) {
  return Math.round(Number(n) || 0) + " " + I18N[lang].currency;
}

function renderCartDrawer() {
  const t = I18N[lang];
  const cart = readCart();
  const body = document.getElementById("cart-body");
  const foot = document.getElementById("cart-footer");
  const sub = document.getElementById("cart-subtitle");
  const clearBtn = document.getElementById("cart-clear-btn");
  const totalEl = document.getElementById("cart-grand-total");

  const totalCount = cart.reduce(function (s, it) { return s + (Number(it.qty) || 0); }, 0);
  const grandTotal = cart.reduce(function (s, it) { return s + (Number(it.price) || 0) * (Number(it.qty) || 0); }, 0);

  if (totalCount === 0) {
    sub.textContent = "";
    clearBtn.hidden = true;
    foot.hidden = true;
    body.innerHTML = "";
    const empty = document.createElement("div");
    empty.className = "cart-empty";
    empty.innerHTML =
      '<div class="cart-empty__icon">' +
      '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>' +
      "</div>";
    const p = document.createElement("p");
    p.textContent = t.emptyCart;
    empty.appendChild(p);
    body.appendChild(empty);
    return;
  }

  sub.textContent = totalCount + " " + (totalCount === 1 ? t.itemWord : t.itemsWord);
  clearBtn.hidden = false;
  foot.hidden = false;
  totalEl.textContent = formatMoney(grandTotal);

  const groups = [];
  const map = {};
  cart.forEach(function (item) {
    const bid = item.brandId || "other";
    if (!map[bid]) {
      const bName = item.brandName && (item.brandName[lang] || item.brandName.ar || item.brandName.en);
      const cfg = findRestaurant(bid);
      map[bid] = { brandId: bid, title: bName || (cfg ? cfg.name[lang] : bid), items: [], subtotal: 0 };
      groups.push(map[bid]);
    }
    map[bid].items.push(item);
    map[bid].subtotal += (Number(item.price) || 0) * (Number(item.qty) || 0);
  });

  body.innerHTML = "";
  groups.forEach(function (g) {
    const card = document.createElement("div");
    card.className = "cart-group";
    const head = document.createElement("div");
    head.className = "cart-group__head";
    const gTitle = document.createElement("span");
    gTitle.textContent = g.title;
    const gSub = document.createElement("span");
    gSub.className = "cart-group__sub";
    gSub.textContent = formatMoney(g.subtotal);
    head.appendChild(gTitle);
    head.appendChild(gSub);
    card.appendChild(head);

    g.items.forEach(function (item) {
      const row = document.createElement("div");
      row.className = "cart-row";
      if (item.image) {
        const img = document.createElement("img");
        img.className = "cart-row__img";
        img.src = item.image;
        img.alt = "";
        row.appendChild(img);
      }
      const info = document.createElement("div");
      info.className = "cart-row__info";
      const nm = document.createElement("p");
      nm.className = "cart-row__name";
      nm.textContent = (item.name && (item.name[lang] || item.name.ar || item.name.en)) || "";
      info.appendChild(nm);

      const meta = document.createElement("div");
      meta.className = "cart-row__meta";
      if (item.variant) {
        const vSpan = document.createElement("span");
        vSpan.className = "cart-row__variant";
        vSpan.textContent = item.variant;
        meta.appendChild(vSpan);
      }
      const pSpan = document.createElement("span");
      pSpan.className = "cart-row__price";
      pSpan.textContent = formatMoney(item.price);
      meta.appendChild(pSpan);
      info.appendChild(meta);
      row.appendChild(info);

      const qtyBox = document.createElement("div");
      qtyBox.className = "cart-qty";
      const minusBtn = document.createElement("button");
      minusBtn.type = "button";
      minusBtn.className = "cart-qty__btn" + (item.qty <= 1 ? " cart-qty__btn--del" : "");
      minusBtn.textContent = item.qty <= 1 ? "×" : "−";
      minusBtn.addEventListener("click", function () {
        const next = readCart();
        const idx = next.findIndex(function (c) { return c.key === item.key; });
        if (idx === -1) return;
        if (next[idx].qty <= 1) next.splice(idx, 1);
        else next[idx].qty -= 1;
        writeCart(next);
      });
      const qtyVal = document.createElement("span");
      qtyVal.className = "cart-qty__val";
      qtyVal.textContent = String(item.qty);
      const plusBtn = document.createElement("button");
      plusBtn.type = "button";
      plusBtn.className = "cart-qty__btn";
      plusBtn.textContent = "+";
      plusBtn.addEventListener("click", function () {
        const next = readCart();
        const idx = next.findIndex(function (c) { return c.key === item.key; });
        if (idx === -1) return;
        next[idx].qty += 1;
        writeCart(next);
      });
      qtyBox.appendChild(minusBtn);
      qtyBox.appendChild(qtyVal);
      qtyBox.appendChild(plusBtn);
      row.appendChild(qtyBox);
      card.appendChild(row);
    });
    body.appendChild(card);
  });
}

function buildOrderSummaryText() {
  const cart = readCart();
  const note = (document.getElementById("cart-note").value || "").trim();
  const lines = [lang === "ar" ? "🍽️ طلب FOOD COURT – ممشى الزمالك" : "🍽️ FOOD COURT – Zamalek Promenade Order", ""];
  const groups = [];
  const map = {};
  let grandTotal = 0;
  cart.forEach(function (item) {
    const bid = item.brandId || "other";
    if (!map[bid]) {
      const bName = item.brandName && (item.brandName[lang] || item.brandName.ar || item.brandName.en);
      map[bid] = { title: bName || bid, items: [], subtotal: 0 };
      groups.push(map[bid]);
    }
    const lineTotal = (Number(item.price) || 0) * (Number(item.qty) || 0);
    map[bid].items.push(item);
    map[bid].subtotal += lineTotal;
    grandTotal += lineTotal;
  });
  groups.forEach(function (g) {
    lines.push("• " + g.title + " (" + formatMoney(g.subtotal) + ")");
    g.items.forEach(function (it) {
      const name = (it.name && (it.name[lang] || it.name.ar || it.name.en)) || "";
      const v = it.variant ? " [" + it.variant + "]" : "";
      lines.push("  - " + it.qty + " × " + name + v + " = " + formatMoney((Number(it.price) || 0) * (Number(it.qty) || 0)));
    });
    lines.push("");
  });
  if (note) lines.push((lang === "ar" ? "📝 ملاحظات: " : "📝 Note: ") + note);
  lines.push((lang === "ar" ? "💰 الإجمالي (شامل 14% ضريبة): " : "💰 Total (incl. 14% VAT): ") + formatMoney(grandTotal));
  return lines.join("\n");
}

function copyOrderSummary() {
  const text = buildOrderSummaryText();
  const t = I18N[lang];
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function () { showHubToast(t.copiedToast); }).catch(function () { fallbackCopy(text, t.copiedToast); });
  } else {
    fallbackCopy(text, t.copiedToast);
  }
}

function fallbackCopy(text, msg) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand("copy"); } catch (e) {}
  ta.remove();
  showHubToast(msg);
}

function attachFallback(img, file) {
  const base = file.replace(/\.[^.]+$/, "");
  const tried = new Set([file.split(".").pop().toLowerCase()]);
  img.addEventListener("error", function onErr() {
    const next = EXTS.find(function (e) { return !tried.has(e); });
    if (!next) { img.removeEventListener("error", onErr); img.alt = ""; return; }
    tried.add(next);
    img.src = base + "." + next;
  });
}

function findRestaurant(id) {
  return CONFIG.restaurants.find(function (r) { return r.id === id; }) || null;
}

function syncIframeLang(r) {
  if (!r) return;
  const frame = document.getElementById("viewer-frame");
  try {
    const doc = frame.contentDocument || (frame.contentWindow && frame.contentWindow.document);
    if (!doc || !doc.documentElement) return;
    const currentFrameLang = (doc.documentElement.lang || "ar").toLowerCase().slice(0, 2);
    if (currentFrameLang !== lang && r.langBtnSelector) {
      const btn = doc.querySelector(r.langBtnSelector);
      if (btn) btn.click();
    }
  } catch (e) {}
}

function buildIcons() {
  const wrap = document.getElementById("cards");
  CONFIG.restaurants.forEach(function (r, i) {
    const a = document.createElement("a");
    a.className = "rest-item";
    a.href = "#" + r.id;
    a.style.setProperty("--i", i);
    a.dataset.id = r.id;
    a.addEventListener("click", function (ev) {
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      ev.preventDefault();
      navigateToRestaurant(r.id);
    });
    const icon = document.createElement("div");
    icon.className = "rest-item__icon";
    icon.style.setProperty("--icon-bg", r.iconBg || "#ffffff");
    const img = document.createElement("img");
    img.className = "rest-item__img";
    img.src = r.image;
    img.width = 160;
    img.height = 160;
    img.decoding = "async";
    img.loading = "eager";
    attachFallback(img, r.image);
    icon.appendChild(img);
    const name = document.createElement("p");
    name.className = "rest-item__name";
    const tag = document.createElement("p");
    tag.className = "rest-item__tag";
    a.appendChild(icon);
    a.appendChild(name);
    a.appendChild(tag);
    wrap.appendChild(a);
  });
}

function buildViewerTabs() {
  const nav = document.getElementById("viewer-tabs");
  CONFIG.restaurants.forEach(function (r) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "viewer__tab";
    btn.dataset.id = r.id;
    btn.addEventListener("click", function () { navigateToRestaurant(r.id, true); });
    nav.appendChild(btn);
  });
}

function updateActiveTab(id) {
  document.querySelectorAll(".viewer__tab").forEach(function (btn) {
    const active = btn.dataset.id === id;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", active ? "true" : "false");
    if (active) btn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  });
}

function openViewer(id) {
  const r = findRestaurant(id);
  if (!r) return;
  const viewer = document.getElementById("menu-viewer");
  const frame = document.getElementById("viewer-frame");
  const loading = document.getElementById("viewer-loading");
  activeRestaurantId = r.id;
  saveLang(lang);
  document.getElementById("viewer-title").textContent = r.name[lang];
  document.title = r.name[lang] + " | FOOD COURT";
  frame.title = r.name[lang];
  updateActiveTab(r.id);
  viewer.hidden = false;
  document.body.classList.add("viewer-open");
  if (frame.dataset.loadedId !== r.id) {
    loading.classList.remove("is-hidden");
    frame.dataset.loadedId = r.id;
    frame.src = r.url;
  } else {
    loading.classList.add("is-hidden");
    syncIframeLang(r);
  }
}

function closeViewer(updateHash) {
  const viewer = document.getElementById("menu-viewer");
  if (viewer.hidden && !activeRestaurantId) return;
  activeRestaurantId = null;
  viewer.hidden = true;
  document.body.classList.remove("viewer-open");
  document.title = I18N[lang].title;
  if (updateHash && window.location.hash && window.location.hash !== "#restaurants") {
    history.pushState("", document.title, window.location.pathname + window.location.search + "#restaurants");
  }
}

function navigateToRestaurant(id, replace) {
  const hash = "#" + id;
  if (window.location.hash !== hash) {
    if (replace && activeRestaurantId) history.replaceState(null, "", hash);
    else history.pushState(null, "", hash);
  }
  openViewer(id);
}

function syncFromHash() {
  const raw = (window.location.hash || "").replace(/^#/, "").trim();
  const r = findRestaurant(raw);
  if (r) openViewer(r.id);
  else closeViewer(false);
}

function applyLang(next) {
  lang = next;
  const t = I18N[lang];
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

  document.querySelectorAll("[data-i18n]").forEach(function (el) { el.textContent = t[el.dataset.i18n]; });
  document.querySelectorAll("[data-i18n-aria]").forEach(function (el) { el.setAttribute("aria-label", t[el.dataset.i18nAria]); });
  document.querySelectorAll("[data-i18n-alt]").forEach(function (el) { el.alt = t[el.dataset.i18nAlt]; });
  document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) { el.placeholder = t[el.dataset.i18nPlaceholder]; });

  CONFIG.restaurants.forEach(function (r) {
    const item = document.querySelector('.rest-item[data-id="' + r.id + '"]');
    if (item) {
      item.querySelector(".rest-item__name").textContent = r.name[lang];
      item.querySelector(".rest-item__tag").textContent = r.tag[lang];
      item.querySelector("img").alt = r.name[lang] + " – " + (lang === "ar" ? "شعار المطعم" : "restaurant logo");
      item.setAttribute("aria-label", r.name[lang] + " – " + r.tag[lang] + " (" + t.opensHere + ")");
    }
    const tab = document.querySelector('.viewer__tab[data-id="' + r.id + '"]');
    if (tab) tab.textContent = r.name[lang];
  });

  const active = findRestaurant(activeRestaurantId);
  if (active) {
    document.getElementById("viewer-title").textContent = active.name[lang];
    document.title = active.name[lang] + " | FOOD COURT";
    syncIframeLang(active);
  } else {
    document.title = t.title;
  }

  const cartDrawer = document.getElementById("cart-drawer");
  if (cartDrawer && !cartDrawer.hidden) renderCartDrawer();
  updatePushUi();
  renderOffersList();
}

function toggleLanguage() {
  const next = lang === "ar" ? "en" : "ar";
  saveLang(next);
  applyLang(next);
}

document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("instagram-footer").href = CONFIG.instagramUrl;
  registerSW();
  buildIcons();
  buildViewerTabs();
  applyLang(readLang());
  updateCartBadges();
  updateProfileUi();
  syncCustomerFromAuth();

  document.getElementById("lang-toggle").addEventListener("click", toggleLanguage);
  document.getElementById("viewer-lang").addEventListener("click", toggleLanguage);
  document.getElementById("viewer-back").addEventListener("click", function () { closeViewer(true); });

  // Bottom navigation bar controls (Option 2)
  document.getElementById("bnav-home").addEventListener("click", function () {
    closeCartDrawer();
    closeProfileDrawer();
    setBottomNavActive("bnav-home");
  });
  document.getElementById("bnav-offers").addEventListener("click", function () {
    closeCartDrawer();
    openProfileDrawer("offers");
  });
  document.getElementById("bnav-cart").addEventListener("click", function () {
    closeProfileDrawer();
    openCartDrawer();
  });
  document.getElementById("bnav-profile").addEventListener("click", function () {
    closeCartDrawer();
    openProfileDrawer("account");
  });

  // Cart drawer controls
  document.getElementById("viewer-cart-btn").addEventListener("click", openCartDrawer);
  document.getElementById("cart-close-btn").addEventListener("click", closeCartDrawer);
  document.getElementById("cart-backdrop").addEventListener("click", closeCartDrawer);
  document.getElementById("cart-copy-btn").addEventListener("click", copyOrderSummary);
  document.getElementById("cart-clear-btn").addEventListener("click", function () {
    writeCart([]);
    showHubToast(I18N[lang].clearedToast);
  });

  // Profile & Offers controls
  document.getElementById("profile-btn").addEventListener("click", function () { openProfileDrawer("account"); });
  document.getElementById("profile-close-btn").addEventListener("click", closeProfileDrawer);
  document.getElementById("profile-backdrop").addEventListener("click", closeProfileDrawer);
  document.getElementById("enable-push-btn").addEventListener("click", requestPushPermission);

  document.getElementById("google-login-btn").addEventListener("click", async function () {
    const client = window.supabaseClient;
    if (!client || !client.auth || typeof client.auth.signInWithOAuth !== "function") {
      showHubToast(lang === "ar" ? "تعذر الاتصال بخدمة الدخول" : "Auth service unavailable");
      return;
    }
    try {
      const { error } = await client.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: window.location.origin + window.location.pathname }
      });
      if (error) showHubToast(error.message || (lang === "ar" ? "فشل تسجيل الدخول" : "Sign-in failed"));
    } catch (error) {
      showHubToast(error.message || (lang === "ar" ? "فشل تسجيل الدخول" : "Sign-in failed"));
    }
  });

  document.getElementById("guest-offers-btn").addEventListener("click", function () {
    document.getElementById("profile-guest").hidden = true;
    document.getElementById("profile-member").hidden = false;
    switchProfileTab("offers");
  });

  document.querySelectorAll(".profile-tab").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (btn.dataset.ptab === "account" && !readCustomer()) {
        document.getElementById("profile-guest").hidden = false;
        document.getElementById("profile-member").hidden = true;
        return;
      }
      switchProfileTab(btn.dataset.ptab);
    });
  });

  document.getElementById("profile-photo-input").addEventListener("change", function (ev) {
    const f = ev.target.files && ev.target.files[0];
    if (!f) return;
    const user = readCustomer();
    if (!user) {
      ev.target.value = "";
      return;
    }
    compressAvatarFile(f, function (dataUrl) {
      user.photo = dataUrl;
      writeCustomer(user);
    });
    ev.target.value = "";
  });

  document.getElementById("profile-remove-photo").addEventListener("click", function () {
    const user = readCustomer();
    if (!user) return;
    user.photo = null;
    writeCustomer(user);
  });

  document.getElementById("profile-save-btn").addEventListener("click", function () {
    const user = readCustomer();
    if (!user) return;
    user.name = (document.getElementById("profile-name-input").value || "").trim();
    user.notifications = document.getElementById("profile-notif-toggle").checked;
    writeCustomer(user);
    if (user.notifications && "Notification" in window && Notification.permission === "default") {
      requestPushPermission();
    }
    showHubToast(I18N[lang].savedProfileToast);
  });

  document.getElementById("profile-logout-btn").addEventListener("click", async function () {
    const client = window.supabaseClient;
    if (!client || !client.auth || typeof client.auth.signOut !== "function") {
      writeCustomer(null);
      showHubToast(I18N[lang].logoutToast);
      return;
    }
    try {
      const { error } = await client.auth.signOut();
      if (error) {
        showHubToast(error.message || (lang === "ar" ? "تعذر تسجيل الخروج" : "Sign-out failed"));
        return;
      }
      writeCustomer(null);
      showHubToast(I18N[lang].logoutToast);
    } catch (error) {
      showHubToast(error.message || (lang === "ar" ? "تعذر تسجيل الخروج" : "Sign-out failed"));
    }
  });

  document.getElementById("offers-read-all").addEventListener("click", function () {
    writeReadOffers(getOffers().map(function (o) { return o.id; }));
  });

  const frame = document.getElementById("viewer-frame");
  const loading = document.getElementById("viewer-loading");
  frame.addEventListener("load", function () {
    loading.classList.add("is-hidden");
    const active = findRestaurant(activeRestaurantId);
    if (active) syncIframeLang(active);
  });

  window.addEventListener("message", function (ev) {
    if (ev.origin !== window.location.origin) return;
    if (!ev.data || typeof ev.data !== "object") return;
    if (ev.data.type === "fc-cart-updated") {
      updateCartBadges();
      const drawer = document.getElementById("cart-drawer");
      if (drawer && !drawer.hidden) renderCartDrawer();
    } else if (ev.data.type === "fc-open-cart") {
      openCartDrawer();
    }
  });

  // Keep the cart and profile in sync with other same-origin tabs.
  window.addEventListener("storage", function (ev) {
    if (ev.key === CART_KEY) {
      updateCartBadges();
      const drawer = document.getElementById("cart-drawer");
      if (drawer && !drawer.hidden) renderCartDrawer();
    } else if (ev.key === CUSTOMER_KEY || ev.key === READ_OFFERS_KEY) {
      updateProfileUi();
    }
  });

  window.addEventListener("hashchange", syncFromHash);
  window.addEventListener("popstate", syncFromHash);
  document.addEventListener("keydown", function (ev) {
    if (ev.key !== "Escape") return;
    const pDrawer = document.getElementById("profile-drawer");
    if (pDrawer && !pDrawer.hidden) { closeProfileDrawer(); return; }
    const cDrawer = document.getElementById("cart-drawer");
    if (cDrawer && !cDrawer.hidden) { closeCartDrawer(); return; }
    if (activeRestaurantId) closeViewer(true);
  });

  syncOffersFromSupabase(true);
  setInterval(function () { if (document.visibilityState === "visible") syncOffersFromSupabase(false); }, 60000);

  /* === Floating Scroll Dock + Hide Duplicate Lang Button === */
  (function initViewerDock() {
    const viewerEl = document.getElementById("menu-viewer");
    const dockEl = document.getElementById("viewer-dock");
    const dockToggle = document.getElementById("viewer-dock-toggle");
    const dockLogo = document.getElementById("viewer-dock-logo");
    const dockMenu = document.getElementById("viewer-dock-menu");
    const dockCart = document.getElementById("viewer-dock-cart");
    const dockCartBadge = document.getElementById("viewer-dock-cart-badge");
    const topCartBadge = document.getElementById("viewer-cart-badge");
    const vFrame = document.getElementById("viewer-frame");
    if (!viewerEl || !dockEl || !dockToggle || !dockMenu || !vFrame) return;

    function setDockOpen(open) {
      dockMenu.hidden = !open;
      dockToggle.setAttribute("aria-expanded", open ? "true" : "false");
    }

    function syncDockLogos() {
      const list = (typeof CONFIG !== "undefined" && Array.isArray(CONFIG.restaurants)) ? CONFIG.restaurants : [];
      const cur = findRestaurant(activeRestaurantId);
      if (cur && dockLogo) {
        dockLogo.src = cur.image;
        dockLogo.alt = (cur.name && cur.name[lang]) || "";
      }
      dockMenu.innerHTML = "";
      list.forEach(function (r) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "viewer-dock__item" + (r.id === activeRestaurantId ? " is-active" : "");
        b.title = (r.name && r.name[lang]) || r.id;
        b.setAttribute("aria-label", b.title);
        const im = document.createElement("img");
        im.src = r.image;
        im.alt = b.title;
        b.appendChild(im);
        b.addEventListener("click", function () {
          setDockOpen(false);
          if (r.id !== activeRestaurantId) openViewer(r.id);
        });
        dockMenu.appendChild(b);
      });
      const homeBtn = document.createElement("button");
      homeBtn.type = "button";
      homeBtn.className = "viewer-dock__home";
      homeBtn.title = lang === "ar" ? "كل المطاعم" : "All restaurants";
      homeBtn.setAttribute("aria-label", homeBtn.title);
      homeBtn.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>';
      homeBtn.addEventListener("click", function () {
        setDockOpen(false);
        viewerEl.classList.remove("is-scrolled");
        closeViewer(true);
      });
      dockMenu.appendChild(homeBtn);
    }

    function syncDockCartBadge() {
      if (!topCartBadge || !dockCartBadge) return;
      dockCartBadge.textContent = topCartBadge.textContent;
      dockCartBadge.hidden = topCartBadge.hidden;
      viewerEl.classList.toggle("has-cart", !topCartBadge.hidden);
    }

    if (topCartBadge && dockCartBadge) {
      new MutationObserver(syncDockCartBadge).observe(topCartBadge, {
        childList: true, characterData: true, attributes: true, subtree: true
      });
      syncDockCartBadge();
    }

    dockToggle.addEventListener("click", function () {
      setDockOpen(dockMenu.hidden);
    });
    if (dockCart) {
      dockCart.addEventListener("click", function () {
        openCartDrawer();
      });
    }

    vFrame.addEventListener("load", function () {
      viewerEl.classList.remove("is-scrolled");
      setDockOpen(false);
      try { syncDockLogos(); } catch (_e) {}
      try {
        const win = vFrame.contentWindow;
        const doc = vFrame.contentDocument;
        if (!win || !doc) return;

        // Hide duplicate language toggle inside iframe (top bar already has EN/ع)
        const innerLang = doc.getElementById("langBtn");
        if (innerLang) innerLang.style.display = "none";

        let ticking = false;
        const onScroll = function () {
          if (ticking) return;
          ticking = true;
          win.requestAnimationFrame(function () {
            const y = win.scrollY || win.pageYOffset || (doc.documentElement && doc.documentElement.scrollTop) || (doc.body && doc.body.scrollTop) || 0;
            if (y > 90) {
              viewerEl.classList.add("is-scrolled");
            } else if (y < 45) {
              viewerEl.classList.remove("is-scrolled");
              setDockOpen(false);
            }
            ticking = false;
          });
        };
        win.addEventListener("scroll", onScroll, { passive: true });
      } catch (_e) {}
    });

    // Reset scrolled state whenever viewer is hidden
    new MutationObserver(function () {
      if (viewerEl.hidden) {
        viewerEl.classList.remove("is-scrolled");
        setDockOpen(false);
      } else {
        syncDockLogos();
      }
    }).observe(viewerEl, { attributes: true, attributeFilter: ["hidden"] });
  })();

  syncFromHash();
});
