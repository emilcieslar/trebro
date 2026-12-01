/**
 * One-off import of the Wix site content into Sanity.
 *
 *   npx sanity exec scripts/import-wix.ts --with-user-token -- --dry-run   # writes scripts/.import-preview.json, uploads nothing
 *   npx sanity exec scripts/import-wix.ts --with-user-token                # uploads images, writes + publishes documents
 *   npx sanity exec scripts/import-wix.ts --with-user-token -- --pages-only # only the standard pages (services, Biouhel, Kontakt)
 *
 * Source: the Wix scrape archive in ../../scrape (outside the repo).
 * Re-runnable: singletons use fixed IDs, pages/articles are matched by slug,
 * and Sanity de-duplicates identical image uploads.
 */
import fs from 'node:fs'
import path from 'node:path'
import {randomUUID} from 'node:crypto'
import {createSchema} from 'sanity'
import {getCliClient} from 'sanity/cli'
import {htmlToBlocks} from '@portabletext/block-tools'
import {JSDOM} from 'jsdom'
import {schemaTypes} from '../schemaTypes'
import {buildPageSections, WIX_PAGE_IDS, type PageContext} from './wix-pages'

const DRY_RUN = process.argv.includes('--dry-run')
// re-import only the standard pages (keeps articles, homepage and settings as they are)
const PAGES_ONLY = process.argv.includes('--pages-only')
const SCRAPE = path.resolve(process.cwd(), '../../scrape')
const client = getCliClient({apiVersion: '2026-11-01'})

// createSchema includes Sanity's built-in types (image hotspot/crop, slug, …)
const schema = createSchema({name: 'import', types: schemaTypes})
const richTextType = schema.get('richText')
const simpleTextType = schema.get('simpleText')
const sectionTextType = schema.get('sectionText')

const key = () => randomUUID().replace(/-/g, '').slice(0, 12)
const parseHtml = (html: string) => new JSDOM(html).window.document

// ---------------------------------------------------------------- images

type ImageRef = {_type: 'reference'; _ref: string}
const uploaded = new Map<string, ImageRef>()
let uploadCount = 0

async function upload(filePath: string, filename = path.basename(filePath)): Promise<ImageRef> {
  const cached = uploaded.get(filePath)
  if (cached) return cached
  let ref: ImageRef
  if (DRY_RUN) {
    if (!fs.existsSync(filePath)) throw new Error(`Missing file: ${filePath}`)
    ref = {_type: 'reference', _ref: `image-DRYRUN-${filename}`}
  } else {
    const asset = await client.assets.upload('image', fs.createReadStream(filePath), {filename})
    ref = {_type: 'reference', _ref: asset._id}
  }
  uploadCount++
  uploaded.set(filePath, ref)
  return ref
}

/** Original Wix upload from the scrape (falls back to downloading it). */
async function wixImage(uri: string) {
  const local = path.join(SCRAPE, 'media/images', uri)
  if (!fs.existsSync(local)) {
    const res = await fetch(`https://static.wixstatic.com/media/${uri}`)
    if (!res.ok) throw new Error(`Cannot fetch ${uri}: ${res.status}`)
    fs.writeFileSync(local, Buffer.from(await res.arrayBuffer()))
  }
  return upload(local, uri.replace('~mv2', ''))
}

/** Local file → Sanity asset (PDFs as files, SVG/PNG as images) */
async function uploadFile(filePath: string, kind: 'image' | 'file') {
  if (!fs.existsSync(filePath)) throw new Error(`Missing file: ${filePath}`)
  if (DRY_RUN) return {_id: `${kind}-DRYRUN-${path.basename(filePath)}`, url: `https://cdn.sanity.io/DRYRUN/${path.basename(filePath)}`}
  const asset = await client.assets.upload(kind, fs.createReadStream(filePath), {filename: path.basename(filePath)})
  uploadCount++
  return {_id: asset._id, url: asset.url}
}

const img = async (uri: string, alt: string) => ({_type: 'accessibleImage', asset: await wixImage(uri), alt})

// ---------------------------------------------------------------- text helpers

/** Simple HTML (p, br, strong, a) → simpleText blocks. */
const simpleBlocks = (html: string) => htmlToBlocks(html, simpleTextType, {parseHtml, keyGenerator: key})

