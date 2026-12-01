// Sanity content source. Content is fetched at build time only — the site stays fully static.
import { createClient } from '@sanity/client';
import { createImageUrlBuilder } from '@sanity/image-url';
import type { PortableTextBlock } from '@portabletext/types';

export const client = createClient({
  projectId: '1flfo6rx',
  dataset: 'production',
  apiVersion: '2026-11-01',
  useCdn: false, // builds always read the freshest published content
  perspective: 'published', // drafts never reach the website
});

const builder = createImageUrlBuilder(client);

// ---------------------------------------------------------------- types

export interface SanityImage {
  asset: {
    _id: string;
    url: string;
    extension: string;
    metadata: { dimensions: { width: number; height: number }; lqip?: string };
  };
  hotspot?: { x: number; y: number; width: number; height: number };
  crop?: { top: number; bottom: number; left: number; right: number };
  alt?: string;
}

export interface Figure extends SanityImage {
  _type: 'figure';
  _key: string;
  placement?: 'full' | 'left' | 'right';
  caption?: string;
}

type DocType = 'homePage' | 'page' | 'article';

export interface LinkTarget {
  _type: DocType;
  slug?: string;
}

export interface NavItem {
  label: string;
  href?: string;
  children?: { label: string; href: string }[];
}

export interface Seo {
  title?: string;
  description?: string;
  image?: SanityImage;
}

export interface SiteSettings {
  title: string;
  description?: string;
  shareImage?: SanityImage;
  navigation: NavItem[];
  contactPrompt?: string;
  phone: string;
  location?: string;
  footerPhoto?: SanityImage;
  socialLinks: { platform: 'facebook' | 'instagram'; url: string }[];
}

export interface ArticleCard {
  title: string;
  subtitle?: string;
  tone: 'sand' | 'grey' | 'lime' | 'sage';
  illustration?: SanityImage;
  href: string;
}

export interface HomePage {
  heroImage: SanityImage;
  heroHeadline: string;
  certificationBadge?: SanityImage;
  intro?: PortableTextBlock[];
  about?: PortableTextBlock[];
  gallery: SanityImage[];
  articlesHeading?: string;
  featuredArticles: ArticleCard[];
  testimonials: { name: string; text: string }[];
  seo?: Seo;
}

export interface SplitSection {
  _type: 'splitSection';
  _key: string;
  heading?: string;
  subheading?: string;
  headingAlign?: 'center' | 'left';
  headingColor?: string;
  text?: PortableTextBlock[];
  icon?: SanityImage;
  iconPosition?: 'top' | 'bottom';
  iconWidth?: number;
  textBackground?: string;
  mediaType?: 'image' | 'video';
  image?: SanityImage;
  imageStyle?: 'framed' | 'fill';
  videoUrl?: string;
  mediaBackground?: string;
  mediaSide?: 'left' | 'right';
}

export interface TeamSection {
  _type: 'teamSection';
  _key: string;
  heading?: string;
  showPhone?: boolean;
  members: { _key: string; photo?: SanityImage; name: string; roles?: string; phone?: string; email?: string }[];
  icon?: SanityImage;
}

export interface PhotoStrip {
  _type: 'photoStrip';
  _key: string;
  images: SanityImage[];
}

export type PageSection = SplitSection | TeamSection | PhotoStrip;

export interface Page {
  title: string;
  slug: string;
  sections: PageSection[];
  seo?: Seo;
}

export interface Article {
  title: string;
  slug: string;
  subtitle?: string;
  illustration?: SanityImage;
  body: PortableTextBlock[];
  seo?: Seo;
}

// ---------------------------------------------------------------- query fragments

const image = /* groq */ `{
  asset->{_id, url, extension, metadata{dimensions{width, height}, lqip}},
  hotspot, crop, alt
}`;

const target = /* groq */ `target->{_type, "slug": slug.current}`;

const seo = /* groq */ `seo{title, description, image${image}}`;

// Expands images inside rich text (figures, galleries, callouts)
const richText = /* groq */ `[]{
  ...,
  _type == "figure" => {_type, _key, placement, caption, ...${image}},
  _type == "gallery" => {_type, _key, "images": images[]${image}},
  _type == "callout" => {_type, _key, title, body[]{
    ...,
    _type == "figure" => {_type, _key, placement, caption, ...${image}}
  }}
}`;

// ---------------------------------------------------------------- helpers

/** URL of a document on the website. */
export function hrefFor(t?: LinkTarget | null): string | undefined {
  if (!t) return undefined;
  if (t._type === 'homePage') return '/';
  if (t._type === 'article') return `/clanky/${t.slug}`;
  return `/${t.slug}`;
}

/** Image URL builder; serves WebP/AVIF automatically where the browser supports it. */
export const urlFor = (source: SanityImage) => builder.image(source).auto('format');

/** "792 366 353" → "tel:+420792366353" */
export function telHref(phone: string) {
  const digits = phone.replace(/[^\d+]/g, '');
  return `tel:${digits.startsWith('+') ? digits : `+420${digits}`}`;
}

