// Разбиваем даже длинное слово, чтобы введённые названия не выходили за поля.
// Разбивает текст на строки по доступной ширине в PDF.
function wrapPdfText(context, text, maxWidth) {
  const lines = [];
  let line = '';
  for (const character of text) {
    const next = line + character;
    if (line && context.measureText(next).width > maxWidth) {
      const space = line.lastIndexOf(' ');
      if (space > 0) {
        lines.push(line.slice(0, space));
        line = line.slice(space + 1) + character;
      } else {
        lines.push(line);
        line = character;
      }
    } else line = next;
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}

// Стандартный PDF: каждая страница содержит локально нарисованное изображение.
// Системный шрифт на canvas сохраняет кириллицу без внешних шрифтов и библиотек.
// Собирает PDF из изображений страниц.
function pdfFromImages(images, width, height) {
  const encoder = new TextEncoder();
  const chunks = [];
  const offsets = [0];
  let length = 0;
  // Добавляет байты в PDF и обновляет общий размер.
  function append(value) {
    const bytes = typeof value === 'string' ? encoder.encode(value) : value;
    chunks.push(bytes);
    length += bytes.length;
  }
  // Записывает объект PDF и запоминает его позицию в файле.
  function object(number, content) {
    offsets[number] = length;
    append(`${number} 0 obj\n${content}\nendobj\n`);
  }
  append('%PDF-1.4\n');
  object(1, '<< /Type /Catalog /Pages 2 0 R >>');
  object(2, `<< /Type /Pages /Count ${images.length} /Kids [${images.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}] >>`);
  images.forEach((bytes, index) => {
    const page = 3 + index * 3;
    object(page, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Image ${page + 2} 0 R >> >> /Contents ${page + 1} 0 R >>`);
    const drawing = 'q\n595.28 0 0 841.89 0 0 cm\n/Image Do\nQ\n';
    object(page + 1, `<< /Length ${encoder.encode(drawing).length} >>\nstream\n${drawing}endstream`);
    offsets[page + 2] = length;
    append(`${page + 2} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`);
    append(bytes);
    append('\nendstream\nendobj\n');
  });
  const xref = length;
  append(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
  offsets.slice(1).forEach(offset => append(`${String(offset).padStart(10, '0')} 00000 n \n`));
  append(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(chunks, {type: 'application/pdf'});
}

// Рисует страницы списка покупок и собирает из них PDF.
export function createShoppingPdf(data, date = new Date()) {
  const width = 1240;
  const height = 1754;
  const margin = 88;
  const bottom = height - 110;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Браузер не смог создать PDF. Попробуй открыть страницу в другом браузере.');
  const images = [];
  let y;
  // Рисует текст на странице PDF с заданным размером и цветом.
  function text(value, x, baseline, size = 27, bold = false, color = '#283e32') {
    context.fillStyle = color;
    context.font = `${bold ? 'bold ' : ''}${size}px Arial, sans-serif`;
    context.textAlign = 'left';
    context.fillText(value, x, baseline);
  }
  // Готовит новую страницу PDF и рисует её заголовок.
  function startPage() {
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, width, height);
    text('МЕНЮ ДОМА / ПОКУПКИ', margin, 94, 21, true, '#3c6049');
    text('Список покупок на неделю', margin, 162, 44, true);
    text(`${date.toLocaleDateString('ru-RU')}   ·   Людей: ${data.people}   ·   Позиций: ${data.count}`, margin, 214, 24, false, '#687469');
    y = 280;
  }
  // Добавляет подпись и номер страницы, затем сохраняет её как изображение.
  function finishPage() {
    text('Вес продуктов до приготовления. Все количества в граммах.', margin, height - 65, 20, false, '#687469');
    text(`Стр. ${images.length + 1}`, width - margin - 95, height - 65, 20, false, '#687469');
    const encoded = atob(canvas.toDataURL('image/jpeg', 0.94).split(',')[1]);
    images.push(Uint8Array.from(encoded, char => char.charCodeAt(0)));
  }
  // Рисует заголовок категории продуктов на странице PDF.
  function category(name, continued = false) {
    context.fillStyle = '#e9eddf';
    context.fillRect(margin, y, width - margin * 2, 58);
    text(name + (continued ? ' (продолжение)' : ''), margin + 18, y + 38, 29, true);
    y += 78;
  }
  startPage();
  for (const group of data.groups) {
    // Место для заголовка категории и первой строки продукта.
    context.font = 'bold 27px Arial, sans-serif';
    const firstWeightWidth = context.measureText(`${group.products[0].grams.toLocaleString('ru-RU')} г`).width;
    context.font = '27px Arial, sans-serif';
    const firstLines = wrapPdfText(context, group.products[0].name, width - margin * 2 - firstWeightWidth - 70);
    const firstRowHeight = Math.max(58, firstLines.length * 36 + 22);
    if (y + 78 + firstRowHeight > bottom) { finishPage(); startPage(); }
    category(group.name);
    for (const product of group.products) {
      const weight = `${product.grams.toLocaleString('ru-RU')} г`;
      context.font = 'bold 27px Arial, sans-serif';
      const weightWidth = context.measureText(weight).width;
      context.font = '27px Arial, sans-serif';
      const lines = wrapPdfText(context, product.name, width - margin * 2 - weightWidth - 70);
      const rowHeight = Math.max(58, lines.length * 36 + 22);
      if (y + rowHeight > bottom) {
        finishPage(); startPage(); category(group.name, true);
      }
      // Названия ограничены формой; перенос по строкам также защищает
      // от необычно широких символов в собственных продуктах.
      lines.forEach((line, index) => {
        if (y + 47 > bottom) {
          finishPage(); startPage(); category(group.name, true);
        }
        text(line, margin + 18, y + 32);
        if (index === 0) text(weight, width - margin - 18 - weightWidth, y + 32, 27, true);
        y += 36;
      });
      y += 22;
      context.fillStyle = '#dedfd3';
      context.fillRect(margin, y - 10, width - margin * 2, 1);
    }
    y += 20;
  }
  finishPage();
  canvas.width = canvas.height = 0;
  const day = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
  return {blob: pdfFromImages(images, width, height), name: `spisok-pokupok-${day}.pdf`};
}
