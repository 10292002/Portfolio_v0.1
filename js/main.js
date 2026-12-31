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

const visibleSections = new Set();

const spy = new IntersectionObserver(
  function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        visibleSections.add(entry.target.id);
      } else {
        visibleSections.delete(entry.target.id);
      }
    });
    navLinks.forEach(function (link) {
      link.classList.toggle("active", visibleSections.has(link.getAttribute("href").slice(1)));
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
const viewerTitle = document.getElementById("viewerTitle");
const thumbs = Array.from(document.querySelectorAll("button.thumb"));
let gallery = [];
let current = 0;
let startX = null;

function showImage(index) {
  current = (index + gallery.length) % gallery.length;
  const img = gallery[current].querySelector("img");
  viewerImg.src = img.src;
  viewerImg.alt = img.alt;
  viewerTitle.textContent = gallery[current].closest(".card").querySelector("h3").textContent;
  viewerImg.classList.remove("swap");
  void viewerImg.offsetWidth;
  viewerImg.classList.add("swap");
}

thumbs.forEach(function (thumb) {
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
    gallery = thumbs.filter(function (item) {
      return !item.closest(".card").hidden;
    });
    showImage(gallery.indexOf(thumb));
    viewer.showModal();
  });
});

document.getElementById("viewerPrev").addEventListener("click", function () {
  showImage(current - 1);
});

document.getElementById("viewerNext").addEventListener("click", function () {
  showImage(current + 1);
});

viewer.addEventListener("keydown", function (event) {
  if (event.key === "ArrowLeft") {
    showImage(current - 1);
  }
  if (event.key === "ArrowRight") {
    showImage(current + 1);
  }
});

viewerImg.addEventListener("pointerdown", function (event) {
  startX = event.clientX;
});

viewerImg.addEventListener("pointerup", function (event) {
  if (startX !== null && Math.abs(event.clientX - startX) > 50) {
    showImage(current + (event.clientX < startX ? 1 : -1));
  }
  startX = null;
});

document.getElementById("viewerClose").addEventListener("click", function () {
  viewer.close();
});

viewer.addEventListener("click", function (event) {
  if (event.target === viewer) {
    viewer.close();
  }
});

document.querySelectorAll("[data-inquiry]").forEach(function (button) {
  button.addEventListener("click", function () {
    document.querySelector("#contactForm textarea").value = "Hi Johari, I need a " + button.dataset.inquiry + ". ";
  });
});

const shareBtn = document.getElementById("shareBtn");
const shareStatus = document.getElementById("shareStatus");

shareBtn.addEventListener("click", async function () {
  const url = shareBtn.dataset.url;
  try {
    if (navigator.share) {
      await navigator.share({ title: document.title, url: url });
    } else {
      await navigator.clipboard.writeText(url);
      shareStatus.textContent = "Link copied.";
    }
  } catch (error) {
    if (error.name !== "AbortError") {
      shareStatus.textContent = url;
    }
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