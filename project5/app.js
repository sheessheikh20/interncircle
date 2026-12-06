(() => {
  const CART_KEY = "craftdesk-cart";
  const WISHLIST_KEY = "craftdesk-wishlist";
  const ORDERS_KEY = "craftdesk-orders";
  const THEME_KEY = "craftdesk-theme";
  const PROMOS = {
    CRAFT10: { type: "percent", value: 0.1, label: "10% off applied" },
    INTERN50: { type: "flat", value: 50, label: "₹50 off applied" }
  };

  const products = [
    {
      id: 1,
      name: "Dot-Grid Notebook",
      price: 180,
      mrp: 240,
      category: "Stationery",
      rating: 4.8,
      reviews: 142,
      stock: 15,
      badge: "Bestseller",
      variants: ["Charcoal", "Sandstone"],
      icon: "book",
      description: "Thick 120gsm dot-grid pages built for wireframes and daily notes."
    },
    {
      id: 2,
      name: "Fine-Tip Gel Pen Pack",
      price: 120,
      mrp: 150,
      category: "Stationery",
      rating: 4.6,
      reviews: 89,
      stock: 20,
      badge: "Value Pack",
      variants: ["Jet Black", "Midnight Blue"],
      icon: "pen",
      description: "Smooth 0.5mm quick-dry gel pens for crisp technical sketching."
    },
    {
      id: 3,
      name: "Minimalist Desk Lamp",
      price: 690,
      mrp: 890,
      category: "Desk",
      rating: 4.9,
      reviews: 214,
      stock: 4,
      badge: "Bestseller",
      variants: ["Matte Black", "Brushed Silver"],
      icon: "lamp",
      description: "Adjustable aluminium task lamp with 3 warm-to-cool LED modes."
    },
    {
      id: 4,
      name: "Aluminum Laptop Stand",
      price: 850,
      mrp: 1100,
      category: "Desk",
      rating: 4.8,
      reviews: 176,
      stock: 8,
      badge: "22% Off",
      variants: ["Space Grey", "Silver"],
      icon: "stand",
      description: "Foldable anodized riser for ergonomic posture and better airflow."
    },
    {
      id: 5,
      name: "USB-C 6-in-1 Hub",
      price: 1150,
      mrp: 1490,
      category: "Tech",
      rating: 4.9,
      reviews: 310,
      stock: 6,
      badge: "Top Rated",
      variants: ["Space Grey", "Obsidian"],
      icon: "hub",
      description: "Compact aluminium hub with 4K HDMI, 3x USB-A, and SD reader."
    },
    {
      id: 6,
      name: "Braided USB-C Cable",
      price: 240,
      mrp: 320,
      category: "Tech",
      rating: 4.7,
      reviews: 95,
      stock: 18,
      badge: "100W PD",
      variants: ["Graphite", "Cobalt"],
      icon: "cable",
      description: "Durable 1.5m nylon-braided fast-charging and data cable."
    },
    {
      id: 7,
      name: "Wool-Felt Desk Mat",
      price: 420,
      mrp: 550,
      category: "Desk",
      rating: 4.8,
      reviews: 128,
      stock: 3,
      badge: "New",
      variants: ["Slate Charcoal", "Heather Grey"],
      icon: "mat",
      description: "Soft 80x40cm acoustic desk mat that anchors keyboard and mouse."
    },
    {
      id: 8,
      name: "Insulated Steel Mug",
      price: 360,
      mrp: 450,
      category: "Lifestyle",
      rating: 4.7,
      reviews: 74,
      stock: 11,
      badge: "20% Off",
      variants: ["Matte Black", "Arctic White"],
      icon: "mug",
      description: "Double-wall vacuum mug keeps coffee hot for up to 6 hours."
    },
    {
      id: 9,
      name: "Magnetic Cable Clips",
      price: 150,
      mrp: 199,
      category: "Tech",
      rating: 4.5,
      reviews: 63,
      stock: 25,
      badge: "Pack of 3",
      variants: ["Matte Black"],
      icon: "clip",
      description: "Keep charging cables anchored neatly along your desk edge."
    },
    {
      id: 10,
      name: "Bamboo Phone Dock",
      price: 290,
      mrp: 380,
      category: "Lifestyle",
      rating: 4.6,
      reviews: 52,
      stock: 9,
      badge: "Eco",
      variants: ["Natural Bamboo"],
      icon: "dock",
      description: "Dual-angle desktop phone dock with clean charging cable cutout."
    }
  ];

  // DOM References
  const root = document.documentElement;
  const productGrid = document.getElementById("product-grid");
  const noProductsEl = document.getElementById("no-products");
  const resultsCountEl = document.getElementById("results-count");
  const catalogHeading = document.getElementById("catalog-heading");
  const categoryFiltersEl = document.getElementById("category-filters");
  const sortSelect = document.getElementById("sort-select");
  const searchInput = document.getElementById("search-input");
  const heroBestsellerBtn = document.getElementById("hero-bestseller-btn");

  const wishlistFilterBtn = document.getElementById("wishlist-filter-btn");
  const wishlistCountEl = document.getElementById("wishlist-count");
  const ordersBtn = document.getElementById("orders-btn");
  const ordersCountEl = document.getElementById("orders-count");

  // Cart Drawer Elements
  const cartDrawer = document.getElementById("cart-drawer");
  const cartOpenBtn = document.getElementById("cart-open-btn");
  const headerCartCount = document.getElementById("header-cart-count");
  const drawerItemLabel = document.getElementById("drawer-item-label");
  const deliveryBanner = document.getElementById("delivery-banner");
  const deliveryFill = document.getElementById("delivery-fill");
  const cartEmptyEl = document.getElementById("cart-empty");
  const cartTableWrap = document.getElementById("cart-table-wrap");
  const cartBody = document.getElementById("cart-body");
  const subtotalEl = document.getElementById("subtotal");
  const discountRow = document.getElementById("discount-row");
  const discountValEl = document.getElementById("discount-val");
  const deliveryEl = document.getElementById("delivery");
  const totalEl = document.getElementById("total");
  const clearCartBtn = document.getElementById("clear-cart-btn");
  const checkoutBtn = document.getElementById("checkout-btn");
  const promoInput = document.getElementById("promo-input");
  const applyPromoBtn = document.getElementById("apply-promo-btn");
  const promoFeedback = document.getElementById("promo-feedback");

  // Quick View Dialog
  const qvDialog = document.getElementById("quickview-dialog");
  const qvClose = document.getElementById("qv-close");
  const qvCat = document.getElementById("qv-cat");
  const qvArt = document.getElementById("qv-art");
  const qvTitle = document.getElementById("qv-title");
  const qvRating = document.getElementById("qv-rating");
  const qvPrice = document.getElementById("qv-price");
  const qvDesc = document.getElementById("qv-desc");
  const qvVariantBtns = document.getElementById("qv-variant-btns");
  const qvAddBtn = document.getElementById("qv-add-btn");

  // Checkout Dialog
  const dialog = document.getElementById("checkout-dialog");
  const closeDialogBtn = document.getElementById("close-dialog");
  const cancelDemoBtn = document.getElementById("cancel-demo-btn");
  const confirmDemoBtn = document.getElementById("confirm-demo-btn");
  const doneDemoBtn = document.getElementById("done-demo-btn");
  const dialogBody = document.getElementById("dialog-body");
  const dialogSuccess = document.getElementById("dialog-success");
  const dialogItems = document.getElementById("dialog-items");
  const dialogSubtotal = document.getElementById("dialog-subtotal");
  const dialogDiscountRow = document.getElementById("dialog-discount-row");
  const dialogDiscount = document.getElementById("dialog-discount");
  const dialogDelivery = document.getElementById("dialog-delivery");
  const dialogTotal = document.getElementById("dialog-total");
  const shipNameInput = document.getElementById("ship-name");
  const shipCityInput = document.getElementById("ship-city");
  const checkoutError = document.getElementById("checkout-error");
  const demoOrderId = document.getElementById("demo-order-id");

  // Orders History Dialog
  const ordersDialog = document.getElementById("orders-dialog");
  const ordersClose = document.getElementById("orders-close");
  const ordersListEl = document.getElementById("orders-list");

  const themeToggle = document.getElementById("theme-toggle");
  const toastEl = document.getElementById("toast");

  let cart = loadJSON(CART_KEY, {});
  let wishlist = loadJSON(WISHLIST_KEY, []);
  let orders = loadJSON(ORDERS_KEY, []);
  let activeCategory = "All";
  let onlyWishlist = false;
  let onlyBestsellers = false;
  let searchQuery = "";
  let sortBy = "featured";
  let activePromo = null;
  let qvProductId = null;
  let toastTimer;

  // --------------------------------------------------------------------------
  // Helpers & Storage
  // --------------------------------------------------------------------------
  function loadJSON(key, fallback) {
    try {
      const parsed = JSON.parse(localStorage.getItem(key));
      return parsed ?? fallback;
    } catch {
      return fallback;
    }
  }

  function formatINR(amount) {
    return amount.toLocaleString("en-IN", {
      style: "currency",
      currency: "INR"
    });
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2200);
  }

  function createProductSvg(iconKey, size = 48) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.8");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    const shapes = {
      book: [["rect", { x: "5", y: "3", width: "14", height: "18", rx: "2" }], ["path", { d: "M9 7h6M9 11h6M9 15h4" }]],
      pen: [["path", { d: "M12 19l7-7 3 3-7 7-3-3z" }], ["path", { d: "M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" }]],
      lamp: [["path", { d: "M9 18h6M10 22h4M12 2v4M6 10a6 6 0 0 1 12 0l-2 4H8l-2-4z" }]],
      stand: [["path", { d: "M4 17l8-10 8 10M3 20h18" }]],
      hub: [["rect", { x: "3", y: "8", width: "18", height: "8", rx: "2" }], ["path", { d: "M7 12h.01M11 12h.01M15 12h2" }]],
      cable: [["path", { d: "M7 7h10v6a5 5 0 0 1-10 0V7zM12 18v4M9 3v4M15 3v4" }]],
      mat: [["rect", { x: "2", y: "6", width: "20", height: "12", rx: "2" }], ["path", { d: "M6 10h12" }]],
      mug: [["path", { d: "M17 8h1a4 4 0 0 1 0 8h-1M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8z" }]],
      clip: [["path", { d: "M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" }]],
      dock: [["rect", { x: "7", y: "3", width: "10", height: "16", rx: "2" }], ["path", { d: "M5 21h14" }]]
    };

    (shapes[iconKey] || shapes.book).forEach(([tag, attrs]) => {
      const el = document.createElementNS(ns, tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
      svg.appendChild(el);
    });
    return svg;
  }

  // --------------------------------------------------------------------------
  // Cart State & Totals (reduce + find)
  // --------------------------------------------------------------------------
  function saveCart() {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    renderCart();
  }

  function addToCart(id) {
    const product = products.find((p) => p.id === Number(id));
    if (!product) return;
    const currentQty = cart[id] || 0;
    if (currentQty >= product.stock) {
      showToast(`Only ${product.stock} in stock for ${product.name}`);
      return;
    }
    cart[id] = currentQty + 1;
    saveCart();
    showToast(`Added ${product.name} to cart`);
  }

  function changeQuantity(id, delta) {
    const product = products.find((p) => p.id === Number(id));
    if (!cart[id] || !product) return;
    const nextQty = cart[id] + delta;
    if (nextQty > product.stock) {
      showToast(`Max available stock (${product.stock}) reached`);
      return;
    }
    if (nextQty <= 0) {
      delete cart[id];
    } else {
      cart[id] = nextQty;
    }
    saveCart();
  }

  function removeItem(id) {
    delete cart[id];
    saveCart();
    showToast("Item removed");
  }

  function clearCart() {
    cart = {};
    activePromo = null;
    promoInput.value = "";
    promoFeedback.hidden = true;
    saveCart();
  }

  function totals() {
    const subtotal = Object.keys(cart).reduce((sum, id) => {
      const product = products.find((p) => p.id === Number(id));
      return product ? sum + product.price * cart[id] : sum;
    }, 0);

    let discount = 0;
    if (activePromo && subtotal > 0) {
      discount =
        activePromo.type === "percent"
          ? Math.round(subtotal * activePromo.value)
          : Math.min(subtotal, activePromo.value);
    }

    const afterDiscount = Math.max(0, subtotal - discount);
    const delivery = afterDiscount > 0 && afterDiscount < 500 ? 40 : 0;
    const itemCount = Object.values(cart).reduce((sum, qty) => sum + qty, 0);

    return {
      subtotal,
      discount,
      delivery,
      total: afterDiscount + delivery,
      itemCount
    };
  }

  // --------------------------------------------------------------------------
  // Wishlist
  // --------------------------------------------------------------------------
  function toggleWishlist(id) {
    const numId = Number(id);
    if (wishlist.includes(numId)) {
      wishlist = wishlist.filter((x) => x !== numId);
      showToast("Removed from wishlist");
    } else {
      wishlist.push(numId);
      showToast("Saved to wishlist");
    }
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    wishlistCountEl.textContent = String(wishlist.length);
    renderCatalogue();
  }

  // --------------------------------------------------------------------------
  // Render Categories, Catalogue, Cart & Orders
  // --------------------------------------------------------------------------
  function renderCategories() {
    const categories = ["All", ...new Set(products.map((p) => p.category))];
    categoryFiltersEl.innerHTML = "";
    categories.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `cat-btn${cat === activeCategory && !onlyWishlist && !onlyBestsellers ? " active" : ""}`;
      btn.textContent = cat;
      btn.addEventListener("click", () => {
        activeCategory = cat;
        onlyWishlist = false;
        onlyBestsellers = false;
        wishlistFilterBtn.setAttribute("aria-pressed", "false");
        renderCategories();
        renderCatalogue();
      });
      categoryFiltersEl.appendChild(btn);
    });
  }

  function renderCatalogue() {
    const query = searchQuery.trim().toLowerCase();
    let list = products.filter((p) => {
      const matchCat = activeCategory === "All" || p.category === activeCategory;
      const matchWish = !onlyWishlist || wishlist.includes(p.id);
      const matchBest = !onlyBestsellers || p.badge === "Bestseller";
      const matchQuery =
        !query ||
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query);
      return matchCat && matchWish && matchBest && matchQuery;
    });

    if (sortBy === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    else if (sortBy === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    else if (sortBy === "rating-desc") list = [...list].sort((a, b) => b.rating - a.rating);

    catalogHeading.textContent = onlyWishlist
      ? "Saved Wishlist"
      : onlyBestsellers
      ? "Bestsellers"
      : activeCategory === "All"
      ? "All Products"
      : activeCategory;
    resultsCountEl.textContent = `${list.length} ${list.length === 1 ? "item" : "items"}`;

    productGrid.innerHTML = "";
    noProductsEl.hidden = list.length > 0;

    list.forEach((p) => {
      const card = document.createElement("article");
      card.className = "product-card";

      const topBar = document.createElement("div");
      topBar.className = "card-top-bar";

      const badge = document.createElement("span");
      badge.className = `product-badge mono${p.badge.includes("Off") ? " is-sale" : ""}`;
      badge.textContent = p.badge;

      const wishBtn = document.createElement("button");
      wishBtn.type = "button";
      const isWished = wishlist.includes(p.id);
      wishBtn.className = `wish-btn${isWished ? " active" : ""}`;
      wishBtn.dataset.wishId = String(p.id);
      wishBtn.setAttribute("aria-label", isWished ? `Remove ${p.name} from wishlist` : `Add ${p.name} to wishlist`);
      wishBtn.textContent = isWished ? "♥" : "♡";

      topBar.append(badge, wishBtn);

      const art = document.createElement("div");
      art.className = "product-art";
      art.dataset.qvId = String(p.id);
      art.title = "Quick view";
      art.appendChild(createProductSvg(p.icon, 52));

      const metaRow = document.createElement("div");
      metaRow.className = "product-meta-row";
      const cat = document.createElement("span");
      cat.className = "product-cat mono";
      cat.textContent = p.category;
      const rating = document.createElement("span");
      rating.className = "product-rating mono";
      rating.textContent = `★ ${p.rating} (${p.reviews})`;
      metaRow.append(cat, rating);

      const nameBtn = document.createElement("button");
      nameBtn.type = "button";
      nameBtn.className = "product-name-btn";
      nameBtn.dataset.qvId = String(p.id);
      nameBtn.textContent = p.name;

      const desc = document.createElement("p");
      desc.className = "product-desc";
      desc.textContent = p.description;

      const stock = document.createElement("p");
      stock.className = `stock-label mono${p.stock <= 5 ? " low" : ""}`;
      stock.textContent = p.stock <= 5 ? `Only ${p.stock} left in stock` : "In Stock";

      const footer = document.createElement("div");
      footer.className = "product-footer";

      const priceWrap = document.createElement("div");
      priceWrap.className = "price-wrap";
      const price = document.createElement("span");
      price.className = "product-price";
      price.textContent = formatINR(p.price);
      const mrp = document.createElement("span");
      mrp.className = "product-mrp";
      mrp.textContent = formatINR(p.mrp);
      priceWrap.append(price, mrp);

      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "btn-add";
      addBtn.dataset.addId = String(p.id);
      addBtn.textContent = "Add to Cart";

      footer.append(priceWrap, addBtn);
      card.append(topBar, art, metaRow, nameBtn, desc, stock, footer);
      productGrid.appendChild(card);
    });
  }

  function renderCart() {
    const t = totals();
    const ids = Object.keys(cart);
    const isEmpty = ids.length === 0;

    headerCartCount.textContent = String(t.itemCount);
    drawerItemLabel.textContent = `${t.itemCount} ${t.itemCount === 1 ? "item" : "items"}`;
    cartEmptyEl.hidden = !isEmpty;
    cartTableWrap.hidden = isEmpty;
    clearCartBtn.disabled = isEmpty;
    checkoutBtn.disabled = isEmpty;

    const afterDisc = Math.max(0, t.subtotal - t.discount);
    const pct = Math.min(100, Math.round((afterDisc / 500) * 100));
    deliveryFill.style.width = `${pct}%`;

    if (afterDisc === 0) {
      deliveryBanner.textContent = "Add ₹500.00 to unlock FREE delivery";
      deliveryBanner.classList.remove("is-free");
    } else if (afterDisc < 500) {
      deliveryBanner.textContent = `Add ${formatINR(500 - afterDisc)} more for FREE delivery`;
      deliveryBanner.classList.remove("is-free");
    } else {
      deliveryBanner.textContent = "FREE Express Delivery unlocked!";
      deliveryBanner.classList.add("is-free");
    }

    cartBody.innerHTML = "";
    ids.forEach((id) => {
      const product = products.find((p) => p.id === Number(id));
      if (!product) return;
      const qty = cart[id];

      const tr = document.createElement("tr");
      const nameTd = document.createElement("td");
      nameTd.textContent = product.name;

      const qtyTd = document.createElement("td");
      const wrap = document.createElement("div");
      wrap.className = "qty-controls";

      const dec = document.createElement("button");
      dec.type = "button";
      dec.className = "qty-btn";
      dec.dataset.action = "dec";
      dec.dataset.id = id;
      dec.textContent = "−";

      const span = document.createElement("span");
      span.className = "mono";
      span.textContent = String(qty);

      const inc = document.createElement("button");
      inc.type = "button";
      inc.className = "qty-btn";
      inc.dataset.action = "inc";
      inc.dataset.id = id;
      inc.textContent = "+";

      wrap.append(dec, span, inc);
      qtyTd.appendChild(wrap);

      const totalTd = document.createElement("td");
      totalTd.className = "mono";
      totalTd.textContent = formatINR(product.price * qty);

      const delTd = document.createElement("td");
      const del = document.createElement("button");
      del.type = "button";
      del.className = "remove-btn";
      del.dataset.action = "remove";
      del.dataset.id = id;
      del.setAttribute("aria-label", `Remove ${product.name}`);
      del.textContent = "✕";
      delTd.appendChild(del);

      tr.append(nameTd, qtyTd, totalTd, delTd);
      cartBody.appendChild(tr);
    });

    subtotalEl.textContent = formatINR(t.subtotal);
    discountRow.hidden = t.discount === 0;
    discountValEl.textContent = `-${formatINR(t.discount)}`;
    deliveryEl.textContent = t.delivery === 0 && t.subtotal > 0 ? "FREE" : formatINR(t.delivery);
    totalEl.textContent = formatINR(t.total);
  }

  // --------------------------------------------------------------------------
  // Quick View, Cart Drawer, Promo & Checkout Dialog
  // --------------------------------------------------------------------------
  function openQuickView(id) {
    const p = products.find((x) => x.id === Number(id));
    if (!p) return;
    qvProductId = p.id;
    qvCat.textContent = p.category;
    qvTitle.textContent = p.name;
    qvRating.textContent = `★ ${p.rating} (${p.reviews} reviews)`;
    qvPrice.textContent = formatINR(p.price);
    qvDesc.textContent = p.description;
    qvArt.innerHTML = "";
    qvArt.appendChild(createProductSvg(p.icon, 76));

    qvVariantBtns.innerHTML = "";
    p.variants.forEach((v, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `variant-btn${idx === 0 ? " active" : ""}`;
      btn.textContent = v;
      btn.addEventListener("click", () => {
        qvVariantBtns.querySelectorAll(".variant-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
      });
      qvVariantBtns.appendChild(btn);
    });

    qvDialog.showModal();
  }

  function openCartDrawer() {
    cartDrawer.hidden = false;
  }

  function closeCartDrawer() {
    cartDrawer.hidden = true;
  }

  // Event Listeners
  productGrid.addEventListener("click", (e) => {
    const addBtn = e.target.closest("[data-add-id]");
    if (addBtn) return addToCart(addBtn.dataset.addId);

    const wishBtn = e.target.closest("[data-wish-id]");
    if (wishBtn) return toggleWishlist(wishBtn.dataset.wishId);

    const qvTrigger = e.target.closest("[data-qv-id]");
    if (qvTrigger) return openQuickView(qvTrigger.dataset.qvId);
  });

  cartBody.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const { action, id } = btn.dataset;
    if (action === "inc") changeQuantity(id, 1);
    else if (action === "dec") changeQuantity(id, -1);
    else if (action === "remove") removeItem(id);
  });

  cartOpenBtn.addEventListener("click", openCartDrawer);
  document.querySelectorAll("[data-close-cart]").forEach((el) => el.addEventListener("click", closeCartDrawer));
  clearCartBtn.addEventListener("click", () => {
    clearCart();
    showToast("Cart cleared");
  });

  applyPromoBtn.addEventListener("click", () => {
    const code = promoInput.value.trim().toUpperCase();
    if (PROMOS[code]) {
      activePromo = { code, ...PROMOS[code] };
      promoFeedback.textContent = `${code}: ${activePromo.label}`;
      promoFeedback.hidden = false;
      renderCart();
    } else {
      activePromo = null;
      promoFeedback.textContent = "Invalid code. Try CRAFT10 or INTERN50.";
      promoFeedback.hidden = false;
      renderCart();
    }
  });

  qvClose.addEventListener("click", () => qvDialog.close());
  qvAddBtn.addEventListener("click", () => {
    if (qvProductId) addToCart(qvProductId);
    qvDialog.close();
  });

  searchInput.addEventListener("input", () => {
    searchQuery = searchInput.value;
    renderCatalogue();
  });

  sortSelect.addEventListener("change", () => {
    sortBy = sortSelect.value;
    renderCatalogue();
  });

  wishlistFilterBtn.addEventListener("click", () => {
    onlyWishlist = !onlyWishlist;
    onlyBestsellers = false;
    wishlistFilterBtn.setAttribute("aria-pressed", String(onlyWishlist));
    renderCategories();
    renderCatalogue();
  });

  heroBestsellerBtn.addEventListener("click", () => {
    onlyBestsellers = !onlyBestsellers;
    onlyWishlist = false;
    renderCategories();
    renderCatalogue();
    document.getElementById("catalog-section").scrollIntoView({ behavior: "smooth" });
  });

  // Checkout Dialog
  checkoutBtn.addEventListener("click", () => {
    const t = totals();
    dialogItems.innerHTML = "";
    Object.keys(cart).forEach((id) => {
      const p = products.find((x) => x.id === Number(id));
      if (!p) return;
      const li = document.createElement("li");
      const left = document.createElement("span");
      left.textContent = `${p.name} × ${cart[id]}`;
      const right = document.createElement("strong");
      right.className = "mono";
      right.textContent = formatINR(p.price * cart[id]);
      li.append(left, right);
      dialogItems.appendChild(li);
    });

    dialogSubtotal.textContent = formatINR(t.subtotal);
    dialogDiscountRow.hidden = t.discount === 0;
    dialogDiscount.textContent = `-${formatINR(t.discount)}`;
    dialogDelivery.textContent = t.delivery === 0 ? "FREE" : formatINR(t.delivery);
    dialogTotal.textContent = formatINR(t.total);

    checkoutError.hidden = true;
    dialogBody.hidden = false;
    dialogSuccess.hidden = true;
    closeCartDrawer();
    dialog.showModal();
  });

  closeDialogBtn.addEventListener("click", () => dialog.close());
  cancelDemoBtn.addEventListener("click", () => dialog.close());
  doneDemoBtn.addEventListener("click", () => dialog.close());

  confirmDemoBtn.addEventListener("click", () => {
    const shipName = shipNameInput.value.trim();
    const shipCity = shipCityInput.value.trim();
    if (!shipName || !shipCity) {
      checkoutError.textContent = "Please enter a demo name and city/pincode.";
      checkoutError.hidden = false;
      return;
    }

    const t = totals();
    const orderNum = `CD-${Math.floor(10000 + Math.random() * 90000)}`;
    const newOrder = {
      id: orderNum,
      date: new Date().toLocaleDateString(),
      recipient: `${shipName} (${shipCity})`,
      items: t.itemCount,
      total: formatINR(t.total)
    };

    orders.unshift(newOrder);
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders.slice(0, 10)));
    ordersCountEl.textContent = String(orders.length);

    demoOrderId.textContent = `Order Ref: ${orderNum}`;
    dialogBody.hidden = true;
    dialogSuccess.hidden = false;
    clearCart();
  });

  // Order History Dialog
  ordersBtn.addEventListener("click", () => {
    ordersListEl.innerHTML = "";
    if (!orders.length) {
      const empty = document.createElement("p");
      empty.className = "empty-sub";
      empty.textContent = "No demo orders placed yet.";
      ordersListEl.appendChild(empty);
    } else {
      orders.forEach((o) => {
        const card = document.createElement("div");
        card.className = "order-history-card";
        const top = document.createElement("div");
        top.className = "order-history-top mono";
        const idSpan = document.createElement("span");
        idSpan.textContent = o.id;
        const totSpan = document.createElement("span");
        totSpan.textContent = o.total;
        top.append(idSpan, totSpan);

        const meta = document.createElement("p");
        meta.className = "empty-sub";
        meta.textContent = `${o.date} • ${o.items} items • ${o.recipient}`;
        card.append(top, meta);
        ordersListEl.appendChild(card);
      });
    }
    ordersDialog.showModal();
  });

  ordersClose.addEventListener("click", () => ordersDialog.close());

  // Theme Toggle
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }

  themeToggle.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem(THEME_KEY, next);
  });

  // Initial Render
  wishlistCountEl.textContent = String(wishlist.length);
  ordersCountEl.textContent = String(orders.length);
  renderCategories();
  renderCatalogue();
  renderCart();
})();
