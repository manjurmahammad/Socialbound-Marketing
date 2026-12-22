/* ==========================================================================
   Socialbound Marketing — Main JavaScript
   ========================================================================== */

/* ==========================================================================
   CONFIG BLOCK — EDIT YOUR DETAILS HERE
   Replace the placeholder values below with your real business details.
   ========================================================================== */
const CONFIG = {
  // Enter your WhatsApp number with country code, no "+" or spaces (e.g. "919876543210")
  WHATSAPP_NUMBER: "91XXXXXXXXXX",

  // Pre-filled WhatsApp messages
  WHATSAPP_DEFAULT_MESSAGE: "Hi Socialbound, I would like to know more about your services",
  WHATSAPP_CONSULTATION_MESSAGE: "Hi Socialbound, I would like to book a consultation to discuss my business goals.",

  // Business email address
  CONTACT_EMAIL: "hello@socialboundmarketing.com",

  // Social media profile URLs (applied to all Instagram, Facebook & LinkedIn icons)
  INSTAGRAM_URL: "https://www.instagram.com/yourprofile",
  FACEBOOK_URL: "https://www.facebook.com/yourpage",
  LINKEDIN_URL: "https://www.linkedin.com/company/yourcompany"
};

/* ==========================================================================
   INITIALIZATION
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  // Smooth page-load fade-in
  requestAnimationFrame(() => {
    document.body.classList.remove("page-loading");
  });

  applyConfigLinks();
  initThemeToggle();
  initNavbarAndProgress();
  initRotatingTagline();
  initScrollReveal();
  initFaqAccordion();
  initForms();
  updateFooterYear();
});

/* ==========================================================================
   1. APPLY CONFIG VALUES (WHATSAPP, EMAIL, SOCIAL LINKS)
   ========================================================================== */
function buildWhatsAppUrl(message) {
  const cleanNumber = CONFIG.WHATSAPP_NUMBER.replace(/[\s+\-()]/g, "");
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

function formatWhatsAppDisplay(rawNumber) {
  const cleaned = rawNumber.replace(/[\s+\-()]/g, "");
  if (cleaned.startsWith("91") && cleaned.length > 2) {
    return `+91 ${cleaned.slice(2)}`;
  }
  return `+${cleaned}`;
}

function applyConfigLinks() {
  // Floating WhatsApp button
  const floatBtn = document.getElementById("whatsapp-float");
  if (floatBtn) {
    floatBtn.href = buildWhatsAppUrl(CONFIG.WHATSAPP_DEFAULT_MESSAGE);
  }

  // Contact section WhatsApp card
  const contactWaLink = document.getElementById("contact-whatsapp-link");
  const contactWaText = document.getElementById("contact-whatsapp-text");
  if (contactWaLink) {
    contactWaLink.href = buildWhatsAppUrl(CONFIG.WHATSAPP_DEFAULT_MESSAGE);
  }
  if (contactWaText) {
    contactWaText.textContent = formatWhatsAppDisplay(CONFIG.WHATSAPP_NUMBER);
  }

  // "Book a Consultation" button
  const consultationBtn = document.getElementById("book-consultation-btn");
  if (consultationBtn) {
    consultationBtn.href = buildWhatsAppUrl(CONFIG.WHATSAPP_CONSULTATION_MESSAGE);
  }

  // Contact email link & text
  const emailLink = document.getElementById("contact-email-link");
  const emailText = document.getElementById("contact-email-text");
  if (emailLink) {
    emailLink.href = `mailto:${CONFIG.CONTACT_EMAIL}`;
  }
  if (emailText) {
    emailText.textContent = CONFIG.CONTACT_EMAIL;
  }

  // Social media icons (Contact section & Footer)
  document.querySelectorAll(".js-instagram-link").forEach((link) => {
    link.href = CONFIG.INSTAGRAM_URL;
  });
  document.querySelectorAll(".js-facebook-link").forEach((link) => {
    link.href = CONFIG.FACEBOOK_URL;
  });
  document.querySelectorAll(".js-linkedin-link").forEach((link) => {
    link.href = CONFIG.LINKEDIN_URL;
  });
}

/* ==========================================================================
   2. DARK / LIGHT THEME TOGGLE WITH LEFT-TO-RIGHT WIPE ANIMATION
   Uses View Transitions API when supported, with a smooth overlay fallback.
   Respects prefers-reduced-motion.
   ========================================================================== */
function initThemeToggle() {
  const toggleBtn = document.getElementById("theme-toggle");
  const overlay = document.getElementById("theme-wipe-overlay");
  if (!toggleBtn) return;

  const setTheme = (theme) => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("sb-theme", theme);
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
    toggleBtn.setAttribute(
      "aria-label",
      theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
    );
  };

  // Sync aria-label with initial theme
  const initialTheme = document.documentElement.getAttribute("data-theme") || "dark";
  toggleBtn.setAttribute(
    "aria-label",
    initialTheme === "dark" ? "Switch to light theme" : "Switch to dark theme"
  );

  let isAnimating = false;

  toggleBtn.addEventListener("click", () => {
    if (isAnimating) return;

    const currentTheme = document.documentElement.getAttribute("data-theme") || "dark";
    const nextTheme = currentTheme === "dark" ? "light" : "dark";
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Instant switch if user prefers reduced motion
    if (prefersReducedMotion) {
      setTheme(nextTheme);
      return;
    }

    // Primary: View Transitions API (clip-path wipe left -> right in style.css)
    if (typeof document.startViewTransition === "function") {
      isAnimating = true;
      const transition = document.startViewTransition(() => {
        setTheme(nextTheme);
      });
      transition.finished.finally(() => {
        isAnimating = false;
      });
      return;
    }

    // Fallback: Full-screen overlay slides in from left -> switches theme -> fades out
    if (overlay) {
      isAnimating = true;
      overlay.style.backgroundColor = nextTheme === "dark" ? "#070b18" : "#f6f8fc";
      overlay.classList.remove("is-fading");
      // Force reflow before adding animation class
      void overlay.offsetWidth;
      overlay.classList.add("is-wiping");

      setTimeout(() => {
        setTheme(nextTheme);
        overlay.classList.remove("is-wiping");
        overlay.classList.add("is-fading");

        setTimeout(() => {
          overlay.classList.remove("is-fading");
          overlay.style.transform = "";
          isAnimating = false;
        }, 360);
      }, 450);
    } else {
      setTheme(nextTheme);
    }
  });
}

