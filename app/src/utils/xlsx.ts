// A small .xlsx reader and writer (an .xlsx file is a zip of XML files).
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';

export type Cell = string | number;
export type Row = { n: number; cells: Cell[] };            // n = row number shown in Excel
export type Sheet = { rows: Row[]; date1904: boolean };

const MAX_UNZIPPED = 40 * 1024 * 1024;

const unescape = (s: string) =>
  s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const attr = (tag: string, name: string) => unescape(tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1] ?? '');
/** Text of a <si> or <is> element: its runs joined, without phonetic hints. */
const textOf = (xml: string) =>
  [...xml.replace(/<rPh[\s\S]*?<\/rPh>/g, '').matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((m) => unescape(m[1])).join('');

function colIndex(ref: string): number {
  let n = 0;
  for (const ch of ref.replace(/\d+$/, '')) n = n * 26 + ch.charCodeAt(0) - 64;
  return n - 1;
}

/** Reads the sheet called `name`, or the first one. Throws if the file isn't an .xlsx workbook. */
export function readXlsx(bytes: Uint8Array, name: string): Sheet {
  let total = 0;
  const files = unzipSync(bytes, {
    filter: (f) => {
      if (!/^\/?xl\/(workbook\.xml|_rels\/workbook\.xml\.rels|sharedStrings\.xml|worksheets\/[^/]+\.xml)$/i.test(f.name)) return false;
      total += f.originalSize;
      if (total > MAX_UNZIPPED) throw new Error('too big');
      return true;
    }
  });
  // Some programs write every element with a prefix (<x:row>); drop it.
  const xml = (p: string) => {
    const key = Object.keys(files).find((k) => k.replace(/^\//, '').toLowerCase() === p.toLowerCase());
    return key ? strFromU8(files[key]).replace(/<(\/?)[A-Za-z0-9]+:(?=[A-Za-z])/g, '<$1') : '';
  };

  const workbook = xml('xl/workbook.xml');
  const sheets = [...workbook.matchAll(/<sheet\s[^>]*>/g)].map((m) => m[0]);
  if (!sheets.length) throw new Error('not a workbook');
  const wanted = sheets.find((t) => attr(t, 'name').trim().toLowerCase() === name.toLowerCase()) || sheets[0];
  const rid = wanted.match(/\s[A-Za-z0-9]+:id="([^"]*)"/)?.[1];
  const rel = [...xml('xl/_rels/workbook.xml.rels').matchAll(/<Relationship\s[^>]*>/g)].map((m) => m[0]).find((t) => attr(t, 'Id') === rid);
  const target = rel ? attr(rel, 'Target') : 'worksheets/sheet1.xml';
  const sheetXml = xml(target.startsWith('/') ? target.slice(1) : `xl/${target}`);
  if (!sheetXml) throw new Error('sheet missing');

  const shared = [...xml('xl/sharedStrings.xml').matchAll(/<si(?:\s[^>]*)?(?:\/>|>([\s\S]*?)<\/si>)/g)].map((m) => textOf(m[1] || ''));
  const rows: Row[] = [];
  for (const r of sheetXml.matchAll(/<row(\s[^>]*?)?(?:\/>|>([\s\S]*?)<\/row>)/g)) {
    const n = Number(attr(r[1] || '', 'r')) || (rows.length ? rows[rows.length - 1].n + 1 : 1);
    const cells: Cell[] = [];
    let next = 0;
    for (const c of (r[2] || '').matchAll(/<c(\s[^>]*?)?(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const tag = c[1] || '', body = c[2] || '';
      const i = attr(tag, 'r') ? colIndex(attr(tag, 'r')) : next;
      next = i + 1;
      if (i > 200) continue;
      const v = body.match(/<v(?:\s[^>]*)?>([\s\S]*?)<\/v>/)?.[1] ?? '';
      switch (attr(tag, 't')) {
        case 's': cells[i] = shared[Number(v)] ?? ''; break;
        case 'inlineStr': cells[i] = textOf(body); break;
        case 'str': case 'd': cells[i] = unescape(v); break;
        case 'b': cells[i] = v === '1' ? 'Yes' : 'No'; break;
        case 'e': cells[i] = ''; break;
        default: cells[i] = v === '' ? '' : Number(v);
      }
    }
    rows.push({ n, cells: Array.from(cells, (x) => x ?? '') });
  }
  return { rows, date1904: /<workbookPr[^>]*\sdate1904="(1|true)"/.test(workbook) };
}

/** Excel's day number → 'YYYY-MM-DD'. */
export function serialToYmd(serial: number, date1904: boolean): string {
  const days = Math.floor(serial) + (date1904 ? 1462 : 0);
  if (days < 61 || days > 73050) return '';   // before March 1900 (Excel's leap-year bug) or after 2099
  return new Date(Date.UTC(1899, 11, 30) + days * 86400000).toISOString().slice(0, 10);
}

const colName = (i: number): string => (i >= 26 ? colName(Math.floor(i / 26) - 1) : '') + String.fromCharCode(65 + (i % 26));

export type OutSheet = { name: string; rows: Cell[][]; widths: number[]; choices?: Record<number, string> };

/** Writes a workbook. Row 1 is bold; every cell is text, so Excel never rewrites dates or mobiles. */
export function writeXlsx(sheets: OutSheet[]): Uint8Array {
  const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const PKG = 'http://schemas.openxmlformats.org/package/2006';
  const files: Record<string, Uint8Array> = {
    '[Content_Types].xml': strToU8(`${X}<Types xmlns="${PKG}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`),
    '_rels/.rels': strToU8(`${X}<Relationships xmlns="${PKG}/relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`),
    'xl/workbook.xml': strToU8(`${X}<workbook xmlns="${NS}" xmlns:r="${REL}"><sheets>${sheets.map((s, i) => `<sheet name="${escape(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`),
    'xl/_rels/workbook.xml.rels': strToU8(`${X}<Relationships xmlns="${PKG}/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${REL}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="${REL}/styles" Target="styles.xml"/></Relationships>`),
    // Style 1 = text, style 2 = bold text
    'xl/styles.xml': strToU8(`${X}<styleSheet xmlns="${NS}"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="49" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="49" fontId="1" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`)
  };
  sheets.forEach((s, i) => {
    const rows = s.rows.map((r, y) => `<row r="${y + 1}">${r.map((v, x) => (v === '' ? '' : `<c r="${colName(x)}${y + 1}" s="${y ? 1 : 2}" t="inlineStr"><is><t xml:space="preserve">${escape(String(v))}</t></is></c>`)).join('')}</row>`).join('');
    const cols = s.widths.map((w, x) => `<col min="${x + 1}" max="${x + 1}" width="${w}" style="1" customWidth="1"/>`).join('');
    const choices = Object.entries(s.choices || {});
    const validation = choices.length ? `<dataValidations count="${choices.length}">${choices.map(([x, list]) => `<dataValidation type="list" allowBlank="1" showErrorMessage="1" sqref="${colName(Number(x))}2:${colName(Number(x))}5000"><formula1>"${escape(list)}"</formula1></dataValidation>`).join('')}</dataValidations>` : '';
    files[`xl/worksheets/sheet${i + 1}.xml`] = strToU8(`${X}<worksheet xmlns="${NS}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${cols}</cols><sheetData>${rows}</sheetData>${validation}</worksheet>`);
  });
  return zipSync(files);
}
