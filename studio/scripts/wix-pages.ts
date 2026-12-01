/**
 * Wix → Sanity conversion of the standard pages (services, Biouhel, Kontakt), used by import-wix.ts.
 *
 * The Wix page JSON contains leftovers (hidden strips, text parked under other text, colours
 * overridden elsewhere), so each page is described here explicitly: which Wix text/image
 * components form each section, in visual order. Background colours were sampled from the
 * desktop screenshots in scrape/pages/<page>/desktop.png.
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import type {PaletteColor} from '../schemaTypes/objects/palette'

export interface PageContext {
  scrape: string
  key: () => string
  parseHtml: (html: string) => Document
  /** HTML → Portable Text blocks for the sectionText type */
  toBlocks: (html: string) => any[]
  /** Original Wix upload → Sanity image asset reference */
  wixImage: (uri: string) => Promise<{_type: 'reference'; _ref: string}>
  /** Local file (PDF, SVG) → Sanity asset; returns the asset's public URL for files */
  uploadFile: (filePath: string, kind: 'image' | 'file') => Promise<{_id: string; url: string}>
  /** Wix crop + "fill" display box → Sanity crop */
  wixCrop: (data: any, boxW: number, boxH: number) => any
  /** Wix page/popup ID → site path */
  hrefForWixPage: (wixPageId: string) => string | undefined
}

// ---------------------------------------------------------------- page definitions

type TextRef = string | string[] // Wix component id(s) of rich text boxes

interface SplitDef {
  type: 'split'
  heading?: string // Wix component id of the h1 text box, or literal heading text (prefix "=")
  subheading?: string
  headingAlign?: 'center' | 'left'
  headingColor?: PaletteColor
  text?: TextRef
  /** hand-built text (when the Wix layout used separate boxes, e.g. a numbered list) */
  customText?: (ctx: PageContext, json: any) => any[]
  icon?: {comp?: string; svg?: {file: string; rotate: number; color: string}; position: 'top' | 'bottom'; alt?: string}
  textBg: PaletteColor
  image?: {comp: string} | {fill: string}
  video?: string
  mediaBg: PaletteColor
  mediaSide: 'left' | 'right'
}
interface TeamDef {
  type: 'team'
  heading: string
  members: {photo: string; text: string}[]
  icon?: string
}
interface StripDef {
  type: 'strip'
}
type SectionDef = SplitDef | TeamDef | StripDef

export const WIX_PAGE_IDS: Record<string, string> = {
  konzultace: 'xf8ld',
  odborneosetrenistromu: 'zbmj3',
  zlepsenistanovistnichpodminek: 'slkdn',
  vysadba: 'n0pul',
  kaceni: 'ijafr',
  ochranastromupristavbach: 'a0h9u',
  biouhel: 'himzl',
  kontakt: 'lsynl',
}