const plainText = (block: any) =>
  (block.children ?? []).map((c: any) => c.text ?? '').join('').replace(/[​ ]/g, ' ').trim()

// ---------------------------------------------------------------- pages (stubs; filled in step 6)

const PAGES = [
  {key: 'konzultace', title: 'Konzultace', slug: 'konzultace'},
  {key: 'osetreni', title: 'Ošetření stromů', slug: 'odborneosetrenistromu'},
  {key: 'stanoviste', title: 'Zlepšení stanovištních podmínek', slug: 'zlepsenistanovistnichpodminek'},
  {key: 'vysadba', title: 'Výsadba', slug: 'vysadba'},
  {key: 'kaceni', title: 'Kácení', slug: 'kaceni'},
  {key: 'ochrana', title: 'Ochrana stromů při stavbě', slug: 'ochranastromupristavbach'},
  {key: 'biouhel', title: 'Biouhel', slug: 'biouhel'},
  {key: 'kontakt', title: 'Kontakt', slug: 'kontakt'},
] as const

// ---------------------------------------------------------------- articles (Wix popups)

const ARTICLES: Record<string, {slug: string; card?: {title: string; subtitle?: string; tone: string; svg: string}}> = {
  p27fk: {slug: 'koreny-nejsou-videt', card: {title: 'kořeny nejsou vidět,\na přece tam jsou', subtitle: 'stavba v okolí stromu (výkopy, zhutnění, navážky)', tone: 'sand', svg: 'card-koreny.svg'}},
  p27fl: {slug: 'i-strom-jde-utopit', card: {title: 'i strom jde utopit', subtitle: 'klíčový bod správné výsadby', tone: 'grey', svg: 'card-utopit.svg'}},
  p27fm: {slug: 'rezete-do-ziveho', card: {title: 'pozor, řežete do živého', subtitle: 'poškození řezem, techniky správného řezu', tone: 'lime', svg: 'card-rez.svg'}},
  p27fp: {slug: 'jmeli', card: {title: 'jmelí', tone: 'grey', svg: 'card-jmeli.svg'}},
  p27fq: {slug: 'airspade', card: {title: 'airspade', tone: 'lime', svg: 'card-airspade.svg'}},
  p27fr: {slug: 'vysadba', card: {title: 'výsadba', tone: 'sage', svg: 'card-vysadba.svg'}},
  // not linked from the live Wix site (drafts there) — imported but not featured
  p27fn: {slug: 'strom-nebo-slunecnik'},
  p27fo: {slug: 'ceho-si-vsimat'},
  p27fs: {slug: 'mulcovani'},
  p27ft: {slug: 'stavebni-cinnost'},
}
const FEATURED = ['p27fk', 'p27fl', 'p27fm', 'p27fp', 'p27fq', 'p27fr']

type Item = {x: number; y: number; w: number; h: number; kind: 'text' | 'image'; data: any}

/** Flatten a Wix page JSON into positioned text/image items. */
function layoutItems(json: any): Item[] {
  const dd = json.data.document_data
  const items: Item[] = []
  ;(function walk(c: any, ox: number, oy: number) {
    if (!c) return
    const x = ox + (c.layout?.x ?? 0)
    const y = oy + (c.layout?.y ?? 0)
    const d = dd[(c.dataQuery || '').replace('#', '')]
    const box = {x, y, w: c.layout?.width ?? 0, h: c.layout?.height ?? 0}
    // Wix keeps leftover elements parked off-canvas (negative coordinates) — they were never visible
    const offCanvas = x + box.w <= 0 || y + box.h <= 0
    if (offCanvas) return
    if (d?.type === 'StyledText') items.push({...box, kind: 'text', data: d})
    if (d?.type === 'Image') items.push({...box, kind: 'image', data: d})
    for (const ch of [...(c.components || []), ...(c.children || [])]) walk(ch, x, y)
  })(json.structure, 0, 0)
  return items
}

