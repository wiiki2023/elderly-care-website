/**
 * 长寿乐爱（AI）官网轻量交互脚本
 * 包含：老年友好“Aa 大字版”切换与持久化、导航滚动阴影与锚点高亮、
 * 移动端汉堡抽屉菜单、FAQ 折叠问答、联系方式一键复制、柔和滚动显现动效
 */
document.addEventListener("DOMContentLoaded", () => {
  const htmlEl = document.documentElement;
  const header = document.getElementById("site-header");
  const fontToggleBtn = document.getElementById("font-toggle-btn");
  const heroSection = document.getElementById("hero-section");
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const mobileDrawer = document.getElementById("mobile-drawer");

  // 1. 老年友好「Aa 大字版」切换与持久化记忆
  const applyFontMode = (isLarge) => {
    htmlEl.classList.toggle("large-text-mode", isLarge);
    if (fontToggleBtn) {
      fontToggleBtn.setAttribute("aria-pressed", String(isLarge));
      fontToggleBtn.textContent = isLarge ? "✓ 标准字号" : "Aa 大字版";
    }
  };

  const savedFontMode = localStorage.getItem("changshouleai_large_text") === "true";
  applyFontMode(savedFontMode);

  fontToggleBtn?.addEventListener("click", () => {
    const nextLarge = !htmlEl.classList.contains("large-text-mode");
    applyFontMode(nextLarge);
    localStorage.setItem("changshouleai_large_text", String(nextLarge));
  });

  // 2. 顶部双态导航栏（首屏透明反白 ↔ 滚动吸顶纯白）、首屏破晓月晕滚动视差与锚点高亮
  const navLinks = document.querySelectorAll(".main-nav a");
  const sections = Array.from(navLinks)
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  let scrollRafId = null;

  const updateOnScroll = () => {
    scrollRafId = null;
    const y = window.scrollY;

    if (y > 24) {
      header?.classList.add("scrolled");
    } else {
      header?.classList.remove("scrolled");
    }

    // 轻量驱动首屏破晓冰蓝月晕随下滑柔和扩散
    if (heroSection) {
      const progress = Math.min(1, Math.max(0, y / 520));
      heroSection.style.setProperty("--hero-scroll", progress.toFixed(3));
    }

    const scrollPos = y + 150;
    sections.forEach((sec, idx) => {
      const top = sec.offsetTop;
      const bottom = top + sec.offsetHeight;
      if (scrollPos >= top && scrollPos < bottom) {
        navLinks.forEach((l) => l.classList.remove("active"));
        navLinks[idx]?.classList.add("active");
      }
    });
  };

  const handleScroll = () => {
    if (scrollRafId === null) {
      scrollRafId = window.requestAnimationFrame(updateOnScroll);
    }
  };

  window.addEventListener("scroll", handleScroll, { passive: true });
  updateOnScroll();

  // 3. 移动端抽屉导航开关（展开时同步切白底保证首屏可读性）
  const closeDrawer = () => {
    mobileDrawer?.classList.remove("open");
    header?.classList.remove("menu-open");
    mobileMenuBtn?.setAttribute("aria-expanded", "false");
    mobileDrawer?.setAttribute("aria-hidden", "true");
  };

  mobileMenuBtn?.addEventListener("click", () => {
    const isOpen = mobileDrawer?.classList.toggle("open");
    header?.classList.toggle("menu-open", Boolean(isOpen));
    mobileMenuBtn.setAttribute("aria-expanded", String(Boolean(isOpen)));
    mobileDrawer?.setAttribute("aria-hidden", String(!isOpen));
  });

  document.querySelectorAll(".mobile-link").forEach((link) => {
    link.addEventListener("click", closeDrawer);
  });

  // 4. FAQ 折叠问答交互
  document.querySelectorAll(".faq-item").forEach((item) => {
    const btn = item.querySelector(".faq-question");
    const answer = item.querySelector(".faq-answer");
    if (!btn || !answer) return;

    btn.addEventListener("click", () => {
      const willOpen = !item.classList.contains("is-open");
      item.classList.toggle("is-open", willOpen);
      btn.setAttribute("aria-expanded", String(willOpen));
      answer.hidden = !willOpen;
    });
  });

  // 5. 联系方式一键复制（微信号 / 电话）
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    const defaultLabel = btn.textContent;
    btn.addEventListener("click", async () => {
      const targetId = btn.getAttribute("data-copy-target");
      const targetEl = targetId ? document.getElementById(targetId) : null;
      const text = targetEl?.textContent?.trim();
      if (!text) return;

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          // 旧版浏览器兼容兜底
          const textarea = document.createElement("textarea");
          textarea.value = text;
          textarea.style.position = "fixed";
          textarea.style.opacity = "0";
          document.body.appendChild(textarea);
          textarea.select();
          document.execCommand("copy");
          document.body.removeChild(textarea);
        }
        btn.textContent = "✓ 已复制";
        btn.classList.add("copied");
        setTimeout(() => {
          btn.textContent = defaultLabel;
          btn.classList.remove("copied");
        }, 2000);
      } catch {
        btn.textContent = "请手动复制";
      }
    });
  });

  // 6. 柔和滚动显现动效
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

  // 7. 首屏晴空悬浮微光粒子 Canvas（克制柔和、可见光尘呼吸，离开视口自动暂停节省性能）
  const particleCanvas = document.getElementById("hero-particles");
  if (particleCanvas && particleCanvas.getContext && heroSection) {
    const ctx = particleCanvas.getContext("2d");
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    let width = 0;
    let height = 0;
    let particles = [];
    let animId = null;
    let isHeroVisible = true;

    const createParticles = () => {
      const count = width < 720 ? 22 : 36;
      particles = Array.from({ length: count }, (_, idx) => {
        // 让一部分粒子自然聚集在上方破晓弧光带附近，营造清晨阳光空气感
        const inUpperBand = idx % 3 !== 0;
        return {
          x: Math.random() * width,
          y: inUpperBand ? Math.random() * height * 0.62 : Math.random() * height * 0.92,
          r: 1.2 + Math.random() * 2.2,
          vx: (Math.random() - 0.5) * 0.16,
          vy: -(0.08 + Math.random() * 0.18),
          baseAlpha: 0.32 + Math.random() * 0.44,
          phase: Math.random() * Math.PI * 2,
          speed: 0.008 + Math.random() * 0.012,
          // 浅云雾天蓝底色下交替使用晴空浅蓝光点与晶莹纯白晨光微粒，确保层次清晰柔和
          isSkyTint: idx % 2 === 0
        };
      });
    };

    const resizeCanvas = () => {
      const rect = heroSection.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      particleCanvas.width = Math.floor(width * dpr);
      particleCanvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createParticles();
    };

    const drawFrame = (animate) => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        if (animate) {
          p.x += p.vx;
          p.y += p.vy;
          p.phase += p.speed;
          if (p.y < -12) {
            p.y = height * 0.88 + Math.random() * 16;
            p.x = Math.random() * width;
          }
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
        }

        const alpha = p.baseAlpha * (0.68 + 0.32 * Math.sin(p.phase));
        const glowRadius = p.r * 3.2;
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowRadius);
        if (p.isSkyTint) {
          grad.addColorStop(0, `rgba(88, 166, 224, ${(alpha * 0.52).toFixed(3)})`);
          grad.addColorStop(0.48, `rgba(148, 206, 248, ${(alpha * 0.26).toFixed(3)})`);
          grad.addColorStop(1, "rgba(148, 206, 248, 0)");
        } else {
          grad.addColorStop(0, `rgba(255, 255, 255, ${Math.min(0.96, alpha * 1.25).toFixed(3)})`);
          grad.addColorStop(0.5, `rgba(255, 255, 255, ${(alpha * 0.62).toFixed(3)})`);
          grad.addColorStop(1, "rgba(255, 255, 255, 0)");
        }

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, glowRadius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = () => {
      if (!isHeroVisible) {
        animId = null;
        return;
      }
      drawFrame(true);
      animId = window.requestAnimationFrame(loop);
    };

    resizeCanvas();
    window.addEventListener("resize", () => {
      resizeCanvas();
      if (reducedMotion) drawFrame(false);
    });

    if (reducedMotion) {
      drawFrame(false);
    } else {
      if ("IntersectionObserver" in window) {
        const heroObserver = new IntersectionObserver(
          (entries) => {
            isHeroVisible = Boolean(entries[0]?.isIntersecting);
            if (isHeroVisible && animId === null) {
              animId = window.requestAnimationFrame(loop);
            }
          },
          { threshold: 0.02 }
        );
        heroObserver.observe(heroSection);
      }
      animId = window.requestAnimationFrame(loop);
    }
  }
});