/* ==========================================================================
   3. NAVBAR, ANIMATED UNDERLINE, SCROLL PROGRESS & MOBILE SLIDE-IN MENU
   ========================================================================== */
function initNavbarAndProgress() {
  const navbar = document.getElementById("navbar");
  const progressBar = document.getElementById("scroll-progress");
  const navToggle = document.getElementById("nav-toggle");
  const navClose = document.getElementById("nav-close");
  const navMenu = document.getElementById("nav-menu");
  const navBackdrop = document.getElementById("nav-backdrop");
  const navLinks = document.querySelectorAll(".nav-link");
  const indicator = document.getElementById("nav-indicator");
  const sections = document.querySelectorAll("main section[id]");

  const updateIndicator = (activeLink) => {
    if (!indicator || window.innerWidth <= 768) return;
    if (!activeLink || activeLink.classList.contains("nav-cta")) {
      indicator.style.opacity = "0";
      return;
    }
    indicator.style.opacity = "1";
    indicator.style.width = `${activeLink.offsetWidth - 20}px`;
    indicator.style.transform = `translateX(${activeLink.offsetLeft + 10}px)`;
  };

  const handleScroll = () => {
    const scrollTop = window.scrollY;

    // Navbar scrolled glass effect
    if (navbar) {
      navbar.classList.toggle("scrolled", scrollTop > 20);
    }

    // Top scroll progress bar (transform scaleX for smooth performance)
    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;
      progressBar.style.transform = `scaleX(${progress})`;
    }

    // Active section highlight
    let currentId = "home";
    sections.forEach((section) => {
      const sectionTop = section.offsetTop - 130;
      if (scrollTop >= sectionTop) {
        currentId = section.getAttribute("id");
      }
    });

    let activeLink = null;
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute("href") === `#${currentId}`;
      link.classList.toggle("active", isMatch);
      if (isMatch) activeLink = link;
    });
    updateIndicator(activeLink);
  };

  window.addEventListener("scroll", handleScroll, { passive: true });
  window.addEventListener("resize", () => {
    const activeLink = document.querySelector(".nav-link.active");
    updateIndicator(activeLink);
  });
  handleScroll();

  // Mobile slide-in menu controls
  const openMenu = () => {
    navMenu?.classList.add("is-open");
    navToggle?.classList.add("is-open");
    navToggle?.setAttribute("aria-expanded", "true");
    navBackdrop?.classList.add("is-visible");
    document.body.style.overflow = "hidden";
  };

  const closeMenu = () => {
    navMenu?.classList.remove("is-open");
    navToggle?.classList.remove("is-open");
    navToggle?.setAttribute("aria-expanded", "false");
    navBackdrop?.classList.remove("is-visible");
    document.body.style.overflow = "";
  };

  navToggle?.addEventListener("click", () => {
    if (navMenu?.classList.contains("is-open")) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  navClose?.addEventListener("click", closeMenu);
  navBackdrop?.addEventListener("click", closeMenu);
  navLinks.forEach((link) => link.addEventListener("click", closeMenu));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navMenu?.classList.contains("is-open")) {
      closeMenu();
      navToggle?.focus();
    }
  });
}

/* ==========================================================================
   4. HERO ROTATING TAGLINE
   ========================================================================== */
function initRotatingTagline() {
  const el = document.getElementById("rotating-tagline");
  if (!el) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion) return;

  const phrases = [
    "SEO • Social Media • Content • Branding",
    "Strategy • Creative • Organic Growth • Paid Ads",
    "Campaigns • Video Editing • Brand Messaging"
  ];
  let index = 0;

  setInterval(() => {
    el.classList.add("is-switching");
    setTimeout(() => {
      index = (index + 1) % phrases.length;
      el.textContent = phrases[index];
      el.classList.remove("is-switching");
    }, 340);
  }, 3400);
}

