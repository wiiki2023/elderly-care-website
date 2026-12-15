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
  const heroMediaLayer = document.getElementById("hero-media-layer");
  const heroOverlayCopy = document.getElementById("hero-overlay-copy");
  const heroScrollCue = document.getElementById("hero-scroll-cue");
  const heroExitVeil = document.getElementById("hero-exit-veil");
  const heroStickyStage = heroSection?.querySelector(".hero-sticky-stage");
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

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

    // 驱动首屏全屏图片随向下滑动平滑放大（Zoom In），并柔滑淡出文案、融入浅云雾天蓝切入下方内容
    if (heroSection && heroMediaLayer && !reducedMotion) {
      const rect = heroSection.getBoundingClientRect();
      const scrollSpan = Math.max(1, heroSection.offsetHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -rect.top / scrollSpan));
      const isMobile = window.innerWidth <= 680;
      const easedZoom = 1 - Math.pow(1 - progress, 2.2);
      const scale = 1 + easedZoom * (isMobile ? 0.22 : 0.34);
      heroMediaLayer.style.transform = `scale(${scale.toFixed(4)})`;

      // 前 45% 滚动行程中，首屏文案轻盈上浮淡出，让放大后的温暖笑脸画面完整展现
      if (heroOverlayCopy) {
        const copyFade = Math.min(1, progress / 0.45);
        const copyOpacity = Math.max(0, 1 - copyFade);
        heroOverlayCopy.style.opacity = copyOpacity.toFixed(3);
        heroOverlayCopy.style.transform = `translate3d(0, ${(-copyFade * 42).toFixed(1)}px, 0)`;
        heroOverlayCopy.style.pointerEvents = copyOpacity < 0.08 ? "none" : "auto";
      }

      // 滑动提示在开始滚动后迅速隐去
      if (heroScrollCue) {
        const cueOpacity = Math.max(0, 1 - progress / 0.22);
        heroScrollCue.style.opacity = cueOpacity.toFixed(3);
        heroScrollCue.style.transform = `translate3d(0, ${(progress * 28).toFixed(1)}px, 0)`;
        heroScrollCue.style.pointerEvents = cueOpacity < 0.1 ? "none" : "auto";
      }

      // 后段行程（58%~100%）浅云雾天蓝柔光幕布轻柔渐显，无痕切换到下方「四项服务」
      if (heroExitVeil) {
        const veilProgress = Math.min(1, Math.max(0, (progress - 0.58) / 0.42));
        heroExitVeil.style.opacity = (veilProgress * 0.94).toFixed(3);
      }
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
      const targetEl = heroStickyStage || heroSection;
      const rect = targetEl.getBoundingClientRect();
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

  // 8. 「真人主导 · AI 协同」深海晴空蓝版块背景动态星星（柔和呼吸闪烁 + 轻盈微漂浮 + 主星微星芒）
  const aiStage = document.getElementById("ai-navy-stage");
  const aiStarsCanvas = document.getElementById("ai-stage-stars");
  if (aiStage && aiStarsCanvas && aiStarsCanvas.getContext) {
    const sCtx = aiStarsCanvas.getContext("2d");
    let sWidth = 0;
    let sHeight = 0;
    let stars = [];
    let sAnimId = null;
    let isAiStageVisible = false;

    const createStars = () => {
      const count = sWidth < 720 ? 28 : 46;
      stars = Array.from({ length: count }, (_, idx) => {
        const isBrightStar = idx % 4 === 0;
        return {
          x: Math.random() * sWidth,
          y: Math.random() * sHeight,
          r: isBrightStar ? 1.7 + Math.random() * 1.1 : 0.85 + Math.random() * 1.05,
          vx: (Math.random() - 0.5) * 0.22,
          vy: -(0.07 + Math.random() * 0.17),
          baseAlpha: isBrightStar ? 0.62 + Math.random() * 0.34 : 0.35 + Math.random() * 0.38,
          phase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.022 + Math.random() * 0.032,
          isBrightStar
        };
      });
    };

    const resizeStarsCanvas = () => {
      const rect = aiStage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      sWidth = Math.max(1, Math.floor(rect.width));
      sHeight = Math.max(1, Math.floor(rect.height));
      aiStarsCanvas.width = Math.floor(sWidth * dpr);
      aiStarsCanvas.height = Math.floor(sHeight * dpr);
      sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createStars();
    };

    const drawStarsFrame = (animate) => {
      sCtx.clearRect(0, 0, sWidth, sHeight);
      for (const st of stars) {
        if (animate) {
          st.x += st.vx;
          st.y += st.vy;
          st.phase += st.twinkleSpeed;

          if (st.y < -10) {
            st.y = sHeight + 8;
            st.x = Math.random() * sWidth;
          }
          if (st.x < -10) st.x = sWidth + 10;
          if (st.x > sWidth + 10) st.x = -10;
        }

        // 呼吸闪烁曲线：在 0.25 ~ 1.0 倍亮度之间自然明暗跳动
        const twinkle = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(st.phase));
        const alpha = Math.min(1, st.baseAlpha * twinkle);
        const haloR = st.r * (st.isBrightStar ? 4.2 : 3.0);

        const grad = sCtx.createRadialGradient(st.x, st.y, 0, st.x, st.y, haloR);
        grad.addColorStop(0, `rgba(255, 255, 255, ${alpha.toFixed(3)})`);
        grad.addColorStop(0.35, `rgba(214, 242, 255, ${(alpha * 0.55).toFixed(3)})`);
        grad.addColorStop(1, "rgba(180, 228, 255, 0)");

        sCtx.fillStyle = grad;
        sCtx.beginPath();
        sCtx.arc(st.x, st.y, haloR, 0, Math.PI * 2);
        sCtx.fill();

        // 明亮主星叠加细腻十字微星芒，增强肉眼可见的灵动星光闪烁感
        if (st.isBrightStar && twinkle > 0.52) {
          const flareLen = st.r * (2.6 + twinkle * 1.8);
          sCtx.strokeStyle = `rgba(245, 252, 255, ${(alpha * 0.52).toFixed(3)})`;
          sCtx.lineWidth = 0.85;
          sCtx.beginPath();
          sCtx.moveTo(st.x - flareLen, st.y);
          sCtx.lineTo(st.x + flareLen, st.y);
          sCtx.moveTo(st.x, st.y - flareLen);
          sCtx.lineTo(st.x, st.y + flareLen);
          sCtx.stroke();
        }
      }
    };

    const loopStars = () => {
      if (!isAiStageVisible) {
        sAnimId = null;
        return;
      }
      drawStarsFrame(true);
      sAnimId = window.requestAnimationFrame(loopStars);
    };

    resizeStarsCanvas();
    window.addEventListener("resize", () => {
      resizeStarsCanvas();
      if (reducedMotion) drawStarsFrame(false);
    });

    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver(() => {
        resizeStarsCanvas();
        if (reducedMotion || !isAiStageVisible) drawStarsFrame(false);
      });
      ro.observe(aiStage);
    }

    if (reducedMotion) {
      drawStarsFrame(false);
    } else if ("IntersectionObserver" in window) {
      const stageObserver = new IntersectionObserver(
        (entries) => {
          isAiStageVisible = Boolean(entries[0]?.isIntersecting);
          if (isAiStageVisible && sAnimId === null) {
            sAnimId = window.requestAnimationFrame(loopStars);
          }
        },
        { threshold: 0.05 }
      );
      stageObserver.observe(aiStage);
    } else {
      isAiStageVisible = true;
      sAnimId = window.requestAnimationFrame(loopStars);
    }
  }

  /* ========================================================================
     6. 跨境弱网图片加载容错：偶发丢包失败时自动静默重试，防止手机端出现破图
     ======================================================================== */
  const appendRetryParam = (url, attempt) => {
    const cleanUrl = url.replace(/([?&])retry=\d+/g, "$1").replace(/[?&]$/, "");
    const sep = cleanUrl.includes("?") ? "&" : "?";
    return `${cleanUrl}${sep}retry=${attempt}`;
  };

  const retryBrokenImage = (img) => {
    const attempts = Number(img.dataset.retryCount || "0");
    if (attempts >= 2) return;

    const nextAttempt = attempts + 1;
    img.dataset.retryCount = String(nextAttempt);

    window.setTimeout(() => {
      const picture = img.parentElement && img.parentElement.tagName === "PICTURE"
        ? img.parentElement
        : null;

      if (picture) {
        const sources = picture.querySelectorAll("source");
        if (nextAttempt === 1) {
          // 第一次重试：给 WebP 源附加重试参数重新拉取
          sources.forEach((srcEl) => {
            const raw = srcEl.dataset.origSrcset || srcEl.getAttribute("srcset") || "";
            if (!srcEl.dataset.origSrcset) srcEl.dataset.origSrcset = raw;
            if (raw) srcEl.setAttribute("srcset", appendRetryParam(raw, nextAttempt));
          });
        } else {
          // 第二次重试：移除 WebP 源，降级直接拉取原始 JPG 兜底
          sources.forEach((srcEl) => srcEl.remove());
        }
      }

      const rawSrc = img.dataset.origSrc || img.getAttribute("src") || "";
      if (!img.dataset.origSrc) img.dataset.origSrc = rawSrc;
      if (rawSrc) {
        img.setAttribute("src", appendRetryParam(rawSrc, nextAttempt));
      }
    }, nextAttempt * 1200);
  };

  document.querySelectorAll("img").forEach((img) => {
    img.addEventListener("error", () => retryBrokenImage(img));
    // 处理脚本初始化前就已经加载失败的图片
    if (img.complete && img.naturalWidth === 0) {
      retryBrokenImage(img);
    }
  });
});
