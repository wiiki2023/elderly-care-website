/**
 * 长寿乐爱（AI）官网交互脚本
 * 包含：大字关怀模式、顶部滚动阴影与锚点高亮、移动端抽屉菜单、
 * 01-04 服务流程交互面板、柔和滚动显现及预约沟通弹窗
 */
document.addEventListener("DOMContentLoaded", () => {
  const htmlEl = document.documentElement;
  const header = document.getElementById("site-header");
  const fontToggleBtn = document.getElementById("font-toggle-btn");
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const mobileDrawer = document.getElementById("mobile-drawer");

  // 1. 大字关怀模式初始化与切换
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

  // 2. 顶部导航栏滚动阴影与激活状态
  const navLinks = document.querySelectorAll(".navlinks a");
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

  // 4. 01-04 服务流程交互式 Tab 面板切换
  const processSteps = [
    {
      title: "先认真了解老人，也听懂家人的处境",
      body: "由养老顾问与老人及家属共同沟通，了解老人的生活习惯、身体状况、个人意愿以及家庭正在面对的实际困难。",
      note: "从前期沟通开始建立彼此信任，让后续安排真正贴合老人原来的生活。"
    },
    {
      title: "共同确认服务内容，匹配合适人员",
      body: "沟通老人的情况、家庭需求与服务条件，明确具体服务内容、作息与替班约定，再由顾问协调合适的服务人员。",
      note: "让老人、家属和服务人员都清楚：需要做什么、由谁负责、遇到变化怎样联系。"
    },
    {
      title: "按约定用心交付，遇到变化及时处理",
      body: "服务人员按约定开展居家照料、住院陪护、就医陪诊或分时家务支持，顾问在服务过程中持续跟进与协调。",
      note: "关键判断与责任由相应的服务人员承担，让每一次照顾都有回应、有衔接。"
    },
    {
      title: "服务后持续回访，让支持跟上生活变化",
      body: "在获得授权的范围内记录服务情况与反馈，持续回访了解感受与变化，随着对老人更深入的认识不断改进后续支持。",
      note: "让每一次沟通和服务都更有依据，成为老人和家庭身边长期、可信赖的伙伴。"
    }
  ];

  const tabButtons = Array.from(document.querySelectorAll('.tabs [role="tab"]'));
  const stepNumEl = document.getElementById("stepnum");
  const stepTitleEl = document.getElementById("steptitle");
  const stepBodyEl = document.getElementById("stepbody");
  const stepNoteEl = document.getElementById("stepnote");

  const activateStep = (idx) => {
    const data = processSteps[idx];
    if (!data) return;

    tabButtons.forEach((btn, i) => {
      btn.setAttribute("aria-selected", String(i === idx));
    });
    if (stepNumEl) stepNumEl.textContent = String(idx + 1).padStart(2, "0");
    if (stepTitleEl) stepTitleEl.textContent = data.title;
    if (stepBodyEl) stepBodyEl.textContent = data.body;
    if (stepNoteEl) stepNoteEl.textContent = data.note;
  };

  tabButtons.forEach((btn, idx) => {
    btn.addEventListener("click", () => activateStep(idx));
    btn.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        const nextIdx =
          e.key === "ArrowRight"
            ? (idx + 1) % tabButtons.length
            : (idx - 1 + tabButtons.length) % tabButtons.length;
        tabButtons[nextIdx].focus();
        activateStep(nextIdx);
      }
    });
  });

  // 5. 柔和滚动显现动画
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
      { threshold: 0.1, rootMargin: "0px 0px -24px 0px" }
    );
    revealElements.forEach((el) => observer.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add("visible"));
  }

  // 6. 预约沟通弹窗逻辑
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

  // 表单提交反馈
  consultForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (formView && successView) {
      formView.hidden = true;
      successView.hidden = false;
    }
    consultForm.reset();
  });
});