/* ==========================================================================
   5. SCROLL REVEAL (IntersectionObserver with variations + stagger)
   ========================================================================== */
function initScrollReveal() {
  const revealElements = document.querySelectorAll("[data-reveal]");
  if (!revealElements.length) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -32px 0px"
    }
  );

  revealElements.forEach((el) => observer.observe(el));
}

/* ==========================================================================
   6. SMOOTH FAQ ACCORDION
   ========================================================================== */
function initFaqAccordion() {
  const faqItems = document.querySelectorAll(".faq-item");
  if (!faqItems.length) return;

  faqItems.forEach((item) => {
    const button = item.querySelector(".faq-question");
    const answer = item.querySelector(".faq-answer");
    if (!button || !answer) return;

    button.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");

      faqItems.forEach((otherItem) => {
        if (otherItem !== item && otherItem.classList.contains("open")) {
          closeFaqItem(otherItem);
        }
      });

      if (isOpen) {
        closeFaqItem(item);
      } else {
        openFaqItem(item);
      }
    });
  });
}

function openFaqItem(item) {
  const button = item.querySelector(".faq-question");
  const answer = item.querySelector(".faq-answer");
  if (answer._closeTimer) {
    clearTimeout(answer._closeTimer);
    answer._closeTimer = null;
  }
  answer.hidden = false;
  void answer.offsetHeight;
  item.classList.add("open");
  button.setAttribute("aria-expanded", "true");
}

function closeFaqItem(item) {
  const button = item.querySelector(".faq-question");
  const answer = item.querySelector(".faq-answer");
  item.classList.remove("open");
  button.setAttribute("aria-expanded", "false");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion) {
    answer.hidden = true;
    return;
  }

  if (answer._closeTimer) {
    clearTimeout(answer._closeTimer);
  }
  answer._closeTimer = setTimeout(() => {
    if (!item.classList.contains("open")) {
      answer.hidden = true;
    }
    answer._closeTimer = null;
  }, 340);
}

/* ==========================================================================
   7. FORM VALIDATION & SUBMISSION HANDLERS
   --------------------------------------------------------------------------
   HOW TO CONNECT TO FORMSPREE OR EMAILJS:
   - Formspree: Add `action="https://formspree.io/f/YOUR_FORM_ID" method="POST"`
     on the <form> or send a `fetch("https://formspree.io/f/YOUR_FORM_ID", {
     method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })`
     inside the submit handler below.
   - EmailJS: Include the EmailJS SDK script in index.html, initialize it with
     your public key, and call `emailjs.sendForm("YOUR_SERVICE_ID", "YOUR_TEMPLATE_ID", form)`
     where indicated below.
   ========================================================================== */
function initForms() {
  setupFormValidation("contact-form", "contact-feedback", {
    successMessage:
      "Thank you for reaching out! We have received your enquiry and will get back to you shortly."
  });

  setupFormValidation("career-form", "career-feedback", {
    successMessage:
      "Thank you for your expression of interest! We have received your details and will keep them on file for future opportunities."
  });
}

function setupFormValidation(formId, feedbackId, options) {
  const form = document.getElementById(formId);
  const feedback = document.getElementById(feedbackId);
  if (!form || !feedback) return;

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    feedback.className = "form-feedback";
    feedback.textContent = "";
    const fields = form.querySelectorAll("input, textarea");
    fields.forEach((field) => field.classList.remove("input-error"));

    let firstInvalidField = null;
    let errorMessage = "";

    for (const field of fields) {
      const value = field.value.trim();

      if (field.hasAttribute("required") && !value) {
        field.classList.add("input-error");
        if (!firstInvalidField) {
          firstInvalidField = field;
          errorMessage = "Please fill in all required fields.";
        }
        continue;
      }

      if (field.type === "email" && value && !emailPattern.test(value)) {
        field.classList.add("input-error");
        if (!firstInvalidField) {
          firstInvalidField = field;
          errorMessage = "Please enter a valid email address.";
        }
        continue;
      }

      if (field.type === "url" && value) {
        try {
          new URL(value);
        } catch {
          field.classList.add("input-error");
          if (!firstInvalidField) {
            firstInvalidField = field;
            errorMessage = "Please enter a valid URL starting with https:// or http://";
          }
        }
      }
    }

    if (firstInvalidField) {
      feedback.textContent = errorMessage;
      feedback.classList.add("is-error");
      firstInvalidField.focus();
      return;
    }

    /*
     * Optional Backend Hook:
     * Replace this simulated success block with fetch() to Formspree
     * or emailjs.sendForm(...) when you are ready to go live.
     */
    feedback.textContent = options.successMessage;
    feedback.classList.add("is-success");
    form.reset();
  });
}

/* ==========================================================================
   8. FOOTER YEAR
   ========================================================================== */
function updateFooterYear() {
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
}
