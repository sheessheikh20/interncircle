(() => {
  const THEME_KEY = "cloudpulse-theme";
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

  let currentPeriod = "monthly";
  let toastTimer;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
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
  // CTA Plan Selection Feedback
  // --------------------------------------------------------------------------
  document.querySelectorAll(".cta-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const plan = btn.dataset.plan;
      const cycle = currentPeriod === "monthly" ? "Monthly" : "Yearly";
      showToast(`Selected ${plan} plan (${cycle} billing)`);
    });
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