// ---------------------------------------------------------------- queries

// Memoised: every page needs the settings, the build fetches them once.
let settingsPromise: Promise<SiteSettings> | undefined;

export function getSiteSettings() {
  settingsPromise ??= client
    .fetch<
      Omit<SiteSettings, 'navigation'> & {
        navigation: { label: string; target?: LinkTarget; children?: { label?: string; title?: string; target: LinkTarget }[] }[];
      }
    >(
      /* groq */ `*[_id == "siteSettings"][0]{
        title, description, "shareImage": shareImage${image},
        navigation[]{
          label, ${target},
          children[]{label, "title": target->title, ${target}}
        },
        contactPrompt, phone, location,
        "footerPhoto": footerPhoto${image},
        "socialLinks": coalesce(socialLinks[]{platform, url}, [])
      }`,
    )
    .then((s) => {
      if (!s) throw new Error('Sanity: siteSettings document is missing');
      return {
        ...s,
        navigation: (s.navigation ?? []).map((item) => ({
          label: item.label,
          href: hrefFor(item.target),
          children: item.children?.map((c) => ({ label: c.label || c.title || '', href: hrefFor(c.target)! })),
        })),
      };
    });
  return settingsPromise;
}

export async function getHomePage() {
  const home = await client.fetch<
    Omit<HomePage, 'featuredArticles'> & {
      featuredArticles: (Omit<ArticleCard, 'href'> & { slug: string })[];
    }
  >(
    /* groq */ `*[_id == "homePage"][0]{
      "heroImage": heroImage${image},
      heroHeadline,
      "certificationBadge": certificationBadge${image},
      intro, about,
      "gallery": coalesce(gallery[]${image}, []),
      articlesHeading,
      "featuredArticles": coalesce(featuredArticles[]->{
        "title": coalesce(cardTitle, title),
        "subtitle": coalesce(cardSubtitle, subtitle),
        "tone": coalesce(cardTone, "grey"),
        "illustration": illustration${image},
        "slug": slug.current
      }, []),
      "testimonials": coalesce(testimonials[]{name, text}, []),
      ${seo}
    }`,
  );
  if (!home) throw new Error('Sanity: homePage document is missing');
  return {
    ...home,
    // a reference to an unpublished article resolves to null — skip it
    featuredArticles: home.featuredArticles
      .filter((a) => a?.slug)
      .map(({ slug, ...a }) => ({ ...a, href: hrefFor({ _type: 'article', slug })! })),
  } satisfies HomePage;
}

export function getPages() {
  return client.fetch<Page[]>(
    /* groq */ `*[_type == "page" && defined(slug.current)]{
      title, "slug": slug.current,
      "sections": coalesce(sections[]{
        _type, _key,
        _type == "splitSection" => {
          heading, subheading, headingAlign, headingColor, text,
          "icon": icon${image}, iconPosition, iconWidth, textBackground,
          mediaType, "image": image${image}, imageStyle, videoUrl, mediaBackground, mediaSide
        },
        _type == "teamSection" => {
          heading, showPhone, icon${image},
          "members": coalesce(members[]{_key, "photo": photo${image}, name, roles, phone, email}, [])
        },
        _type == "photoStrip" => {"images": coalesce(images[]${image}, [])}
      }, []),
      ${seo}
    }`,
  );
}

export function getArticles() {
  return client.fetch<Article[]>(
    /* groq */ `*[_type == "article" && defined(slug.current)] | order(title asc){
      title, "slug": slug.current, subtitle,
      "illustration": illustration${image},
      "body": coalesce(body${richText}, []),
      ${seo}
    }`,
  );
}

// ---------------------------------------------------------------- responsive images

/** Visible size of an image after the editor's crop. */
export function imageSize(img: SanityImage) {
  const { width, height } = img.asset.metadata.dimensions;
  const c = img.crop;
  return c
    ? { width: Math.round(width * (1 - c.left - c.right)), height: Math.round(height * (1 - c.top - c.bottom)) }
    : { width, height };
}

/**
 * src + srcset for the given CSS-pixel widths, never upscaled past the original.
 * With `aspect` (width / height) the image is cropped around the editor's hotspot.
 */
export function imageSources(img: SanityImage, widths: number[], aspect?: number) {
  if (img.asset.extension === 'svg') {
    const { width, height } = imageSize(img);
    return { src: img.asset.url, srcset: undefined, width, height };
  }
  const natural = imageSize(img);
  const ratio = aspect ?? natural.width / natural.height;
  let ws = [...new Set(widths.map((w) => Math.min(Math.round(w), natural.width)))].sort((a, b) => a - b);
  if (!ws.length) ws = [natural.width];
  const url = (w: number) => {
    let b = urlFor(img).width(w);
    if (aspect) b = b.height(Math.round(w / aspect)).fit('crop');
    return b.url();
  };
  const largest = ws[ws.length - 1];
  return {
    src: url(largest),
    srcset: ws.map((w) => `${url(w)} ${w}w`).join(', '),
    width: largest,
    height: Math.round(largest / ratio),
  };
}
