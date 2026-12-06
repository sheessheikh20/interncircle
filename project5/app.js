(() => {
  const CART_KEY = "craftdesk-cart";
  const THEME_KEY = "craftdesk-theme";

  const products = [
    {
      id: 1,
      name: "Dot-Grid Notebook",
      price: 180,
      category: "Stationery",
      imageText: "A5 • 160 Pages",
      description: "Thick 120gsm dot-grid pages for wireframes and daily notes."
    },
    {
      id: 2,
      name: "Fine-Tip Gel Pen Pack",
      price: 120,
      category: "Stationery",
      imageText: "0.5mm • Set of 5",
      description: "Smooth, quick-dry black ink pens built for clean sketching."
    },
    {
      id: 3,
      name: "Minimalist Desk Lamp",
      price: 690,
      category: "Desk",
      imageText: "Warm LED • USB-C",
      description: "Adjustable aluminium task lamp with three brightness levels."
    },
    {
      id: 4,
      name: "Aluminum Laptop Stand",
      price: 850,
      category: "Desk",
      imageText: "Ergonomic Riser",
      description: "Foldable anodized riser for better posture and airflow."
    },
    {
      id: 5,
      name: "USB-C 6-in-1 Hub",
      price: 1150,
      category: "Tech",
      imageText: "HDMI + 3x USB-A",
      description: "Compact aluminium hub with 4K HDMI and fast SD card reader."
    },
    {
      id: 6,
      name: "Braided USB-C Cable",
      price: 240,
      category: "Tech",
      imageText: "100W • 1.5m",
      description: "Durable nylon-braided fast-charging and data transfer cable."
    },
    {
      id: 7,
      name: "Felt Desk Mat",
      price: 420,
      category: "Desk",
      imageText: "80 x 40 cm",
      description: "Soft charcoal wool-felt mat that keeps your desk clutter-free."
    },
    {
      id: 8,
      name: "Insulated Steel Mug",
      price: 360,
      category: "Lifestyle",
      imageText: "350ml • Matte",
      description: "Double-wall vacuum mug keeps coffee hot for up to 6 hours."
    },
    {
      id: 9,
      name: "Magnetic Cable Clips",
      price: 150,
      category: "Tech",
      imageText: "Pack of 3",
      description: "Keep charging cables anchored neatly along your desk edge."
    },
    {
      id: 10,
      name: "Bamboo Phone Dock",
      price: 290,
      category: "Lifestyle",
      imageText: "Dual Angle",
      description: "Eco-friendly stand with a clean cutout for charging cables."
    }
  ];

  const root = document.documentElement;
  const productGrid = document.getElementById("product-grid");
  const noProductsEl = document.getElementById("no-products");
  const categoryFiltersEl = document.getElementById("category-filters");
  const searchInput = document.getElementById("search-input");

  const headerCartCount = document.getElementById("header-cart-count");
  const deliveryBanner = document.getElementById("delivery-banner");
  const cartEmptyEl = document.getElementById("cart-empty");
  const cartTableWrap = document.getElementById("cart-table-wrap");
  const cartBody = document.getElementById("cart-body");
  const subtotalEl = document.getElementById("subtotal");
  const deliveryEl = document.getElementById("delivery");
  const totalEl = document.getElementById("total");
  const clearCartBtn = document.getElementById("clear-cart-btn");
  const checkoutBtn = document.getElementById("checkout-btn");

  // Native <dialog> elements
  const dialog = document.getElementById("checkout-dialog");
  const closeDialogBtn = document.getElementById("close-dialog");
  const cancelDemoBtn = document.getElementById("cancel-demo-btn");
  const confirmDemoBtn = document.getElementById("confirm-demo-btn");
  const doneDemoBtn = document.getElementById("done-demo-btn");
  const dialogBody = document.getElementById("dialog-body");
  const dialogSuccess = document.getElementById("dialog-success");
  const dialogItems = document.getElementById("dialog-items");
  const dialogSubtotal = document.getElementById("dialog-subtotal");
  const dialogDelivery = document.getElementById("dialog-delivery");
  const dialogTotal = document.getElementById("dialog-total");
  const demoOrderId = document.getElementById("demo-order-id");

  const themeToggle = document.getElementById("theme-toggle");
  const toastEl = document.getElementById("toast");

  let cart = loadCart();
  let activeCategory = "All";
  let searchQuery = "";
  let toastTimer;

  function formatINR(amount) {
    return amount.toLocaleString("en-IN", {
      style: "currency",
      currency: "INR"
    });
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2200);
  }

  // --------------------------------------------------------------------------
  // LocalStorage Persistence
  // --------------------------------------------------------------------------
  function loadCart() {
    try {
      const parsed = JSON.parse(localStorage.getItem(CART_KEY) || "{}");
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return {};
      }
      const clean = {};
      Object.keys(parsed).forEach((id) => {
        const product = products.find((p) => p.id === Number(id));
        const qty = Number(parsed[id]);
        if (product && Number.isInteger(qty) && qty > 0) {
          clean[id] = qty;
        }
      });
      return clean;
    } catch {
      return {};
    }
  }

  function saveCart() {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    renderCart();
  }

  // --------------------------------------------------------------------------
  // Cart State Operations
  // --------------------------------------------------------------------------
  function addToCart(id) {
    const product = products.find((p) => p.id === Number(id));
    if (!product) return;
    cart[id] = (cart[id] || 0) + 1;
    saveCart();
    showToast(`Added ${product.name} to cart`);
  }

  function changeQuantity(id, delta) {
    if (!cart[id]) return;
    cart[id] += delta;
    if (cart[id] <= 0) {
      delete cart[id];
    }
    saveCart();
  }

  function removeItem(id) {
    delete cart[id];
    saveCart();
    showToast("Item removed from cart");
  }

  function clearCart() {
    cart = {};
    saveCart();
  }

  function totals() {
    const subtotal = Object.keys(cart).reduce((sum, id) => {
      const product = products.find((p) => p.id === Number(id));
      return product ? sum + product.price * cart[id] : sum;
    }, 0);
    const delivery = subtotal > 0 && subtotal < 500 ? 40 : 0;
    const itemCount = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
    return {
      subtotal,
      delivery,
      total: subtotal + delivery,
      itemCount
    };
  }

  // --------------------------------------------------------------------------
  // Render Category Filters & Product Catalogue
  // --------------------------------------------------------------------------
  function renderCategories() {
    const categories = ["All", ...new Set(products.map((p) => p.category))];
    categoryFiltersEl.innerHTML = "";
    categories.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `cat-btn${cat === activeCategory ? " active" : ""}`;
      btn.textContent = cat;
      btn.addEventListener("click", () => {
        activeCategory = cat;
        renderCategories();
        renderCatalogue();
      });
      categoryFiltersEl.appendChild(btn);
    });
  }

  function renderCatalogue() {
    const query = searchQuery.trim().toLowerCase();
    const filtered = products.filter((p) => {
      const matchCat = activeCategory === "All" || p.category === activeCategory;
      const matchQuery =
        !query ||
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query);
      return matchCat && matchQuery;
    });

    productGrid.innerHTML = "";
    noProductsEl.hidden = filtered.length > 0;

    filtered.forEach((p) => {
      const card = document.createElement("article");
      card.className = "product-card";

      const visual = document.createElement("div");
      visual.className = "product-visual";
      visual.textContent = p.imageText;

      const cat = document.createElement("span");
      cat.className = "product-cat mono";
      cat.textContent = p.category;

      const name = document.createElement("h3");
      name.className = "product-name";
      name.textContent = p.name;

      const desc = document.createElement("p");
      desc.className = "product-desc";
      desc.textContent = p.description;

      const footer = document.createElement("div");
      footer.className = "product-footer";

      const price = document.createElement("span");
      price.className = "product-price";
      price.textContent = formatINR(p.price);

      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "btn-add";
      addBtn.dataset.id = String(p.id);
      addBtn.textContent = "Add to cart";

      footer.append(price, addBtn);
      card.append(visual, cat, name, desc, footer);
      productGrid.appendChild(card);
    });
  }

  // --------------------------------------------------------------------------
  // Render Cart Table & Totals
  // --------------------------------------------------------------------------
  function renderCart() {
    const t = totals();
    const ids = Object.keys(cart);
    const isEmpty = ids.length === 0;

    headerCartCount.textContent = String(t.itemCount);
    cartEmptyEl.hidden = !isEmpty;
    cartTableWrap.hidden = isEmpty;
    clearCartBtn.disabled = isEmpty;
    checkoutBtn.disabled = isEmpty;

    if (t.subtotal === 0) {
      deliveryBanner.textContent = "Add ₹500.00 to unlock FREE delivery";
      deliveryBanner.classList.remove("is-free");
    } else if (t.subtotal < 500) {
      deliveryBanner.textContent = `Add ${formatINR(500 - t.subtotal)} more for FREE delivery`;
      deliveryBanner.classList.remove("is-free");
    } else {
      deliveryBanner.textContent = "FREE delivery unlocked on your order!";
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
      const qtyWrap = document.createElement("div");
      qtyWrap.className = "qty-controls";

      const minusBtn = document.createElement("button");
      minusBtn.type = "button";
      minusBtn.className = "qty-btn";
      minusBtn.dataset.action = "dec";
      minusBtn.dataset.id = id;
      minusBtn.setAttribute("aria-label", `Decrease quantity of ${product.name}`);
      minusBtn.textContent = "−";

      const qtySpan = document.createElement("span");
      qtySpan.className = "mono";
      qtySpan.textContent = String(qty);

      const plusBtn = document.createElement("button");
      plusBtn.type = "button";
      plusBtn.className = "qty-btn";
      plusBtn.dataset.action = "inc";
      plusBtn.dataset.id = id;
      plusBtn.setAttribute("aria-label", `Increase quantity of ${product.name}`);
      plusBtn.textContent = "+";

      qtyWrap.append(minusBtn, qtySpan, plusBtn);
      qtyTd.appendChild(qtyWrap);

      const lineTd = document.createElement("td");
      lineTd.className = "mono";
      lineTd.textContent = formatINR(product.price * qty);

      const delTd = document.createElement("td");
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "remove-btn";
      delBtn.dataset.action = "remove";
      delBtn.dataset.id = id;
      delBtn.setAttribute("aria-label", `Remove ${product.name}`);
      delBtn.textContent = "✕";
      delTd.appendChild(delBtn);

      tr.append(nameTd, qtyTd, lineTd, delTd);
      cartBody.appendChild(tr);
    });

    subtotalEl.textContent = formatINR(t.subtotal);
    deliveryEl.textContent = formatINR(t.delivery);
    totalEl.textContent = formatINR(t.total);
  }

  // --------------------------------------------------------------------------
  // Event Delegation & Dialog Checkout Preview
  // --------------------------------------------------------------------------
  productGrid.addEventListener("click", (e) => {
    const btn = e.target.closest(".btn-add[data-id]");
    if (!btn) return;
    addToCart(btn.dataset.id);
  });

  cartBody.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const { action, id } = btn.dataset;
    if (action === "inc") changeQuantity(id, 1);
    else if (action === "dec") changeQuantity(id, -1);
    else if (action === "remove") removeItem(id);
  });

  clearCartBtn.addEventListener("click", () => {
    clearCart();
    showToast("Cart cleared");
  });

  searchInput.addEventListener("input", () => {
    searchQuery = searchInput.value;
    renderCatalogue();
  });

  checkoutBtn.addEventListener("click", () => {
    const t = totals();
    dialogItems.innerHTML = "";

    Object.keys(cart).forEach((id) => {
      const product = products.find((p) => p.id === Number(id));
      if (!product) return;
      const li = document.createElement("li");
      const left = document.createElement("span");
      left.textContent = `${product.name} × ${cart[id]}`;
      const right = document.createElement("strong");
      right.className = "mono";
      right.textContent = formatINR(product.price * cart[id]);
      li.append(left, right);
      dialogItems.appendChild(li);
    });

    dialogSubtotal.textContent = formatINR(t.subtotal);
    dialogDelivery.textContent = formatINR(t.delivery);
    dialogTotal.textContent = formatINR(t.total);

    dialogBody.hidden = false;
    dialogSuccess.hidden = true;
    dialog.showModal();
  });

  function closeCheckoutDialog() {
    if (dialog.open) dialog.close();
  }

  closeDialogBtn.addEventListener("click", closeCheckoutDialog);
  cancelDemoBtn.addEventListener("click", closeCheckoutDialog);
  doneDemoBtn.addEventListener("click", closeCheckoutDialog);

  confirmDemoBtn.addEventListener("click", () => {
    const orderNum = `DEMO-${Math.floor(10000 + Math.random() * 90000)}`;
    demoOrderId.textContent = `Order Ref: ${orderNum}`;
    dialogBody.hidden = true;
    dialogSuccess.hidden = false;
    clearCart();
  });

  // Theme Toggle
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }

  themeToggle.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem(THEME_KEY, next);
    themeToggle.setAttribute(
      "aria-label",
      next === "dark" ? "Switch to light mode" : "Switch to dark mode"
    );
  });

  // Initial Render
  renderCategories();
  renderCatalogue();
  renderCart();
})();
