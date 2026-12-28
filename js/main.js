const loader = document.getElementById("loader");

window.addEventListener("load", function () {
  setTimeout(function () {
    loader.classList.add("done");
  }, 600);
});

const root = document.documentElement;
const themeBtn = document.getElementById("themeBtn");
const menuBtn = document.getElementById("menuBtn");
const nav = document.getElementById("nav");

const savedTheme = localStorage.getItem("theme");
if (savedTheme) {
  root.setAttribute("data-theme", savedTheme);
}

themeBtn.addEventListener("click", function () {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", next);
  localStorage.setItem("theme", next);
});

menuBtn.addEventListener("click", function () {
  const isOpen = nav.classList.toggle("open");
  menuBtn.classList.toggle("open", isOpen);
  menuBtn.setAttribute("aria-expanded", isOpen);
  menuBtn.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
});

nav.querySelectorAll("a").forEach(function (link) {
  link.addEventListener("click", function () {
    nav.classList.remove("open");
    menuBtn.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Open menu");
  });
});

const items = document.querySelectorAll(".reveal");

const observer = new IntersectionObserver(
  function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("show");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);

items.forEach(function (item) {
  observer.observe(item);
});

const sections = document.querySelectorAll("main section[id]");
const navLinks = nav.querySelectorAll("a");

const spy = new IntersectionObserver(
  function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        navLinks.forEach(function (link) {
          link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
        });
      }
    });
  },
  { rootMargin: "-40% 0px -55% 0px" }
);

sections.forEach(function (section) {
  spy.observe(section);
});

const progress = document.getElementById("progress");

window.addEventListener("scroll", function () {
  const max = root.scrollHeight - root.clientHeight;
  progress.style.transform = "scaleX(" + (max ? root.scrollTop / max : 0) + ")";
}, { passive: true });

const filterSelect = document.getElementById("filterSelect");
const workCards = document.querySelectorAll(".work .card");
const emptyState = document.getElementById("emptyState");

filterSelect.addEventListener("change", function () {
  let count = 0;
  workCards.forEach(function (card) {
    const match = filterSelect.value === "all" || card.dataset.roles.split(" ").includes(filterSelect.value);
    card.hidden = !match;
    card.classList.toggle("enter", match);
    if (match) {
      count++;
    }
  });
  emptyState.hidden = count > 0;
});

const viewer = document.getElementById("viewer");
const viewerImg = document.getElementById("viewerImg");

document.querySelectorAll("button.thumb").forEach(function (thumb) {
  const img = thumb.querySelector("img");
  function done() {
    thumb.classList.add("loaded");
  }
  if (img.complete) {
    done();
  } else {
    img.addEventListener("load", done);
  }
  thumb.addEventListener("click", function () {
    viewerImg.src = img.src;
    viewerImg.alt = img.alt;
    viewer.showModal();
  });
});

document.getElementById("viewerClose").addEventListener("click", function () {
  viewer.close();
});

viewer.addEventListener("click", function (event) {
  if (event.target === viewer) {
    viewer.close();
  }
});

const form = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");

form.addEventListener("submit", async function (event) {
  event.preventDefault();
  const button = form.querySelector("button");
  button.disabled = true;
  formStatus.textContent = "Sending...";
  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" }
    });
    if (!response.ok) {
      throw new Error();
    }
    form.reset();
    formStatus.textContent = "Message sent. Thank you!";
  } catch (error) {
    formStatus.textContent = "Message not sent. Please email me instead.";
  }
  button.disabled = false;
});
