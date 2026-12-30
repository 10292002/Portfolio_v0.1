const videoModal = document.getElementById("videoModal");
const videoFrame = document.getElementById("videoFrame");
const toTop = document.getElementById("toTop");

function closeModal(modal) {
  if (!modal.open || modal.classList.contains("closing")) {
    return;
  }
  modal.classList.add("closing");
  modal.addEventListener("animationend", function () {
    modal.classList.remove("closing");
    modal.close();
  }, { once: true });
}

document.querySelectorAll("[data-open]").forEach(function (button) {
  button.addEventListener("click", function () {
    const current = button.closest("dialog");
    if (current) {
      current.close();
    }
    document.getElementById(button.dataset.open).showModal();
  });
});

document.querySelectorAll(".modal").forEach(function (modal) {
  modal.addEventListener("click", function (event) {
    if (event.target === modal || event.target.closest("[data-close]")) {
      closeModal(modal);
    }
  });
  modal.addEventListener("cancel", function (event) {
    event.preventDefault();
    closeModal(modal);
  });
});

function getVideoId(url) {
  const match = url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);
  return match ? match[1] : "";
}

document.querySelectorAll(".watch").forEach(function (button) {
  const id = getVideoId(button.dataset.video);
  button.disabled = !id;
  button.addEventListener("click", function () {
    const frame = document.createElement("iframe");
    frame.title = button.dataset.title + " demo video";
    frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    frame.allowFullscreen = true;
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.addEventListener("load", function () {
      videoFrame.classList.add("loaded");
    });
    frame.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0";
    document.getElementById("videoTitle").textContent = button.dataset.title;
    videoFrame.classList.remove("loaded");
    videoFrame.replaceChildren(frame);
    videoModal.showModal();
  });
});

videoModal.addEventListener("close", function () {
  videoFrame.replaceChildren();
});

window.addEventListener("scroll", function () {
  toTop.classList.toggle("show", window.scrollY > 500);
}, { passive: true });

toTop.addEventListener("click", function () {
  window.scrollTo({ top: 0 });
});