/** Wix rich-text HTML → clean HTML (strong, links, headings for short bold-only paragraphs). */
function cleanArticleHtml(html: string, dd: any, slugByPopup: Map<string, string>) {
  const doc = parseHtml(`<body>${html}</body>`)
  doc.querySelectorAll('.wixGuard').forEach((e) => e.remove())
  doc.querySelectorAll('span').forEach((span) => {
    const style = span.getAttribute('style') ?? ''
    if (/font-weight:\s*bold/.test(style)) {
      const strong = doc.createElement('strong')
      strong.append(...span.childNodes)
      span.replaceWith(strong)
    }
  })
  // unwrap remaining spans
  doc.querySelectorAll('span').forEach((span) => span.replaceWith(...span.childNodes))
  // Wix internal links → site paths
  doc.querySelectorAll('a').forEach((a) => {
    const linkData = dd[(a.getAttribute('dataquery') || '').replace('#', '')]
    const popupId = linkData?.pageId?.replace('#', '')
    const slug = popupId && slugByPopup.get(popupId)
    if (slug) a.setAttribute('href', `/clanky/${slug}`)
    else if (!a.getAttribute('href')) a.replaceWith(...a.childNodes)
  })
  // headings and "all bold, short" paragraphs become h3
  doc.querySelectorAll('h1, h2, h4, h5, h6').forEach((h) => {
    const h3 = doc.createElement('h3')
    h3.append(...h.childNodes)
    h.replaceWith(h3)
  })
  doc.querySelectorAll('p').forEach((p) => {
    const text = p.textContent?.replace(/[​ ]/g, ' ').trim() ?? ''
    const boldText = [...p.querySelectorAll('strong')].map((s) => s.textContent).join('').trim()
    if (text && text.length <= 60 && boldText === text && !/[.!]$/.test(text)) {
      const h3 = doc.createElement('h3')
      h3.textContent = text
      p.replaceWith(h3)
    }
  })
  doc.querySelectorAll('p, h3').forEach((el) => el.removeAttribute('style'))
  return doc.body.innerHTML
}

/**
 * The part of the photo Wix actually showed, as a Sanity crop: Wix's own crop rectangle,
 * then "fill" (cover, centred) into the element box. Editors can adjust it in the Studio.
 */
function wixCrop(d: any, boxW: number, boxH: number) {
  const W = d.width
  const H = d.height
  if (!W || !H || !boxW || !boxH) return undefined
  let {x, y, width: w, height: h} = d.crop ?? {x: 0, y: 0, width: W, height: H}
  const box = boxW / boxH
  if (w / h > box) {
    const nw = h * box
    x += (w - nw) / 2
    w = nw
  } else {
    const nh = w / box
    y += (h - nh) / 2
    h = nh
  }
  const r = (n: number) => Math.max(0, Math.round(n * 10000) / 10000)
  const crop = {_type: 'sanity.imageCrop', left: r(x / W), top: r(y / H), right: r(1 - (x + w) / W), bottom: r(1 - (y + h) / H)}
  // skip no-op crops
  return Object.values(crop).some((v) => typeof v === 'number' && v > 0.002) ? crop : undefined
}

