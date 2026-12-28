(function () {
  "use strict";
  let deferredPrompt = null;

  function isStandalone() {
    return (
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true
    );
  }

  function isIos() {
    return /iphone|ipad|ipod/i.test(window.navigator.userAgent || "") && !window.MSStream;
  }

  function showToast(msg) {
    const t = document.getElementById("hub-toast");
    if (!t) return;
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(t._pwaTm);
    t._pwaTm = setTimeout(function () { t.hidden = true; }, 4500);
  }

  function getBtn() {
    return document.getElementById("install-app-btn");
  }

  function updateVisibility() {
    const btn = getBtn();
    if (!btn) return;
    if (isStandalone()) {
      btn.hidden = true;
      return;
    }
    if (deferredPrompt || isIos()) {
      btn.hidden = false;
    } else {
      btn.hidden = true;
    }
  }

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferredPrompt = e;
    updateVisibility();
  });

  window.addEventListener("appinstalled", function () {
    deferredPrompt = null;
    updateVisibility();
    showToast("تم تثبيت التطبيق على جهازك ✓");
  });

  document.addEventListener("DOMContentLoaded", function () {
    const btn = getBtn();
    if (!btn) return;
    btn.addEventListener("click", function () {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then(function () {
          deferredPrompt = null;
          updateVisibility();
        }).catch(function () {});
        return;
      }
      if (isIos()) {
        const isEn = document.documentElement.lang === "en";
        showToast(
          isEn
            ? "Tap Share in Safari, then 'Add to Home Screen'"
            : "من Safari اضغط زر المشاركة ثم «إضافة إلى الشاشة الرئيسية»"
        );
      }
    });
    updateVisibility();
  });
})();
