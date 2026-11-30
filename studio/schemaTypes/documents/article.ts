import {defineField, defineType} from 'sanity'
import {DocumentTextIcon} from '@sanity/icons/DocumentText'

/** Educational articles ("stojí za přečtení"). Each gets its own page under /clanky/<slug>. */
export const article = defineType({
  name: 'article',
  title: 'Článek',
  type: 'document',
  icon: DocumentTextIcon,
  groups: [
    {name: 'content', title: 'Obsah', default: true},
    {name: 'card', title: 'Karta na úvodní stránce'},
    {name: 'seo', title: 'SEO'},
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Nadpis',
      type: 'string',
      group: ['content', 'card'],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Adresa článku',
      description: 'Část adresy za /clanky/. Vygenerujete ji tlačítkem z nadpisu.',
      type: 'slug',
      group: 'content',
      options: {source: 'title', maxLength: 80},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'subtitle',
      title: 'Podtitulek',
      description: 'Krátké shrnutí pod nadpisem článku.',
      type: 'string',
      group: ['content', 'card'],
    }),
    defineField({
      name: 'illustration',
      title: 'Ilustrace',
      description: 'Kresba na kartě a v záhlaví článku. Nejlépe SVG nebo PNG s průhledným pozadím.',
      type: 'image',
      group: ['content', 'card'],
    }),
    defineField({
      name: 'cardTitle',
      title: 'Text na kartě',
      description: 'Když zůstane prázdné, použije se nadpis článku.',
      type: 'string',
      group: 'card',
    }),
    defineField({
      name: 'cardSubtitle',
      title: 'Podtext na kartě',
      description: 'Ukáže se po najetí myší. Když zůstane prázdné, použije se podtitulek článku.',
      type: 'string',
      group: 'card',
    }),
    defineField({
      name: 'cardTone',
      title: 'Barva karty',
      type: 'string',
      group: 'card',
      initialValue: 'grey',
      options: {
        layout: 'radio',
        direction: 'horizontal',
        list: [
          {title: 'Písková', value: 'sand'},
          {title: 'Šedá', value: 'grey'},
          {title: 'Limetková', value: 'lime'},
          {title: 'Šalvějová', value: 'sage'},
        ],
      },
    }),
    defineField({
      name: 'body',
      title: 'Text článku',
      type: 'richText',
      group: 'content',
    }),
    defineField({name: 'seo', type: 'seo', group: 'seo'}),
  ],
  preview: {
    select: {title: 'title', subtitle: 'subtitle', media: 'illustration'},
  },
})
