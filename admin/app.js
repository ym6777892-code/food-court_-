(function () {
  const OVERRIDE_KEY = "foodcourt-menus-override";
  const BRAND_ORDER = ["go-crispy", "e3genha", "5-burger", "batatsaya", "mabhara"];

  let state = null;
  let activeBrand = BRAND_ORDER[0];
  let searchTerm = "";
  let dirty = false;

  const statusText = document.getElementById("statusText");
  const brandTabs = document.getElementById("brandTabs");
  const editorRoot = document.getElementById("editorRoot");
  const searchInput = document.getElementById("searchInput");
  const odooEndpoint = document.getElementById("odooEndpoint");
  const odooEnabled = document.getElementById("odooEnabled");
  const toastEl = document.getElementById("toast");
  const addItemToggle = document.getElementById("addItemToggle");
  const addItemForm = document.getElementById("addItemForm");
  const addItemBrandName = document.getElementById("addItemBrandName");
  const newItemSection = document.getElementById("newItemSection");
  const newSectionFields = document.getElementById("newSectionFields");
  const newSectionNameAr = document.getElementById("newSectionNameAr");
  const newSectionNameEn = document.getElementById("newSectionNameEn");
  const newItemSizeM = document.getElementById("newItemSizeM");
  const newItemSizeL = document.getElementById("newItemSizeL");
  const newItemPriceM = document.getElementById("newItemPriceM");
  const newItemPriceL = document.getElementById("newItemPriceL");

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { toastEl.hidden = true; }, 2600);
  }

  function setStatus(text, cls) {
    statusText.textContent = text;
    statusText.className = "status-pill" + (cls ? " " + cls : "");
  }

  function markDirty() {
    dirty = true;
    setStatus("لديك تعديلات غير محفوظة — اضغط «حفظ التعديلات»", "is-dirty");
  }

  function syncAddItemSections() {
    if (!newItemSection || !state || !state.brands[activeBrand]) return;
    addItemBrandName.textContent = state.brands[activeBrand].brand.ar;
    const selected = newItemSection.value;
    newItemSection.innerHTML = "";
    const prompt = document.createElement("option");
    prompt.value = "";
    prompt.textContent = "اختر القسم";
    newItemSection.appendChild(prompt);
    state.brands[activeBrand].sections.forEach(function (section) {
      const option = document.createElement("option");
      option.value = section.id;
      option.textContent = section.title.ar;
      newItemSection.appendChild(option);
    });
    const createOption = document.createElement("option");
    createOption.value = "__new__";
    createOption.textContent = "+ إنشاء قسم جديد";
    newItemSection.appendChild(createOption);
    if (Array.from(newItemSection.options).some(function (option) { return option.value === selected; })) {
      newItemSection.value = selected;
    }
    syncNewSectionFields();
  }

  function syncNewSectionFields() {
    if (!newItemSection || !newSectionFields) return;
    const creating = newItemSection.value === "__new__";
    newSectionFields.hidden = !creating;
    newSectionNameAr.required = creating;
  }

  function syncSizePriceInput(checkbox, input) {
    input.disabled = !checkbox.checked;
    input.required = checkbox.checked;
    if (!checkbox.checked) input.value = "";
  }

  function setAddItemPanelOpen(open) {
    if (!addItemForm || !addItemToggle) return;
    addItemForm.hidden = !open;
    addItemToggle.setAttribute("aria-expanded", open ? "true" : "false");
    addItemToggle.textContent = open ? "إغلاق إضافة صنف" : "إضافة صنف +";
    if (open) {
      syncAddItemSections();
      document.getElementById("newItemNameAr").focus();
    }
  }

  /* ========================================================
     Built-in HTML5 Canvas Image Cropper (Zero External Libs)
     Drag to pan (mouse + touch), zoom 1x–3x, rotate 90°,
     aspect ratio 4:3 or 1:1, compressed JPEG max 600px @ 0.82
     ======================================================== */
  const cropModal = document.getElementById("cropModal");
  const cropCanvas = document.getElementById("cropCanvas");
  const cropStage = document.getElementById("cropStage");
  const cropZoom = document.getElementById("cropZoom");
  const cropZoomVal = document.getElementById("cropZoomVal");
  const cropCtx = cropCanvas.getContext("2d");

  const cropState = {
    img: null,
    ratio: "4:3",
    zoom: 1,
    rot: 0, // 0, 90, 180, 270
    ox: 0,
    oy: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    onApply: null
  };

  function getCanvasDims() {
    return cropState.ratio === "1:1" ? { w: 360, h: 360 } : { w: 400, h: 300 };
  }

  function getBaseScale(img, w, h, rot) {
    const swapped = rot % 180 !== 0;
    const iw = swapped ? img.naturalHeight : img.naturalWidth;
    const ih = swapped ? img.naturalWidth : img.naturalHeight;
    return Math.max(w / iw, h / ih);
  }

  function drawCropCanvas() {
    const img = cropState.img;
    if (!img) return;
    const dims = getCanvasDims();
    if (cropCanvas.width !== dims.w || cropCanvas.height !== dims.h) {
      cropCanvas.width = dims.w;
      cropCanvas.height = dims.h;
    }
    const w = dims.w;
    const h = dims.h;
    cropCtx.clearRect(0, 0, w, h);
    cropCtx.fillStyle = "#1b1917";
    cropCtx.fillRect(0, 0, w, h);

    const baseScale = getBaseScale(img, w, h, cropState.rot);
    const scale = baseScale * cropState.zoom;

    cropCtx.save();
    cropCtx.translate(w / 2 + cropState.ox, h / 2 + cropState.oy);
    cropCtx.rotate((cropState.rot * Math.PI) / 180);
    cropCtx.scale(scale, scale);
    cropCtx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
    cropCtx.restore();
  }

  function syncRatioButtons() {
    document.querySelectorAll(".ratio-btn").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.dataset.ratio === cropState.ratio);
    });
  }

  function resetCropTransform() {
    cropState.zoom = 1;
    cropState.rot = 0;
    cropState.ox = 0;
    cropState.oy = 0;
    cropZoom.value = "1";
    cropZoomVal.textContent = "1.0×";
    drawCropCanvas();
  }

  function openCropper(src, onApply) {
    const img = new Image();
    if (/^https?:/i.test(src)) {
      img.crossOrigin = "anonymous";
    }
    img.onload = function () {
      cropState.img = img;
      cropState.ratio = "4:3";
      cropState.onApply = onApply;
      syncRatioButtons();
      resetCropTransform();
      cropModal.hidden = false;
      document.body.classList.add("crop-open");
    };
    img.onerror = function () {
      toast("تعذر فتح الصورة للتعديل — جرّب رفع الصورة من الجهاز");
    };
    img.src = src;
  }

  function closeCropper() {
    cropModal.hidden = true;
    document.body.classList.remove("crop-open");
    cropState.img = null;
    cropState.onApply = null;
  }

  function applyCrop() {
    if (!cropState.img || !cropState.onApply) return;
    const dims = getCanvasDims();
    const outW = 600;
    const outH = cropState.ratio === "1:1" ? 600 : 450;
    const factor = outW / dims.w;

    const out = document.createElement("canvas");
    out.width = outW;
    out.height = outH;
    const octx = out.getContext("2d");
    octx.fillStyle = "#ffffff";
    octx.fillRect(0, 0, outW, outH);

    const baseScale = getBaseScale(cropState.img, dims.w, dims.h, cropState.rot);
    const scale = baseScale * cropState.zoom * factor;

    octx.save();
    octx.translate(outW / 2 + cropState.ox * factor, outH / 2 + cropState.oy * factor);
    octx.rotate((cropState.rot * Math.PI) / 180);
    octx.scale(scale, scale);
    octx.drawImage(cropState.img, -cropState.img.naturalWidth / 2, -cropState.img.naturalHeight / 2);
    octx.restore();

    let dataUrl;
    try {
      dataUrl = out.toDataURL("image/webp", 0.78); if (!dataUrl || dataUrl.indexOf("data:image/webp") !== 0) dataUrl = out.toDataURL("image/jpeg", 0.75);
    } catch (e) {
      toast("تعذر تصدير هذه الصورة بسبب حماية الرابط — ارفعها من الجهاز");
      return;
    }

    const cb = cropState.onApply;
    closeCropper();
    cb(dataUrl);
  }

  // Pointer drag-to-pan (mouse + touch)
  cropStage.addEventListener("pointerdown", function (ev) {
    if (!cropState.img) return;
    cropState.dragging = true;
    cropState.lastX = ev.clientX;
    cropState.lastY = ev.clientY;
    try { cropStage.setPointerCapture(ev.pointerId); } catch (e) {}
  });
  cropStage.addEventListener("pointermove", function (ev) {
    if (!cropState.dragging || !cropState.img) return;
    const rect = cropCanvas.getBoundingClientRect();
    const scaleX = rect.width ? cropCanvas.width / rect.width : 1;
    const scaleY = rect.height ? cropCanvas.height / rect.height : 1;
    cropState.ox += (ev.clientX - cropState.lastX) * scaleX;
    cropState.oy += (ev.clientY - cropState.lastY) * scaleY;
    cropState.lastX = ev.clientX;
    cropState.lastY = ev.clientY;
    drawCropCanvas();
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach(function (evName) {
    cropStage.addEventListener(evName, function () { cropState.dragging = false; });
  });

  cropZoom.addEventListener("input", function () {
    cropState.zoom = Number(cropZoom.value) || 1;
    cropZoomVal.textContent = cropState.zoom.toFixed(1) + "×";
    drawCropCanvas();
  });

  document.querySelectorAll(".ratio-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      cropState.ratio = btn.dataset.ratio;
      syncRatioButtons();
      cropState.ox = 0;
      cropState.oy = 0;
      drawCropCanvas();
    });
  });

  document.getElementById("cropRotateBtn").addEventListener("click", function () {
    cropState.rot = (cropState.rot + 90) % 360;
    cropState.ox = 0;
    cropState.oy = 0;
    drawCropCanvas();
  });
  document.getElementById("cropResetBtn").addEventListener("click", resetCropTransform);
  document.getElementById("cropCloseBtn").addEventListener("click", closeCropper);
  document.getElementById("cropCancelBtn").addEventListener("click", closeCropper);
  document.getElementById("cropBackdrop").addEventListener("click", closeCropper);
  document.getElementById("cropApplyBtn").addEventListener("click", applyCrop);
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape" && !cropModal.hidden) closeCropper();
  });

  function renderTabs() {
    brandTabs.innerHTML = "";
    BRAND_ORDER.forEach(function (bid) {
      const b = state.brands[bid];
      if (!b) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "brand-tab" + (bid === activeBrand ? " is-active" : "");
      btn.textContent = b.brand.ar;
      btn.addEventListener("click", function () {
        activeBrand = bid;
        renderTabs();
        renderEditor();
      });
      brandTabs.appendChild(btn);
    });
    syncAddItemSections();
  }

  function renderEditor() {
    const brand = state.brands[activeBrand];
    if (!brand) return;
    const q = searchTerm.trim().toLowerCase();
    editorRoot.innerHTML = "";

    brand.sections.forEach(function (sec) {
      sec.items = Array.isArray(sec.items) ? sec.items : [];
      const matched = sec.items.filter(function (it) {
        if (!q) return true;
        return (it.name.ar || "").toLowerCase().includes(q) ||
          (it.name.en || "").toLowerCase().includes(q) ||
          ((it.desc && it.desc.ar) || "").toLowerCase().includes(q);
      });
      if (matched.length === 0) return;

      const card = document.createElement("details");
      card.className = "sec-card";
      if (q) card.open = true;

      const head = document.createElement("summary");
      head.className = "sec-card__head sec-card__summary";
      const sectionTitle = document.createElement("h2");
      sectionTitle.textContent = sec.title.ar || sec.id;
      const sectionCount = document.createElement("span");
      sectionCount.className = "sec-card__count";
      sectionCount.textContent = matched.length + " صنف";
      head.appendChild(sectionTitle);
      head.appendChild(sectionCount);
      card.appendChild(head);

      matched.forEach(function (item) {
        item.desc = item.desc || { ar: "", en: "" };

        const wrapper = document.createElement("div");
        wrapper.className = "edit-wrap" + (item.available === false ? " is-soldout" : "");

        const row = document.createElement("div");
        row.className = "edit-row";

        // Info column
        const info = document.createElement("div");
        info.className = "edit-info";

        const names = document.createElement("div");
        names.className = "edit-names";
        let thumbEl = null;
        if (item.image) {
          thumbEl = document.createElement("img");
          thumbEl.src = item.image;
          thumbEl.alt = "";
          thumbEl.className = "admin-thumb";
          names.appendChild(thumbEl);
        }
        const strong = document.createElement("strong");
        strong.textContent = item.name.ar;
        const sub = document.createElement("span");
        sub.textContent = item.name.en || "";
        names.appendChild(strong);
        names.appendChild(sub);
        info.appendChild(names);

        const meta = document.createElement("div");
        meta.className = "edit-meta";

        // Availability toggle
        const availBtn = document.createElement("button");
        availBtn.type = "button";
        const isOn = item.available !== false;
        availBtn.className = "avail-btn " + (isOn ? "is-on" : "is-off");
        availBtn.textContent = isOn ? "متاح" : "نفذت الكمية";
        availBtn.addEventListener("click", function () {
          item.available = item.available === false ? true : false;
          markDirty();
          renderEditor();
        });
        meta.appendChild(availBtn);

        // Badge selector
        const sel = document.createElement("select");
        sel.className = "mini-select";
        [
          ["", "بدون شارة"],
          ["bestseller", "الأكثر طلباً"],
          ["chef", "ترشيح الشيف"],
          ["recommend", "ترشيحنا"],
          ["new", "جديد"]
        ].forEach(function (opt) {
          const o = document.createElement("option");
          o.value = opt[0];
          o.textContent = opt[1];
          if ((item.badge || "") === opt[0]) o.selected = true;
          sel.appendChild(o);
        });
        sel.addEventListener("change", function () {
          if (sel.value) item.badge = sel.value;
          else delete item.badge;
          markDirty();
        });
        meta.appendChild(sel);

        // Collapsible Ingredients & Image button
        const detailsBtn = document.createElement("button");
        detailsBtn.type = "button";
        detailsBtn.className = "details-btn";
        detailsBtn.textContent = item.image ? "المكونات والصورة ✓" : "المكونات والصورة";
        meta.appendChild(detailsBtn);

        // Odoo ID placeholder input
        const odooIn = document.createElement("input");
        odooIn.type = "text";
        odooIn.className = "odoo-input";
        odooIn.dir = "ltr";
        odooIn.placeholder = "Odoo ID";
        odooIn.value = item.odoo_id || "";
        odooIn.addEventListener("input", function () {
          item.odoo_id = odooIn.value.trim() || null;
          markDirty();
        });
        meta.appendChild(odooIn);

        info.appendChild(meta);
        row.appendChild(info);

        // Prices column
        const pricesDiv = document.createElement("div");
        pricesDiv.className = "edit-prices";
        if (Array.isArray(item.price_options)) {
          item.price_options.forEach(function (option, pi) {
            const pf = document.createElement("label");
            pf.className = "price-field";
            const lbl = document.createElement("small");
            lbl.textContent = option.size || "سعر " + (pi + 1);
            const inp = document.createElement("input");
            inp.type = "number";
            inp.min = "0";
            inp.step = "1";
            inp.className = "price-input";
            inp.value = option.price;
            inp.addEventListener("input", function () {
              const num = Number(inp.value);
              if (!isNaN(num)) {
                option.price = num;
                markDirty();
              }
            });
            pf.appendChild(lbl);
            pf.appendChild(inp);
            pricesDiv.appendChild(pf);
          });
        } else if (Array.isArray(item.prices)) {
          item.prices.forEach(function (p, pi) {
            const pf = document.createElement("label");
            pf.className = "price-field";
            const lbl = document.createElement("small");
            lbl.textContent = (sec.cols && sec.cols[pi] ? sec.cols[pi].ar : "سعر " + (pi + 1));
            const inp = document.createElement("input");
            inp.type = "number";
            inp.min = "0";
            inp.step = "1";
            inp.className = "price-input";
            inp.value = p;
            inp.addEventListener("input", function () {
              const num = Number(inp.value);
              if (!isNaN(num)) {
                item.prices[pi] = num;
                markDirty();
              }
            });
            pf.appendChild(lbl);
            pf.appendChild(inp);
            pricesDiv.appendChild(pf);
          });
        } else {
          const pf = document.createElement("label");
          pf.className = "price-field";
          const lbl = document.createElement("small");
          lbl.textContent = "ج.م";
          const inp = document.createElement("input");
          inp.type = "number";
          inp.min = "0";
          inp.step = "1";
          inp.className = "price-input";
          inp.value = item.price;
          inp.addEventListener("input", function () {
            const num = Number(inp.value);
            if (!isNaN(num)) {
              item.price = num;
              markDirty();
            }
          });
          pf.appendChild(lbl);
          pf.appendChild(inp);
          pricesDiv.appendChild(pf);
        }

        row.appendChild(pricesDiv);
        wrapper.appendChild(row);

        // Expandable Drawer: Ingredients (AR/EN) + Product Image
        const drawer = document.createElement("div");
        drawer.className = "edit-drawer";
        drawer.hidden = true;

        const descArLabel = document.createElement("label");
        descArLabel.className = "drawer-field";
        descArLabel.innerHTML = "<span>المكونات / الوصف (عربي)</span>";
        const descAr = document.createElement("textarea");
        descAr.rows = 2;
        descAr.placeholder = "مثال: 4 ستربس، بيف بيكون، شيدر، صوص رانش...";
        descAr.value = item.desc.ar || "";
        descAr.addEventListener("input", function () {
          item.desc.ar = descAr.value;
          markDirty();
        });
        descArLabel.appendChild(descAr);

        const descEnLabel = document.createElement("label");
        descEnLabel.className = "drawer-field";
        descEnLabel.innerHTML = "<span>المكونات / الوصف (إنجليزي)</span>";
        const descEn = document.createElement("textarea");
        descEn.rows = 2;
        descEn.dir = "ltr";
        descEn.placeholder = "e.g. 4 strips, beef bacon, cheddar, ranch...";
        descEn.value = item.desc.en || "";
        descEn.addEventListener("input", function () {
          item.desc.en = descEn.value;
          markDirty();
        });
        descEnLabel.appendChild(descEn);

        const imgBox = document.createElement("div");
        imgBox.className = "drawer-img-box";

        const imgPreview = document.createElement("img");
        imgPreview.className = "drawer-preview";
        imgPreview.alt = "";
        if (item.image) {
          imgPreview.src = item.image;
        } else {
          imgPreview.hidden = true;
        }

        const imgControls = document.createElement("div");
        imgControls.className = "drawer-img-controls";

        const urlLabel = document.createElement("label");
        urlLabel.className = "drawer-field";
        urlLabel.innerHTML = "<span>رابط صورة المنتج (أو ارفع صورة وقصّها)</span>";
        const urlIn = document.createElement("input");
        urlIn.type = "text";
        urlIn.dir = "ltr";
        urlIn.placeholder = "https://... أو مسار الصورة";
        urlIn.value = item.image && !item.image.startsWith("data:") ? item.image : "";

        const cropEditBtn = document.createElement("button");
        cropEditBtn.type = "button";
        cropEditBtn.className = "crop-edit-btn";
        cropEditBtn.textContent = "قص وتعديل";
        cropEditBtn.hidden = !item.image;

        function applyImageToItem(newImg, keepUrl) {
          item.image = newImg || null;
          if (item.image) {
            imgPreview.src = item.image;
            imgPreview.hidden = false;
            cropEditBtn.hidden = false;
            detailsBtn.textContent = "المكونات والصورة ✓";
            if (!keepUrl) urlIn.value = "";
            if (!thumbEl) {
              thumbEl = document.createElement("img");
              thumbEl.alt = "";
              thumbEl.className = "admin-thumb";
              names.insertBefore(thumbEl, names.firstChild);
            }
            thumbEl.src = item.image;
          } else {
            imgPreview.hidden = true;
            imgPreview.removeAttribute("src");
            cropEditBtn.hidden = true;
            detailsBtn.textContent = "المكونات والصورة";
            if (thumbEl) {
              thumbEl.remove();
              thumbEl = null;
            }
          }
          markDirty();
        }

        urlIn.addEventListener("input", function () {
          applyImageToItem(urlIn.value.trim() || null, true);
        });
        urlLabel.appendChild(urlIn);

        const fileRow = document.createElement("div");
        fileRow.className = "file-row";

        const fileLabel = document.createElement("label");
        fileLabel.className = "file-btn";
        fileLabel.textContent = "اختيار صورة من الجهاز";
        const fileIn = document.createElement("input");
        fileIn.type = "file";
        fileIn.accept = "image/*";
        fileIn.hidden = true;
        fileIn.addEventListener("change", function () {
          const f = fileIn.files && fileIn.files[0];
          if (!f) return;
          const reader = new FileReader();
          reader.onload = function () {
            openCropper(reader.result, function (croppedDataUrl) {
              applyImageToItem(croppedDataUrl, false);
              toast("تم قص الصورة وتجهيزها — اضغط «حفظ التعديلات»");
            });
          };
          reader.readAsDataURL(f);
          fileIn.value = "";
        });
        fileLabel.appendChild(fileIn);

        cropEditBtn.addEventListener("click", function () {
          if (!item.image) return;
          openCropper(item.image, function (croppedDataUrl) {
            applyImageToItem(croppedDataUrl, false);
            toast("تم تحديث قص الصورة — اضغط «حفظ التعديلات»");
          });
        });

        const clearImgBtn = document.createElement("button");
        clearImgBtn.type = "button";
        clearImgBtn.className = "clear-img-btn";
        clearImgBtn.textContent = "مسح الصورة";
        clearImgBtn.addEventListener("click", function () {
          urlIn.value = "";
          applyImageToItem(null, false);
        });

        fileRow.appendChild(fileLabel);
        fileRow.appendChild(cropEditBtn);
        fileRow.appendChild(clearImgBtn);

        imgControls.appendChild(urlLabel);
        imgControls.appendChild(fileRow);

        imgBox.appendChild(imgPreview);
        imgBox.appendChild(imgControls);

        drawer.appendChild(descArLabel);
        drawer.appendChild(descEnLabel);
        drawer.appendChild(imgBox);

        detailsBtn.addEventListener("click", function () {
          drawer.hidden = !drawer.hidden;
          detailsBtn.classList.toggle("is-open", !drawer.hidden);
        });

        wrapper.appendChild(drawer);
        card.appendChild(wrapper);
      });

      editorRoot.appendChild(card);
    });

    if (!editorRoot.hasChildNodes()) {
      editorRoot.innerHTML = "<div class='sec-card' style='padding:24px;text-align:center;color:#6b6359;font-weight:700;'>لا توجد أصناف مطابقة للبحث.</div>";
    }
  }

  function syncOdooInputs() {
    state.odoo_sync = state.odoo_sync || {};
    odooEndpoint.value = state.odoo_sync.endpoint || "";
    odooEnabled.checked = !!state.odoo_sync.enabled;
  }

  function savePreview() {
    if (!state || !state.brands) return;
    const sb = window.FC_SUPABASE;
    if (!sb) {
      try { localStorage.setItem(OVERRIDE_KEY, JSON.stringify(state)); } catch (e) {}
      setStatus("تم الحفظ محلياً فقط (تحقق من الاتصال بقاعدة البيانات)", "is-dirty");
      toast("تم الحفظ محلياً");
      return;
    }

    const saveBtn = document.getElementById("saveBtn");
    if (saveBtn) { saveBtn.disabled = true; saveBtn.textContent = "جاري الحفظ..."; }
    setStatus("جاري رفع الصور وحفظ التعديلات في قاعدة البيانات...", "is-dirty");

    const uploadTasks = [];
    const rows = [];

    BRAND_ORDER.forEach(function (bid) {
      const b = state.brands[bid];
      if (!b || !b.sections) return;
      b.sections.forEach(function (sec) {
        (sec.items || []).forEach(function (it, idx) {
          if (it.image && typeof it.image === "string" && it.image.startsWith("data:")) {
            const path = "items/" + it.id + ".jpg";
            uploadTasks.push(
              sb.uploadImage(it.image, path).then(function (pubUrl) {
                it.image = pubUrl;
              })
            );
          }
          rows.push({
            id: it.id,
            brand_id: bid,
            section_id: sec.id,
            section_title_ar: (sec.title && sec.title.ar) || sec.id,
            section_title_en: (sec.title && sec.title.en) || (sec.title && sec.title.ar) || sec.id,
            name_ar: (it.name && it.name.ar) || "",
            name_en: (it.name && it.name.en) || "",
            desc_ar: (it.desc && it.desc.ar) || "",
            desc_en: (it.desc && it.desc.en) || "",
            price: Array.isArray(it.price_options) || Array.isArray(it.prices) ? null : Number(it.price || 0),
            prices: Array.isArray(it.prices) && !Array.isArray(it.price_options) ? it.prices.map(Number) : null,
            price_options: Array.isArray(it.price_options) ? it.price_options.map(function (option) {
              return { size: option.size, price: Number(option.price) };
            }) : null,
            badge: it.badge || null,
            image_url: it.image || null,
            available: it.available !== false,
            odoo_id: it.odoo_id || null,
            sort_order: idx,
            updated_at: new Date().toISOString()
          });
        });
      });
    });

    Promise.all(uploadTasks).then(function () {
      const byId = {};
      BRAND_ORDER.forEach(function (bid) {
        const b = state.brands[bid];
        if (!b || !b.sections) return;
        b.sections.forEach(function (sec) {
          (sec.items || []).forEach(function (it) { byId[it.id] = it; });
        });
      });
      rows.forEach(function (r) {
        if (byId[r.id]) r.image_url = byId[r.id].image || null;
      });
      return sb.upsertMenuItems(rows);
    }).then(function () {
      try { localStorage.setItem(OVERRIDE_KEY, JSON.stringify(state)); } catch (e) {}
      dirty = false;
      setStatus("تم الحفظ في Supabase مباشرة ✓ — التحديث ظاهر الآن لكل العملاء على كل الموبايلات", "is-saved");
      toast("تم الحفظ على كل الموبايلات ✓");
      renderEditor();
    }).catch(function (err) {
      console.error(err);
      setStatus("فشل الحفظ في قاعدة البيانات — تأكد من الإنترنت وتشغيل كود SQL", "is-dirty");
      toast("حصل خطأ أثناء الحفظ: " + (err.message || ""));
    }).finally(function () {
      if (saveBtn) { saveBtn.disabled = false; saveBtn.textContent = "حفظ التعديلات"; }
    });
  }

  function resetToServer() {
    try { localStorage.removeItem(OVERRIDE_KEY); } catch (e) {}
    loadData(true);
    toast("تمت استعادة البيانات الأصلية من السيرفر");
  }

  function loadData(skipOverride) {
    fetch("../data/menus.json", { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (json) {
        state = json;
        if (window.FC_SUPABASE && window.FC_SUPABASE.fetchMenuItems) {
          return window.FC_SUPABASE.fetchMenuItems().then(function (rows) {
            if (rows && rows.length > 0) {
              BRAND_ORDER.forEach(function (bid) {
                if (state.brands[bid]) {
                  window.FC_SUPABASE.applyMenuRowsToBrand(state.brands[bid], rows.filter(function (x) { return x.brand_id === bid; }));
                }
              });
              setStatus("متصل بـ Supabase مباشرة ✓ (" + rows.length + " صنف)", "is-saved");
            } else {
              setStatus("متصل بـ Supabase — اضغط «حفظ التعديلات» مرة واحدة لرفع المنيو الكامل لأول مرة", "is-dirty");
            }
          });
        }
        setStatus("البيانات متزامنة مع data/menus.json", "is-saved");
      })
      .then(function () {
        dirty = false;
        syncOdooInputs();
        renderTabs();
        renderEditor();
      })
      .catch(function () {
        setStatus("تعذر تحميل data/menus.json — تأكد من فتح اللوحة عبر السيرفر أو GitHub Pages", "is-dirty");
      });
  }

  searchInput.addEventListener("input", function () {
    searchTerm = searchInput.value;
    renderEditor();
  });

  addItemToggle.addEventListener("click", function () {
    setAddItemPanelOpen(addItemForm.hidden);
  });

  newItemSection.addEventListener("change", syncNewSectionFields);
  newItemSizeM.addEventListener("change", function () {
    syncSizePriceInput(newItemSizeM, newItemPriceM);
  });
  newItemSizeL.addEventListener("change", function () {
    syncSizePriceInput(newItemSizeL, newItemPriceL);
  });

  document.getElementById("cancelAddItemBtn").addEventListener("click", function () {
    addItemForm.reset();
    syncSizePriceInput(newItemSizeM, newItemPriceM);
    syncSizePriceInput(newItemSizeL, newItemPriceL);
    syncNewSectionFields();
    setAddItemPanelOpen(false);
  });

  addItemForm.addEventListener("submit", function (ev) {
    ev.preventDefault();
    const brand = state && state.brands[activeBrand];
    if (!brand) return;

    const nameAr = document.getElementById("newItemNameAr").value.trim();
    const nameEn = document.getElementById("newItemNameEn").value.trim() || nameAr;
    if (!nameAr) {
      toast("اكتب اسم الصنف بالعربي");
      return;
    }

    let section;
    let newSectionTitle = null;
    if (newItemSection.value === "__new__") {
      const titleAr = newSectionNameAr.value.trim();
      const titleEn = newSectionNameEn.value.trim() || titleAr;
      if (!titleAr) {
        toast("اكتب اسم القسم الجديد");
        newSectionNameAr.focus();
        return;
      }
      if (brand.sections.some(function (item) { return item.title.ar.trim() === titleAr; })) {
        toast("هذا القسم موجود بالفعل — اختره من القائمة");
        return;
      }
      newSectionTitle = { ar: titleAr, en: titleEn };
    } else {
      section = brand.sections.find(function (item) { return item.id === newItemSection.value; });
      if (!section) {
        toast("اختر قسماً صالحاً");
        return;
      }
    }

    const priceOptions = [];
    if (newItemSizeM.checked) {
      const price = Number(newItemPriceM.value);
      if (!Number.isFinite(price) || price < 0) {
        toast("اكتب سعراً صالحاً لمقاس M");
        newItemPriceM.focus();
        return;
      }
      priceOptions.push({ size: "M", price: price });
    }
    if (newItemSizeL.checked) {
      const price = Number(newItemPriceL.value);
      if (!Number.isFinite(price) || price < 0) {
        toast("اكتب سعراً صالحاً لمقاس L");
        newItemPriceL.focus();
        return;
      }
      priceOptions.push({ size: "L", price: price });
    }
    if (priceOptions.length === 0) {
      toast("اختر مقاساً واحداً على الأقل");
      return;
    }

    if (newSectionTitle) {
      let sectionId = "custom-" + Date.now().toString(36);
      while (brand.sections.some(function (item) { return item.id === sectionId; })) {
        sectionId += "-1";
      }
      section = { id: sectionId, title: newSectionTitle, items: [] };
      brand.sections.push(section);
    }

    let itemId = activeBrand + "_" + section.id + "_" + Date.now().toString(36);
    let suffix = 1;
    while (brand.sections.some(function (itemSection) {
      return itemSection.items.some(function (item) { return item.id === itemId; });
    })) {
      itemId = activeBrand + "_" + section.id + "_" + Date.now().toString(36) + "_" + suffix++;
    }

    section.items.push({
      id: itemId,
      name: { ar: nameAr, en: nameEn },
      desc: {
        ar: document.getElementById("newItemDescAr").value.trim(),
        en: document.getElementById("newItemDescEn").value.trim()
      },
      price_options: priceOptions,
      available: true,
      image: null,
      odoo_id: null
    });

    searchTerm = "";
    searchInput.value = "";
    addItemForm.reset();
    syncSizePriceInput(newItemSizeM, newItemPriceM);
    syncSizePriceInput(newItemSizeL, newItemPriceL);
    syncNewSectionFields();
    markDirty();
    renderTabs();
    renderEditor();
    setAddItemPanelOpen(false);
    toast("تمت إضافة الصنف — اضغط «حفظ التعديلات» لنشره");
  });

  document.getElementById("showOdooIds").addEventListener("change", function (ev) {
    document.body.classList.toggle("show-odoo", ev.target.checked);
  });

  odooEndpoint.addEventListener("input", function () {
    if (!state) return;
    state.odoo_sync = state.odoo_sync || {};
    state.odoo_sync.endpoint = odooEndpoint.value.trim();
    markDirty();
  });

  odooEnabled.addEventListener("change", function () {
    if (!state) return;
    state.odoo_sync = state.odoo_sync || {};
    state.odoo_sync.enabled = odooEnabled.checked;
    markDirty();
  });

  document.getElementById("saveBtn").addEventListener("click", savePreview);
  document.getElementById("resetBtn").addEventListener("click", resetToServer);


  /* ========================================================
     Send Offer Notifications to Customers (Supabase)
     ======================================================== */
  const BRAND_NAMES = {
    "go-crispy": { ar: "GO CRISPY", en: "GO CRISPY" },
    "e3genha": { ar: "أعجنها", en: "E3GENHA" },
    "5-burger": { ar: "5 BURGER", en: "5 BURGER" },
    "batatsaya": { ar: "بطاطساية", en: "BATATSAYA" },
    "mabhara": { ar: "مبهرة", en: "MABHARA" }
  };
  let pendingOfferImage = null;

  function renderSentOffers() {
    const wrap = document.getElementById("sentOffersWrap");
    const list = document.getElementById("sentOffersList");
    if (!wrap || !list) return;
    const sb = window.FC_SUPABASE;
    if (!sb) return;
    sb.fetchOffers().then(function (offers) {
      if (!offers || offers.length === 0) {
        wrap.hidden = true;
        return;
      }
      wrap.hidden = false;
      list.innerHTML = "";
      offers.forEach(function (o) {
        const row = document.createElement("div");
        row.className = "sent-offer-item";
        if (o.image_url) {
          const img = document.createElement("img");
          img.src = o.image_url;
          img.alt = "";
          row.appendChild(img);
        }
        const info = document.createElement("div");
        info.className = "sent-offer-item__info";
        const st = document.createElement("strong");
        st.textContent = (o.brand_ar ? o.brand_ar + " — " : "") + (o.title || "");
        const sm = document.createElement("small");
        sm.textContent = o.description || "";
        info.appendChild(st);
        info.appendChild(sm);
        row.appendChild(info);

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "clear-img-btn";
        delBtn.textContent = "حذف";
        delBtn.addEventListener("click", function () {
          sb.deleteOffer(o.id).then(function () {
            renderSentOffers();
            toast("تم حذف الإشعار من قاعدة البيانات");
          }).catch(function (err) {
            console.error(err);
            toast("تعذر حذف الإشعار: " + (err.message || ""));
          });
        });
        row.appendChild(delBtn);
        list.appendChild(row);
      });
    });
  }

  const deleteAllOffersBtn = document.getElementById("deleteAllOffersBtn");
  if (deleteAllOffersBtn) {
    deleteAllOffersBtn.addEventListener("click", function () {
      const sb = window.FC_SUPABASE;
      if (!sb || !sb.deleteAllOffers) {
        toast("تعذر الاتصال بخدمة قاعدة البيانات");
        return;
      }
      if (!window.confirm("سيتم حذف جميع العروض المحفوظة من قاعدة البيانات، وستختفي من قائمة العروض داخل الموقع لدى العملاء بعد المزامنة. لا يمكن التراجع. هل تريد المتابعة؟")) return;

      deleteAllOffersBtn.disabled = true;
      deleteAllOffersBtn.textContent = "جاري المسح...";
      sb.deleteAllOffers().then(function () {
        renderSentOffers();
        toast("تم مسح جميع العروض من قاعدة البيانات");
      }).catch(function (err) {
        console.error(err);
        toast("تعذر مسح العروض: " + (err.message || ""));
      }).finally(function () {
        deleteAllOffersBtn.disabled = false;
        deleteAllOffersBtn.textContent = "مسح كل العروض والإشعارات";
      });
    });
  }

  const offerImgInput = document.getElementById("offerImgInput");
  const offerImgPreview = document.getElementById("offerImgPreview");
  const offerImgClearBtn = document.getElementById("offerImgClearBtn");
  if (offerImgInput) {
    offerImgInput.addEventListener("change", function () {
      const f = offerImgInput.files && offerImgInput.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = function () {
        openCropper(reader.result, function (croppedDataUrl) {
          pendingOfferImage = croppedDataUrl;
          offerImgPreview.src = croppedDataUrl;
          offerImgPreview.hidden = false;
          offerImgClearBtn.hidden = false;
          toast("تم تجهيز صورة العرض ✓");
        });
      };
      reader.readAsDataURL(f);
      offerImgInput.value = "";
    });
  }
  if (offerImgClearBtn) {
    offerImgClearBtn.addEventListener("click", function () {
      pendingOfferImage = null;
      offerImgPreview.hidden = true;
      offerImgPreview.removeAttribute("src");
      offerImgClearBtn.hidden = true;
    });
  }

  const sendOfferBtn = document.getElementById("sendOfferBtn");
  if (sendOfferBtn) {
    sendOfferBtn.addEventListener("click", function () {
      const brandId = document.getElementById("offerBrandSelect").value;
      const titleVal = (document.getElementById("offerTitleInput").value || "").trim();
      const descVal = (document.getElementById("offerDescInput").value || "").trim();
      if (!titleVal) {
        toast("اكتب عنوان العرض الأول");
        return;
      }
      const sb = window.FC_SUPABASE;
      if (!sb) { toast("تحقق من اتصال Supabase"); return; }

      sendOfferBtn.disabled = true;
      sendOfferBtn.textContent = "جاري الإرسال...";
      const brandObj = BRAND_NAMES[brandId] || { ar: "FOOD COURT", en: "FOOD COURT" };

      const imgTask = pendingOfferImage
        ? sb.uploadImage(pendingOfferImage, "offers/offer_" + Date.now() + ".jpg")
        : Promise.resolve(null);

      imgTask.then(function (imgUrl) {
        return sb.createOffer({
          brand_id: brandId,
          brand_ar: brandObj.ar,
          brand_en: brandObj.en,
          title: titleVal,
          description: descVal,
          image_url: imgUrl
        }).then(function () {
          if ("Notification" in window && Notification.permission === "granted") {
            try {
              new Notification(brandObj.ar + " — " + titleVal, {
                body: descVal,
                icon: "../food_court_logo.jpg",
                image: imgUrl || undefined,
                dir: "rtl",
                lang: "ar"
              });
            } catch (e) {}
          }
        });
      }).then(function () {
        document.getElementById("offerTitleInput").value = "";
        document.getElementById("offerDescInput").value = "";
        pendingOfferImage = null;
        offerImgPreview.hidden = true;
        offerImgPreview.removeAttribute("src");
        offerImgClearBtn.hidden = true;
        renderSentOffers();
        toast("تم حفظ العرض في قاعدة البيانات — سيظهر للعملاء بعد المزامنة");
      }).catch(function (err) {
        console.error(err);
        toast("تعذر إرسال العرض — تأكد من الإنترنت وكود SQL");
      }).finally(function () {
        sendOfferBtn.disabled = false;
        sendOfferBtn.textContent = "إرسال الإشعار للعملاء 🔔";
      });
    });
  }

    var authApi = window.FoodCourtAdminAuth;
  var gateEl = document.getElementById("adminAuthGate");
  var mainWrapEl = document.getElementById("adminMainWrap");
  var loginForm = document.getElementById("adminLoginForm");
  var emailInput = document.getElementById("adminEmailInput");
  var passInput = document.getElementById("adminPasswordInput");
  var passToggleBtn = document.getElementById("adminPasswordToggle");
  var loginBtn = document.getElementById("adminLoginBtn");
  var loginError = document.getElementById("adminLoginError");
  var logoutBtn = document.getElementById("adminLogoutBtn");
  var saveBtnEl = document.getElementById("saveBtn");
  var panelBooted = false;

  if (passToggleBtn && passInput) {
    passToggleBtn.addEventListener("click", function () {
      var isShowing = passInput.type === "text";
      passInput.type = isShowing ? "password" : "text";
      passToggleBtn.textContent = isShowing ? "إظهار" : "إخفاء";
      passToggleBtn.setAttribute("aria-label", isShowing ? "إظهار كلمة المرور" : "إخفاء كلمة المرور");
      passToggleBtn.setAttribute("aria-pressed", isShowing ? "false" : "true");
    });
  }

  function applyAuthState(authState) {
    var allowed = Boolean(authState && authState.isAdmin);
    if (gateEl) gateEl.hidden = allowed;
    if (mainWrapEl) mainWrapEl.hidden = !allowed;
    if (saveBtnEl) saveBtnEl.hidden = !allowed;
    if (logoutBtn) logoutBtn.hidden = !allowed;
    if (allowed && !panelBooted) {
      panelBooted = true;
      renderSentOffers();
      loadData(false);
    }
  }

  if (loginForm && authApi) {
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (loginError) loginError.textContent = "";
      if (loginBtn) loginBtn.disabled = true;
      authApi.signIn(emailInput ? emailInput.value : "", passInput ? passInput.value : "")
        .then(function () {
          if (passInput) passInput.value = "";
        })
        .catch(function (err) {
          if (loginError) loginError.textContent = (err && err.message) ? err.message : "بيانات الدخول غير صحيحة.";
        })
        .finally(function () {
          if (loginBtn) loginBtn.disabled = false;
        });
    });
  }

  if (logoutBtn && authApi) {
    logoutBtn.addEventListener("click", function () {
      authApi.signOut().catch(function () {});
    });
  }

  window.FoodCourtAdminBridge = {
    getState: () => state,
    getActiveBrand: () => activeBrand,
    setActiveBrand: bid => { if (state && state.brands && state.brands[bid]) activeBrand = bid; },
    markDirty, renderTabs, renderEditor, toast, save: savePreview
  };

  if (authApi) {
    authApi.getSession().then(applyAuthState).catch(function () {
      applyAuthState({ isAdmin: false });
    });
    authApi.onAuthChange(applyAuthState);
  } else {
    renderSentOffers();
    loadData(false);
  }
})();