export const PAGE_SECTIONS: Record<string, SectionDef[]> = {
  konzultace: [
    {type: 'split', heading: 'comp-kkfq4bmd', headingColor: 'sage', text: 'comp-kkfq4bmh', icon: {comp: 'comp-kkg1wpmu', position: 'bottom'},
      textBg: 'cream', image: {comp: 'comp-kkfq4bm3'}, mediaBg: 'olive', mediaSide: 'right'},
    {type: 'split', heading: 'comp-js1ivtus', headingColor: 'lime', text: 'comp-kijh8por',
      textBg: 'sage', image: {comp: 'comp-kkhbr0ry'}, mediaBg: 'forest', mediaSide: 'left'},
  ],
  odborneosetrenistromu: [
    {type: 'split', heading: 'comp-kkfrfsrj', headingColor: 'moss', text: 'comp-kkfrfsro',
      textBg: 'sageLight', image: {comp: 'comp-kkfrfsra'}, mediaBg: 'sand', mediaSide: 'right'},
    {type: 'split', text: ['comp-kkfrni50', 'comp-kn5z5ei9'],
      textBg: 'khakiDark', image: {fill: '783fe5_d73ca310189349259e29c0248c365fa5~mv2.jpg'}, mediaBg: 'sageLight', mediaSide: 'left'},
    {type: 'split', text: 'comp-kispd18j',
      textBg: 'cream', image: {comp: 'comp-kn8m3gsi'}, mediaBg: 'lime', mediaSide: 'right'},
    {type: 'strip'},
  ],
  zlepsenistanovistnichpodminek: [
    {type: 'split', heading: 'comp-kkfs9plb', headingColor: 'lime',
      textBg: 'oliveDark', image: {comp: 'comp-kkfs9plq'}, mediaBg: 'lime', mediaSide: 'right'},
    {type: 'split', text: 'comp-kkfsegvv',
      textBg: 'charcoal', image: {fill: '9d284b_9e0153e5fec440cb822d87caa9a36c02~mv2.jpg'}, mediaBg: 'sage', mediaSide: 'left'},
    {type: 'split', text: 'comp-kkfsh2f6', icon: {comp: 'comp-kiofvf0w', position: 'top'},
      textBg: 'khaki', image: {comp: 'comp-kkfsjk0t'}, mediaBg: 'sage', mediaSide: 'right'},
    {type: 'split', heading: 'comp-kn8xnpqk', headingColor: 'lime', text: 'comp-kn8xf2zu1',
      textBg: 'oliveDark', image: {comp: 'comp-kn8zo0w8'}, mediaBg: 'forest', mediaSide: 'left'},
    {type: 'strip'},
  ],
  vysadba: [
    {type: 'split', heading: 'comp-kkfv3jry', headingColor: 'moss', text: 'comp-kiop8d1a', icon: {comp: 'comp-kioiiusb', position: 'bottom'},
      textBg: 'cream', image: {comp: 'comp-kkfv3jsd'}, mediaBg: 'sage', mediaSide: 'right'},
    {type: 'split', text: 'comp-kioq1v1w',
      textBg: 'oliveDark', image: {fill: '783fe5_59b5dfe99feb460189c8d1c48c49538c~mv2.jpg'}, mediaBg: 'cream', mediaSide: 'left'},
    {type: 'split', heading: 'comp-kioqig5k', headingColor: 'sand', text: 'comp-kl438tq8', icon: {comp: 'comp-kki5xuw7', position: 'top'},
      textBg: 'moss', image: {comp: 'comp-kpe51av9'}, mediaBg: 'lime', mediaSide: 'right'},
  ],
  kaceni: [
    {type: 'split', heading: 'comp-kkfvuhsp', headingColor: 'sand', text: 'comp-kkfvuhsx',
      textBg: 'forestDark', image: {fill: '783fe5_55c1626eca6540e796f80a14ede9f9f0~mv2.jpg'}, mediaBg: 'sage', mediaSide: 'right'},
    {type: 'split', text: 'comp-kkfvv8hz',
      textBg: 'khaki', image: {comp: 'comp-kkfvxkmr'}, mediaBg: 'moss', mediaSide: 'left'},
    {type: 'split', text: 'comp-lbq77g95', icon: {svg: {file: '52a8dcf63b464201aa89fdefb3ff1087.svg', rotate: 47.12, color: '#242323'}, position: 'bottom', alt: ''},
      textBg: 'khaki', video: 'https://www.youtube.com/watch?v=LGiANMdYaoI', mediaBg: 'moss', mediaSide: 'right'},
    {type: 'strip'},
  ],
  ochranastromupristavbach: [
    {type: 'split', heading: 'comp-kkfw3hdj', headingColor: 'sage', text: 'comp-js059swt',
      textBg: 'cream', image: {comp: 'comp-ki9mmw3i'}, mediaBg: 'oliveDark', mediaSide: 'right'},
    {type: 'split', customText: numberedSteps,
      textBg: 'charcoal', image: {fill: '9d284b_1d560f6521af4031975c7d0c3cd04609~mv2.jpg'}, mediaBg: 'sage', mediaSide: 'left'},
    {type: 'split', heading: 'comp-kl56mezy', headingColor: 'lime', text: 'comp-kl56mf00',
      textBg: 'sage', image: {comp: 'comp-kl56mezs1'}, mediaBg: 'forest', mediaSide: 'right'},
    {type: 'strip'},
  ],
  biouhel: [
    {type: 'split', heading: '=TREBROCHAR', subheading: 'biouhel z Beskyd', headingAlign: 'left', headingColor: 'charcoal', text: 'comp-manpet2h',
      textBg: 'sage', image: {fill: 'fbf65d_bb9bdf9b6e834158ad5135f2fc62e5d0~mv2.jpg'}, mediaBg: 'sage', mediaSide: 'right'},
    {type: 'split', text: 'comp-manpet3f',
      textBg: 'khaki', image: {comp: 'comp-manpet33'}, mediaBg: 'moss', mediaSide: 'left'},
    {type: 'split', text: 'comp-manpgqf4',
      textBg: 'sageLight', image: {comp: 'comp-manpgqff'}, mediaBg: 'sage', mediaSide: 'right'},
    {type: 'split', text: 'comp-manpjp2s',
      textBg: 'khaki', image: {comp: 'comp-manpjp2e'}, mediaBg: 'moss', mediaSide: 'left'},
    {type: 'split', text: 'comp-manpjp3a',
      textBg: 'sage', image: {comp: 'comp-manpjp3k'}, mediaBg: 'moss', mediaSide: 'right'},
    {type: 'split', text: 'comp-manpjp47',
      textBg: 'khaki', image: {fill: 'fbf65d_5935459ddd6a4053b50605e3859ac634~mv2.jpg'}, mediaBg: 'charcoal', mediaSide: 'left'},
    {type: 'strip'},
  ],
  kontakt: [
    {type: 'team', heading: 'Pokud Vám můžeme pomoci, ozvěte se nám',
      members: [{photo: 'comp-map0a89h', text: 'comp-map0a89x'}, {photo: 'comp-map0a8ac', text: 'comp-map0a8ah'}],
      icon: 'comp-kxisxbmg3'},
  ],
}

