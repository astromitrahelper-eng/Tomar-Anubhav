import type { ShayariPost } from '../types';

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    if (!para.trim()) {
      lines.push('');
      continue;
    }
    const words = para.split(/\s+/);
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

export function downloadShayariCardPng(post: ShayariPost): boolean {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  // Background Soft Lavender to Light Cream gradient
  const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
  grad.addColorStop(0, '#F5EEFA');
  grad.addColorStop(0.55, '#FDFBF8');
  grad.addColorStop(1, '#FAEAF1');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1350);

  // Subtle decorative border frame
  ctx.strokeStyle = '#DFC9EC';
  ctx.lineWidth = 3;
  ctx.strokeRect(56, 56, 968, 1238);

  // Inner soft card
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(88, 140, 904, 1020);
  ctx.strokeStyle = '#EDE0F5';
  ctx.lineWidth = 2;
  ctx.strokeRect(88, 140, 904, 1020);

  // Category & language label
  ctx.fillStyle = '#9D3E6B';
  ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${post.categoryName.toUpperCase()}  ·  ${post.language.toUpperCase()}`, 540, 225);

  // Post title
  ctx.fillStyle = '#2E1547';
  ctx.font = '700 44px "Cormorant Garamond", Georgia, serif';
  const titleLines = wrapLines(ctx, post.title, 760).slice(0, 2);
  let y = 305;
  for (const tl of titleLines) {
    ctx.fillText(tl, 540, y);
    y += 56;
  }

  // Divider line
  ctx.strokeStyle = '#E7DCF2';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(390, y + 14);
  ctx.lineTo(690, y + 14);
  ctx.stroke();

  // Verse lines
  ctx.fillStyle = '#23192D';
  ctx.font = '500 38px "Cormorant Garamond", "Noto Sans Bengali", Georgia, serif';
  const verseLines = wrapLines(ctx, post.content, 760).slice(0, 11);
  y += 90;
  for (const vl of verseLines) {
    if (vl === '') {
      y += 28;
    } else {
      ctx.fillText(vl, 540, y);
      y += 56;
    }
  }

  // Author signature
  ctx.fillStyle = '#9D3E6B';
  ctx.font = 'italic 600 32px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(`— ${post.authorName}`, 540, 1070);

  // Brand footer watermark
  ctx.fillStyle = '#4A236E';
  ctx.font = '700 28px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('TOMAR ANUBHAV (তোমাৰ অনুভৱ)', 540, 1225);
  ctx.fillStyle = '#7D6B91';
  ctx.font = '400 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('shayari.blumoonckenterprise.com  ·  Powered by CK Publisher', 540, 1262);

  const link = document.createElement('a');
  link.download = `${post.slug || 'tomar-anubhav'}-card.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
  return true;
}
