const items = {
  oxford: { title: "01 / 레드 옥스포드", src: "assets/textile-oxford.jpg" },
  taffeta: { title: "02 / 화이트 실크 타프타", src: "assets/textile-taffeta.jpg" },
  cells: { title: "Mood / 붉은 세포", src: "assets/mood-cells.png" },
  molecule: { title: "Mood / 분홍빛 구체", src: "assets/mood-molecule.png" },
  network: { title: "Mood / 붉은 신경망", src: "assets/mood-network.png" },
  wave: { title: "Mood / 파도", src: "assets/mood-wave.png" },
  knit: { title: "Volume / 니트와 비즈", src: "assets/knit.jpg" },
  thread: { title: "Line / 붉은 실", src: "assets/thread.jpg" },
  look: { title: "Look 01 / INNER WAVE", src: "assets/look.jpg" },
  "look-front": { title: "Look 01 / 정면", src: "assets/lookbook-front.jpg" },
  "look-side": { title: "Look 01 / 측면", src: "assets/lookbook-side.jpg" },
  "look-back": { title: "Look 01 / 뒷모습", src: "assets/lookbook-back.jpg" },
  pleats: { title: "Pleats / 플리츠", src: "assets/pleats.jpg" },
  waist: { title: "Eyelets / 허리선과 붉은 실", src: "assets/waist.jpg" },
  portrait: { title: "Look 01 / 포트레이트", src: "assets/look.jpg" },
  mood: { title: "INNER WAVE / 무드보드", src: "assets/moodboard.jpg" },
};

const coverVideo = document.querySelector(".cover-video");
const playbackButton = document.querySelector(".cover-playback");
const playbackIcon = playbackButton.querySelector(".playback-icon");
const playbackLabel = playbackButton.querySelector(".playback-label");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let wantsPlayback = !reducedMotion.matches;
let coverVisible = false;

function syncPlaybackButton() {
  const paused = coverVideo.paused;
  playbackButton.setAttribute("aria-label", paused ? "배경 영상 재생" : "배경 영상 일시정지");
  playbackIcon.textContent = paused ? "▶" : "Ⅱ";
  playbackLabel.textContent = paused ? "PLAY VIDEO" : "PAUSE VIDEO";
}

function syncCoverPlayback() {
  if (wantsPlayback && coverVisible && !document.hidden) {
    coverVideo.play().catch(syncPlaybackButton);
  } else {
    coverVideo.pause();
  }
}

playbackButton.hidden = false;
playbackButton.addEventListener("click", () => {
  wantsPlayback = coverVideo.paused;
  if (wantsPlayback) coverVideo.play().catch(syncPlaybackButton);
  else coverVideo.pause();
});
coverVideo.addEventListener("play", syncPlaybackButton);
coverVideo.addEventListener("pause", syncPlaybackButton);
coverVideo.addEventListener("error", () => { playbackButton.hidden = true; });
document.addEventListener("visibilitychange", syncCoverPlayback);
reducedMotion.addEventListener("change", () => {
  wantsPlayback = !reducedMotion.matches;
  syncCoverPlayback();
});
new IntersectionObserver(([entry]) => {
  coverVisible = entry.intersectionRatio >= .25;
  syncCoverPlayback();
}, { threshold: .25 }).observe(coverVideo);

const dialog = document.querySelector(".lightbox");
const dialogTitle = document.querySelector("#lightbox-title");
const dialogContent = document.querySelector(".lightbox-content");
const motion = matchMedia("(min-width: 800px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)");
const finePointer = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
let opener;

for (const button of document.querySelectorAll(".media")) {
  button.addEventListener("pointermove", (event) => {
    if (!finePointer.matches || event.pointerType !== "mouse") return;
    const bounds = button.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    button.style.setProperty("--dx", `${x * Math.min(24, bounds.width * .11)}px`);
    button.style.setProperty("--dy", `${y * Math.min(24, bounds.height * .11)}px`);
    button.style.setProperty("--zoom", "1.13");
  });

  button.addEventListener("pointerleave", () => {
    for (const property of ["--dx", "--dy", "--zoom"]) button.style.removeProperty(property);
  });

  button.addEventListener("click", () => {
    opener = button;
    const item = items[button.dataset.item];
    dialogTitle.textContent = item.title;
    const media = document.createElement("img");
    media.src = item.src;
    media.alt = button.querySelector("img").alt;

    dialogContent.replaceChildren(media);
    dialog.showModal();
  });
}

dialog.addEventListener("click", (event) => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
});

dialog.addEventListener("close", () => {
  dialogContent.replaceChildren();
  opener?.focus({ preventScroll: true });
});

const header = document.querySelector(".site-header");
const chapters = [...document.querySelectorAll(".chapter")].map((chapter) => ({
  chapter,
  sheet: chapter.querySelector(".sheet"),
  link: document.querySelector(`nav a[href="#${chapter.id}"]`),
}));
let frame = 0;
let chapterBounds = [];
let headerHeight = 0;

function measure() {
  headerHeight = header.offsetHeight;
  chapterBounds = chapters.map(({ chapter }) => ({ top: chapter.offsetTop, height: chapter.offsetHeight }));
  queueUpdate();
}

function update() {
  frame = 0;
  const position = window.scrollY + headerHeight;
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  let active = 0;

  chapters.forEach(({ sheet }, index) => {
    const { top, height } = chapterBounds[index];
    if (top <= position + Math.min(window.innerHeight * .32, 190)) active = index;

    if (!motion.matches || index === chapters.length - 1) {
      sheet.style.removeProperty("--page-transform");
      sheet.style.removeProperty("--page-light");
      return;
    }

    const scrolled = position - top - Math.max(0, height - window.innerHeight + headerHeight);
    const distance = Math.max(0, Math.min(scrolled, window.innerHeight - headerHeight));
    const progress = distance / (window.innerHeight - headerHeight);
    sheet.style.setProperty("--page-transform",
      `translateY(${distance}px) perspective(1400px) rotateX(${progress * -7}deg) scale(${1 - progress * .045})`);
    sheet.style.setProperty("--page-light", 1 - progress * .14);
  });

  if (atEnd) active = chapters.length - 1;
  chapters.forEach(({ link }, index) => {
    if (index === active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

function queueUpdate() {
  if (!frame) frame = requestAnimationFrame(update);
}

window.addEventListener("scroll", queueUpdate, { passive: true });
window.addEventListener("resize", measure);
motion.addEventListener("change", measure);
const observer = new ResizeObserver(measure);
for (const { chapter } of chapters) observer.observe(chapter);
document.fonts.ready.then(measure);
measure();