/** Ochrana stromů: the "Postup ochrany dřevin" steps were separate Wix boxes ("1." + text …). */
function numberedSteps(ctx: PageContext, json: any) {
  const steps = ['comp-kl55ftam', 'comp-kl55h1lt', 'comp-kl55tsnn', 'comp-kl55ud49']
  const text = (comp: string) => plain(ctx, componentData(json, comp).text)
  return [
    {_type: 'block', _key: ctx.key(), style: 'h3', markDefs: [], children: [{_type: 'span', _key: ctx.key(), text: text('comp-kl4975sa3'), marks: []}]},
    ...steps.map((comp) => ({
      _type: 'block', _key: ctx.key(), style: 'normal', listItem: 'number', level: 1, markDefs: [],
      children: [{_type: 'span', _key: ctx.key(), text: text(comp), marks: []}],
    })),
  ]
}

// ---------------------------------------------------------------- Wix JSON helpers

const componentIndex = new WeakMap<object, Map<string, any>>()

function loadPage(ctx: PageContext, wixId: string) {
  return JSON.parse(fs.readFileSync(path.join(ctx.scrape, 'wix-json', `${wixId}.json`), 'utf8'))
}

/** component id → {component, data} */
function components(json: any) {
  let map = componentIndex.get(json)
  if (map) return map
  map = new Map()
  const dd = json.data.document_data
  ;(function walk(c: any) {
    if (!c) return
    if (c.id) map!.set(c.id, {component: c, data: dd[(c.dataQuery || '').replace('#', '')]})
    for (const ch of [...(c.components || []), ...(c.children || [])]) walk(ch)
  })(json.structure)
  componentIndex.set(json, map)
  return map
}

function componentData(json: any, id: string) {
  const entry = components(json).get(id)
  if (!entry?.data) throw new Error(`Wix component ${id} not found`)
  return entry.data
}

const plain = (ctx: PageContext, html: string) =>
  (ctx.parseHtml(`<body>${html}</body>`).body.textContent ?? '').replace(/[​ ]/g, ' ').replace(/\s+/g, ' ').trim()

const isFilenameAlt = (alt: string) => /\.(jpe?g|png|webp|gif|heic)$/i.test(alt) || /^(IMG|DSC|PXL)[_-]?\d/i.test(alt)

/** Alt text recorded for a Wix image anywhere on the site (manifest.json) */
function manifestAlt(ctx: PageContext, uri: string) {
  const manifest: any[] = JSON.parse(fs.readFileSync(path.join(ctx.scrape, 'manifest.json'), 'utf8'))
  const id = uri.replace(/~mv2.*$/, '')
  const entry = manifest.find((m) => m.source.includes(id))
  return (entry?.alts ?? []).map((a: string) => a.trim()).find((a: string) => a && !isFilenameAlt(a)) ?? ''
}

// ---------------------------------------------------------------- text

/**
 * Wix rich text → sectionText blocks.
 * Bold spans → strong, Wix links → site paths / external URLs / uploaded PDFs,
 * "margin-left" paragraphs → indent style, short all-bold paragraphs → h3 subheadings.
 */
