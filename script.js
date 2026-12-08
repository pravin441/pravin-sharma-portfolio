(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Footer Year ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- 2. Toast Notification Helper ---------- */
  const toastContainer = document.getElementById("toast-container");
  const showToast = (message, type = "info") => {
    if (!toastContainer) return;
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<span class="toast-dot" aria-hidden="true"></span><span></span>`;
    toast.querySelector("span:last-child").textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
      toast.style.transition = "opacity 0.2s ease, transform 0.2s ease";
      setTimeout(() => toast.remove(), 220);
    }, 3200);
  };

  /* ---------- 3. Theme Toggle ---------- */
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");

  const applyTheme = (theme, save, announce = false) => {
    root.setAttribute("data-theme", theme);
    if (themeBtn) {
      themeBtn.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
      );
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#080B14" : "#F8FAFC");
    if (save) {
      try {
        localStorage.setItem("theme", theme);
      } catch (e) {
        /* localStorage unavailable */
      }
    }
    if (announce) {
      showToast(`Switched to ${theme} theme`);
    }
  };

  applyTheme(root.getAttribute("data-theme") === "light" ? "light" : "dark", false, false);
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next, true, true);
    });
  }

  /* ---------- 4. Scroll Progress, Navbar Blur & Back-to-Top ---------- */
  const navbar = document.getElementById("navbar");
  const progressBar = document.getElementById("scroll-progress-bar");
  const backToTopBtn = document.getElementById("back-to-top");

  const updateScrollUI = () => {
    const scrollY = window.scrollY;
    if (navbar) navbar.classList.toggle("scrolled", scrollY > 16);
    if (backToTopBtn) backToTopBtn.classList.toggle("visible", scrollY > 420);
    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(Math.max(scrollY / docHeight, 0), 1) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    }
  };

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* ---------- 5. Mobile Navigation Menu ---------- */
  const navToggle = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");

  const setMenuOpen = (open) => {
    if (!navToggle || !navMenu) return;
    navMenu.classList.toggle("open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      setMenuOpen(!navMenu.classList.contains("open"));
    });
    navMenu.addEventListener("click", (e) => {
      if (e.target.closest("a")) setMenuOpen(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navMenu.classList.contains("open")) {
        setMenuOpen(false);
        navToggle.focus();
      }
    });
    document.addEventListener("click", (e) => {
      if (navMenu.classList.contains("open") && !e.target.closest("#navbar")) {
        setMenuOpen(false);
      }
    });
    window.matchMedia("(min-width: 768px)").addEventListener("change", (m) => {
      if (m.matches) setMenuOpen(false);
    });
  }

  /* ---------- 6. Active Navigation Highlighting ---------- */
  const navLinks = [...document.querySelectorAll(".nav-links a[href^='#']")];
  const observedSections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const setActiveNav = (id) => {
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("active", isMatch);
      if (isMatch) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  };

  if ("IntersectionObserver" in window && observedSections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveNav(entry.target.id);
        });
      },
      { rootMargin: "-42% 0px -50% 0px", threshold: 0 }
    );
    observedSections.forEach((sec) => navObserver.observe(sec));
  }

  /* ---------- 7. Scroll Reveal & Timeline Line Animation ---------- */
  const revealTargets = document.querySelectorAll(".reveal");
  const timelineTargets = document.querySelectorAll("[data-timeline]");

  if ("IntersectionObserver" in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          revealObserver.unobserve(el);
          el.classList.add("in");
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -36px 0px" }
    );

    revealTargets.forEach((el, idx) => {
      const siblings = el.parentElement ? [...el.parentElement.children] : [];
      const siblingIndex = Math.max(0, siblings.indexOf(el));
      el.style.transitionDelay = `${Math.min(siblingIndex, 4) * 55}ms`;
      if (idx >= 0) revealObserver.observe(el);
    });

    const timelineObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            timelineObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    timelineTargets.forEach((tl) => timelineObserver.observe(tl));
  } else {
    revealTargets.forEach((el) => el.classList.add("in"));
    timelineTargets.forEach((tl) => tl.classList.add("in"));
  }

  /* ---------- 8. Desktop Custom Cursor Follower ---------- */
  const cursor = document.getElementById("cursor-follower");
  const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (cursor && isFinePointer && !reduceMotion) {
    let mouseX = -100;
    let mouseY = -100;
    let curX = -100;
    let curY = -100;
    let rafId = null;

    const renderCursor = () => {
      curX += (mouseX - curX) * 0.22;
      curY += (mouseY - curY) * 0.22;
      const offset = cursor.classList.contains("hovering") ? 22 : 14;
      cursor.style.transform = `translate3d(${curX - offset}px, ${curY - offset}px, 0)`;
      rafId = requestAnimationFrame(renderCursor);
    };

    document.addEventListener("mousemove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursor.classList.add("visible");
      if (!rafId) rafId = requestAnimationFrame(renderCursor);
    });

    document.addEventListener("mouseleave", () => {
      cursor.classList.remove("visible");
    });

    document.addEventListener("mouseover", (e) => {
      const interactive = e.target.closest("a, button, .card-interactive, input, textarea");
      cursor.classList.toggle("hovering", Boolean(interactive));
    });
  }

  /* ---------- 9. Project Filtering ---------- */
  const filterBtns = [...document.querySelectorAll(".filter-btn")];
  const projectCards = [...document.querySelectorAll(".project-card")];
  const projectsCount = document.getElementById("projects-count");

  if (filterBtns.length && projectCards.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.dataset.filter || "all";
        filterBtns.forEach((b) => b.classList.toggle("active", b === btn));

        let visible = 0;
        projectCards.forEach((card) => {
          const techs = (card.dataset.tech || "").split(/\s+/);
          const match = filter === "all" || techs.includes(filter);
          card.hidden = !match;
          if (match) {
            visible += 1;
            card.classList.add("in");
          }
        });

        if (projectsCount) {
          projectsCount.textContent = `Showing ${visible} of ${projectCards.length} projects`;
        }
      });
    });
  }

  /* ---------- 10. Project Detail Modal ---------- */
  const PROJECT_DATA = {
    studysphere: {
      category: "Personal Project · MERN Stack",
      title: "StudySphere",
      subtitle: "Student Learning and Assignment Management System",
      description:
        "A full-stack MERN web platform built so students and teachers can manage assignments, deadlines, instructions, and file submissions in one unified workspace.",
      features: [
        "Separate student and teacher access roles",
        "Assignment creation with detailed instructions and deadlines",
        "File-upload submission workflow for students",
        "Deadline tracking across upcoming and due work",
        "Submission status monitoring (submitted, pending, completed)",
        "Responsive interface across desktop and mobile devices",
      ],
      tech: ["React.js", "Node.js", "Express.js", "MongoDB"],
      note: "Live deployment URL is not yet published. Source code is available on GitHub.",
      repoUrl: "https://github.com/pravin441/Studysphere",
      demoUrl: null,
    },
    vendorverify: {
      category: "Internship Project · Civora Nexus (FSD-117)",
      title: "VendorVerify",
      subtitle: "Smart QR Authentication System",
      description:
        "A web application for QR-based vendor authentication built during the five-week CivoraX Internship Program at Civora Nexus (5 Jan 2026 – 11 Feb 2026).",
      features: [
        "QR code integration for vendor verification flows",
        "User authentication and protected endpoints",
        "Structured backend logic and validation",
        "REST API integration between client and server",
        "Developed with daily Git/GitHub workflows and mentor code reviews",
      ],
      tech: ["QR Code Integration", "Authentication", "Backend Logic", "REST APIs"],
      note: "Built as an internship project (Project ID: FSD-117). Public repository and live deployment links are not currently listed.",
      repoUrl: null,
      demoUrl: null,
    },
  };

  const modal = document.getElementById("project-modal");
  const modalClose = document.getElementById("modal-close");
  const modalCategory = document.getElementById("modal-category");
  const modalTitle = document.getElementById("modal-title");
  const modalSubtitle = document.getElementById("modal-subtitle");
  const modalDesc = document.getElementById("modal-desc");
  const modalFeatures = document.getElementById("modal-features");
  const modalTech = document.getElementById("modal-tech");
  const modalNote = document.getElementById("modal-note");
  const modalActions = document.getElementById("modal-actions");
  let lastFocusedEl = null;

  const openProjectModal = (key) => {
    const data = PROJECT_DATA[key];
    if (!modal || !data) return;

    lastFocusedEl = document.activeElement;
    modalCategory.textContent = data.category;
    modalTitle.textContent = data.title;
    modalSubtitle.textContent = data.subtitle;
    modalDesc.textContent = data.description;

    modalFeatures.innerHTML = "";
    data.features.forEach((feat) => {
      const li = document.createElement("li");
      li.textContent = feat;
      modalFeatures.appendChild(li);
    });

    modalTech.innerHTML = "";
    data.tech.forEach((t) => {
      const li = document.createElement("li");
      li.className = "tech-tag";
      li.textContent = t;
      modalTech.appendChild(li);
    });

    if (data.note) {
      modalNote.hidden = false;
      modalNote.textContent = data.note;
    } else {
      modalNote.hidden = true;
    }

    modalActions.innerHTML = "";
    if (data.repoUrl) {
      const a = document.createElement("a");
      a.href = data.repoUrl;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.className = "btn btn-primary btn-sm";
      a.textContent = "Open GitHub Repository";
      modalActions.appendChild(a);
    }

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    if (modalClose) modalClose.focus();
  };

  const closeProjectModal = () => {
    if (!modal || !modal.classList.contains("open")) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  };

  document.querySelectorAll("[data-project-modal]").forEach((btn) => {
    btn.addEventListener("click", () => openProjectModal(btn.dataset.projectModal));
  });

  if (modalClose) modalClose.addEventListener("click", closeProjectModal);
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeProjectModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeProjectModal();
  });

  /* Unavailable demo / private repo toast feedback */
  document.querySelectorAll("[data-demo-unavailable]").forEach((btn) => {
    btn.addEventListener("click", () => {
      showToast(`${btn.dataset.demoUnavailable}: live demo link is not deployed yet.`);
    });
  });

  document.querySelectorAll("[data-repo-unavailable]").forEach((btn) => {
    btn.addEventListener("click", () => {
      showToast(`${btn.dataset.repoUnavailable}: internship repository is private.`);
    });
  });

  /* ---------- 11. Resume Download & Copy Email Feedback ---------- */
  document.querySelectorAll("[data-resume-download]").forEach((link) => {
    link.addEventListener("click", () => {
      showToast("Downloading Pravin_Sharma_Resume.pdf", "success");
    });
  });

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy;
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        btn.textContent = "Copied!";
        showToast("Email copied to clipboard", "success");
        setTimeout(() => {
          btn.textContent = "Copy";
        }, 2000);
      } catch (e) {
        showToast(`Email: ${value}`);
      }
    });
  });

  /* ---------- 12. GitHub Activity (Live Public API + Verified Fallback) ---------- */
  const ghReposGrid = document.getElementById("github-repos-grid");
  const ghReposCount = document.getElementById("gh-repos-count");
  const ghFollowersCount = document.getElementById("gh-followers-count");
  const ghAvatar = document.getElementById("gh-avatar");
  const ghBio = document.getElementById("gh-bio");

  const FALLBACK_REPOS = [
    {
      name: "Studysphere",
      html_url: "https://github.com/pravin441/Studysphere",
      description: "Student Learning and Assignment Management System built with MongoDB, Express.js, React.js, and Node.js.",
      language: "JavaScript",
      stargazers_count: null,
    },
    {
      name: "pravin-sharma-portfolio",
      html_url: "https://github.com/pravin441",
      description: "Personal developer portfolio showcasing MERN stack projects, skills, and internship experience.",
      language: "HTML / CSS / JS",
      stargazers_count: null,
    },
  ];

  const renderRepos = (repos) => {
    if (!ghReposGrid) return;
    ghReposGrid.innerHTML = "";
    repos.slice(0, 4).forEach((repo) => {
      const card = document.createElement("article");
      card.className = "card card-interactive repo-card";

      const head = document.createElement("div");
      head.className = "repo-head";

      const link = document.createElement("a");
      link.className = "repo-name";
      link.href = repo.html_url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.innerHTML = `<svg class="icon icon-sm" style="color:var(--accent-primary)" aria-hidden="true"><use href="#i-repo"/></svg><span></span>`;
      link.querySelector("span").textContent = repo.name;

      const extIcon = document.createElement("span");
      extIcon.innerHTML = `<svg class="icon icon-sm" style="color:var(--text-secondary)" aria-hidden="true"><use href="#i-ext"/></svg>`;
      head.append(link, extIcon);

      const desc = document.createElement("p");
      desc.className = "repo-desc";
      desc.textContent = repo.description || "Repository hosted on GitHub.";

      const meta = document.createElement("div");
      meta.className = "repo-meta";
      const lang = document.createElement("span");
      lang.className = "repo-lang";
      lang.innerHTML = `<span class="repo-lang-dot" aria-hidden="true"></span><span></span>`;
      lang.querySelector("span:last-child").textContent = repo.language || "Web";
      meta.appendChild(lang);

      if (typeof repo.stargazers_count === "number") {
        const stars = document.createElement("span");
        stars.textContent = `★ ${repo.stargazers_count}`;
        meta.appendChild(stars);
      }

      card.append(head, desc, meta);
      ghReposGrid.appendChild(card);
    });
  };

  const loadGitHubData = async () => {
    if (!ghReposGrid) return;
    try {
      const [userRes, reposRes] = await Promise.all([
        fetch("https://api.github.com/users/pravin441"),
        fetch("https://api.github.com/users/pravin441/repos?sort=updated&per_page=4"),
      ]);

      if (!userRes.ok || !reposRes.ok) throw new Error("GitHub API unavailable");

      const user = await userRes.json();
      const repos = await reposRes.json();

      if (ghReposCount && typeof user.public_repos === "number") {
        ghReposCount.textContent = String(user.public_repos);
      }
      if (ghFollowersCount && typeof user.followers === "number") {
        ghFollowersCount.textContent = String(user.followers);
      }
      if (ghAvatar && user.avatar_url) {
        ghAvatar.src = user.avatar_url;
      }
      if (ghBio && user.bio) {
        ghBio.textContent = user.bio;
      }

      if (Array.isArray(repos) && repos.length > 0) {
        renderRepos(repos);
      } else {
        renderRepos(FALLBACK_REPOS);
      }
    } catch (e) {
      if (ghReposCount) ghReposCount.textContent = "GitHub";
      if (ghFollowersCount) ghFollowersCount.textContent = "Active";
      renderRepos(FALLBACK_REPOS);
    }
  };

  loadGitHubData();

  /* ---------- 13. Contact Form Validation & Submission ---------- */
  const form = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");

  if (form && formStatus) {
    const fields = {
      name: form.elements["name"],
      email: form.elements["email"],
      subject: form.elements["subject"],
      message: form.elements["message"],
    };

    const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const errorFor = (key) => document.getElementById(`${key}-error`);

    const validators = {
      name: (v) => (!v ? "Please enter your name." : v.length < 2 ? "Name must be at least 2 characters." : ""),
      email: (v) => (!v ? "Please enter your email." : !EMAIL_REGEX.test(v) ? "Enter a valid email address." : ""),
      subject: (v) => (!v ? "Please add a subject." : v.length < 3 ? "Subject must be at least 3 characters." : ""),
      message: (v) =>
        !v
          ? "Please write a message."
          : v.length < 10
          ? `Message must be at least 10 characters (${v.length} so far).`
          : "",
    };

    const validateField = (key) => {
      const msg = validators[key](fields[key].value.trim());
      const errEl = errorFor(key);
      if (errEl) errEl.textContent = msg;
      fields[key].setAttribute("aria-invalid", String(Boolean(msg)));
      return !msg;
    };

    const setStatus = (msg, type = "") => {
      formStatus.textContent = msg;
      formStatus.className = `form-status ${type}`.trim();
    };

    Object.keys(fields).forEach((key) => {
      fields[key].addEventListener("blur", () => validateField(key));
      fields[key].addEventListener("input", () => {
        if (fields[key].getAttribute("aria-invalid") === "true") validateField(key);
      });
    });

    const counter = document.getElementById("message-count");
    if (counter && fields.message) {
      fields.message.addEventListener("input", () => {
        counter.textContent = `${fields.message.value.length} / 500`;
      });
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const results = Object.keys(fields).map(validateField);
      const firstInvalid = Object.keys(fields).find((_, idx) => !results[idx]);

      if (firstInvalid) {
        setStatus("Please fix the highlighted fields.", "err");
        fields[firstInvalid].focus();
        return;
      }

      const accessKey = form.elements["access_key"]?.value?.trim();
      if (!accessKey || accessKey === "YOUR_ACCESS_KEY") {
        setStatus("Form endpoint key not configured yet. Please email ps3400486@gmail.com directly.", "err");
        showToast("Contact form needs a Web3Forms access key — please email directly.", "error");
        return;
      }

      const submitBtn = document.getElementById("submit-btn");
      if (submitBtn) submitBtn.disabled = true;
      setStatus("Sending message...");

      try {
        const res = await fetch(form.action, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(Object.fromEntries(new FormData(form))),
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setStatus("Message sent successfully. Thank you — I'll reply soon!", "ok");
          showToast("Message sent successfully!", "success");
          form.reset();
          if (counter) counter.textContent = "0 / 500";
          Object.keys(fields).forEach((k) => fields[k].removeAttribute("aria-invalid"));
        } else {
          setStatus("Could not send the message. Please email ps3400486@gmail.com directly.", "err");
          showToast("Could not send message", "error");
        }
      } catch (err) {
        setStatus("Network error. Please try again or email ps3400486@gmail.com.", "err");
        showToast("Network error while sending", "error");
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }
})();
