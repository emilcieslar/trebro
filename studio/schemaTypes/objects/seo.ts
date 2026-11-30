import {defineField, defineType} from 'sanity'
import {SearchIcon} from '@sanity/icons/Search'

/** Per-page search engine and social sharing overrides. Empty fields fall back to Site settings. */
export const seo = defineType({
  name: 'seo',
  title: 'SEO a sdílení',
  type: 'object',
  icon: SearchIcon,
  options: {collapsible: true, collapsed: true},
  fields: [
    defineField({
      name: 'title',
      title: 'Titulek ve vyhledávačích',
      description: 'Když zůstane prázdné, použije se název stránky.',
      type: 'string',
      validation: (rule) => rule.max(70).warning('Vyhledávače zobrazí zhruba 60–70 znaků.'),
    }),
    defineField({
      name: 'description',
      title: 'Popis ve vyhledávačích',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(170).warning('Vyhledávače zobrazí zhruba 150–160 znaků.'),
    }),
    defineField({
      name: 'image',
      title: 'Obrázek pro sdílení (Facebook apod.)',
      type: 'image',
    }),
  ],
})
