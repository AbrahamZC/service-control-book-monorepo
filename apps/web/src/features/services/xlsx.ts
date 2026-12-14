import { ensure } from './exchange'
import { unzip, zip } from './xlsxZip'

const ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'
const rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
const pkg = 'http://schemas.openxmlformats.org/package/2006/relationships'
const type = 'application/vnd.openxmlformats-officedocument.spreadsheetml.'
const xml = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
export function col(n: number): string {
  return n > 0 ? col(Math.floor((n - 1) / 26)) + String.fromCharCode(65 + (n - 1) % 26) : ''
}

const fonts = [
  [10, '26354A'], [13, 'FFFFFF', true], [26, 'FFFFFF', true], [26, 'FFAB22', true], [26, '50E113', true],
  [11, 'FFFFFF', true], [10, '174E9B', false, true], [10, '1A4272', true], [9, '26354A'],
] as const
const colors = ['FFFFFF', '000000', '699DE2', 'E7F0FB', '6AA84F', '50E113', 'F3FAEF', 'DAE9F8',
  'FFE678', '518ED7', 'A48BC9', '71AC50', 'E5F6ED', 'EDE4FF', 'EBEBEB', 'FFE6E6', 'FFF099']
// Fuente, fondo, formato numérico y alineación.
const styles = {
  normal: [0, 0], title: [2, 1, 0, 'right'], brace: [3, 1, 0, 'center'], year: [4, 1, 0, 'center'],
  black: [0, 1], section: [1, 2], heading: [5, 2], month: [1, 4], label: [7, 3], data: [0, 3],
  link: [6, 3], money: [0, 3, 164, 'right'], hours: [0, 3, 0, 'right'],
  actualMoney: [0, 5, 164, 'right'], actualHours: [0, 5, 0, 'right'], date: [0, 3, 165, 'center'],
  week: [8, 0, 0, 'center'], weekend: [8, 7, 0, 'center'], work: [8, 6, 0, 'center'],
  day: [8, 0, 166, 'center'], dayOff: [8, 7, 166, 'center'], holiday: [8, 16, 166, 'center'],
  COM: [8, 12, 0, 'center'], VAC: [8, 13, 0, 'center'], INC: [8, 14, 0, 'center'],
  AUS: [8, 15, 0, 'center'], FES: [8, 16, 0, 'center'],
  phase0: [0, 8], phase1: [0, 9], phase2: [0, 10], phase3: [0, 11], phase4: [0, 1],
} as const
export type Style = keyof typeof styles

function styleSheet() {
  const fontXml = fonts.map(([size, color, bold, underline]) =>
    '<font>' + (bold ? '<b/>' : '') + (underline ? '<u/>' : '') +
    '<sz val="' + size + '"/><color rgb="FF' + color + '"/><name val="Calibri"/></font>').join('')
  const fills = colors.map(c => '<fill><patternFill patternType="solid"><fgColor rgb="FF' + c +
    '"/><bgColor indexed="64"/></patternFill></fill>').join('')
  const cells = Object.values(styles).map(([font, fill, format = 0, align = 'left']) =>
    '<xf xfId="0" fontId="' + font + '" fillId="' + (fill + 2) + '" borderId="0" numFmtId="' + format +
    '" applyNumberFormat="1" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="' + align +
    '" vertical="center" shrinkToFit="1"/></xf>').join('')
  return `<styleSheet xmlns="${ns}">
    <numFmts count="3"><numFmt numFmtId="164" formatCode="&quot;$&quot;#,##0.00"/><numFmt numFmtId="165" formatCode="dd/mm/yyyy"/><numFmt numFmtId="166" formatCode="d"/></numFmts>
    <fonts count="${fonts.length}">${fontXml}</fonts>
    <fills count="${colors.length + 2}"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${fills}</fills>
    <borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
    <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
    <cellXfs count="${Object.keys(styles).length}">${cells}</cellXfs>
    <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
  </styleSheet>`
}

