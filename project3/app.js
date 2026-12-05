(() => {
  const THEME_KEY = "cloudpulse-theme";
  const PROMO_CODES = { INTERN20: 0.2, LAUNCH10: 0.1 };
  const root = document.documentElement;

  const buttons = {
    monthly: document.getElementById("monthly"),
    yearly: document.getElementById("yearly")
  };

  const prices = document.querySelectorAll(".price");
  const units = document.querySelectorAll(".unit");
  const savings = document.querySelectorAll(".annual-saving");
  const billingNote = document.getElementById("billing-note");
  const themeToggle = document.getElementById("theme-toggle");
  const toastEl = document.getElementById("toast");

  // Comparison Table Elements
  const compareToggle = document.getElementById("compare-toggle");
  const comparePanel = document.getElementById("compare-panel");

  // Checkout Modal Elements
  const checkoutModal = document.getElementById("checkout-modal");
  const formView = document.getElementById("checkout-form-view");
  const receiptView = document.getElementById("checkout-receipt-view");
  const summaryPlan = document.getElementById("summary-plan");
  const summaryTotal = document.getElementById("summary-total");
  const seatInput = document.getElementById("seat-count");
  const seatMinus = document.getElementById("seat-minus");
  const seatPlus = document.getElementById("seat-plus");
  const promoInput = document.getElementById("promo-input");
  const applyPromoBtn = document.getElementById("apply-promo");
  const promoFeedback = document.getElementById("promo-feedback");
  const payTabs = document.querySelectorAll(".pay-tab");
  const methodPanels = {
    card: document.getElementById("method-card"),
    upi: document.getElementById("method-upi"),
    invoice: document.getElementById("method-invoice")
  };
  const paymentForm = document.getElementById("payment-form");
  const paymentError = document.getElementById("payment-error");
  const paySubmitBtn = document.getElementById("pay-submit-btn");
  const activeSubPill = document.getElementById("active-sub-pill");

  // Receipt Elements
  const receiptTxn = document.getElementById("receipt-txn");
  const receiptPlan = document.getElementById("receipt-plan");
  const receiptMethod = document.getElementById("receipt-method");
  const receiptAmount = document.getElementById("receipt-amount");
  const downloadReceiptBtn = document.getElementById("download-receipt");

  let currentPeriod = "monthly";
  let selectedPlan = "Pro";
  let basePrice = 39;
  let seats = 1;
  let discountRate = 0;
  let payMethod = "card";
  let lastReceipt = null;
  let toastTimer;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2500);
  }

  // --------------------------------------------------------------------------
  // Billing Cycle Toggle (Monthly / Yearly)
  // --------------------------------------------------------------------------
  function setPeriod(period) {
    currentPeriod = period;

    prices.forEach((p) => {
      p.textContent = p.dataset[period];
    });

    units.forEach((u) => {
      u.textContent = period === "monthly" ? "per month" : "per year";
    });

    savings.forEach((el) => {
      if (period === "yearly") {
        el.textContent = el.dataset.saving;
        el.hidden = false;
      } else {
        el.hidden = true;
      }
    });

    if (billingNote) {
      billingNote.textContent =
        period === "monthly"
          ? "Billed monthly • Cancel anytime"
          : "Billed annually • 20% discount applied";
    }

    Object.keys(buttons).forEach((key) => {
      const isSelected = key === period;
      buttons[key].setAttribute("aria-pressed", String(isSelected));
      buttons[key].classList.toggle("active", isSelected);
    });
  }

  buttons.monthly.addEventListener("click", () => setPeriod("monthly"));
  buttons.yearly.addEventListener("click", () => setPeriod("yearly"));

  // --------------------------------------------------------------------------
  // Feature Comparison Accordion
  // --------------------------------------------------------------------------
  if (compareToggle && comparePanel) {
    compareToggle.addEventListener("click", () => {
      const expanded = compareToggle.getAttribute("aria-expanded") === "true";
      compareToggle.setAttribute("aria-expanded", String(!expanded));
      comparePanel.hidden = expanded;
    });
  }

  // --------------------------------------------------------------------------
  // Custom Payment Gateway Modal
  // --------------------------------------------------------------------------
  function calculateTotal() {
    const extraSeatCost = currentPeriod === "monthly" ? 5 : 48;
    const subtotal = basePrice + (seats - 1) * extraSeatCost;
    const total = subtotal * (1 - discountRate);
    return total.toFixed(2);
  }

  function updateSummary() {
    const cycleLabel = currentPeriod === "monthly" ? "Monthly" : "Yearly";
    const totalStr = `$${calculateTotal()}`;
    summaryPlan.textContent = `${selectedPlan} (${cycleLabel})`;
    summaryTotal.textContent = totalStr;
    paySubmitBtn.textContent = `Pay ${totalStr} Now`;
    seatInput.value = String(seats);
  }

  function openCheckout(cardEl) {
    const planName = cardEl.querySelector("h3").textContent.trim();
    const priceEl = cardEl.querySelector(".price");
    selectedPlan = planName;
    basePrice = Number(priceEl.dataset[currentPeriod]);
    seats = 1;
    discountRate = 0;
    promoInput.value = "";
    promoFeedback.hidden = true;
    paymentError.hidden = true;
    paySubmitBtn.disabled = false;

    formView.hidden = false;
    receiptView.hidden = true;
    updateSummary();
    checkoutModal.hidden = false;
  }

  function closeCheckout() {
    checkoutModal.hidden = true;
  }

  document.querySelectorAll(".cta-btn[data-plan]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".card");
      if (card) openCheckout(card);
    });
  });

  document.querySelectorAll("[data-close-checkout]").forEach((el) => {
    el.addEventListener("click", closeCheckout);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !checkoutModal.hidden) {
      closeCheckout();
    }
  });

  seatMinus.addEventListener("click", () => {
    if (seats > 1) {
      seats -= 1;
      updateSummary();
    }
  });

  seatPlus.addEventListener("click", () => {
    if (seats < 50) {
      seats += 1;
      updateSummary();
    }
  });

  applyPromoBtn.addEventListener("click", () => {
    const code = promoInput.value.trim().toUpperCase();
    if (PROMO_CODES[code]) {
      discountRate = PROMO_CODES[code];
      promoFeedback.textContent = `Applied ${code}: ${Math.round(discountRate * 100)}% extra off!`;
      promoFeedback.hidden = false;
      updateSummary();
    } else {
      discountRate = 0;
      promoFeedback.textContent = "Invalid code. Try INTERN20 or LAUNCH10.";
      promoFeedback.hidden = false;
      updateSummary();
    }
  });

  // Payment Method Tabs
  payTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      payMethod = tab.dataset.method;
      payTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      Object.keys(methodPanels).forEach((key) => {
        methodPanels[key].hidden = key !== payMethod;
      });
      paymentError.hidden = true;
    });
  });

  // Auto-format Card Number & Expiry
  const cardNumberInput = document.getElementById("card-number");
  const cardExpiryInput = document.getElementById("card-expiry");

  cardNumberInput.addEventListener("input", () => {
    const digits = cardNumberInput.value.replace(/\D/g, "").slice(0, 16);
    cardNumberInput.value = digits.replace(/(.{4})/g, "$1 ").trim();
  });

  cardExpiryInput.addEventListener("input", () => {
    const digits = cardExpiryInput.value.replace(/\D/g, "").slice(0, 4);
    cardExpiryInput.value =
      digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
  });

  // Form Validation & Simulated Payment Processing
  paymentForm.addEventListener("submit", (e) => {
    e.preventDefault();
    paymentError.hidden = true;

    if (payMethod === "card") {
      const name = document.getElementById("card-name").value.trim();
      const num = cardNumberInput.value.replace(/\s/g, "");
      const exp = cardExpiryInput.value.trim();
      const cvc = document.getElementById("card-cvc").value.trim();

      if (!name || num.length < 13 || !/^\d{2}\/\d{2}$/.test(exp) || cvc.length < 3) {
        paymentError.textContent = "Please enter valid cardholder name, card number, MM/YY expiry, and CVC.";
        paymentError.hidden = false;
        return;
      }
    } else if (payMethod === "upi") {
      const upi = document.getElementById("upi-id").value.trim();
      if (!upi.includes("@") || upi.length < 5) {
        paymentError.textContent = "Please enter a valid UPI ID (e.g. name@okaxis).";
        paymentError.hidden = false;
        return;
      }
    } else if (payMethod === "invoice") {
      const email = document.getElementById("invoice-email").value.trim();
      if (!email.includes("@") || !email.includes(".")) {
        paymentError.textContent = "Please enter a valid billing email address.";
        paymentError.hidden = false;
        return;
      }
    }

    paySubmitBtn.disabled = true;
    paySubmitBtn.textContent = "Processing payment...";

    setTimeout(() => {
      const txnId = `TXN-CP-${Math.floor(100000 + Math.random() * 900000)}`;
      const cycleLabel = currentPeriod === "monthly" ? "Monthly" : "Yearly";
      const amount = `$${calculateTotal()}`;
      const methodLabel = payMethod.toUpperCase();

      lastReceipt = {
        txnId,
        plan: `${selectedPlan} (${cycleLabel}, ${seats} ${seats === 1 ? "seat" : "seats"})`,
        method: methodLabel,
        amount,
        date: new Date().toLocaleString()
      };

      receiptTxn.textContent = lastReceipt.txnId;
      receiptPlan.textContent = lastReceipt.plan;
      receiptMethod.textContent = lastReceipt.method;
      receiptAmount.textContent = lastReceipt.amount;

      formView.hidden = true;
      receiptView.hidden = false;

      if (activeSubPill) {
        activeSubPill.textContent = `Active: ${selectedPlan}`;
        activeSubPill.hidden = false;
      }

      showToast(`Subscribed to ${selectedPlan} (${cycleLabel})`);
    }, 750);
  });

  // Download Receipt (.txt)
  downloadReceiptBtn.addEventListener("click", () => {
    if (!lastReceipt) return;
    const content = [
      "CLOUDPULSE PAYMENT RECEIPT (DEMO)",
      "================================",
      `Transaction ID : ${lastReceipt.txnId}`,
      `Date           : ${lastReceipt.date}`,
      `Plan           : ${lastReceipt.plan}`,
      `Payment Method : ${lastReceipt.method}`,
      `Amount Paid    : ${lastReceipt.amount}`,
      "Status         : CONFIRMED"
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${lastReceipt.txnId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  });

  // --------------------------------------------------------------------------
  // Dark / Light Theme Toggle
  // --------------------------------------------------------------------------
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

  // Initialize default period
  setPeriod("monthly");
})();
