(() => {
  const STORAGE_KEY = "tasks";
  const THEME_KEY = "taskflow-theme";

  const root = document.documentElement;
  const form = document.getElementById("todo-form");
  const input = document.getElementById("todo-input");
  const list = document.getElementById("task-list");
  const countEl = document.getElementById("task-count");
  const emptyState = document.getElementById("empty-state");
  const clearBtn = document.getElementById("clear-completed");
  const filterBtns = document.querySelectorAll(".filter-btn");
  const progressBar = document.getElementById("progress-bar");
  const progressLabel = document.getElementById("progress-label");
  const themeToggle = document.getElementById("theme-toggle");
  const toastEl = document.getElementById("toast");

  let tasks = load();
  let currentFilter = "all";
  let toastTimer;

  // --------------------------------------------------------------------------
  // Toast Notification
  // --------------------------------------------------------------------------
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
  // LocalStorage Persistence (Safe against corrupted JSON)
  // --------------------------------------------------------------------------
  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (t) =>
          t &&
          typeof t.id === "number" &&
          typeof t.text === "string" &&
          typeof t.done === "boolean"
      );
    } catch {
      return [];
    }
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  // --------------------------------------------------------------------------
  // Render UI from State Array
  // --------------------------------------------------------------------------
  function getFilteredTasks() {
    if (currentFilter === "active") return tasks.filter((t) => !t.done);
    if (currentFilter === "done") return tasks.filter((t) => t.done);
    return tasks;
  }

  function render() {
    const visibleTasks = getFilteredTasks();
    list.innerHTML = "";

    visibleTasks.forEach((task) => {
      const li = document.createElement("li");
      li.dataset.id = String(task.id);
      li.className = task.done ? "task-item done" : "task-item";

      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "task-toggle";
      toggleBtn.dataset.action = "toggle";
      toggleBtn.setAttribute(
        "aria-label",
        task.done ? `Mark "${task.text}" as active` : `Mark "${task.text}" as complete`
      );
      toggleBtn.textContent = task.done ? "✓" : "";

      const label = document.createElement("span");
      label.className = "task-text";
      label.textContent = task.text; // Safe against XSS / injected HTML

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "task-delete";
      deleteBtn.dataset.action = "delete";
      deleteBtn.setAttribute("aria-label", `Delete "${task.text}"`);
      deleteBtn.textContent = "Delete";

      li.append(toggleBtn, label, deleteBtn);
      list.append(li);
    });

    const total = tasks.length;
    const remaining = tasks.filter((t) => !t.done).length;
    const completed = total - remaining;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

    countEl.textContent = `${remaining} ${remaining === 1 ? "task" : "tasks"} left`;
    progressBar.style.width = `${percent}%`;
    progressLabel.textContent = `${percent}% done`;
    emptyState.hidden = visibleTasks.length > 0;
    clearBtn.disabled = completed === 0;
  }

  // --------------------------------------------------------------------------
  // Event Listeners
  // --------------------------------------------------------------------------
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) {
      showToast("Please enter a task first.");
      input.focus();
      return;
    }

    const newTask = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      text,
      done: false
    };

    tasks.push(newTask);
    input.value = "";
    save();
    render();
    showToast("Task added");
  });

  // Event delegation on task list
  list.addEventListener("click", (e) => {
    const actionEl = e.target.closest("[data-action]");
    if (!actionEl) return;

    const li = actionEl.closest("li");
    if (!li) return;

    const id = Number(li.dataset.id);
    const action = actionEl.dataset.action;

    if (action === "toggle") {
      tasks = tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
      save();
      render();
    } else if (action === "delete") {
      tasks = tasks.filter((t) => t.id !== id);
      save();
      render();
      showToast("Task deleted");
    }
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentFilter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle("active", b === btn));
      render();
    });
  });

  clearBtn.addEventListener("click", () => {
    const completedCount = tasks.filter((t) => t.done).length;
    if (completedCount === 0) return;
    tasks = tasks.filter((t) => !t.done);
    save();
    render();
    showToast(`Cleared ${completedCount} completed ${completedCount === 1 ? "task" : "tasks"}`);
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

  // Quick keyboard shortcut: press "/" to focus task input
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && document.activeElement !== input) {
      e.preventDefault();
      input.focus();
    }
  });

  // Initial render
  render();
})();
