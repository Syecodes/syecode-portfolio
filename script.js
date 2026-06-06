const revealElements = document.querySelectorAll(".reveal");
const themeToggle = document.querySelector(".theme-toggle");
const statusButton = document.querySelector(".status-pill");
const root = document.documentElement;

const statuses = [
  { key: "available", label: "Available" },
  { key: "busy", label: "Busy" },
  { key: "break", label: "On a Break" }
];

function revealWithObserver() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16 }
  );

  revealElements.forEach((element) => observer.observe(element));
}

function revealWithGsap() {
  gsap.registerPlugin(ScrollTrigger);

  revealElements.forEach((element) => {
    gsap.to(element, {
      scrollTrigger: {
        trigger: element,
        start: "top 86%",
        once: true
      },
      opacity: 1,
      y: 0,
      duration: 0.75,
      ease: "power3.out"
    });
  });
}

function setTheme(theme) {
  root.dataset.theme = theme;
  localStorage.setItem("theme", theme);

  const isLight = theme === "light";
  themeToggle.setAttribute("aria-pressed", String(isLight));
  themeToggle.setAttribute("aria-label", `Switch to ${isLight ? "dark" : "light"} mode`);
  themeToggle.querySelector(".toggle-text").textContent = isLight ? "Light" : "Dark";
}

function setupThemeToggle() {
  const savedTheme = localStorage.getItem("theme");
  const preferredTheme = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";

  setTheme(savedTheme || preferredTheme);

  themeToggle.addEventListener("click", () => {
    setTheme(root.dataset.theme === "light" ? "dark" : "light");
  });
}

function setStatus(index) {
  const status = statuses[index % statuses.length];
  statusButton.dataset.status = status.key;
  statusButton.dataset.statusIndex = String(index % statuses.length);
  statusButton.querySelector(".status-text").textContent = status.label;
  statusButton.setAttribute("aria-label", `Current status: ${status.label}. Click to change.`);
}

function setupStatusButton() {
  setStatus(0);

  statusButton.addEventListener("click", () => {
    const nextIndex = Number(statusButton.dataset.statusIndex || 0) + 1;
    setStatus(nextIndex);
  });
}

window.addEventListener("DOMContentLoaded", () => {
  setupThemeToggle();
  setupStatusButton();

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion) {
    revealElements.forEach((element) => element.classList.add("is-visible"));
    return;
  }

  if (window.gsap && window.ScrollTrigger) {
    revealWithGsap();
  } else {
    revealWithObserver();
  }
});
