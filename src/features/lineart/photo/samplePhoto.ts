// Draws the example sideboard shown before the user picks a photo; every number below is drawing geometry
// on a fixed 1000×760 px canvas, so it stays local to this file.
const WIDTH = 1000;
const HEIGHT = 760;
const FLOOR_Y = 560;
const JPEG_MIME = "image/jpeg";
const JPEG_QUALITY = 0.92;
const FULL_TURN = Math.PI * 2;

const drawWallAndFloor = (x: CanvasRenderingContext2D): void => {
  let gr = x.createLinearGradient(0, 0, 0, FLOOR_Y);
  gr.addColorStop(0, "#e9e4dc");
  gr.addColorStop(1, "#d8d1c6");
  x.fillStyle = gr;
  x.fillRect(0, 0, WIDTH, FLOOR_Y);
  gr = x.createLinearGradient(0, FLOOR_Y, 0, HEIGHT);
  gr.addColorStop(0, "#b99a76");
  gr.addColorStop(1, "#9c7c58");
  x.fillStyle = gr;
  x.fillRect(0, FLOOR_Y, WIDTH, HEIGHT - FLOOR_Y);
  x.strokeStyle = "rgba(90,60,30,.25)";
  for (let i = 0; i < 12; i++) {
    x.beginPath();
    x.moveTo(i * 90, FLOOR_Y);
    x.lineTo(i * 90 - 60, HEIGHT);
    x.stroke();
  }
  x.fillStyle = "rgba(0,0,0,.18)";
  x.beginPath();
  x.ellipse(500, 640, 380, 26, 0, 0, FULL_TURN);
  x.fill();
};

const drawSideboard = (x: CanvasRenderingContext2D): void => {
  x.fillStyle = "#4a3524";
  for (const [left, top] of [
    [170, FLOOR_Y],
    [808, FLOOR_Y],
  ] as const) {
    const splay = left > WIDTH / 2 ? 8 : -8;
    x.beginPath();
    x.moveTo(left, top);
    x.lineTo(left + 22, top);
    x.lineTo(left + 14 + splay, top + 80);
    x.lineTo(left + 6 + splay, top + 80);
    x.fill();
  }
  const gr = x.createLinearGradient(140, 300, 860, FLOOR_Y);
  gr.addColorStop(0, "#a8744a");
  gr.addColorStop(1, "#7a4f2e");
  x.fillStyle = gr;
  x.fillRect(140, 300, 720, 260);
  x.fillStyle = "#c08b5c";
  x.fillRect(130, 286, 740, 18);
  x.strokeStyle = "rgba(60,35,15,.12)";
  for (let i = 0; i < 40; i++) {
    const y = 310 + i * 6;
    x.beginPath();
    x.moveTo(140, y);
    x.bezierCurveTo(400, y + 8, 600, y - 8, 860, y + 3);
    x.stroke();
  }
  for (let k = 0; k < 3; k++) {
    const left = 158 + k * 236;
    x.strokeStyle = "#5b3a20";
    x.lineWidth = 3;
    x.strokeRect(left, 318, 220, 224);
    x.fillStyle = "#d9c08a";
    x.beginPath();
    x.arc(left + (k === 1 ? 110 : k ? 24 : 196), 430, 7, 0, FULL_TURN);
    x.fill();
  }
};

const drawVase = (x: CanvasRenderingContext2D): void => {
  const gr = x.createLinearGradient(560, 150, 640, 286);
  gr.addColorStop(0, "#3d6b7a");
  gr.addColorStop(1, "#21414c");
  x.fillStyle = gr;
  x.beginPath();
  x.moveTo(585, 286);
  x.bezierCurveTo(545, 240, 570, 190, 592, 170);
  x.lineTo(612, 170);
  x.bezierCurveTo(634, 190, 660, 240, 618, 286);
  x.fill();
  x.strokeStyle = "#4f6b3a";
  x.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    x.beginPath();
    x.moveTo(602, 172);
    x.quadraticCurveTo(560 + i * 22, 110, 540 + i * 30, 70 + i * 6);
    x.stroke();
  }
};

/** A JPEG of an illustrated sideboard, so the tool shows a result before any photo is chosen. */
export const samplePhoto = (): Promise<Blob> => {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const x = canvas.getContext("2d");
  if (!x) return Promise.reject(new Error("2D canvas unavailable"));
  drawWallAndFloor(x);
  drawSideboard(x);
  drawVase(x);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), JPEG_MIME, JPEG_QUALITY));
};
