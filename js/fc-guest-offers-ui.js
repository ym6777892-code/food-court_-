(function () {
  const SUPABASE_URL = "https://armxlfhlyrwfloyesdoi.supabase.co";
  const DEMO_CLEAN_KEY = "fc_demo_cleaned_v1";

  function cleanDemoStorage() {
    try {
      if (localStorage.getItem(DEMO_CLEAN_KEY)) return;
      ["fc_demo_offers", "fc_mock_offers", "food_court_demo_images", "fc_test_offers"].forEach(function (k) {
        localStorage.removeItem(k);
      });
      localStorage.setItem(DEMO_CLEAN_KEY, "1");
    } catch (_e) {}
  }

  function removeDemoNodes() {
    document.querySelectorAll("[data-demo-offer], [data-test-image], .demo-offer, .mock-offer").forEach(function (el) {
      el.remove();
    });
  }

  function ensureBottomBarFixed() {
    document.body.classList.add("fc-has-bottom-bar");
    const bar = document.querySelector(".fc-sticky-bottom-bar, .bottom-nav, .bottom-bar, [data-bottom-bar], nav.bottom");
    if (bar) {
      bar.classList.add("fc-sticky-bottom-bar");
      bar.style.position = "fixed";
      bar.style.bottom = "0";
      bar.style.left = "0";
      bar.style.right = "0";
      bar.style.zIndex = "9990";
    }
  }

  function requestNotificationsIfNeeded() {
    if (!("Notification" in window)) return Promise.resolve("unsupported");
    if (Notification.permission === "granted" || Notification.permission === "denied") {
      return Promise.resolve(Notification.permission);
    }
    return Notification.requestPermission().catch(function () { return "denied"; });
  }

  function startGoogleLogin() {
    const redirectTo = encodeURIComponent(window.location.origin + window.location.pathname);
    const authUrl = SUPABASE_URL + "/auth/v1/authorize?provider=google&redirect_to=" + redirectTo;
    try {
      sessionStorage.setItem("fc_pending_notif_after_google", "1");
    } catch (_e) {}
    window.location.href = authUrl;
  }

  function isLoggedIn() {
    try {
      const hash = window.location.hash || "";
      if (hash.includes("access_token=")) return true;
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i) || "";
        if (key.includes("auth-token") || key.includes("supabase")) {
          const val = localStorage.getItem(key) || "";
          if (val.includes("access_token")) return true;
        }
      }
    } catch (_e) {}
    return false;
  }

  function mountFloatingLoginPill() {
    if (document.getElementById("fcOfferLoginPill")) return;
    const loginBtn = document.querySelector("[data-google-login], #googleLoginBtn, .google-login-btn");
    const pill = document.createElement("button");
    pill.id = "fcOfferLoginPill";
    pill.type = "button";
    pill.className = "fc-offer-login-pill";
    pill.textContent = "سجّل الدخول للحصول على العروض";

    if (loginBtn && loginBtn.getBoundingClientRect) {
      const rect = loginBtn.getBoundingClientRect();
      if (rect.width > 0) {
        pill.style.bottom = Math.max(76, window.innerHeight - rect.top + 10) + "px";
      }
    }

    pill.addEventListener("click", function () {
      if (loginBtn && typeof loginBtn.click === "function") {
        loginBtn.click();
      } else {
        startGoogleLogin();
      }
    });

    document.body.appendChild(pill);
    pill.hidden = isLoggedIn();
  }

  function handlePostGoogleReturn() {
    const logged = isLoggedIn();
    const pill = document.getElementById("fcOfferLoginPill");
    if (pill) pill.hidden = logged;

    let shouldAsk = false;
    try {
      shouldAsk = sessionStorage.getItem("fc_pending_notif_after_google") === "1";
      if (logged && shouldAsk) sessionStorage.removeItem("fc_pending_notif_after_google");
    } catch (_e) {}

    if (logged && (shouldAsk || ("Notification" in window && Notification.permission === "default"))) {
      requestNotificationsIfNeeded();
    }
  }

  function boot() {
    cleanDemoStorage();
    removeDemoNodes();
    ensureBottomBarFixed();
    mountFloatingLoginPill();
    handlePostGoogleReturn();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
  window.addEventListener("hashchange", handlePostGoogleReturn);
  const observer = new MutationObserver(function () {
    ensureBottomBarFixed();
    removeDemoNodes();
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
})();
;(function(){ try { ['fc_demo_offers','fc_mock_offers','food_court_demo_images','fc_test_offers'].forEach(k => localStorage.removeItem(k)); } catch(e){} })();
