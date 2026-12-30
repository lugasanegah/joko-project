import type { ReelsBeat } from './episodes';
import type { Frame } from './timeline';

export const choicePrompt = { ctaLine: 'Ketik comment 1 atau 2', extraSeconds: 10 } as const;

// Canvas and accessible preview buttons share this 1080 × 1920 layout.
export const choiceCards = [
  { number: 1, label: 'leftLabel', back: 'tarot-back-left.png', x: 46, y: 734, w: 436, h: 699 },
  { number: 2, label: 'rightLabel', back: 'tarot-back-right.png', x: 524, y: 734, w: 436, h: 699 },
] as const;
type Card = typeof choiceCards[number];
export type PreviewChoice = 0 | Card['number'];
type Vote = NonNullable<ReelsBeat['cliffhanger']>;

function titleLines(c: CanvasRenderingContext2D, text: string) {
  const words = text.split(' ');
  let lines = [text];
  let width = c.measureText(text).width;
  for (let split = 1; split < words.length; split++) {
    const pair = [words.slice(0, split).join(' '), words.slice(split).join(' ')];
    const widest = Math.max(...pair.map(line => c.measureText(line).width));
    if (widest < width) { lines = pair; width = widest; }
  }
  return lines;
}

// Fit complete pairs of pulses to the shot, with equal screen time for both options.
export function choiceGlow(number: Card['number'], local: number, duration: number, preview?: PreviewChoice) {
  if (preview) return preview === number ? 1 : 0;
  if (local <= 0 || local >= duration) return 0;
  const cycles = Math.max(1, Math.round(duration / 2.4));
  const wave = Math.sin(2 * Math.PI * cycles * local / duration);
  return Math.max(0, number === 1 ? wave : -wave);
}

function panel(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  border = '#f4c577',
) {
  c.fillStyle = color;
  c.strokeStyle = border;
  c.lineWidth = 4;
  c.beginPath();
  c.roundRect(x, y, w, h, 10);
  c.fill();
  c.stroke();
}

function highlight(c: CanvasRenderingContext2D, card: Card, strength: number) {
  if (!strength) return;
  const { x, y, w, h } = card;
  c.save();
  c.globalAlpha = strength;
  c.strokeStyle = '#fff8c4';
  c.shadowColor = '#ffbd24';
  c.shadowBlur = 32;
  c.lineWidth = 12;
  c.beginPath();
  c.roundRect(x - 5, y - 5, w + 10, h + 10, 24);
  c.stroke();
  c.fillStyle = '#fffade';
  for (const [cx, cy] of [[x + 8, y + 24], [x + w - 8, y + h - 24]]) {
    const r = 34 * strength;
    c.beginPath();
    c.moveTo(cx, cy - r);
    c.quadraticCurveTo(cx, cy, cx + r, cy);
    c.quadraticCurveTo(cx, cy, cx, cy + r);
    c.quadraticCurveTo(cx, cy, cx - r, cy);
    c.quadraticCurveTo(cx, cy, cx, cy - r);
    c.fill();
  }
  c.restore();
}

export function drawChoiceCards(c: CanvasRenderingContext2D, vote: Vote, images: Record<string, HTMLImageElement>,
  frame: Frame, title: string, question: string, preview?: PreviewChoice) {
  c.save();
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.shadowColor = 'transparent';
  panel(c, 46, 148, 914, 138, '#190f2af5');
  c.fillStyle = '#ffe19b';
  c.font = '900 28px Arial, sans-serif';
  c.fillText(title, 503, 188, 854);
  c.fillStyle = '#fff9eb';
  c.font = '900 42px Arial, sans-serif';
  c.fillText(question, 503, 244, 864);

  for (const card of choiceCards) {
    const { w, h, x, y, number } = card;
    const cx = x + w / 2;
    const cy = y + h / 2;
    c.drawImage(images[card.back], x, y, w, h);

    const label = vote[card.label];
    const size = label.length > 26 ? 32 : label.length > 20 ? 35 : 40;
    c.font = '900 ' + size + 'px Arial, sans-serif';
    const lines = titleLines(c, label);
    const height = lines.length * (size + 4) + 34;
    const boxCenterY = cy + 44;
    panel(c, x + 22, boxCenterY - height / 2, w - 44, height, 'rgba(22, 12, 38, 0.52)', 'rgba(244, 197, 119, 0.72)');
    c.save();
    c.shadowColor = 'rgba(10, 5, 18, 0.92)';
    c.shadowBlur = 10;
    c.shadowOffsetY = 2;
    c.fillStyle = '#fff9eb';
    lines.forEach((line, i) => {
      const baseline = boxCenterY + 2 + (i - (lines.length - 1) / 2) * (size + 4);
      c.fillText(line, cx, baseline, w - 76);
    });
    c.restore();
    highlight(c, card, choiceGlow(number, frame.local, frame.duration, preview));

    // Number badge placed cleanly OUTSIDE below the card so the tarot art stays unobstructed.
    const badgeY = y + h + 16;
    panel(c, cx - 84, badgeY, 168, 62, number === 1 ? '#9e283a' : '#204ba4');
    c.font = '900 40px Arial, sans-serif';
    c.fillStyle = '#fff9eb';
    c.fillText(String(number), cx, badgeY + 33);
  }
  panel(c, 46, 1528, 914, 78, '#71283e');
  c.fillStyle = '#fff1ae';
  c.font = '900 38px Arial, sans-serif';
  c.fillText(vote.ctaLine, 503, 1569, 864);
  c.restore();
}
