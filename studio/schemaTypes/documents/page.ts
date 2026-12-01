import {defineArrayMember, defineField, defineType} from 'sanity'
import {DocumentIcon} from '@sanity/icons/Document'

/**
 * Standard pages: services, Biouhel, Kontakt.
 * A page is a list of sections, top to bottom: text + photo halves, team contacts and photo strips.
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
      name: 'sections',
      title: 'Sekce stránky',
      description: 'Bloky stránky shora dolů. Pořadí změníte přetažením.',
      type: 'array',
      group: 'content',
      of: [
        defineArrayMember({type: 'splitSection'}),
        defineArrayMember({type: 'teamSection'}),
        defineArrayMember({type: 'photoStrip'}),
      ],
    }),
    defineField({name: 'seo', type: 'seo', group: 'seo'}),
  ],
  preview: {
    select: {title: 'title', slug: 'slug.current', media: 'sections.0.image'},
    prepare: ({title, slug, media}) => ({title, subtitle: slug ? `/${slug}` : undefined, media}),
  },
})
