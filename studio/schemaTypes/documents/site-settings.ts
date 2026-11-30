import {defineArrayMember, defineField, defineType} from 'sanity'
import {CogIcon} from '@sanity/icons/Cog'

/** Site-wide content: SEO defaults, menu, contact and footer. Singleton. */
export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Nastavení webu',
  type: 'document',
  icon: CogIcon,
  groups: [
    {name: 'seo', title: 'Vyhledávače', default: true},
    {name: 'navigation', title: 'Menu'},
    {name: 'contact', title: 'Kontakt a patička'},
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Titulek webu',
      description: 'Výchozí titulek ve vyhledávačích a v záložce prohlížeče.',
      type: 'string',
      group: 'seo',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'description',
      title: 'Popis webu',
      description: 'Výchozí popis, který vyhledávače zobrazí pod titulkem.',
      type: 'text',
      rows: 3,
      group: 'seo',
      validation: (rule) => rule.max(170).warning('Vyhledávače zobrazí zhruba 150–160 znaků.'),
    }),
    defineField({
      name: 'shareImage',
      title: 'Obrázek pro sdílení',
      description: 'Zobrazí se při sdílení odkazu na Facebooku apod. Ideálně 1200 × 630 px.',
      type: 'image',
      group: 'seo',
    }),

    defineField({
      name: 'navigation',
      title: 'Hlavní menu',
      type: 'array',
      group: 'navigation',
      of: [defineArrayMember({type: 'navItem'})],
    }),

    defineField({
      name: 'contactPrompt',
      title: 'Výzva nad telefonem',
      type: 'string',
      group: 'contact',
      initialValue: 'S čím Vám můžeme pomoct ?',
    }),
    defineField({
      name: 'phone',
      title: 'Telefon',
      description: 'Zobrazí se tak, jak ho napíšete (např. 792 366 353).',
      type: 'string',
      group: 'contact',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'location',
      title: 'Místo na mapě',
      description: 'Popisek u špendlíku na mapě v patičce.',
      type: 'string',
      group: 'contact',
    }),
    defineField({
      name: 'footerPhoto',
      title: 'Fotka v patičce',
      type: 'accessibleImage',
      group: 'contact',
    }),
    defineField({
      name: 'socialLinks',
      title: 'Sociální sítě',
      type: 'array',
      group: 'contact',
      of: [defineArrayMember({type: 'socialLink'})],
    }),
  ],
  preview: {
    prepare: () => ({title: 'Nastavení webu'}),
  },
})
