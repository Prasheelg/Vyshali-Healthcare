// ---------------------------------------------------------------
// CLINIC SETTINGS: put the clinic's real numbers here.
// Use digits only with country code, e.g. "919876543210".
// Until these are filled in, the call buttons and the form fall
// back to a message instead of dialling a wrong number.
// ---------------------------------------------------------------
const CLINIC = {
  phone: "919400777599",    // main appointment line (second line: 94007 77199)
  whatsapp: "919400777599", // confirm this number uses WhatsApp
};

// Sessions (24h clock), Monday (1) to Saturday (6). Sunday (0) closed.
const SESSIONS = [
  { open: 9, close: 14 },
  { open: 18, close: 21 },
];
const OPEN_DAYS = [1, 2, 3, 4, 5, 6];

document.getElementById("year").textContent = new Date().getFullYear();

// Optional photos: each <img class="photo"> shows only if its file exists in /images.
document.querySelectorAll("img.photo").forEach((img) => {
  const shown = () => {
    img.parentElement.classList.add("has-photo");
    const gallery = img.closest(".gallery-section");
    if (gallery) gallery.hidden = false;
  };
  const missing = () => {
    const fig = img.closest("figure");
    if (fig) fig.remove(); else img.remove();
  };
  if (img.complete) (img.naturalWidth ? shown() : missing());
  else {
    img.addEventListener("load", shown);
    img.addEventListener("error", missing);
  }
});

// Phone links
const phoneLinks = document.querySelectorAll("[data-phone-link]");
phoneLinks.forEach((a) => {
  if (CLINIC.phone) {
    a.href = `tel:+${CLINIC.phone}`;
    if (!a.classList.contains("fab")) a.textContent = formatPhone(CLINIC.phone);
  } else {
    a.href = "#contact";
    if (a.classList.contains("fab")) a.style.display = "none";
    else a.textContent = "Phone number coming soon";
  }
});

function formatPhone(p) {
  const d = p.replace(/\D/g, "");
  if (d.startsWith("91") && d.length === 12) return `+91 ${d.slice(2, 7)} ${d.slice(7)}`;
  return `+${d}`;
}

// Mobile nav
const toggle = document.querySelector(".nav-toggle");
const links = document.getElementById("nav-links");
toggle.addEventListener("click", () => {
  const open = links.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
});
links.addEventListener("click", (e) => {
  if (e.target.closest("a")) {
    links.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  }
});

// Header border on scroll
const header = document.querySelector(".site-header");
const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Open / closed status, using India time regardless of visitor's timezone
function istNow() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata", weekday: "short", hour: "numeric", minute: "numeric", hour12: false,
  }).formatToParts(new Date());
  const get = (t) => parts.find((p) => p.type === t).value;
  const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return { day: dayMap[get("weekday")], hour: Number(get("hour")) % 24 + Number(get("minute")) / 60 };
}

function fmt(h) {
  const suffix = h >= 12 ? "PM" : "AM";
  const hr = h % 12 || 12;
  return `${hr}:00 ${suffix}`;
}

(function updateStatus() {
  const { day, hour } = istNow();
  const row = document.querySelector(`#hours-body tr[data-day="${day}"]`);
  if (row) row.classList.add("today");

  const badge = document.querySelector(".hero-badge");
  const title = badge.querySelector("strong");
  const text = document.getElementById("today-status");

  if (!OPEN_DAYS.includes(day)) {
    badge.classList.add("closed");
    title.textContent = "Closed today";
    text.textContent = "Opens Monday at 9:00 AM";
    return;
  }
  const current = SESSIONS.find((s) => hour >= s.open && hour < s.close);
  if (current) {
    title.textContent = "Open now";
    text.textContent = `Until ${fmt(current.close)}`;
    return;
  }
  badge.classList.add("closed");
  const next = SESSIONS.find((s) => hour < s.open);
  title.textContent = "Closed now";
  if (next) text.textContent = `Opens today at ${fmt(next.open)}`;
  else text.textContent = day === 6 ? "Opens Monday at 9:00 AM" : "Opens tomorrow at 9:00 AM";
})();

// "Book with Dr. X" buttons preselect the doctor
document.querySelectorAll("[data-doctor]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.getElementById("doctor").value = btn.dataset.doctor;
  });
});

// Appointment form -> WhatsApp
const form = document.getElementById("appt-form");
const msg = document.getElementById("form-msg");
const dateInput = document.getElementById("date");
const todayISO = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
dateInput.min = todayISO;

form.addEventListener("submit", (e) => {
  e.preventDefault();
  msg.className = "form-msg";
  msg.textContent = "";

  let ok = true;
  form.querySelectorAll("[required]").forEach((el) => {
    const valid = el.checkValidity();
    el.closest(".field").classList.toggle("invalid", !valid);
    if (!valid) ok = false;
  });
  if (!ok) {
    msg.classList.add("error");
    msg.textContent = "Please fill in your name, a valid mobile number and a date.";
    return;
  }

  const selectedDay = new Date(dateInput.value + "T00:00:00").getDay();
  if (!OPEN_DAYS.includes(selectedDay)) {
    dateInput.closest(".field").classList.add("invalid");
    msg.classList.add("error");
    msg.textContent = "The clinic is closed on Sundays. Please pick another date.";
    return;
  }

  const data = Object.fromEntries(new FormData(form));
  const dateText = new Date(data.date + "T00:00:00").toLocaleDateString("en-IN", {
    weekday: "short", day: "numeric", month: "short", year: "numeric",
  });
  const text = [
    "Hello Vyshali Healthcare, I would like to book an appointment.",
    `Name: ${data.name}`,
    `Mobile: ${data.phone}`,
    `Doctor: ${data.doctor}`,
    `Date: ${dateText}, ${data.slot}`,
    data.reason ? `Reason: ${data.reason}` : "",
  ].filter(Boolean).join("\n");

  if (!CLINIC.whatsapp) {
    msg.classList.add("error");
    msg.textContent = "Online booking isn't set up yet. Please visit or call the clinic.";
    return;
  }
  window.open(`https://wa.me/${CLINIC.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  msg.classList.add("ok");
  msg.textContent = "WhatsApp opened with your request. Press send to complete it.";
  form.reset();
});

// Reveal-on-scroll
const revealTargets = document.querySelectorAll(".section-head, .strip-card, .collage, .about-copy, .panel, .doctor, .band-inner, .timings-grid > *, .appt-grid > *, .contact-card, .footer-grid > *");
if ("IntersectionObserver" in window) {
  revealTargets.forEach((el) => {
    el.classList.add("reveal");
    const sibs = [...el.parentElement.children].filter((c) => c.matches(".panel, .doctor, .footer-grid > *"));
    const i = sibs.indexOf(el);
    if (i > 0) el.style.transitionDelay = `${i * 90}ms`;
  });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        setTimeout(() => (entry.target.style.transitionDelay = ""), 1200);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealTargets.forEach((el) => io.observe(el));
}
