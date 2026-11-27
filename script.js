const image = document.getElementById("slideImage");
const video = document.getElementById("slideVideo");
const currentLabel = document.getElementById("current");
const totalLabel = document.getElementById("total");
const progressBar = document.getElementById("progressBar");
const previousButton = document.getElementById("previous");
const fullscreenButton = document.getElementById("fullscreen");
const sidebar = document.getElementById("sidebar");
const menuButton = document.getElementById("menuButton");
const closeMenu = document.getElementById("closeMenu");
const thumbnails = document.getElementById("thumbnails");
const slideChip = document.getElementById("slideChip");
const moduleName = document.getElementById("moduleName");

const totalSlides = 20;
let currentSlide = 1;

totalLabel.textContent = String(totalSlides);

for (let number = 1; number <= totalSlides; number++) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "thumbnail";
  button.setAttribute("aria-label", `Ir para o slide ${number}`);
  button.dataset.slide = String(number);

  const preview = document.createElement("img");
  preview.alt = `Miniatura do slide ${number}`;
  preview.src = number === 16
    ? "slides/slide-16-poster.jpg"
    : `slides/slide-${String(number).padStart(2, "0")}.jpg`;

  button.appendChild(preview);
  button.addEventListener("click", () => {
    showSlide(number);
    sidebar.classList.remove("open");
  });
  thumbnails.appendChild(button);
}

function showSlide(number) {
  currentSlide = Math.max(1, Math.min(totalSlides, number));
  const isVideoSlide = currentSlide === 16;

  image.classList.toggle("active", !isVideoSlide);
  video.classList.toggle("active", isVideoSlide);

  if (isVideoSlide) {
    video.play().catch(() => {});
  } else {
    video.pause();
    image.src = `slides/slide-${String(currentSlide).padStart(2, "0")}.jpg`;
  }

  currentLabel.textContent = String(currentSlide);
  slideChip.textContent = String(currentSlide).padStart(2, "0");
  slideChip.style.display = "grid";
  progressBar.style.width = `${(currentSlide / totalSlides) * 100}%`;
  document.querySelectorAll(".thumbnail").forEach((thumbnail) => {
    thumbnail.classList.toggle(
      "active",
      Number(thumbnail.dataset.slide) === currentSlide
    );
  });
  history.replaceState(null, "", `#slide-${currentSlide}`);
}

function nextSlide() {
  showSlide(currentSlide === totalSlides ? 1 : currentSlide + 1);
}

function previousSlide() {
  showSlide(currentSlide === 1 ? totalSlides : currentSlide - 1);
}

previousButton.addEventListener("click", previousSlide);
document.getElementById("next").addEventListener("click", nextSlide);
menuButton.addEventListener("click", () => sidebar.classList.toggle("open"));
closeMenu.addEventListener("click", () => sidebar.classList.remove("open"));
fullscreenButton.addEventListener("click", () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen().catch(() => {});
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight" || event.key === "PageDown" || event.key === " ") {
    event.preventDefault();
    nextSlide();
  } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
    event.preventDefault();
    previousSlide();
  } else if (event.key === "Home") {
    showSlide(1);
  } else if (event.key === "End") {
    showSlide(totalSlides);
  } else if (event.key.toLowerCase() === "f") {
    fullscreenButton.click();
  }
});

let wheelLocked = false;
document.addEventListener("wheel", (event) => {
  if (wheelLocked || Math.abs(event.deltaY) < 12) return;
  wheelLocked = true;
  event.deltaY > 0 ? nextSlide() : previousSlide();
  window.setTimeout(() => {
    wheelLocked = false;
  }, 650);
}, { passive: true });

let touchStartX = 0;
document.addEventListener("touchstart", (event) => {
  touchStartX = event.changedTouches[0].clientX;
}, { passive: true });

document.addEventListener("touchend", (event) => {
  const distance = event.changedTouches[0].clientX - touchStartX;
  if (Math.abs(distance) > 60) {
    distance < 0 ? nextSlide() : previousSlide();
  }
}, { passive: true });

const hashMatch = location.hash.match(/slide-(\d+)/);
showSlide(hashMatch ? Number(hashMatch[1]) : 1);
