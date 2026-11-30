import {defineField, defineType} from 'sanity'
import {DocumentIcon} from '@sanity/icons/Document'

/**
 * Standard pages: services, Biouhel, Kontakt.
 * The body is flexible rich text; dedicated sections can be added when the pages are migrated.
 */
export const page = defineType({
  name: 'page',
  title: 'Stránka',
  type: 'document',
  icon: DocumentIcon,
  groups: [
    {name: 'content', title: 'Obsah', default: true},
    {name: 'seo', title: 'SEO'},
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Název stránky',
      type: 'string',
      group: 'content',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Adresa stránky',
      description: 'Část adresy za trebro.cz/ (např. kontakt). Měnit jen po domluvě – rozbije staré odkazy.',
      type: 'slug',
      group: 'content',
      options: {source: 'title', maxLength: 80},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'heroImage',
      title: 'Hlavní fotka',
      type: 'accessibleImage',
      group: 'content',
    }),
    defineField({
      name: 'body',
      title: 'Obsah stránky',
      type: 'richText',
      group: 'content',
    }),
    defineField({name: 'seo', type: 'seo', group: 'seo'}),
  ],
  preview: {
    select: {title: 'title', slug: 'slug.current', media: 'heroImage'},
    prepare: ({title, slug, media}) => ({title, subtitle: slug ? `/${slug}` : undefined, media}),
  },
})
