import {defineArrayMember, defineField, defineType} from 'sanity'
import {HomeIcon} from '@sanity/icons/Home'

/** The homepage. Singleton — its sections mirror the page top to bottom. */
export const homePage = defineType({
  name: 'homePage',
  title: 'Úvodní stránka',
  type: 'document',
  icon: HomeIcon,
  groups: [
    {name: 'hero', title: 'Úvod', default: true},
    {name: 'intro', title: 'O nás'},
    {name: 'gallery', title: 'Galerie'},
    {name: 'articles', title: 'Články'},
    {name: 'testimonials', title: 'Reference'},
    {name: 'seo', title: 'SEO'},
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Název stránky',
      description: 'Používá se v menu a jako záložní titulek.',
      type: 'string',
      initialValue: 'O nás',
      group: 'hero',
      validation: (rule) => rule.required(),
    }),

    // Hero
    defineField({
      name: 'heroImage',
      title: 'Hlavní fotka',
      description: 'Velká fotka na začátku stránky. Bod zájmu (hotspot) určuje, co zůstane vidět na mobilu.',
      type: 'accessibleImage',
      group: 'hero',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'heroHeadline',
      title: 'Hlavní nadpis',
      description: 'Každý řádek se zobrazí na samostatném řádku.',
      type: 'text',
      rows: 3,
      group: 'hero',
      validation: (rule) => rule.required(),
    }),

    // Intro
    defineField({
      name: 'certificationBadge',
      title: 'Odznak certifikace',
      type: 'accessibleImage',
      group: 'intro',
    }),
    defineField({
      name: 'intro',
      title: 'Úvodní text',
      type: 'simpleText',
      group: 'intro',
    }),
    defineField({
      name: 'about',
      title: 'Text pod galerií',
      type: 'simpleText',
      group: 'intro',
    }),

    // Gallery
    defineField({
      name: 'gallery',
      title: 'Fotky v galerii',
      description: 'Pořadí změníte přetažením. Zobrazují se ve dvou řadách.',
      type: 'array',
      group: 'gallery',
      of: [defineArrayMember({type: 'accessibleImage'})],
      options: {layout: 'grid'},
    }),

    // Articles carousel
    defineField({
      name: 'articlesHeading',
      title: 'Nadpis sekce článků',
      type: 'string',
      initialValue: 'stojí za přečtení',
      group: 'articles',
    }),
    defineField({
      name: 'featuredArticles',
      title: 'Články v karuselu',
      description: 'Vyberte a seřaďte články, které se ukážou na úvodní stránce.',
      type: 'array',
      group: 'articles',
      of: [defineArrayMember({type: 'reference', to: [{type: 'article'}]})],
      validation: (rule) => rule.unique(),
    }),

    // Testimonials
    defineField({
      name: 'testimonials',
      title: 'Reference zákazníků',
      type: 'array',
      group: 'testimonials',
      of: [defineArrayMember({type: 'testimonial'})],
    }),

    defineField({name: 'seo', type: 'seo', group: 'seo'}),
  ],
  preview: {
    prepare: () => ({title: 'Úvodní stránka'}),
  },
})
