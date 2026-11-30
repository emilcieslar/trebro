// Home page content. Shaped like the future Sanity "homePage" document so the
// components won't change when the data source does.
import type { ImageMetadata } from 'astro';

import heroImage from '../assets/images/home/hero-seedling.jpg';
import badge from '../assets/images/home/european-tree-worker.png';

import IllKoreny from '../assets/svg/card-koreny.svg';
import IllUtopit from '../assets/svg/card-utopit.svg';
import IllRez from '../assets/svg/card-rez.svg';
import IllJmeli from '../assets/svg/card-jmeli.svg';
import IllAirspade from '../assets/svg/card-airspade.svg';
import IllVysadba from '../assets/svg/card-vysadba.svg';

const galleryFiles = import.meta.glob<{ default: ImageMetadata }>('../assets/images/home/gallery/*.{jpg,png}', {
  eager: true,
});

// alt texts carried over from Wix, keyed by file name
const galleryAlts: Record<string, string> = {
  '01-air-spade': 'Zlepšení stanovištních podmínek technologií Air spade',
  '02-auto-trebro': 'Profesionální auto Trebro',
  '03-lipa-bystrice': 'Lípa po zlepšení stanovištních podmínek v Bystřici nad Olší',
  '04-listy-buku': 'Mladé listy buku obecného',
  '05-arborista-osetruje-strom': 'Arborista ošetřující strom v Moravskoslezském kraji',
  '06-arborista-vybaveni': 'Arborista s profesionálním vybavením',
  '07-zapad-slunce-dub': 'Západ slunce a arborista sedící na dubu',
  '08-osetreni-stromu': 'Ošetření stromů profesionálem z týmu Trebro',
  '09-odfoukavani-korenu': 'Odfoukávání kořenů technologií Air spade',
  '10-orez-stromu': 'Ošetření a ořez stromů',
  '11-ochrana-pri-stavbe': 'Zlepšení půdních podmínek a ochrana při stavbě',
  '12-prirozene-vetveni': 'Přirozené větvení stromu',
  '13-stromolezecke-vybaveni': 'Arborista s profesionálním stromolezeckým vybavením',
  '14-koruna-habru': 'Stromolezec ošetřuje větve v koruně habru obecného',
  '15-vystup-na-lipu': 'Arborista v Moravskoslezském kraji vystupuje na lípu',
  '16-provzdusneni-pudy': 'Provzdušnění půdy v okolí stromu',
  '17-mereni-obvodu': 'Měření obvodu stromu pro dendrologický posudek',
  '18-mereni-zhutneni': 'Měření zhutnění půdy',
  '19-ptaci-budka': 'Arborista instaluje ptačí budku na strom',
  '20-bezpecnostni-vazba': 'Stromolezec instaluje bezpečnostní vazbu na lípu',
  '21-stepkovani': 'Štěpkování větví po kácení stromu',
  '22-ptaci-budka-arborista': 'Arborista vedle dřevěné ptačí budky na stromě',
  '23-podzim': 'Ošetření stromů na podzim',
  '24-trinec': 'Arborista z Moravskoslezského kraje ošetřuje strom v Třinci',
  '25-koruna-smrku': 'Pohled z koruny smrku na zasněžený terén',
};

export const gallery = Object.entries(galleryFiles)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([path, mod]) => {
    const key = path.split('/').pop()!.replace(/\.\w+$/, '');
    return { image: mod.default, alt: galleryAlts[key] ?? '' };
  });

export const hero = {
  image: heroImage,
  imageAlt: 'Kapka vody dopadá na mladou sazenici',
  heading: ['S respektem', 'k přírodě pečujeme', 'o vaše stromy'],
};

export const intro = {
  badge,
  badgeAlt: 'European Tree Worker – certifikace EAC',
  paragraphs: [
    'Jsme certifikovaní arboristé, stromolezci a především lidé, kterým záleží na přírodě.<br />Snažíme se dělat pouze věci, které nám dávají smysl a jak nejlépe jen jdou. Přemýšlíme doslova nad každým řezem.<br />Jsme Trebro.',
    'Jako tým dáváme pozor na sebe, na vás i váš majetek.',
  ],
};

