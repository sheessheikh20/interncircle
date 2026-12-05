(() => {
  const root = document.documentElement;
  const EMAIL = "shees@example.com";

  // --------------------------------------------------------------------------
  // Toast Helper
  // --------------------------------------------------------------------------
  const toastEl = document.getElementById("toast");
  let toastTimer;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  // --------------------------------------------------------------------------
  // Dark / Light Theme Toggle (persisted in localStorage)
  // --------------------------------------------------------------------------
  const themeToggle = document.getElementById("theme-toggle");
  const savedTheme = localStorage.getItem("portfolio-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }

  function toggleTheme() {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem("portfolio-theme", next);
    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        next === "dark" ? "Switch to light mode" : "Switch to dark mode"
      );
    }
    showToast(`Switched to ${next} theme`);
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", toggleTheme);
  }

  // --------------------------------------------------------------------------
  // Mobile Navigation Drawer
  // --------------------------------------------------------------------------
  const menuToggle = document.getElementById("menu-toggle");
  const primaryNav = document.getElementById("primary-nav");

  function closeMobileNav() {
    if (!primaryNav || !menuToggle) return;
    primaryNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  }

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = primaryNav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    primaryNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMobileNav);
    });
  }

  // --------------------------------------------------------------------------
  // Interactive Hero Code Card Tabs
  // --------------------------------------------------------------------------
  const codeTabs = document.querySelectorAll(".code-tab");
  const codePanels = document.querySelectorAll(".code-panel");

  codeTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.tab;
      codeTabs.forEach((t) => {
        t.classList.toggle("active", t === tab);
        t.setAttribute("aria-selected", String(t === tab));
      });
      codePanels.forEach((panel) => {
        panel.classList.toggle("active", panel.id === `code-${target}`);
      });
    });
  });

  // --------------------------------------------------------------------------
  // Interactive Skills Filter
  // --------------------------------------------------------------------------
  const filterBtns = document.querySelectorAll(".filter-btn");
  const skillCards = document.querySelectorAll(".skill-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle("active", b === btn));
      skillCards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !match);
      });
    });
  });

  // --------------------------------------------------------------------------
  // Copy Email Button
  // --------------------------------------------------------------------------
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL);
      showToast(`Copied ${EMAIL} to clipboard`);
    } catch {
      showToast(`Email: ${EMAIL}`);
    }
  }

  const copyEmailBtn = document.getElementById("copy-email-hero");
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", copyEmail);
  }

  // --------------------------------------------------------------------------
  // Project Quick-Preview Modal
  // --------------------------------------------------------------------------
  const projectData = {
    taskflow: {
      title: "TaskFlow Daily Planner",
      img: "images/project-taskflow.svg",
      alt: "Preview of TaskFlow Daily Planner showing completed and pending tasks",
      desc: "A clean, distraction-free daily task manager built with semantic HTML5, responsive CSS Grid, and browser LocalStorage persistence.",
      highlights: [
        "Mobile-first CSS Grid layout adapting smoothly from 360px to desktop",
        "Zero-dependency Vanilla JS state persisted in LocalStorage",
        "Accessible keyboard navigation and high-contrast status indicators"
      ]
    },
    weather: {
      title: "WeatherPulse Dashboard",
      img: "images/project-weather.svg",
      alt: "Preview of WeatherPulse Dashboard showing current temperature and forecast cards",
      desc: "An adaptive weather dashboard showcasing clean typographic hierarchy, high-contrast metric cards, and Flexbox/Grid alignment.",
      highlights: [
        "Fluid typography and card spacing using relative units (rem & %)",
        "Clear visual hierarchy with accessible color contrast",
        "Optimized lightweight SVG assets for instant page loads"
      ]
    }
  };

  const projectModal = document.getElementById("project-modal");
  const modalTitle = document.getElementById("modal-title");
  const modalImg = document.getElementById("modal-img");
  const modalDesc = document.getElementById("modal-desc");
  const modalHighlights = document.getElementById("modal-highlights");

  function openProjectModal(key) {
    const data = projectData[key];
    if (!data || !projectModal) return;
    modalTitle.textContent = data.title;
    modalImg.src = data.img;
    modalImg.alt = data.alt;
    modalDesc.textContent = data.desc;
    modalHighlights.innerHTML = data.highlights
      .map((item) => `<li>${item}</li>`)
      .join("");
    projectModal.hidden = false;
  }

  function closeProjectModal() {
    if (projectModal) projectModal.hidden = true;
  }

  document.querySelectorAll(".project-preview-btn").forEach((btn) => {
    btn.addEventListener("click", () => openProjectModal(btn.dataset.project));
  });

  document.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", closeProjectModal);
  });

  // --------------------------------------------------------------------------
  // Command Palette (Ctrl+K / Cmd+K)
  // --------------------------------------------------------------------------
  const cmdModal = document.getElementById("cmd-modal");
  const cmdTrigger = document.getElementById("cmd-trigger");

  function openCmdModal() {
    if (cmdModal) cmdModal.hidden = false;
  }

  function closeCmdModal() {
    if (cmdModal) cmdModal.hidden = true;
  }

  if (cmdTrigger) {
    cmdTrigger.addEventListener("click", openCmdModal);
  }

  document.querySelectorAll("[data-close-cmd]").forEach((el) => {
    el.addEventListener("click", closeCmdModal);
  });

  document.querySelectorAll(".cmd-item").forEach((item) => {
    item.addEventListener("click", () => {
      const action = item.dataset.action;
      if (action === "goto") {
        const target = document.querySelector(item.dataset.target);
        if (target) target.scrollIntoView({ behavior: "smooth" });
      } else if (action === "theme") {
        toggleTheme();
      } else if (action === "copy-email") {
        copyEmail();
      }
      closeCmdModal();
    });
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdModal && cmdModal.hidden) openCmdModal();
      else closeCmdModal();
    } else if (e.key === "Escape") {
      closeProjectModal();
      closeCmdModal();
      closeMobileNav();
    }
  });

  // --------------------------------------------------------------------------
  // Contact Form Validation & Friendly Feedback
  // --------------------------------------------------------------------------
  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = contactForm.elements.name.value.trim();
      const email = contactForm.elements.email.value.trim();
      const message = contactForm.elements.message.value.trim();

      if (!name || !email.includes("@") || !message) {
        showToast("Please fill in your name, valid email, and message.");
        return;
      }

      contactForm.reset();
      showToast(`Thanks ${name}! Your message is ready to send.`);
    });
  }

  // --------------------------------------------------------------------------
  // Scroll Reveal & Active Nav Highlighting
  // --------------------------------------------------------------------------
  const revealEls = document.querySelectorAll(".reveal");
  const navLinks = document.querySelectorAll(".nav-link");

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          }
        });
      },
      { threshold: 0.12 }
    );

    revealEls.forEach((el) => revealObserver.observe(el));

    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navLinks.forEach((link) => {
              link.classList.toggle(
                "active",
                link.getAttribute("href") === `#${id}`
              );
            });
          }
        });
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );

    document.querySelectorAll("main section[id]").forEach((sec) => {
      navObserver.observe(sec);
    });
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }
})();
