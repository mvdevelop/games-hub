/**
 * Gera o PDF do detonado do NUN 01 (PS2) a partir do markdown
 * `public/games-content/naruto/nun01-ps2/walkthrough.md`.
 *
 * Uso: npm --prefix server run pdf
 */
import fs from 'node:fs';
import path from 'node:path';
import PDFDocument from 'pdfkit';

const mdPath = path.resolve(
  process.cwd(),
  '../../public/games-content/naruto/nun01-ps2/walkthrough.md',
);
const outDir = path.dirname(mdPath);
const outPath = path.join(outDir, 'detonado-naruto-ultimate-ninja-1-ps2.pdf');

const md = fs.readFileSync(mdPath, 'utf8');
const lines = md.split('\n');

const doc = new PDFDocument({ size: 'A4', margin: 50, bufferPages: true });
doc.pipe(fs.createWriteStream(outPath));

const BRAND = '#7c3aed';
const DARK = '#18181b';
const GRAY = '#52525b';
const MONO = 'Courier';

function text(text: string, font = 'Helvetica', size = 11, color = DARK): void {
  doc.font(font).fontSize(size).fillColor(color);
  doc.text(text, doc.x, doc.y, {
    width: 495,
    lineGap: 2,
  });
  doc.y += 4;
}

function tableRow(row: string): string {
  return row
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim())
    .join('  ·  ');
}

function isTableLine(line: string): boolean {
  return /^\|[\s\-|]+\|$/.test(line) && line.includes('---');
}

let i = 0;
while (i < lines.length) {
  const line = lines[i].trimEnd();

  if (line.startsWith('|')) {
    // bloco de tabela → renderiza como texto corrido (monoespaçado, legível)
    doc.font(MONO).fontSize(9).fillColor(DARK);
    while (i < lines.length && lines[i].trimStart().startsWith('|')) {
      const raw = lines[i].trimStart();
      i += 1;
      if (isTableLine(raw)) {
        doc.y += 2; // separador → linha em branco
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
      const target = path.resolve(outDir, m[1].replace(/^\//, ''));
      if (fs.existsSync(target)) {
        try {
          const w = 495;
          const h = 300;
          doc.image(target, 50, doc.y + 4, { width: w, height: h });
          doc.y = doc.y + h + 14;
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

// página de cabeçalho com identidade do Games-Hub
// (PDFKit já emitiu o conteúdo; adicionamos apenas uma nota de rodapé por página)
doc.end();
console.log(`[pdf] gerado: ${outPath}`);
