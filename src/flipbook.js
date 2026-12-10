import { placeIds } from "./art.js";
// Milliseconds per frame; the reveal and final tableau have room to breathe.
export const timings = {
  pingpong: [800, 500, 500, 700, 3000],
  bento: [800, 500, 500, 700, 3000],
  skate: [800, 500, 500, 700, 3000],
  paper: [800, 500, 500, 700, 3000],
  magic: [800, 500, 500, 800, 3000],
  cycle: [800, 500, 500, 700, 3000],
  planetarium: [800, 500, 700, 500, 3000],
  bowling: [800, 500, 500, 700, 3000],
  jelly: [800, 500, 500, 700, 3000],
  kite: [800, 500, 700, 500, 3000],
  knit: [800, 700, 500, 500, 3000],
  weather: [800, 500, 700, 500, 3000],
  photo: [800, 500, 500, 700, 3000],
  laundry: [500, 800, 500, 700, 3000],
  railway: [800, 500, 700, 500, 3000],
  pottery: [800, 500, 700, 500, 3000],
  salon: [500, 700, 800, 500, 3000],
  gallery: [500, 800, 500, 700, 3000],
  dumpling: [700, 500, 500, 800, 3000],
  tailor: [800, 500, 500, 700, 3000],
  castle: [500, 800, 500, 700, 3000],
  library: [500, 800, 500, 700, 3000],
  clock: [800, 500, 500, 700, 3000],
  stage: [500, 800, 500, 700, 3000],
  post: [500, 500, 800, 500, 3000],
  river: [500, 500, 700, 500, 3000],
  cloud: [500, 500, 500, 800, 3000],
  forest: [500, 800, 500, 500, 3000],
  moon: [500, 700, 500, 500, 3000],
  sea: [500, 500, 700, 500, 3000],
  snow: [500, 700, 500, 500, 3000],
  garden: [500, 500, 700, 700, 3000],
};
export function frames(place) {
  if (!placeIds.includes(place)) throw new Error("Unknown flipbook");
  return timings[place].map((duration, i) => ({
    src: `/art/flipbooks/v1/${place}/frame-${i + 1}.webp`,
    duration,
  }));
}
let cancel = () => {};
export function stopFlipbook() {
  cancel();
  cancel = () => {};
}
export async function playFlipbook(button) {
  const box = button.closest("[data-flipbook]");
  if (box.dataset.playing === "true") {
    stopFlipbook();
    return;
  }
  stopFlipbook();
  const sequence = frames(box.dataset.flipbook);
  const picture = box.querySelector("img");
  const status = box.querySelector("[role=status]");
  let stopped = false,
    timer;
  box.dataset.playing = "true";
  button.textContent = "とめる";
  status.textContent = "えをよういしているよ…";
  cancel = () => {
    stopped = true;
    clearTimeout(timer);
    box.dataset.playing = "false";
    button.textContent = "もういちどみる";
    status.textContent = "";
  };
  try {
    await Promise.all(
      sequence.map(
        ({ src }) =>
          new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = resolve;
            img.onerror = reject;
            img.src = src;
          }),
      ),
    );
    if (stopped || !box.isConnected) return;
    status.textContent = "";
    let index = 0;
    const show = () => {
      if (stopped || !box.isConnected) return;
      picture.src = sequence[index].src;
      box.querySelector(".flipbook-count").textContent =
        `${index + 1} / ${sequence.length}`;
      timer = setTimeout(() => {
        index = (index + 1) % sequence.length;
        show();
      }, sequence[index].duration);
    };
    show();
  } catch {
    if (stopped) return;
    stopFlipbook();
    status.textContent = "えをよみこめなかったよ。もういちどためしてね。";
  }
}
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopFlipbook();
  });
  window.addEventListener("pagehide", stopFlipbook);
}