export const about = [
  'Pravidelně ošetřujeme stromy pro města jako je Český Těšín nebo Třinec, ale také pro obce Bystřice, Nýdek a další.',
  'Našimi zákazníky je však i nespočet soukromých majitelů stromů od Slovenských hranic až po Ostravu.',
  'Pečujeme o památné stromy, spolupracujeme s <strong>Agenturou ochrany přírody a krajiny</strong> i s <strong>Orgány ochrany přírody</strong>.',
  'Řešíme ochranu stromů při stavbě od projektu až po arboristický dozor.',
  'Snažíme se do okolí rozšiřovat to, co jsme se o stromech sami naučili, pořádáme přednášky či ukázky stromolezení pro děti a také hledáme způsoby, jak reagovat na nastávající klimatickou krizi.',
];

export interface ArticleCard {
  title: string;
  subtitle?: string;
  color: string;
  illustration: typeof IllKoreny;
  href: string;
}

// The Wix popups become standalone article pages under /clanky.
export const articles = {
  heading: 'stojí za přečtení',
  items: [
    {
      title: 'kořeny nejsou vidět,\na přece tam jsou',
      subtitle: 'stavba v okolí stromu (výkopy, zhutnění, navážky)',
      color: 'var(--c-sand)',
      illustration: IllKoreny,
      href: '/clanky/koreny-nejsou-videt',
    },
    {
      title: 'i strom jde utopit',
      subtitle: 'klíčový bod správné výsadby',
      color: 'var(--c-grey)',
      illustration: IllUtopit,
      href: '/clanky/i-strom-jde-utopit',
    },
    {
      title: 'pozor, řežete do živého',
      subtitle: 'poškození řezem, techniky správného řezu',
      color: 'var(--c-lime)',
      illustration: IllRez,
      href: '/clanky/rezete-do-ziveho',
    },
    { title: 'jmelí', color: 'var(--c-grey)', illustration: IllJmeli, href: '/clanky/jmeli' },
    { title: 'airspade', color: 'var(--c-lime)', illustration: IllAirspade, href: '/clanky/airspade' },
    { title: 'výsadba', color: 'var(--c-sage-light)', illustration: IllVysadba, href: '/clanky/vysadba' },
  ] satisfies ArticleCard[],
};

export const testimonials = [
  {
    name: 'Ing. Česlav Santarius',
    paragraphs: [
      'Na stránkách internetu jsem hledal, kdo by mi mohl ošetřit stromy v zahradě. Byl jsem překvapen, že jsem našel firmu z Bystřice, kde bydlím.',
      'Od prvního telefonického kontaktu jsem byl velmi spokojen s přístupem při dojednání rozsahu práce, předběžné stanovení ceny i termínu realizace. Vše proběhlo tak jak jsme se dohodli.',
      'Vysoko hodnotím profesionální přístup včetně likvidace a odvozu odpadu. O odborném a kvalitním přístupu svědčí i používané nářadí a technické vybavení.',
      'Jsem velmi spokojen a doporučuji ostatním.',
    ],
  },
  {
    name: 'Paní Baránková',
    paragraphs: [
      'S práci vaší firmy jsme byli velmi spokojeni. Jste zodpovědní, rychlí, obětaví a svou pracovitostí vyjdete vstříc zákazníkovi i nad rámec požadované práce.',
      'Doporučila bych vaši firmu všem, kteří by potřebovali využití vašich služeb.',
    ],
  },
  {
    name: 'Paní Pustowková',
    paragraphs: [
      'Firmu jsem našla náhodně na internetu a moc mě překvapila vstřícnost a ochota nám pomoci s ořezem cca 60 thují. Hned se přijeli podívat a termín práce byl taky stanoven v poměrně krátkém čase a za velice slušnou cenu!',
      'Každopádně doporučuji.',
    ],
  },
];