export function sheet() {
  const rows = new Map<number, Map<number, string>>()
  const merges: string[] = []
  const links: string[] = []
  const targets: string[] = []
  const names = Object.keys(styles)
  function put(row: number, column: number, value: string | number, style: Style = 'normal', width = 1, height = 1) {
    const ref = col(column) + row
    const attributes = ' r="' + ref + '" s="' + names.indexOf(style) + '"'
    const cells = rows.get(row) ?? new Map<number, string>()
    ensure(String(value).length <= 32767, 'Texto demasiado largo para Excel. Usa .scbgapsi.')
    const cell = typeof value === 'number' ? '><v>' + value + '</v></c>' : value === '' ? '/>' :
      ' t="inlineStr"><is><t xml:space="preserve">' + xml(value.replace(/_x([0-9a-f]{4})_/gi, '_x005F_x$1_')) + '</t></is></c>'
    cells.set(column, '<c' + attributes + cell)
    rows.set(row, cells)
    if (width > 1 || height > 1) merges.push('<mergeCell ref="' + ref + ':' + col(column + width - 1) + (row + height - 1) + '"/>')
    if (style === 'link' && typeof value === 'string' && /^https:\/\//i.test(value)) {
      const id = 'link' + links.length
      links.push('<hyperlink ref="' + ref + '" r:id="' + id + '"/>')
      targets.push('<Relationship Id="' + id + '" Type="' + rel + '/hyperlink" Target="' + xml(value) + '" TargetMode="External"/>')
    }
  }
  function save(last: number) {
    const body = Array.from(rows).sort(([a], [b]) => a - b).map(([r, cells]) =>
      '<row r="' + r + '" ht="' + (r < 5 ? 18 : 21) + '" customHeight="1">' +
      Array.from(cells).sort(([a], [b]) => a - b).map(([, cell]) => cell).join('') + '</row>').join('')
    return zip({
      '[Content_Types].xml': `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
        <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
        <Default Extension="xml" ContentType="application/xml"/>
        <Override PartName="/xl/workbook.xml" ContentType="${type}sheet.main+xml"/>
        <Override PartName="/xl/styles.xml" ContentType="${type}styles+xml"/>
        <Override PartName="/xl/worksheets/sheet1.xml" ContentType="${type}worksheet+xml"/></Types>`,
      '_rels/.rels': `<Relationships xmlns="${pkg}"><Relationship Id="book" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
      'xl/workbook.xml': `<workbook xmlns="${ns}" xmlns:r="${rel}"><bookViews><workbookView/></bookViews><sheets><sheet name="SCB" sheetId="1" r:id="scb"/></sheets></workbook>`,
      'xl/_rels/workbook.xml.rels': `<Relationships xmlns="${pkg}"><Relationship Id="scb" Type="${rel}/worksheet" Target="worksheets/sheet1.xml"/>
        <Relationship Id="styles" Type="${rel}/styles" Target="styles.xml"/></Relationships>`,
      'xl/styles.xml': styleSheet(),
      'xl/worksheets/sheet1.xml': `<worksheet xmlns="${ns}" xmlns:r="${rel}">
        <sheetViews><sheetView workbookViewId="0" showGridLines="0" zoomScale="85"><pane xSplit="32" ySplit="4" topLeftCell="AG5" activePane="bottomRight" state="frozen"/></sheetView></sheetViews>
        <cols><col min="1" max="1" hidden="1" width="0" customWidth="1"/><col min="2" max="32" width="3.7" customWidth="1"/><col min="33" max="${last}" width="4.5" customWidth="1"/></cols>
        <sheetData>${body}</sheetData>
        <mergeCells count="${merges.length}">${merges.join('')}</mergeCells>
        ${links.length ? '<hyperlinks>' + links.join('') + '</hyperlinks>' : ''}
        <pageSetup orientation="landscape"/></worksheet>`,
      'xl/worksheets/_rels/sheet1.xml.rels': `<Relationships xmlns="${pkg}">${targets.join('')}</Relationships>`,
    })
  }
  return { put, save }
}

export async function readSheet(file: File) {
  const parts = await unzip(file)
  const invalid = 'Usa un libro Excel exportado por SCB sin cambiar su estructura.'
  function parse(path: string) {
    const text = parts.get('xl/' + path + '.xml')
    ensure(text && !/<!DOCTYPE|<!ENTITY/i.test(text), invalid)
    const doc = new DOMParser().parseFromString(text, 'application/xml')
    ensure(!doc.querySelector('parsererror'), invalid)
    return doc
  }
  const book = parse('workbook')
  ensure(book.querySelector('sheet')?.getAttribute('name') === 'SCB' &&
    !['true', '1'].includes(book.querySelector('workbookPr')?.getAttribute('date1904') ?? ''), invalid)
  const doc = parse('worksheets/sheet1')
  ensure(!doc.querySelector('f'), 'No se admiten fórmulas. Pega solo los valores.')
  const plain = (el: Element) => Array.from(el.querySelectorAll('t'), t => t.textContent).join('').replace(/_x005F_x([0-9a-f]{4})_/gi, '_x$1_')
  const shared = parts.has('xl/sharedStrings.xml') ? Array.from(parse('sharedStrings').querySelectorAll('si'), plain) : []
  const cells = new Map<string, string>()
  let count = 0
  for (const cell of doc.querySelectorAll('sheetData c')) {
    const address = cell.getAttribute('r')
    const type = cell.getAttribute('t')
    const value = cell.querySelector('v')?.textContent ?? ''
    ensure(address && !cells.has(address) && type !== 'e', invalid)
    const text = type === 's' ? shared[Number(value)] : type === 'inlineStr' ? plain(cell) : value
    ensure(typeof text === 'string' && (count += text.length) <= 4000000, invalid)
    cells.set(address, text)
  }
  return (column: number, row: number) => cells.get(col(column) + row) ?? ''
}