export async function sectionBlocks(ctx: PageContext, json: any, compIds: string[]) {
  const dd = json.data.document_data
  const blocks: any[] = []
  for (const id of compIds) {
    // Wix sprinkles zero-width spaces around formatting; they carry no content
    const html: string = componentData(json, id).text.replace(/\u200b/g, '')
    const doc = ctx.parseHtml(`<body>${html}</body>`)
    doc.querySelectorAll('.wixGuard').forEach((e) => e.remove())
    // Bold when the nearest font is a semibold/bold file, or the nearest weight is bold
    // (Wix nests semibold and extralight spans, and also fakes bold on the extralight font)
    const isBold = (node: Node): boolean => {
      let family: string | undefined
      let weight: string | undefined
      for (let el = node.parentElement; el && el !== doc.body; el = el.parentElement) {
        if (el.tagName === 'STRONG' || el.tagName === 'B') weight ??= 'bold'
        const style = el.getAttribute('style') ?? ''
        family ??= /font-family:\s*([^;]+)/.exec(style)?.[1]
        weight ??= /font-weight:\s*([^;]+)/.exec(style)?.[1]
      }
      return /semibold|bold|medium/i.test(family ?? '') || /bold|[6-9]00/.test(weight ?? '')
    }
    const walker = doc.createTreeWalker(doc.body, 4 /* NodeFilter.SHOW_TEXT */)
    const textNodes: Node[] = []
    while (walker.nextNode()) textNodes.push(walker.currentNode)
    for (const t of textNodes) {
      if (!t.textContent?.trim() || !isBold(t)) continue
      const strong = doc.createElement('strong')
      t.parentNode!.replaceChild(strong, t)
      strong.append(t)
    }
    doc.querySelectorAll('span').forEach((span) => span.replaceWith(...span.childNodes))
    for (const a of [...doc.querySelectorAll('a')]) {
      // Wix sometimes links just the space before a link — keep the space, drop the link
      if (!(a.textContent ?? '').replace(/[\s\u00a0​]/g, '')) {
        const parent = a.parentNode!
        a.replaceWith(doc.createTextNode(' '))
        parent.normalize() // merge with the neighbouring text so the space isn't dropped as an empty span
        continue
      }
      const link = dd[(a.getAttribute('dataquery') || '').replace('#', '')]
      const href = await linkHref(ctx, link)
      if (href) {
        for (const attr of [...a.attributes]) a.removeAttribute(attr.name)
        a.setAttribute('href', href)
      } else a.replaceWith(...a.childNodes)
    }
    const clean = (t: string | null | undefined) => (t ?? '').replace(/[​\u00a0]/g, ' ').trim()
    const boldOnly = (el: Element) => clean([...el.querySelectorAll('strong')].filter((s) => !s.parentElement?.closest('strong')).map((s) => s.textContent).join(''))
    const emit = (tag: string, inner: string, indent: boolean) => {
      const source = ctx.parseHtml(`<body><${tag}>${inner}</${tag}></body>`).body.textContent ?? ''
      for (const b of ctx.toBlocks(`<${tag}>${inner}</${tag}>`).filter((b) => b._type === 'block')) {
        restoreSpaces(b, source)
        if (tag === 'h3') b.style = 'h3'
        else if (indent && b.style === 'normal' && !b.listItem) b.style = 'indent'
        // subheadings are bold by style; drop the redundant strong mark
        if (b.style === 'h3') b.children = b.children.map((c: any) => ({...c, marks: (c.marks ?? []).filter((m: string) => m !== 'strong')}))
        if (b.children.some((c: any) => clean(c.text))) blocks.push(b)
      }
    }
    const isTitle = (text: string, bold: string) => text.length <= 70 && bold === text && !/[.!]$/.test(text)
    for (const el of [...doc.body.children]) {
      const text = clean(el.textContent)
      if (!text) continue
      const indent = /margin-left/.test(el.getAttribute('style') ?? '')
      if (/^H\d$/.test(el.tagName)) {
        emit('h3', el.innerHTML, false)
      } else if (el.tagName === 'UL' || el.tagName === 'OL') {
        emit(el.tagName.toLowerCase(), el.innerHTML, false)
      } else if (!indent && isTitle(text, boldOnly(el))) {
        emit('h3', el.innerHTML, false)
      } else {
        // "<strong>Title</strong><br>text…" → subheading + paragraph
        const [first, ...rest] = el.innerHTML.split(/<br\s*\/?>/i)
        const firstEl = ctx.parseHtml(`<body><p>${first}</p></body>`).body.firstElementChild!
        if (rest.length && isTitle(clean(firstEl.textContent), boldOnly(firstEl))) {
          emit('h3', first, false)
          emit('p', rest.join('<br>'), indent)
        } else emit('p', el.innerHTML, indent)
      }
    }
  }
  return blocks
}

