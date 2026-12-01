/**
 * 长寿乐爱（AI）官网交互脚本
 * 包含：大字关怀模式、移动端导航、滚动渐入动画、导航高亮、
 * AI 与数字协同体验窗切换、桌面端卡片微光跟随、百万愿景计数动画及预约弹窗
 */
document.addEventListener("DOMContentLoaded", () => {
  const htmlEl = document.documentElement;
  const header = document.getElementById("site-header");
  const fontToggleBtn = document.getElementById("font-toggle-btn");
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const mobileDrawer = document.getElementById("mobile-drawer");

  // 1. 大字关怀模式初始化与切换（兼容历史存储键）
  const savedFontMode =
    localStorage.getItem("changshouleai_large_text") === "true" ||
    (localStorage.getItem("changshouleai_large_text") === null &&
      localStorage.getItem("warmhome_large_text") === "true");

  if (savedFontMode) {
    htmlEl.classList.add("large-text-mode");
    fontToggleBtn?.setAttribute("aria-pressed", "true");
  }

  fontToggleBtn?.addEventListener("click", () => {
    const isLarge = htmlEl.classList.toggle("large-text-mode");
    fontToggleBtn.setAttribute("aria-pressed", String(isLarge));
    localStorage.setItem("changshouleai_large_text", String(isLarge));
  });

  // 2. 顶部导航栏滚动阴影与锚点激活状态
  const navLinks = document.querySelectorAll(".main-nav a");
  const sections = Array.from(navLinks)
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const handleScroll = () => {
    if (window.scrollY > 12) {
      header?.classList.add("scrolled");
    } else {
      header?.classList.remove("scrolled");
    }

    const scrollPos = window.scrollY + 140;
    sections.forEach((sec, idx) => {
      const top = sec.offsetTop;
      const bottom = top + sec.offsetHeight;
      if (scrollPos >= top && scrollPos < bottom) {
        navLinks.forEach((l) => l.classList.remove("active"));
        navLinks[idx]?.classList.add("active");
      }
    });
  };

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  // 3. 移动端导航抽屉开关
  const closeDrawer = () => {
    mobileDrawer?.classList.remove("open");
    mobileMenuBtn?.setAttribute("aria-expanded", "false");
    mobileDrawer?.setAttribute("aria-hidden", "true");
  };

  mobileMenuBtn?.addEventListener("click", () => {
    const isOpen = mobileDrawer?.classList.toggle("open");
    mobileMenuBtn.setAttribute("aria-expanded", String(Boolean(isOpen)));
    mobileDrawer?.setAttribute("aria-hidden", String(!isOpen));
  });

  document.querySelectorAll(".mobile-link").forEach((link) => {
    link.addEventListener("click", closeDrawer);
  });

  // 4. 滚动渐入动画（IntersectionObserver）
  const revealElements = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealElements.forEach((el) => observer.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add("visible"));
  }

  // 5. AI 与数字协同体验窗 Tab 切换（支持鼠标点击及键盘左右方向键）
  const aiTabButtons = Array.from(document.querySelectorAll(".ai-tab-btn"));
  const aiTabPanels = Array.from(document.querySelectorAll(".ai-tab-panel"));

  const activateAiTab = (targetTabBtn) => {
    const tabKey = targetTabBtn.getAttribute("data-ai-tab");
    aiTabButtons.forEach((btn) => {
      const isActive = btn === targetTabBtn;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", String(isActive));
    });

    aiTabPanels.forEach((panel) => {
      const isMatch = panel.id === `panel-${tabKey}`;
      panel.classList.toggle("active", isMatch);
      panel.hidden = !isMatch;
    });
  };

  aiTabButtons.forEach((btn, idx) => {
    btn.addEventListener("click", () => activateAiTab(btn));
    btn.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        const nextIdx =
          e.key === "ArrowRight"
            ? (idx + 1) % aiTabButtons.length
            : (idx - 1 + aiTabButtons.length) % aiTabButtons.length;
        aiTabButtons[nextIdx].focus();
        activateAiTab(aiTabButtons[nextIdx]);
      }
    });
  });

  // 6. 桌面端卡片微光跟随（仅精细指针设备启用，兼顾性能）
  if (window.matchMedia && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".spotlight-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
        card.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
      });
    });
  }

  // 7. 愿景百万数字柔和递增动画（尊重系统减少动态偏好）
  const counterEl = document.querySelector("[data-count-target]");
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (counterEl && "IntersectionObserver" in window && !prefersReducedMotion) {
    const targetVal = Number(counterEl.getAttribute("data-count-target")) || 1000000;
    const counterObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          obs.unobserve(entry.target);

          const startVal = 100000;
          const duration = 1200;
          const startTime = performance.now();

          const tick = (now) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // 采用 easeOutCubic 缓动曲线
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(startVal + (targetVal - startVal) * eased);
            counterEl.textContent = current.toLocaleString("en-US");
            if (progress < 1) {
              requestAnimationFrame(tick);
            } else {
              counterEl.textContent = targetVal.toLocaleString("en-US");
            }
          };

          requestAnimationFrame(tick);
        });
      },
      { threshold: 0.4 }
    );
    counterObserver.observe(counterEl);
  }

  // 8. 预约沟通弹窗逻辑
  const modal = document.getElementById("consult-modal");
  const modalCloseBtn = document.getElementById("modal-close-btn");
  const modalDoneBtn = document.getElementById("modal-done-btn");
  const consultForm = document.getElementById("consult-form");
  const formView = document.getElementById("modal-form-view");
  const successView = document.getElementById("modal-success-view");
  const serviceSelect = document.getElementById("service-select");

  const openModal = (preselectedService) => {
    closeDrawer();
    if (formView && successView) {
      formView.hidden = false;
      successView.hidden = true;
    }
    if (preselectedService && serviceSelect) {
      serviceSelect.value = preselectedService;
    }
    modal?.classList.add("open");
    modal?.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };

  const closeModal = () => {
    modal?.classList.remove("open");
    modal?.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  document.querySelectorAll(".open-consult-modal").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetService = btn.getAttribute("data-service");
      openModal(targetService);
    });
  });

  modalCloseBtn?.addEventListener("click", closeModal);
  modalDoneBtn?.addEventListener("click", closeModal);

  modal?.addEventListener("click", (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal?.classList.contains("open")) {
      closeModal();
    }
  });

  // 表单提交处理（演示本地反馈，后续可对接后端接口）
  consultForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (formView && successView) {
      formView.hidden = true;
      successView.hidden = false;
    }
    consultForm.reset();
  });
});
