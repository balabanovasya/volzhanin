/* ==========================================================================
   ВОЛЖАНИН — ОСНОВНАЯ ЛОГИКА ИНТЕРФЕЙСА (app.js)
   - Гидратация текстов и контактов из content.js (и локального превью admin.html)
   - Переключатель точек сети, живые фильтры кранов, полки банок и гастрономии
   - Корзина-список «К приходу» (строго 18+ самовывоз, 171-ФЗ) с отправкой в Telegram
   - Интерактивная карта Самары (Leaflet) + B2B-форма «Арендодателям»
   - Плавные появления при скролле и 3D-наклон карточек
   ========================================================================== */

(function () {
  "use strict";

  /* 1. ЗАГРУЗКА КОНТЕНТА (с поддержкой локального черновика из admin.html) */
  function loadContent() {
    const base = window.VOLGA_CONTENT || {};
    try {
      const previewRaw = localStorage.getItem("volga_admin_preview");
      if (previewRaw) {
        const parsed = JSON.parse(previewRaw);
        if (parsed && parsed.taps && parsed.shelf) {
          return parsed;
        }
      }
    } catch (_) {}
    return base;
  }

  const CONTENT = loadContent();

  const STATE = {
    activeStoreId: (CONTENT.stores && CONTENT.stores[0] && CONTENT.stores[0].id) || "moskovskoe",
    tapCategory: "all",
    shelfCategory: "all",
    gastroCategory: (CONTENT.gastroCategories && CONTENT.gastroCategories[0] && CONTENT.gastroCategories[0].id) || "fish",
    cart: loadCart(),
    map: null,
    mapMarkers: {}
  };

  /* 2. УТИЛИТЫ */
  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatRub(num) {
    return Math.round(Number(num) || 0).toLocaleString("ru-RU") + " ₽";
  }

  function getByPath(obj, path) {
    return path.split(".").reduce(function (acc, key) {
      return acc && acc[key] !== undefined ? acc[key] : undefined;
    }, obj);
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove("is-show");
    }, 3000);
  }

  /* 3. ГИДРАТАЦИЯ СТАТИЧНЫХ ПОЛЕЙ И КОНТАКТОВ */
  function hydrateFields() {
    document.querySelectorAll("[data-field]").forEach(function (el) {
      const val = getByPath(CONTENT, el.getAttribute("data-field"));
      if (val !== undefined && val !== null) {
        el.textContent = val;
      }
    });

    const b = CONTENT.brand || {};
    const phoneHref = "tel:" + (b.phoneRaw || "+79178176176");
    const tgUrl = b.telegramUrl || "https://t.me/" + (b.telegramHandle || "vasyabin");
    const tgText = "Telegram @" + (b.telegramHandle || "vasyabin");

    const bindLink = function (id, href, text) {
      const node = document.getElementById(id);
      if (!node) return;
      if (href) node.setAttribute("href", href);
      if (text) node.textContent = text;
    };

    bindLink("mobile-phone-link", phoneHref, b.phone);
    bindLink("mobile-tg-link", tgUrl, tgText);
    bindLink("footer-phone", phoneHref, b.phone);
    bindLink("footer-tg", tgUrl, tgText);
    bindLink("footer-email", "mailto:" + (b.email || ""), b.email);
    bindLink("club-tg-btn", tgUrl, null);

    const updatedEl = document.getElementById("taplist-updated-label");
    if (updatedEl && CONTENT.meta && CONTENT.meta.updatedAt) {
      updatedEl.textContent = CONTENT.meta.updatedAt;
    }

    const yearEl = document.getElementById("current-year");
    if (yearEl) {
      yearEl.textContent = String(Math.max(2026, new Date().getFullYear()));
    }
  }

  /* 4. ШАПКА, МОБИЛЬНОЕ МЕНЮ И ПЕРЕКЛЮЧАТЕЛЬ МАГАЗИНОВ */
  function initHeaderAndNav() {
    const header = document.getElementById("site-header");
    const onScroll = function () {
      if (!header) return;
      header.classList.toggle("is-scrolled", window.scrollY > 24);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Mobile burger menu
    const burger = document.getElementById("burger-btn");
    const menu = document.getElementById("mobile-menu");
    if (burger && menu) {
      const toggleMenu = function (open) {
        const next = typeof open === "boolean" ? open : menu.hidden;
        menu.hidden = !next;
        burger.setAttribute("aria-expanded", String(next));
        document.body.classList.toggle("is-locked", next);
      };

      burger.addEventListener("click", function () {
        toggleMenu();
      });

      menu.querySelectorAll("a").forEach(function (a) {
        a.addEventListener("click", function () {
          toggleMenu(false);
        });
      });

      window.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && !menu.hidden) toggleMenu(false);
      });
    }

    // Store switchers (desktop + mobile)
    const stores = CONTENT.stores || [];
    const mobileHost = document.getElementById("mobile-store-switcher");
    if (mobileHost && stores.length) {
      mobileHost.innerHTML =
        '<div class="store-switcher" style="display:flex;flex-wrap:wrap;justify-content:center;">' +
        stores
          .map(function (s) {
            const dotClass = s.status === "open" ? "dot--live" : "dot--soon";
            const active = s.id === STATE.activeStoreId ? " is-active" : "";
            return (
              '<button class="store-switcher__btn' + active + '" data-store-select="' + esc(s.id) + '" type="button">' +
              '<span class="dot ' + dotClass + '"></span>' + esc(s.shortName || s.name) +
              "</button>"
            );
          })
          .join("") +
        "</div>";
    }

    document.addEventListener("click", function (e) {
      const btn = e.target.closest("[data-store-select]");
      if (!btn) return;
      const storeId = btn.getAttribute("data-store-select");
      selectStore(storeId);
    });

    syncStoreUI();
  }

  function selectStore(storeId) {
    const store = (CONTENT.stores || []).find(function (s) { return s.id === storeId; });
    if (!store) return;

    STATE.activeStoreId = storeId;
    syncStoreUI();

    if (store.status !== "open") {
      showToast("Точка #2 готовится к запуску — показана базовая матрица сети");
    } else {
      showToast("Выбран магазин: " + store.name);
    }
  }

  function syncStoreUI() {
    const store = (CONTENT.stores || []).find(function (s) { return s.id === STATE.activeStoreId; });
    document.querySelectorAll("[data-store-select]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-store-select") === STATE.activeStoreId);
    });

    const label = document.getElementById("taplist-store-label");
    if (label && store) {
      label.textContent = "Магазин: " + store.name;
    }

    const selectEl = document.getElementById("po-store");
    if (selectEl && CONTENT.stores) {
      const openStores = CONTENT.stores.filter(function (s) { return s.status === "open"; });
      const list = openStores.length ? openStores : CONTENT.stores;
      selectEl.innerHTML = list
        .map(function (s) {
          return '<option value="' + esc(s.name) + '">' + esc(s.name) + "</option>";
        })
        .join("");
    }
  }

  /* 5. ЖИВАЯ ДОСКА КРАНОВ (TAPLIST) */
  function renderTapFilters() {
    const host = document.getElementById("tap-filters");
    if (!host) return;
    const cats = CONTENT.tapCategories || [];
    host.innerHTML = cats
      .map(function (c) {
        const active = c.id === STATE.tapCategory ? " is-active" : "";
        return (
          '<button class="filter-pill' + active + '" type="button" role="tab" aria-selected="' +
          (c.id === STATE.tapCategory) +
          '" data-tap-cat="' + esc(c.id) + '">' + esc(c.label) + "</button>"
        );
      })
      .join("");
  }

  function renderTaps() {
    const grid = document.getElementById("taplist-grid");
    if (!grid) return;

    const taps = (CONTENT.taps || []).filter(function (t) {
      if (t.inStock === false) return false;
      return STATE.tapCategory === "all" || t.category === STATE.tapCategory;
    });

    if (!taps.length) {
      grid.innerHTML = '<p class="muted">В этой категории сейчас нет активных кранов.</p>';
      return;
    }

    grid.innerHTML = taps
      .map(function (t) {
        const flagClass = t.flagship ? " tap-card--flagship" : "";
        const badgeHtml = t.badgeLabel
          ? '<span class="tap-card__tag tap-card__tag--' + esc(t.badge || "hit") + '">' + esc(t.badgeLabel) + "</span>"
          : "";

        const specs = [
          '<span class="spec-chip">' + esc(t.style) + "</span>",
          '<span class="spec-chip">ABV ' + esc(t.abv) + "</span>"
        ];
        if (t.og && t.og !== "—") {
          specs.push('<span class="spec-chip">OG ' + esc(t.og) + "</span>");
        }
        if (t.ibu && Number(t.ibu) > 0) {
          specs.push('<span class="spec-chip">IBU ' + esc(t.ibu) + "</span>");
        }

        return (
          '<article class="tap-card' + flagClass + '">' +
            '<div class="tap-card__top">' +
              '<span class="tap-card__num">' + esc(t.num) + "</span>" +
              badgeHtml +
            "</div>" +
            '<div>' +
              '<h3 class="tap-card__name">' + esc(t.name) + "</h3>" +
              '<div class="tap-card__origin">' + esc(t.brewery) + "</div>" +
            "</div>" +
            '<p class="tap-card__desc">' + esc(t.desc) + "</p>" +
            '<div class="tap-card__specs">' + specs.join("") + "</div>" +
            '<div class="tap-card__foot">' +
              '<div class="price-block">' +
                '<span class="price-block__val">' + formatRub(t.price) + "</span>" +
                '<span class="price-block__unit">/ 1 л</span>' +
              "</div>" +
              '<div class="vol-actions">' +
                '<button class="btn btn--sm btn--amber" type="button" data-add-tap="' + esc(t.id) + '" data-vol="1">+ 1 л</button>' +
                '<button class="btn btn--sm btn--outline" type="button" data-add-tap="' + esc(t.id) + '" data-vol="1.5">1.5 л</button>' +
                '<button class="btn btn--sm btn--outline" type="button" data-add-tap="' + esc(t.id) + '" data-vol="2">2 л</button>' +
              "</div>" +
            "</div>" +
          "</article>"
        );
      })
      .join("");
  }

  /* 6. ПОЛКА ХОЛОДИЛЬНИКОВ (КРАФТ И ИМПОРТ) */
  function renderShelfFilters() {
    const host = document.getElementById("shelf-filters");
    if (!host) return;
    const cats = CONTENT.shelfCategories || [];
    host.innerHTML = cats
      .map(function (c) {
        const active = c.id === STATE.shelfCategory ? " is-active" : "";
        return (
          '<button class="filter-pill' + active + '" type="button" role="tab" aria-selected="' +
          (c.id === STATE.shelfCategory) +
          '" data-shelf-cat="' + esc(c.id) + '">' + esc(c.label) + "</button>"
        );
      })
      .join("");
  }

  function renderShelf() {
    const grid = document.getElementById("shelf-grid");
    if (!grid) return;

    const items = (CONTENT.shelf || []).filter(function (s) {
      if (s.inStock === false) return false;
      return STATE.shelfCategory === "all" || s.category === STATE.shelfCategory;
    });

    if (!items.length) {
      grid.innerHTML = '<p class="muted">Позиции в этой категории временно разобраны.</p>';
      return;
    }

    grid.innerHTML = items
      .map(function (item) {
        const vesselHtml =
          window.VOLGA_ART && typeof window.VOLGA_ART.renderVessel === "function"
            ? window.VOLGA_ART.renderVessel(item)
            : "";
        const naClass = item.isNA ? " shelf-card__na" : "";

        return (
          '<article class="shelf-card" style="--can-glow:' + esc(item.glow || "rgba(232,155,45,0.22)") + '">' +
            '<div class="shelf-card__pedestal">' +
              '<span class="shelf-card__abv' + naClass + '">' + (item.isNA ? "0.0% NA" : esc(item.abv)) + "</span>" +
              '<span class="shelf-card__vol">' + esc(item.volume) + "</span>" +
              vesselHtml +
            "</div>" +
            '<div class="shelf-card__body">' +
              '<div class="shelf-card__brewery">' + esc(item.brewery) + "</div>" +
              '<h3 class="shelf-card__name">' + esc(item.name) + "</h3>" +
              '<div class="shelf-card__style">' + esc(item.style) + "</div>" +
              '<p class="shelf-card__notes">' + esc(item.notes) + "</p>" +
              '<div class="shelf-card__foot">' +
                '<div class="price-block">' +
                  '<span class="price-block__val">' + formatRub(item.price) + "</span>" +
                "</div>" +
                '<button class="btn btn--sm btn--amber" type="button" data-add-shelf="' + esc(item.id) + '">+ В список</button>' +
              "</div>" +
            "</div>" +
          "</article>"
        );
      })
      .join("");
  }

  /* 7. ГАСТРОНОМИЯ (РЫБА, СНЕКИ, МОРОЗИЛЬНЫЙ ЛАРЬ) */
  function renderGastroTabs() {
    const host = document.getElementById("gastro-tabs");
    if (!host) return;
    const cats = CONTENT.gastroCategories || [];
    host.innerHTML = cats
      .map(function (c) {
        const active = c.id === STATE.gastroCategory ? " is-active" : "";
        return (
          '<button class="filter-pill' + active + '" type="button" role="tab" aria-selected="' +
          (c.id === STATE.gastroCategory) +
          '" data-gastro-cat="' + esc(c.id) + '">' + esc(c.label) + "</button>"
        );
      })
      .join("");
  }

  function renderGastro() {
    const grid = document.getElementById("gastro-grid");
    if (!grid) return;

    const items = (CONTENT.gastro || []).filter(function (g) {
      if (g.inStock === false) return false;
      return g.category === STATE.gastroCategory;
    });

    grid.innerHTML = items
      .map(function (g) {
        const badge = g.badge
          ? '<span class="tap-card__tag tap-card__tag--tank">' + esc(g.badge) + "</span>"
          : "";
        return (
          '<article class="gastro-card">' +
            '<div class="gastro-card__head">' +
              '<h3 class="gastro-card__name">' + esc(g.name) + "</h3>" +
              badge +
            "</div>" +
            '<p class="gastro-card__desc">' + esc(g.desc) + "</p>" +
            (g.pairing ? '<div class="gastro-card__pair">' + esc(g.pairing) + "</div>" : "") +
            '<div class="gastro-card__foot">' +
              '<div class="price-block">' +
                '<span class="price-block__val">' + formatRub(g.price) + "</span>" +
                '<span class="price-block__unit">/ ' + esc(g.unit) + "</span>" +
              "</div>" +
              '<button class="btn btn--sm btn--amber" type="button" data-add-gastro="' + esc(g.id) + '">+ В список</button>' +
            "</div>" +
          "</article>"
        );
      })
      .join("");
  }

  /* 8. КЛУБ, МАГАЗИНЫ, КАРТА САМАРЫ И B2B-БЛОК */
  function renderClubAndPartners() {
    const perksHost = document.getElementById("club-perks");
    if (perksHost && CONTENT.club && CONTENT.club.perks) {
      perksHost.innerHTML = CONTENT.club.perks
        .map(function (p) { return "<li>" + esc(p) + "</li>"; })
        .join("");
    }

    const specsHost = document.getElementById("partners-specs");
    if (specsHost && CONTENT.partners && CONTENT.partners.specs) {
      specsHost.innerHTML = CONTENT.partners.specs
        .map(function (s) {
          return (
            '<div class="spec-box">' +
              '<div class="spec-box__label">' + esc(s.label) + "</div>" +
              '<div class="spec-box__val">' + esc(s.val) + "</div>" +
            "</div>"
          );
        })
        .join("");
    }
  }

  function renderStoresAndMap() {
    const listHost = document.getElementById("stores-list");
    const stores = CONTENT.stores || [];

    if (listHost) {
      listHost.innerHTML = stores
        .map(function (s) {
          const isOpen = s.status === "open";
          const dotClass = isOpen ? "dot--live" : "dot--soon";
          const cardClass = isOpen ? " store-card--active" : "";
          const tags = (s.features || [])
            .map(function (f) { return '<span class="spec-chip">' + esc(f) + "</span>"; })
            .join("");

          const actions = isOpen
            ? '<a href="' + esc(s.yandexUrl) + '" target="_blank" rel="noopener" class="btn btn--sm btn--primary">Яндекс Карты ↗</a>' +
              '<a href="' + esc(s.gisUrl) + '" target="_blank" rel="noopener" class="btn btn--sm btn--outline">2ГИС ↗</a>' +
              '<button class="btn btn--sm btn--ghost" type="button" data-fly-store="' + esc(s.id) + '">Показать на карте</button>'
            : '<a href="#partners" class="btn btn--sm btn--amber">Предложить помещение →</a>';

          return (
            '<article class="store-card' + cardClass + '">' +
              '<div class="store-card__status">' +
                '<span class="dot ' + dotClass + '"></span>' +
                '<span>' + esc(s.statusText) + "</span>" +
              "</div>" +
              '<h3 class="store-card__addr">' + esc(s.name) + "</h3>" +
              '<div class="store-card__meta">' +
                "<div>" + esc(s.district) + "</div>" +
                "<div>Режим работы: <strong>" + esc(s.hours) + "</strong></div>" +
                "<div>" + esc(s.note) + "</div>" +
              "</div>" +
              '<div class="store-card__tags">' + tags + "</div>" +
              '<div class="store-card__actions">' + actions + "</div>" +
            "</article>"
          );
        })
        .join("");
    }

    // Initialize Leaflet Map of Samara
    const mapEl = document.getElementById("stores-map");
    if (!mapEl || typeof window.L === "undefined" || !stores.length) return;

    const L = window.L;
    const first = stores[0];
    const map = L.map(mapEl, {
      center: [first.lat || 53.2041, first.lon || 50.1456],
      zoom: 12,
      scrollWheelZoom: false
    });

    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      attribution: "&copy; OpenStreetMap &copy; CARTO",
      maxZoom: 19
    }).addTo(map);

    stores.forEach(function (s) {
      if (!s.lat || !s.lon) return;
      const isOpen = s.status === "open";
      const iconHtml =
        '<div style="width:28px;height:28px;border-radius:50%;background:' +
        (isOpen ? "#E89B2D" : "#2D7EB8") +
        ';border:3px solid #0B0D10;box-shadow:0 0 18px ' +
        (isOpen ? "rgba(232,155,45,0.85)" : "rgba(45,126,184,0.75)") +
        ';display:grid;place-items:center;color:#0B0D10;font-weight:800;font-size:12px;">В</div>';

      const marker = L.marker([s.lat, s.lon], {
        icon: L.divIcon({
          className: "volga-map-pin",
          html: iconHtml,
          iconSize: [28, 28],
          iconAnchor: [14, 14]
        })
      }).addTo(map);

      marker.bindPopup(
        '<div style="min-width:190px;line-height:1.45;">' +
          '<strong style="color:#F5B84B;font-size:14px;">ВОЛЖАНИН</strong><br>' +
          "<span>" + esc(s.name) + "</span><br>" +
          '<small style="color:#B5AFA3;">' + esc(s.hours) + "</small>" +
          (isOpen
            ? '<br><a href="' + esc(s.yandexUrl) + '" target="_blank" rel="noopener" style="color:#F5B84B;text-decoration:underline;display:inline-block;margin-top:6px;">Построить маршрут ↗</a>'
            : "") +
        "</div>"
      );

      STATE.mapMarkers[s.id] = marker;
    });

    STATE.map = map;
  }

  /* 9. КОРЗИНА-СПИСОК «К ПРИХОДУ» (171-ФЗ САМОВЫВОЗ) */
  function loadCart() {
    try {
      const raw = localStorage.getItem("volga_preorder_v1");
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem("volga_preorder_v1", JSON.stringify(STATE.cart));
    } catch (_) {}
  }

  function addToCart(entry) {
    const existing = STATE.cart.find(function (item) {
      return item.key === entry.key;
    });
    if (existing) {
      existing.qty += 1;
    } else {
      STATE.cart.push({
        key: entry.key,
        name: entry.name,
        meta: entry.meta,
        unitPrice: Math.round(entry.unitPrice),
        qty: 1
      });
    }
    saveCart();
    renderCart();
    showToast("Добавлено: " + entry.name + " (" + entry.meta + ")");
  }

  function updateCartQty(key, delta) {
    const idx = STATE.cart.findIndex(function (i) { return i.key === key; });
    if (idx === -1) return;
    STATE.cart[idx].qty += delta;
    if (STATE.cart[idx].qty <= 0) {
      STATE.cart.splice(idx, 1);
    }
    saveCart();
    renderCart();
  }

  function renderCart() {
    const badge = document.getElementById("cart-badge");
    const listEl = document.getElementById("cart-items");
    const totalEl = document.getElementById("cart-total");

    const totalCount = STATE.cart.reduce(function (sum, i) { return sum + i.qty; }, 0);
    const totalSum = STATE.cart.reduce(function (sum, i) { return sum + i.unitPrice * i.qty; }, 0);

    if (badge) badge.textContent = String(totalCount);
    if (totalEl) totalEl.textContent = formatRub(totalSum);
    if (!listEl) return;

    if (!STATE.cart.length) {
      listEl.innerHTML =
        '<div class="cart-empty">' +
          '<p style="font-weight:700;color:#F4EFE6;margin-bottom:6px;">Список пока пуст</p>' +
          "<p>Выберите свежее разливное с кранов, банки из холодильника или закуски — мы соберём всё к вашему приходу без очереди.</p>" +
        "</div>";
      return;
    }

    listEl.innerHTML = STATE.cart
      .map(function (item) {
        return (
          '<div class="cart-item">' +
            "<div>" +
              '<div class="cart-item__title">' + esc(item.name) + "</div>" +
              '<div class="cart-item__meta">' + esc(item.meta) + " · " + formatRub(item.unitPrice) + "</div>" +
            "</div>" +
            '<div class="cart-item__ctrl">' +
              '<button class="qty-btn" type="button" data-cart-dec="' + esc(item.key) + '" aria-label="Уменьшить">−</button>' +
              '<span style="min-width:20px;text-align:center;font-family:var(--font-mono);">' + item.qty + "</span>" +
              '<button class="qty-btn" type="button" data-cart-inc="' + esc(item.key) + '" aria-label="Увеличить">+</button>' +
            "</div>" +
          "</div>"
        );
      })
      .join("");
  }

  function toggleDrawer(open) {
    const drawer = document.getElementById("cart-drawer");
    if (!drawer) return;
    drawer.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", String(!open));
    document.body.classList.toggle("is-locked", open);
  }

  /* 10. ОТПРАВКА В TELEGRAM (Bot API или мгновенный deep-link t.me) */
  async function dispatchToTelegram(text) {
    const tg = CONTENT.telegram || {};
    const handle = (tg.fallbackHandle || (CONTENT.brand && CONTENT.brand.telegramHandle) || "vasyabin").replace(/^@/, "");

    // Вариант А: прямой Bot API (если настроен токен и chat_id в content.js / admin.html)
    if (tg.botToken && tg.chatId) {
      try {
        const res = await fetch("https://api.telegram.org/bot" + encodeURIComponent(tg.botToken) + "/sendMessage", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: tg.chatId,
            text: text
          })
        });
        if (res.ok) {
          return { mode: "bot", ok: true };
        }
      } catch (_) {}
    }

    // Вариант Б: без бэкенда — копируем в буфер и открываем готовое сообщение в Telegram
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try { await navigator.clipboard.writeText(text); } catch (_) {}
    }

    const url = "https://t.me/" + encodeURIComponent(handle) + "?text=" + encodeURIComponent(text);
    window.open(url, "_blank", "noopener");
    return { mode: "deeplink", ok: true };
  }

  /* 11. ЕДИНЫЙ ДЕЛЕГАТ СОБЫТИЙ */
  function bindEvents() {
    document.addEventListener("click", function (e) {
      // Taplist filter
      const tapFilter = e.target.closest("[data-tap-cat]");
      if (tapFilter) {
        STATE.tapCategory = tapFilter.getAttribute("data-tap-cat");
        renderTapFilters();
        renderTaps();
        return;
      }

      // Shelf filter
      const shelfFilter = e.target.closest("[data-shelf-cat]");
      if (shelfFilter) {
        STATE.shelfCategory = shelfFilter.getAttribute("data-shelf-cat");
        renderShelfFilters();
        renderShelf();
        return;
      }

      // Gastro tab
      const gastroTab = e.target.closest("[data-gastro-cat]");
      if (gastroTab) {
        STATE.gastroCategory = gastroTab.getAttribute("data-gastro-cat");
        renderGastroTabs();
        renderGastro();
        return;
      }

      // Add tap item
      const addTapBtn = e.target.closest("[data-add-tap]");
      if (addTapBtn) {
        const id = addTapBtn.getAttribute("data-add-tap");
        const vol = parseFloat(addTapBtn.getAttribute("data-vol")) || 1;
        const tap = (CONTENT.taps || []).find(function (t) { return t.id === id; });
        if (tap) {
          addToCart({
            key: "tap:" + tap.id + ":" + vol,
            name: tap.name,
            meta: "Розлив · " + vol + " л (ПЭТ)",
            unitPrice: tap.price * vol
          });
        }
        return;
      }

      // Add shelf item
      const addShelfBtn = e.target.closest("[data-add-shelf]");
      if (addShelfBtn) {
        const id = addShelfBtn.getAttribute("data-add-shelf");
        const item = (CONTENT.shelf || []).find(function (s) { return s.id === id; });
        if (item) {
          addToCart({
            key: "shelf:" + item.id,
            name: item.name,
            meta: item.brewery + " · " + item.volume,
            unitPrice: item.price
          });
        }
        return;
      }

      // Add gastro item
      const addGastroBtn = e.target.closest("[data-add-gastro]");
      if (addGastroBtn) {
        const id = addGastroBtn.getAttribute("data-add-gastro");
        const item = (CONTENT.gastro || []).find(function (g) { return g.id === id; });
        if (item) {
          addToCart({
            key: "gastro:" + item.id,
            name: item.name,
            meta: item.unit,
            unitPrice: item.price
          });
        }
        return;
      }

      // Cart controls
      const incBtn = e.target.closest("[data-cart-inc]");
      if (incBtn) {
        updateCartQty(incBtn.getAttribute("data-cart-inc"), 1);
        return;
      }

      const decBtn = e.target.closest("[data-cart-dec]");
      if (decBtn) {
        updateCartQty(decBtn.getAttribute("data-cart-dec"), -1);
        return;
      }

      // Drawer close
      if (e.target.closest("[data-close-drawer]")) {
        toggleDrawer(false);
        return;
      }

      // Fly to store on map
      const flyBtn = e.target.closest("[data-fly-store]");
      if (flyBtn && STATE.map) {
        const sid = flyBtn.getAttribute("data-fly-store");
        const store = (CONTENT.stores || []).find(function (s) { return s.id === sid; });
        if (store && store.lat && store.lon) {
          STATE.map.flyTo([store.lat, store.lon], 15, { duration: 0.9 });
          if (STATE.mapMarkers[sid]) STATE.mapMarkers[sid].openPopup();
        }
      }
    });

    // Open cart buttons
    ["open-cart-btn", "open-cart-btn-secondary"].forEach(function (id) {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener("click", function () { toggleDrawer(true); });
    });

    // Hero flagship quick add
    const heroAdd = document.getElementById("hero-quick-add");
    if (heroAdd) {
      heroAdd.addEventListener("click", function () {
        const flagshipId = (CONTENT.hero && CONTENT.hero.quickAddTapId) || "tap-01";
        const tap = (CONTENT.taps || []).find(function (t) { return t.id === flagshipId; }) || (CONTENT.taps && CONTENT.taps[0]);
        if (tap) {
          addToCart({
            key: "tap:" + tap.id + ":1.5",
            name: tap.name,
            meta: "Розлив из танка · 1.5 л (ПЭТ)",
            unitPrice: tap.price * 1.5
          });
        }
      });
    }

    // Close drawer with Escape
    window.addEventListener("keydown", function (e) {
      if (e.key === "Escape") toggleDrawer(false);
    });

    // Preorder form submission
    const poForm = document.getElementById("preorder-form");
    if (poForm) {
      poForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        if (!STATE.cart.length) {
          showToast("Сначала добавьте позиции в список");
          return;
        }
        const nameInput = document.getElementById("po-name");
        const storeInput = document.getElementById("po-store");
        const timeInput = document.getElementById("po-time");
        const contact = nameInput ? nameInput.value.trim() : "";

        if (!contact) {
          showToast("Укажите имя и телефон для связи");
          if (nameInput) nameInput.focus();
          return;
        }

        const lines = STATE.cart.map(function (item, idx) {
          return (
            (idx + 1) + ". " + item.name + " (" + item.meta + ") × " + item.qty +
            " = " + formatRub(item.unitPrice * item.qty)
          );
        });
        const total = STATE.cart.reduce(function (sum, i) { return sum + i.unitPrice * i.qty; }, 0);

        const message =
          "🍺 ПРЕДЗАКАЗ «К ПРИХОДУ» | ВОЛЖАНИН\n" +
          "Магазин: " + (storeInput ? storeInput.value : "Московское шоссе, 9") + "\n" +
          "Время визита: " + (timeInput ? timeInput.value : "Ближайшее") + "\n" +
          "Гость: " + contact + "\n\n" +
          lines.join("\n") + "\n\n" +
          "Ориентировочно на кассе: " + formatRub(total) + "\n" +
          "(Самовывоз 18+, оплата на кассе магазина)";

        const res = await dispatchToTelegram(message);
        if (res.mode === "bot") {
          showToast("Список отправлен продавцу! Собираем к вашему приходу.");
        } else {
          showToast("Открыт Telegram с готовым списком (текст также скопирован)");
        }
        STATE.cart = [];
        saveCart();
        renderCart();
        poForm.reset();
        toggleDrawer(false);
      });
    }

    // B2B Landlord form submission
    const llForm = document.getElementById("landlord-form");
    if (llForm) {
      llForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        const statusEl = document.getElementById("landlord-status");
        const address = document.getElementById("ll-address").value.trim();
        const area = document.getElementById("ll-area").value.trim();
        const rent = document.getElementById("ll-rent").value.trim();
        const contact = document.getElementById("ll-contact").value.trim();
        const comment = document.getElementById("ll-comment").value.trim();
        const consent = document.getElementById("ll-consent").checked;

        if (!address || !area || !contact) {
          if (statusEl) {
            statusEl.className = "form__status is-err";
            statusEl.textContent = "Заполните адрес, площадь и контакт для связи.";
          }
          return;
        }
        if (!consent) {
          if (statusEl) {
            statusEl.className = "form__status is-err";
            statusEl.textContent = "Подтвердите согласие на обработку данных.";
          }
          return;
        }

        const msg =
          "🏢 ПРЕДЛОЖЕНИЕ ПОМЕЩЕНИЯ | СЕТЬ «ВОЛЖАНИН»\n" +
          "Адрес: " + address + "\n" +
          "Площадь: " + area + "\n" +
          (rent ? "Аренда: " + rent + "\n" : "") +
          "Контакт: " + contact + "\n" +
          (comment ? "Комментарий: " + comment : "");

        const res = await dispatchToTelegram(msg);
        if (statusEl) {
          statusEl.className = "form__status is-ok";
          statusEl.textContent =
            res.mode === "bot"
              ? "Предложение отправлено! Свяжемся с вами в течение дня."
              : "Открыт Telegram с вашим предложением (текст также скопирован в буфер).";
        }
        llForm.reset();
      });
    }
  }

  /* 12. ПЛАВНЫЕ ПОЯВЛЕНИЯ ПРИ СКРОЛЛЕ И 3D-НАКЛОН КАРТОЧЕК */
  function initMotion() {
    const revealEls = document.querySelectorAll("[data-reveal]");
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
      );
      revealEls.forEach(function (el) { io.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add("is-visible"); });
    }

    // Subtle 3D tilt on desktop pointer devices
    const canHover = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!canHover) return;

    document.querySelectorAll("[data-tilt]").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform =
          "perspective(900px) rotateX(" + (-y * 4.5).toFixed(2) + "deg) rotateY(" + (x * 4.5).toFixed(2) + "deg) translateY(-2px)";
      });
      card.addEventListener("pointerleave", function () {
        card.style.transform = "";
      });
    });
  }

  /* 13. ЗАПУСК */
  document.addEventListener("DOMContentLoaded", function () {
    hydrateFields();
    initHeaderAndNav();
    renderTapFilters();
    renderTaps();
    renderShelfFilters();
    renderShelf();
    renderGastroTabs();
    renderGastro();
    renderClubAndPartners();
    renderStoresAndMap();
    renderCart();
    bindEvents();
    initMotion();
  });
})();