async function buildArticle(popupId: string, slugByPopup: Map<string, string>) {
  const json = JSON.parse(fs.readFileSync(path.join(SCRAPE, 'wix-json', `${popupId}.json`), 'utf8'))
  const dd = json.data.document_data
  const items = layoutItems(json)

  // header = the text item with the <h1> title; images beside it are the illustration
  const header = items.find((i) => i.kind === 'text' && /<h1/.test(i.data.text))!
  const headerLines = [...parseHtml(header.data.text.replace(/<br\s*\/?>/g, '\n')).querySelectorAll('h1')]
    .flatMap((h) => (h.textContent ?? '').split('\n'))
    .map((t) => t.replace(/[​ ]/g, ' ').trim())
    .filter(Boolean)
  const [title, ...rest] = headerLines
  const subtitle = rest.join(' ') || undefined
  const headerBottom = header.y + header.h
  const headerImages = items.filter((i) => i.kind === 'image' && i.y < headerBottom + 20)

  const bodyItems = items.filter((i) => i !== header && !headerImages.includes(i))
  const left = Math.min(...bodyItems.map((i) => i.x))
  const right = Math.max(...bodyItems.map((i) => i.x + i.w))
  const width = right - left
  const texts = bodyItems.filter((i) => i.kind === 'text')

  // order: top-to-bottom; a floated image goes before the text it sits beside
  const ordered = bodyItems
    .map((i) => {
      let sortY = i.y
      let placement: 'full' | 'left' | 'right' = 'full'
      if (i.kind === 'image' && i.w / width < 0.6) {
        placement = i.x + i.w / 2 - left > width / 2 ? 'right' : 'left'
        const beside = texts.filter((t) => t.y < i.y + i.h && t.y + t.h > i.y)
        if (beside.length) sortY = Math.min(i.y, ...beside.map((t) => t.y)) - 0.5
      }
      return {...i, sortY, placement}
    })
    .sort((a, b) => a.sortY - b.sortY || a.x - b.x)

  const body: any[] = []
  let missingAlt = 0
  for (const i of ordered) {
    if (i.kind === 'text') {
      const blocks = htmlToBlocks(cleanArticleHtml(i.data.text, dd, slugByPopup), richTextType, {parseHtml, keyGenerator: key})
      body.push(...blocks.filter((b: any) => b._type !== 'block' || plainText(b)))
    } else {
      // Wix often stored the file name as alt text — that's no description, so drop it
      const rawAlt = (i.data.alt || '').trim()
      const alt = /\.(jpe?g|png|webp|gif|heic)$/i.test(rawAlt) || /^(IMG|DSC|PXL)[_-]?\d/i.test(rawAlt) ? '' : rawAlt
      if (!alt) missingAlt++
      const crop = wixCrop(i.data, i.w, i.h)
      body.push({
        _type: 'figure',
        _key: key(),
        asset: await wixImage(i.data.uri),
        ...(crop ? {crop} : {}),
        ...(alt ? {alt} : {}),
        placement: i.placement,
      })
    }
  }

  // Wix's grey "Pro zajímavost" box always closes the article: the heading and everything after it
  const calloutAt = body.findIndex((b) => b._type === 'block' && b.style === 'h3' && /^pro zajímavost$/i.test(plainText(b)))
  if (calloutAt >= 0) {
    const [heading, ...content] = body.splice(calloutAt)
    body.push({_type: 'callout', _key: key(), title: plainText(heading), body: content})
  }

  const meta = ARTICLES[popupId]
  const illustration = meta.card
    ? {_type: 'image', asset: await upload(path.join(process.cwd(), 'scripts/card-illustrations', meta.card.svg))}
    : headerImages[0]
      ? {_type: 'image', asset: await wixImage(headerImages[0].data.uri)}
      : undefined

  return {
    doc: {
      _type: 'article',
      title,
      slug: {_type: 'slug', current: meta.slug},
      ...(subtitle ? {subtitle} : {}),
      ...(illustration ? {illustration} : {}),
      ...(meta.card
        ? {
            cardTitle: meta.card.title,
            ...(meta.card.subtitle && meta.card.subtitle !== subtitle ? {cardSubtitle: meta.card.subtitle} : {}),
            cardTone: meta.card.tone,
          }
        : {cardTone: 'grey'}),
      body,
    },
    stats: {figures: body.filter((b) => b._type === 'figure').length, blocks: body.length, missingAlt},
  }
}

// ---------------------------------------------------------------- write helpers

const preview: Record<string, unknown> = {}

/**
 * Create or replace a document, matched by slug. Published by default;
 * `asDraft` writes an unpublished draft instead (visible in Studio only).
 */
async function upsertBySlug(type: string, slug: string, doc: Record<string, unknown>, asDraft = false) {
  if (DRY_RUN) {
    const id = `DRYRUN-${asDraft ? 'drafts.' : ''}${type}-${slug}`
    preview[id] = doc
    return id
  }
  const existing = await client.fetch<string | null>(
    `*[_type == $type && slug.current == $slug && (_id in path("drafts.**")) == $asDraft][0]._id`,
    {type, slug, asDraft},
    // the default "published" perspective hides drafts — look at raw documents
    {perspective: 'raw'},
  )
  if (existing) {
    await client.createOrReplace({...doc, _id: existing, _type: type} as any)
    return existing
  }
  if (asDraft) {
    const id = `drafts.${randomUUID()}`
    await client.create({...doc, _id: id, _type: type} as any)
    return id
  }
  const created = await client.create({...doc, _type: type} as any)
  return created._id
}