/**
 * Portable Text conversion drops a plain space right before a link ("jeho <a>ošetření</a>").
 * Walk the spans against the source text and put back any space lost at a span boundary.
 */
function restoreSpaces(block: any, source: string) {
  const norm = (t: string) => t.replace(/[\s\u00a0]+/g, ' ')
  const expected = norm(source).trim()
  let pos = 0
  block.children.forEach((span: any, i: number) => {
    const text = norm(span.text ?? '')
    const at = expected.indexOf(text.trim(), pos)
    if (at < 0) return
    if (i > 0 && at > pos && expected.slice(pos, at) === ' ' && !/\s$/.test(block.children[i - 1].text) && !/^\s/.test(span.text)) {
      block.children[i - 1].text += ' '
    }
    pos = at + text.trim().length
  })
}

const uploadedDocs = new Map<string, string>()

async function linkHref(ctx: PageContext, link: any): Promise<string | undefined> {
  if (!link) return undefined
  switch (link.type) {
    case 'PageLink':
      return ctx.hrefForWixPage(link.pageId.replace('#', ''))
    case 'ExternalLink':
      return link.url
    case 'EmailLink':
      return `mailto:${link.recipient}`
    case 'PhoneLink':
      return `tel:${link.phoneNumber}`
    case 'DocumentLink': {
      // PDFs hosted on Wix → upload to Sanity so the links survive the Wix shutdown
      const file = path.join(ctx.scrape, 'media/files', path.basename(link.docId))
      if (!uploadedDocs.has(file)) uploadedDocs.set(file, (await ctx.uploadFile(file, 'file')).url)
      return uploadedDocs.get(file)
    }
    default:
      return undefined
  }
}

// ---------------------------------------------------------------- images

async function imageFromComponent(ctx: PageContext, json: any, compId: string, crop = true) {
  const {component, data} = components(json).get(compId) ?? {}
  if (!data?.uri) throw new Error(`No image in ${compId}`)
  const rawAlt = (data.alt || '').trim()
  const alt = rawAlt && !isFilenameAlt(rawAlt) ? rawAlt : manifestAlt(ctx, data.uri)
  const c = crop ? ctx.wixCrop(data, component.layout.width, component.layout.height) : undefined
  return {_type: 'accessibleImage', asset: await ctx.wixImage(data.uri), ...(c ? {crop: c} : {}), ...(alt ? {alt} : {})}
}

async function imageFromUri(ctx: PageContext, uri: string) {
  const alt = manifestAlt(ctx, uri)
  return {_type: 'accessibleImage', asset: await ctx.wixImage(uri), ...(alt ? {alt} : {})}
}

// site-wide images (logo, footer) that the HTML scan below can pick up after the last gallery item
const NOT_GALLERY = ['8952b8ac047c4ba29d2fd0abcdf745af', 'cb3f82207a0f4a18adcaa92efb30303f', 'f0867888c8fb4939b2e36db1634b3ef9', 'e1117f9a7a1741ef955a84836121c4ad', 'a5931880f68b410dbf1006a1bee27250']

/** Photos of the Wix Pro Gallery on a page, in order, read from the rendered HTML. */
function galleryItems(ctx: PageContext, slug: string) {
  const html = fs.readFileSync(path.join(ctx.scrape, 'pages', slug, 'rendered.html'), 'utf8')
  const parts = html.split('data-hook="item-container"').slice(1)
  const items: {uri: string; alt: string}[] = []
  for (const part of parts) {
    const chunk = part.slice(0, 6000)
    const uri = /static\.wixstatic\.com\/media\/([0-9a-f]{6}_[0-9a-f]{32}~mv2\.(?:jpe?g|png))/i.exec(chunk)?.[1]
    if (!uri || items.some((i) => i.uri === uri) || NOT_GALLERY.some((id) => uri.includes(id))) continue
    const alt = /alt="([^"]*)"/.exec(chunk)?.[1] ?? ''
    items.push({uri, alt: alt && !isFilenameAlt(alt) ? decodeEntities(alt) : ''})
  }
  return items
}

const decodeEntities = (s: string) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')

/**
 * Wix vector shape → standalone SVG as Wix displayed it: cropped to its data-bbox,
 * rotated and recoloured. Returns the path of a temporary file.
 */
