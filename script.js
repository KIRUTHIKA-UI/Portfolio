/* =========================================================
   Portfolio — script.js
   1. Settings
   2. Sticky nav + mobile menu
   3. Active nav link
   4. Reveal-on-scroll + skill bars
   5. Contact form validation and sending
   6. Small helpers (footer year, placeholder links)
   ========================================================= */

/* ---------- 1. Settings ---------- */

// TODO: your professional email address (also shown in index.html).
const CONTACT_EMAIL = "your.email@example.com";

// OPTIONAL: to receive messages without the visitor's email app, create a
// form at a form service (for example Formspree, Getform or Web3Forms) and
// paste its endpoint URL here, e.g. "https://formspree.io/f/abcdwxyz".
// While this is empty, the form opens the visitor's email app instead.
const FORM_ENDPOINT = "";

// Lets the CSS know JavaScript is running (enables the reveal animation).
document.documentElement.classList.add("js");

/* ---------- 2. Sticky nav + mobile menu ---------- */

const nav = document.getElementById("nav");
const navToggle = document.getElementById("navToggle");
const navMenu = document.getElementById("navMenu");
const navLinks = Array.from(document.querySelectorAll(".nav__link"));

// Add a background to the nav once the page is scrolled.
function updateNavBackground() {
  nav.classList.toggle("is-scrolled", window.scrollY > 10);
}
window.addEventListener("scroll", updateNavBackground, { passive: true });
updateNavBackground();

function setMenu(open) {
  navMenu.classList.toggle("is-open", open);
  nav.classList.toggle("menu-open", open);
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

navToggle.addEventListener("click", () => {
  setMenu(navToggle.getAttribute("aria-expanded") !== "true");
});

// Close the mobile menu after choosing a link, pressing Escape or tapping outside.
navLinks.forEach((link) => link.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenu(false);
});
document.addEventListener("click", (event) => {
  if (!nav.contains(event.target)) setMenu(false);
});

/* ---------- 3. Active nav link ---------- */

// Highlights the link of the section currently in the middle of the screen.
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === "#" + entry.target.id);
        });
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((section) => sectionObserver.observe(section));
}

/* ---------- 4. Reveal-on-scroll + skill bars ---------- */

const revealItems = document.querySelectorAll(".reveal");
const skills = document.querySelectorAll(".skill");

// Copy each skill's data-level into a CSS variable used for the bar width.
skills.forEach((skill) => {
  const level = Math.min(100, Math.max(0, Number(skill.dataset.level) || 0));
  skill.style.setProperty("--level", level + "%");
});

if ("IntersectionObserver" in window) {
  // Each element animates once, then is no longer observed.
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add(entry.target.classList.contains("skill") ? "is-filled" : "is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  revealItems.forEach((item) => revealObserver.observe(item));
  skills.forEach((skill) => revealObserver.observe(skill));
} else {
  // Very old browsers: show everything straight away.
  revealItems.forEach((item) => item.classList.add("is-visible"));
  skills.forEach((skill) => skill.classList.add("is-filled"));
}

/* ---------- 5. Contact form validation and sending ---------- */

const form = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// One rule per field: returns an error message, or "" when the value is fine.
const validators = {
  name: (value) => {
    if (!value) return "Please enter your name.";
    if (value.length < 2) return "Name must be at least 2 characters.";
    if (value.length > 100) return "Name must be 100 characters or fewer.";
    return "";
  },
  email: (value) => {
    if (!value) return "Please enter your email address.";
    if (value.length > 255 || !EMAIL_PATTERN.test(value)) return "Please enter a valid email address.";
    return "";
  },
  subject: (value) => {
    if (!value) return "Please enter a subject.";
    if (value.length < 3) return "Subject must be at least 3 characters.";
    if (value.length > 150) return "Subject must be 150 characters or fewer.";
    return "";
  },
  message: (value) => {
    if (!value) return "Please enter a message.";
    if (value.length < 10) return "Message must be at least 10 characters.";
    if (value.length > 1000) return "Message must be 1000 characters or fewer.";
    return "";
  },
};

// Validates one field, shows or clears its error, and returns true when valid.
function validateField(fieldName) {
  const input = form.elements[fieldName];
  const error = validators[fieldName](input.value.trim());
  document.getElementById(fieldName + "Error").textContent = error;
  input.closest(".field").classList.toggle("has-error", Boolean(error));
  input.setAttribute("aria-invalid", String(Boolean(error)));
  return !error;
}

function setStatus(text, type) {
  formStatus.textContent = text;
  formStatus.className = "form__status" + (type ? " is-" + type : "");
}

// Re-check a field when the visitor leaves it, and while fixing an error.
Object.keys(validators).forEach((fieldName) => {
  const input = form.elements[fieldName];
  input.addEventListener("blur", () => validateField(fieldName));
  input.addEventListener("input", () => {
    if (input.closest(".field").classList.contains("has-error")) validateField(fieldName);
  });
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  // Run every validator (no short-circuit, so all errors are shown at once).
  const results = Object.keys(validators).map(validateField);
  if (results.includes(false)) {
    setStatus("Please fix the highlighted fields.", "error");
    const firstInvalid = form.querySelector(".has-error input, .has-error textarea");
    if (firstInvalid) firstInvalid.focus();
    return;
  }

  const data = {
    name: form.elements.name.value.trim(),
    email: form.elements.email.value.trim(),
    subject: form.elements.subject.value.trim(),
    message: form.elements.message.value.trim(),
  };

  // No form service configured: hand the message to the visitor's email app.
  if (!FORM_ENDPOINT) {
    const body = data.message + "\n\n— " + data.name + " (" + data.email + ")";
    window.location.href =
      "mailto:" + CONTACT_EMAIL +
      "?subject=" + encodeURIComponent(data.subject) +
      "&body=" + encodeURIComponent(body);
    setStatus(
      "Your email app should now open with this message. (Direct sending is not set up yet — see FORM_ENDPOINT in script.js.)"
    );
    return;
  }

  // Form service configured: send the message in the background.
  const submitButton = form.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  setStatus("Sending…");
  try {
    const response = await fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error("Request failed");
    form.reset();
    setStatus("Thank you! Your message has been sent.", "success");
  } catch (error) {
    setStatus("Sorry, the message could not be sent. Please email me directly at " + CONTACT_EMAIL + ".", "error");
  } finally {
    submitButton.disabled = false;
  }
});

/* ---------- 6. Small helpers ---------- */

// Current year in the footer.
document.getElementById("year").textContent = new Date().getFullYear();

// Placeholder links (href="#") should not jump to the top of the page.
document.querySelectorAll("[data-placeholder-link]").forEach((link) => {
  link.addEventListener("click", (event) => {
    if (link.getAttribute("href") === "#") event.preventDefault();
  });
});
