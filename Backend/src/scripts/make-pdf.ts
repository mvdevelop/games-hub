/**
 * Gera os PDFs dos detonados a partir dos markdowns em
 * `public/games-content/<dir>/walkthrough.md`.
 *
 * Uso: npm --prefix server run pdf
 */
import fs from 'node:fs';
import path from 'node:path';
import PDFDocument from 'pdfkit';

/** Dirs com walkthrough.md + imagens — um PDF por diretório. */
const DIRECTORIES = [
  'naruto/nun01-ps2',
  'naruto/nun02-ps2',
];

const DARK = '#18181b';
const GRAY = '#52525b';
const BRAND = '#7c3aed';

function tableRow(row: string): string {
  return row
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim())
    .join('  ·  ');
}

function isSeparatorLine(line: string): boolean {
  return /^\|[\s\-|]+\|$/.test(line) && line.includes('---');
}

function generatePdf(contentDir: string, outName: string): void {
  const mdPath = path.join(contentDir, 'walkthrough.md');
  const outPath = path.join(contentDir, outName);
  const md = fs.readFileSync(mdPath, 'utf8');
  const lines = md.split('\n');

  const doc = new PDFDocument({ size: 'A4', margin: 50, bufferPages: true });
  doc.pipe(fs.createWriteStream(outPath));

  function text(text: string, font = 'Helvetica', size = 11, color = DARK): void {
    doc.font(font).fontSize(size).fillColor(color);
    doc.text(text, doc.x, doc.y, { width: 495, lineGap: 2 });
    doc.y += 4;
  }

  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trimEnd();

    if (line.startsWith('|')) {
      doc.font('Courier').fontSize(9).fillColor(DARK);
      while (i < lines.length && lines[i].trimStart().startsWith('|')) {
        const raw = lines[i].trimStart();
        i += 1;
        if (isSeparatorLine(raw)) {
          doc.y += 2;
          continue;
        }
        doc.text(tableRow(raw), doc.x, doc.y, { width: 495, lineGap: 1 });
        doc.y += 3;
      }
      doc.y += 8;
      continue;
    }

    if (line.startsWith('## ')) {
      doc.moveDown(0.6);
      text(line.slice(3), 'Helvetica-Bold', 15, BRAND);
      doc.y += 2;
      i += 1;
      continue;
    }

    if (line.startsWith('# ')) {
      text(line.slice(2), 'Helvetica-Bold', 20, BRAND);
      doc.y += 4;
      i += 1;
      continue;
    }

    if (line.startsWith('### ')) {
      text(line.slice(4), 'Helvetica-Bold', 12, DARK);
      doc.y += 2;
      i += 1;
      continue;
    }

    if (line.startsWith('![')) {
      const m = line.match(/^!\[.*\]\((.*?)\)$/);
      if (m) {
        const target = path.resolve(contentDir, m[1].replace(/^\//, ''));
        if (fs.existsSync(target)) {
          try {
            doc.image(target, 50, doc.y + 4, { width: 495, height: 300 });
            doc.y += 300 + 14;
          } catch {
            text(`(imagem não legível: ${m[1]})`, 'Helvetica-Oblique', 9, GRAY);
          }
        } else {
          text(`(imagem ausente: ${m[1]})`, 'Helvetica-Oblique', 9, GRAY);
        }
      }
      i += 1;
      continue;
    }

    if (line.startsWith('> ')) {
      text(line.slice(2), 'Helvetica-Oblique', 10, GRAY);
      i += 1;
      continue;
    }

    if (line.startsWith('- [ ]') || line.startsWith('- [x]')) {
      const checked = line.startsWith('- [x]');
      text(`${checked ? '[x]' : '[ ]'} ${line.slice(7)}`, 'Courier', 10, DARK);
      i += 1;
      continue;
    }

    if (line.startsWith('- ')) {
      text(`• ${line.slice(2)}`);
      i += 1;
      continue;
    }

    if (line.startsWith('**') && line.endsWith('**')) {
      text(line, 'Helvetica-Bold', 11, DARK);
      i += 1;
      continue;
    }

    if (line.trim() === '') {
      doc.moveDown(0.35);
      i += 1;
      continue;
    }

    text(line);
    i += 1;
  }

  doc.end();
  console.log(`[pdf] gerado: ${outPath}`);
}

const contentRoot = path.resolve(process.cwd(), '../Frontend/public/games-content');

for (const dir of DIRECTORIES) {
  const full = path.join(contentRoot, dir);
  if (!fs.existsSync(path.join(full, 'walkthrough.md'))) {
    console.warn(`[pdf] pulando ${dir} — walkthrough.md não encontrado`);
    continue;
  }
  const base = path.basename(dir);
  generatePdf(full, `detonado-${base}.pdf`);
}