function wixShape(ctx: PageContext, shape: {file: string; rotate: number; color: string}) {
  const svg = fs.readFileSync(path.join(ctx.scrape, 'media/shapes', shape.file), 'utf8')
  const [x, y, w, h] = (/data-bbox="([^"]+)"/.exec(svg)?.[1] ?? '0 0 200 200').split(/\s+/).map(Number)
  const cx = x + w / 2
  const cy = y + h / 2
  const rad = (shape.rotate * Math.PI) / 180
  const W = Math.abs(w * Math.cos(rad)) + Math.abs(h * Math.sin(rad))
  const H = Math.abs(w * Math.sin(rad)) + Math.abs(h * Math.cos(rad))
  const body = svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')
  const out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${(cx - W / 2).toFixed(2)} ${(cy - H / 2).toFixed(2)} ${W.toFixed(2)} ${H.toFixed(2)}" width="${Math.round(W)}" height="${Math.round(H)}"><g transform="rotate(${shape.rotate} ${cx} ${cy})" fill="${shape.color}">${body}</g></svg>`
  const file = path.join(os.tmpdir(), `trebro-${path.basename(shape.file, '.svg')}-r${Math.round(shape.rotate)}.svg`)
  fs.writeFileSync(file, out)
  return file
}

// ---------------------------------------------------------------- build

export async function buildPageSections(ctx: PageContext, slug: string) {
  const defs = PAGE_SECTIONS[slug]
  if (!defs) return []
  const json = loadPage(ctx, WIX_PAGE_IDS[slug])
  const sections: any[] = []

  for (const def of defs) {
    if (def.type === 'split') {
      const section: any = {_type: 'splitSection', _key: ctx.key(), textBackground: def.textBg, mediaBackground: def.mediaBg, mediaSide: def.mediaSide}
      if (def.heading) {
        section.heading = def.heading.startsWith('=') ? def.heading.slice(1) : plain(ctx, componentData(json, def.heading).text)
        if (def.subheading) section.subheading = def.subheading
        section.headingAlign = def.headingAlign ?? 'center'
        if (def.headingColor) section.headingColor = def.headingColor
      }
      const text = def.customText ? def.customText(ctx, json) : def.text ? await sectionBlocks(ctx, json, [def.text].flat()) : []
      if (text.length) section.text = text
      if (def.icon) {
        section.icon = def.icon.svg
          ? {_type: 'accessibleImage', asset: {_type: 'reference', _ref: (await ctx.uploadFile(wixShape(ctx, def.icon.svg), 'image'))._id}}
          : await imageFromComponent(ctx, json, def.icon.comp!, false)
        if (def.icon.alt !== undefined) section.icon.alt = def.icon.alt
        section.iconPosition = def.icon.position
        section.iconWidth = def.icon.svg ? 74 : Math.round(components(json).get(def.icon.comp!)!.component.layout.width)
      }
      if (def.video) {
        section.mediaType = 'video'
        section.videoUrl = def.video
      } else if (def.image) {
        section.mediaType = 'image'
        if ('comp' in def.image) {
          section.image = await imageFromComponent(ctx, json, def.image.comp)
          section.imageStyle = 'framed'
        } else {
          section.image = await imageFromUri(ctx, def.image.fill)
          section.imageStyle = 'fill'
        }
      }
      sections.push(section)
    } else if (def.type === 'team') {
      const members = []
      for (const m of def.members) {
        const html: string = componentData(json, m.text).text
        const lines = [...ctx.parseHtml(`<body>${html}</body>`).body.children].map((el) => plain(ctx, el.outerHTML)).filter(Boolean)
        const [name, ...rest] = lines
        const email = rest.find((l) => l.includes('@'))
        const phone = rest.find((l) => /^\+?[\d ]{9,}$/.test(l))
        const roles = rest.filter((l) => l !== email && l !== phone).join('\n')
        members.push({_type: 'teamMember', _key: ctx.key(), photo: await imageFromComponent(ctx, json, m.photo), name, roles, ...(phone ? {phone} : {}), ...(email ? {email} : {})})
      }
      sections.push({
        _type: 'teamSection', _key: ctx.key(), heading: def.heading, showPhone: true, members,
        ...(def.icon ? {icon: await imageFromComponent(ctx, json, def.icon, false)} : {}),
      })
    } else {
      const items = galleryItems(ctx, slug)
      const images = []
      for (const item of items) {
        const img = await imageFromUri(ctx, item.uri)
        images.push({...img, _key: ctx.key(), ...(item.alt ? {alt: item.alt} : {})})
      }
      sections.push({_type: 'photoStrip', _key: ctx.key(), images})
    }
  }
  return sections
}