async function writeSingleton(doc: {_id: string; _type: string} & Record<string, unknown>) {
  if (DRY_RUN) preview[doc._id] = doc
  else await client.createOrReplace(doc)
}

// ---------------------------------------------------------------- main

async function main() {
  console.log(DRY_RUN ? '— DRY RUN (nothing uploaded or written)' : '— IMPORTING to', client.config().projectId, client.config().dataset)

  const slugByPopup = new Map(Object.entries(ARTICLES).map(([id, a]) => [id, a.slug]))

  // 1. pages (services, Biouhel, Kontakt), built from sections — see wix-pages.ts
  const pageCtx: PageContext = {
    scrape: SCRAPE,
    key,
    parseHtml,
    toBlocks: (html) => htmlToBlocks(html, sectionTextType as any, {parseHtml, keyGenerator: key}),
    wixImage,
    uploadFile,
    wixCrop,
    hrefForWixPage: (id) => {
      if (id === 'c1dmp') return '/'
      const article = slugByPopup.get(id)
      if (article) return `/clanky/${article}`
      const page = Object.entries(WIX_PAGE_IDS).find(([, wixId]) => wixId === id)?.[0]
      return page ? `/${page}` : undefined
    },
  }
  const pageIds: Record<string, string> = {}
  for (const p of PAGES) {
    const sections = await buildPageSections(pageCtx, p.slug)
    pageIds[p.key] = await upsertBySlug('page', p.slug, {title: p.title, slug: {_type: 'slug', current: p.slug}, sections})
    console.log(`page ${p.slug}: ${sections.map((s) => s._type.replace('Section', '') + (s.images ? `(${s.images.length})` : '')).join(', ')}`)
  }

  if (PAGES_ONLY) return finish()

  // 2. articles
  const articleIds: Record<string, string> = {}
  for (const popupId of Object.keys(ARTICLES)) {
    const {doc, stats} = await buildArticle(popupId, slugByPopup)
    // articles that were never linked on Wix are imported as unpublished drafts
    const asDraft = !ARTICLES[popupId].card
    articleIds[popupId] = await upsertBySlug('article', ARTICLES[popupId].slug, doc, asDraft)
    console.log(`article ${ARTICLES[popupId].slug}${asDraft ? ' (draft)' : ''}: "${doc.title}" — ${stats.blocks} blocks, ${stats.figures} images${stats.missingAlt ? `, ${stats.missingAlt} without alt` : ''}`)
  }

  // 3. homepage (before settings, which link to it)
  const gallery: [string, string][] = [
    ['9d284b_17fe81db87ba42fdb909486f2c88ec01~mv2.jpg', 'Zlepšení stanovištních podmínek technologií Air spade'],
    ['9d284b_703e9a6c6d1643cbbe5cae988ab91a65~mv2.jpg', 'Profesionální auto Trebro'],
    ['9d284b_1e26d1456e76454d85f7d05267571eb1~mv2.jpg', 'Lípa po zlepšení stanovištních podmínek v Bystřici nad Olší'],
    ['9d284b_d9c65dd081294edfbc2a20b84c8c2694~mv2.jpg', 'Mladé listy buku obecného'],
    ['9d284b_067f21c89ddc4dc09eec13b288dda1ea~mv2.png', 'Arborista ošetřující strom v Moravskoslezském kraji'],
    ['9d284b_a074de69c02d48df9caa88b58ec6f559~mv2.png', 'Arborista s profesionálním vybavením'],
    ['9d284b_82582df889e74e7db90a88a8e6cac68c~mv2.png', 'Západ slunce a arborista sedící na dubu'],
    ['e24b1e_256072b32cb84d58825394318bb0bff8~mv2.jpg', 'Ošetření stromů profesionálem z týmu Trebro'],
    ['9d284b_14f7406689cb414587c4a26275e84c9f~mv2.jpg', 'Odfoukávání kořenů technologií Air spade'],
    ['9d284b_bfc6c67c17404a7498fda90db9213963~mv2.png', 'Ošetření a ořez stromů'],
    ['9d284b_1e34bed917c94649a1b7a94d4165d172~mv2.jpg', 'Zlepšení půdních podmínek a ochrana při stavbě'],
    ['9d284b_34ccb1efe2974e53a37cab7524ea3d4e~mv2.jpg', 'Přirozené větvení stromu'],
    ['9d284b_b3747804939e4d33a179c5073fd38d87~mv2.jpg', 'Arborista s profesionálním stromolezeckým vybavením'],
    ['9d284b_b068fff72f39452ba9b56da8b0819141~mv2.png', 'Stromolezec ošetřuje větve v koruně habru obecného'],
    ['9d284b_b1502f988bb4468fbeba2254037db242~mv2.jpg', 'Arborista v Moravskoslezském kraji vystupuje na lípu'],
    ['9d284b_9e0153e5fec440cb822d87caa9a36c02~mv2.jpg', 'Provzdušnění půdy v okolí stromu'],
    ['9d284b_ea2c64c2a3b041be81c0ed6e63e27d43~mv2.jpg', 'Měření obvodu stromu pro dendrologický posudek'],
    ['9d284b_3cb37b4671a04b1ba4bd2339e136c5ec~mv2.jpg', 'Měření zhutnění půdy'],
    ['e24b1e_cf76188d5cfd48b1870419b102f24bbd~mv2.jpg', 'Arborista instaluje ptačí budku na strom'],
    ['e24b1e_5db470db17c44897aaf7de330455e8fd~mv2.jpg', 'Stromolezec instaluje bezpečnostní vazbu na lípu'],
    ['e24b1e_ccc94afb66914459810d7cd17d000907~mv2.jpg', 'Štěpkování větví po kácení stromu'],
    ['e24b1e_f770c526442747789c1f59160a8575bf~mv2.jpg', 'Arborista vedle dřevěné ptačí budky na stromě'],
    ['e24b1e_ba92f2e52b8146dca777d273c03d28e7~mv2.jpg', 'Ošetření stromů na podzim'],
    ['e24b1e_3b61e414f0ab402da8313c9a1b88af8e~mv2.jpg', 'Arborista z Moravskoslezského kraje ošetřuje strom v Třinci'],
    ['e24b1e_8ebcccfe3f14424895ef9bec20090824~mv2.jpg', 'Pohled z koruny smrku na zasněžený terén'],
  ]

  await writeSingleton({
    _id: 'homePage',
    _type: 'homePage',
    title: 'O nás',
    heroImage: await img('9d284b_7ebdb88709eb43428d16ecbe1f4d1c78~mv2.jpg', 'Kapka vody dopadá na mladou sazenici'),
    heroHeadline: 'S respektem\nk přírodě pečujeme\no vaše stromy',
    certificationBadge: await img('9d284b_ed852acab98f41bebde252c1bb689ea6~mv2.png', 'European Tree Worker – certifikace EAC'),
    intro: simpleBlocks(
      '<p>Jsme certifikovaní arboristé, stromolezci a především lidé, kterým záleží na přírodě.<br/>Snažíme se dělat pouze věci, které nám dávají smysl a jak nejlépe jen jdou. Přemýšlíme doslova nad každým řezem.<br/>Jsme Trebro.</p>' +
        '<p>Jako tým dáváme pozor na sebe, na vás i váš majetek.</p>',
    ),
    about: simpleBlocks(
      [
        'Pravidelně ošetřujeme stromy pro města jako je Český Těšín nebo Třinec, ale také pro obce Bystřice, Nýdek a další.',
        'Našimi zákazníky je však i nespočet soukromých majitelů stromů od Slovenských hranic až po Ostravu.',
        'Pečujeme o památné stromy, spolupracujeme s <strong>Agenturou ochrany přírody a krajiny</strong> i s <strong>Orgány ochrany přírody</strong>.',
        'Řešíme ochranu stromů při stavbě od projektu až po arboristický dozor.',
        'Snažíme se do okolí rozšiřovat to, co jsme se o stromech sami naučili, pořádáme přednášky či ukázky stromolezení pro děti a také hledáme způsoby, jak reagovat na nastávající klimatickou krizi.',
      ]
        .map((p) => `<p>${p}</p>`)
        .join(''),
    ),
    gallery: await Promise.all(gallery.map(async ([uri, alt]) => ({...(await img(uri, alt)), _key: key()}))),
    articlesHeading: 'stojí za přečtení',
    featuredArticles: FEATURED.map((id) => ({_type: 'reference', _key: key(), _ref: articleIds[id]})),
    testimonials: [
      {
        name: 'Ing. Česlav Santarius',
        text: [
          'Na stránkách internetu jsem hledal, kdo by mi mohl ošetřit stromy v zahradě. Byl jsem překvapen, že jsem našel firmu z Bystřice, kde bydlím.',
          'Od prvního telefonického kontaktu jsem byl velmi spokojen s přístupem při dojednání rozsahu práce, předběžné stanovení ceny i termínu realizace. Vše proběhlo tak jak jsme se dohodli.',
          'Vysoko hodnotím profesionální přístup včetně likvidace a odvozu odpadu. O odborném a kvalitním přístupu svědčí i používané nářadí a technické vybavení.',
          'Jsem velmi spokojen a doporučuji ostatním.',
        ],
      },
      {
        name: 'Paní Baránková',
        text: [
          'S práci vaší firmy jsme byli velmi spokojeni. Jste zodpovědní, rychlí, obětaví a svou pracovitostí vyjdete vstříc zákazníkovi i nad rámec požadované práce.',
          'Doporučila bych vaši firmu všem, kteří by potřebovali využití vašich služeb.',
        ],
      },
      {
        name: 'Paní Pustowková',
        text: [
          'Firmu jsem našla náhodně na internetu a moc mě překvapila vstřícnost a ochota nám pomoci s ořezem cca 60 thují. Hned se přijeli podívat a termín práce byl taky stanoven v poměrně krátkém čase a za velice slušnou cenu!',
          'Každopádně doporučuji.',
        ],
      },
    ].map((t) => ({_type: 'testimonial', _key: key(), name: t.name, text: t.text.join('\n\n')})),
  })
  console.log('homePage')
  // 4. site settings
  const ref = (id: string) => ({_type: 'reference', _ref: id})
  await writeSingleton({
    _id: 'siteSettings',
    _type: 'siteSettings',
    title: 'Trebro - arboristika, ošetření stromů, ochrana stromů při stavbě, biouhel',
    description:
      'Trebro je arboristika. Zabýváme se ošetřováním stromů pro města, obce a soukromé investory. Vyrábíme vlastní certifikovaný biouhel Trebrochar a umíme ním obohacovat strukturální substráty.',
    navigation: [
      {_type: 'navItem', _key: key(), label: 'O nás', target: ref('homePage')},
      {
        _type: 'navItem',
        _key: key(),
        label: 'Arboristické služby',
        children: (['konzultace', 'osetreni', 'stanoviste', 'vysadba', 'kaceni', 'ochrana'] as const).map((k) => ({
          _type: 'navLink',
          _key: key(),
          target: ref(pageIds[k]),
        })),
      },
      {_type: 'navItem', _key: key(), label: 'Biouhel', target: ref(pageIds.biouhel)},
      {_type: 'navItem', _key: key(), label: 'Kontakt', target: ref(pageIds.kontakt)},
    ],
    contactPrompt: 'S čím Vám můžeme pomoct ?',
    phone: '792 366 353',
    location: 'Třinec',
    footerPhoto: await img('9d284b_f0867888c8fb4939b2e36db1634b3ef9~mv2.png', 'Arboristi Trebro v koruně stromu'),
    socialLinks: [
      {_type: 'socialLink', _key: key(), platform: 'facebook', url: 'https://www.facebook.com/trebro.cz'},
      {_type: 'socialLink', _key: key(), platform: 'instagram', url: 'https://instagram.com/trebro.cz'},
    ],
  })
  console.log('siteSettings')


  finish()
}

function finish() {
  console.log(`images ${DRY_RUN ? 'to upload' : 'uploaded'}: ${uploadCount}`)
  if (DRY_RUN) {
    const out = path.join(process.cwd(), 'scripts/.import-preview.json')
    fs.writeFileSync(out, JSON.stringify(preview, null, 2))
    console.log('preview written to', out)
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
