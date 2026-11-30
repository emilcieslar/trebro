// Site-wide content (navigation, contact). Will move to Sanity "siteSettings" later.

export interface NavLink {
  label: string;
  href: string;
}

export interface NavItem {
  label: string;
  href?: string;
  children?: NavLink[];
}

export const site = {
  name: 'Trebro',
  title: 'Trebro - arboristika, ošetření stromů, ochrana stromů při stavbě, biouhel',
  description:
    'Trebro je arboristika. Zabýváme se ošetřováním stromů pro města, obce a soukromé investory. Vyrábíme vlastní certifikovaný biouhel Trebrochar a umíme ním obohacovat strukturální substráty.',
};

export const nav: NavItem[] = [
  { label: 'O nás', href: '/' },
  {
    label: 'Arboristické služby',
    children: [
      { label: 'Konzultace', href: '/konzultace' },
      { label: 'Ošetření stromů', href: '/odborneosetrenistromu' },
      { label: 'Zlepšení stanovištních podmínek', href: '/zlepsenistanovistnichpodminek' },
      { label: 'Výsadba', href: '/vysadba' },
      { label: 'Kácení', href: '/kaceni' },
      { label: 'Ochrana stromů při stavbě', href: '/ochranastromupristavbach' },
    ],
  },
  { label: 'Biouhel', href: '/biouhel' },
  { label: 'Kontakt', href: '/kontakt' },
];

export const contact = {
  cta: 'S čím Vám můžeme pomoct ?',
  phone: '792 366 353',
  phoneHref: 'tel:+420792366353',
  location: 'Třinec',
};

export const social = [
  { label: 'Facebook', href: 'https://www.facebook.com/trebro.cz', icon: 'facebook' },
  { label: 'Instagram', href: 'https://instagram.com/trebro.cz', icon: 'instagram' },
] as const;
