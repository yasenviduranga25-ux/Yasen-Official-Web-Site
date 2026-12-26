(() => {
  const config = window.PORTFOLIO_CONFIG || {};
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  // Contact icons: update the values in js/config.js.
  $$("[data-contact]").forEach(link => {
    const type = link.dataset.contact;
    const value = config.contacts?.[type];
    if (!value || value.includes("YOUR-")) {
      link.classList.add("is-unconfigured");
      link.title = "Add your " + type + " link in js/config.js";
      link.addEventListener("click", event => event.preventDefault());
      return;
    }
    link.href = type === "email" ? "mailto:" + value : value;
    if (type !== "email") { link.target = "_blank"; link.rel = "noopener noreferrer"; }
  });
  $$("[data-github-profile]").forEach(a => {
    a.href = `https://github.com/${config.githubUsername || ""}`;
  });
  $$("[data-year]").forEach(el => el.textContent = new Date().getFullYear());

  // Theme preference.
  const themeButtons = $$(".theme-toggle");
  const storedTheme = localStorage.getItem("portfolio-theme");
  if (storedTheme === "dark") document.body.classList.add("dark-mode");
  const updateThemeButtons = () => themeButtons.forEach(btn => {
    const dark = document.body.classList.contains("dark-mode");
    const icon = $("i", btn);
    if (icon) icon.className = dark ? "fa-solid fa-sun" : "fa-solid fa-moon";
    const label = $("span", btn);
    if (label) label.textContent = dark ? "Light mode" : "Dark mode";
    btn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
  });
  updateThemeButtons();
  themeButtons.forEach(btn => btn.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    localStorage.setItem("portfolio-theme", document.body.classList.contains("dark-mode") ? "dark" : "light");
    updateThemeButtons();
  }));

  // Inner-page collapsible sidebar.
  const sidePanel = $("#side-panel");
  const collapseButton = $(".sidebar-collapse");
  if (sidePanel) {
    if (localStorage.getItem("portfolio-sidebar") === "collapsed") sidePanel.classList.add("collapsed");
    collapseButton?.addEventListener("click", () => {
      sidePanel.classList.toggle("collapsed");
      localStorage.setItem("portfolio-sidebar", sidePanel.classList.contains("collapsed") ? "collapsed" : "expanded");
    });
    $(".mobile-side-open")?.addEventListener("click", () => sidePanel.classList.toggle("mobile-open"));
    document.addEventListener("click", event => {
      if (window.innerWidth <= 760 && sidePanel.classList.contains("mobile-open") &&
          !sidePanel.contains(event.target) && !event.target.closest(".mobile-side-open")) {
        sidePanel.classList.remove("mobile-open");
      }
    });
  }

  // Mobile navigation on the home page.
  const menuButton = $(".mobile-menu-toggle");
  menuButton?.addEventListener("click", () => $(".topbar")?.classList.toggle("menu-open"));
  $$(".main-nav a").forEach(a => a.addEventListener("click", () => $(".topbar")?.classList.remove("menu-open")));

  // Home presentation: slide and background transition together.
  const slides = $$(".hero-slide");
  const backgrounds = $$(".hero-background");
  const dots = $$("[data-go-slide]");
  if (slides.length) {
    let current = 0;
    let timer;
    const showSlide = index => {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => slide.classList.toggle("active", i === current));
      backgrounds.forEach((bg, i) => bg.classList.toggle("active", i === current));
      dots.forEach((dot, i) => dot.classList.toggle("active", i === current));
      const counter = $("#slide-current");
      if (counter) counter.textContent = String(current + 1).padStart(2, "0");
    };
    const start = () => { clearInterval(timer); timer = setInterval(() => showSlide(current + 1), 6500); };
    dots.forEach(dot => dot.addEventListener("click", () => { showSlide(Number(dot.dataset.goSlide)); start(); }));
    showSlide(0); start();
    document.addEventListener("visibilitychange", () => document.hidden ? clearInterval(timer) : start());
  }

  // Home navigation active state while scrolling.
  if (document.body.classList.contains("home-page") && "IntersectionObserver" in window) {
    const sections = ["home", "about", "projects", "certifications"].map(id => document.getElementById(id)).filter(Boolean);
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          $$(".main-nav a").forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id));
        }
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    sections.forEach(section => observer.observe(section));
  }

  // Escape key closes any open dialog.
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") $$(".modal-backdrop.open").forEach(modal => modal.classList.remove("open"));
  });
})();

function slowScrollTo(target, duration = 1200) {
    const targetElement = document.querySelector(target);

    if (!targetElement) return;

    const startPosition = window.scrollY;
    const targetPosition =
        targetElement.getBoundingClientRect().top + window.scrollY;

    const distance = targetPosition - startPosition;
    let startTime = null;

    function animation(currentTime) {
        if (startTime === null) startTime = currentTime;

        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Ease-in-out effect
        const ease = progress < 0.5
            ? 2 * progress * progress
            : 1 - Math.pow(-2 * progress + 2, 2) / 2;

        window.scrollTo(0, startPosition + distance * ease);

        if (progress < 1) {
            requestAnimationFrame(animation);
        }
    }

    requestAnimationFrame(animation);
}


// =================================
// CERTIFICATION TAB SWITCHING
// =================================

const certificationTabs = document.querySelectorAll(".cert-tab");

const certificationContents = document.querySelectorAll(
    ".cert-content"
);

certificationTabs.forEach(tab => {
    tab.addEventListener("click", () => {
        // Remove active class from all tabs
        certificationTabs.forEach(item => {
            item.classList.remove("active");
        });
        // Hide all content sections
        certificationContents.forEach(content => {
            content.classList.remove("active");
        });
        // Activate selected tab
        tab.classList.add("active");
        // Show selected content
        const selectedContent = document.getElementById(
            tab.dataset.tab
        );
        if (selectedContent) {
            selectedContent.classList.add("active");
        }
    });
});
