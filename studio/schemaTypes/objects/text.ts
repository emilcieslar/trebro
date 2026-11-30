import {defineArrayMember, defineField, defineType} from 'sanity'
import {LinkIcon} from '@sanity/icons/Link'

export const linkAnnotation = defineArrayMember({
  name: 'link',
  title: 'Odkaz',
  type: 'object',
  icon: LinkIcon,
  fields: [
    defineField({
      name: 'href',
      title: 'Adresa',
      description: 'Celá adresa (https://…), e-mail (mailto:…), telefon (tel:…) nebo cesta na webu (/kontakt).',
      type: 'url',
      validation: (rule) =>
        rule.required().uri({scheme: ['http', 'https', 'mailto', 'tel'], allowRelative: true}),
    }),
  ],
})

/** Paragraphs with bold/italic and links — for short texts (intro, about). */
export const simpleText = defineType({
  name: 'simpleText',
  title: 'Text',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [{title: 'Odstavec', value: 'normal'}],
      lists: [],
      marks: {
        decorators: [
          {title: 'Tučně', value: 'strong'},
          {title: 'Kurzíva', value: 'em'},
        ],
        annotations: [linkAnnotation],
      },
    }),
  ],
})

/** Full rich text for articles and pages: headings, lists, images and galleries. */
export const richText = defineType({
  name: 'richText',
  title: 'Obsah',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [
        {title: 'Odstavec', value: 'normal'},
        {title: 'Nadpis 2', value: 'h2'},
        {title: 'Nadpis 3', value: 'h3'},
      ],
      lists: [
        {title: 'Odrážky', value: 'bullet'},
        {title: 'Číslovaný seznam', value: 'number'},
      ],
      marks: {
        decorators: [
          {title: 'Tučně', value: 'strong'},
          {title: 'Kurzíva', value: 'em'},
        ],
        annotations: [linkAnnotation],
      },
    }),
    defineArrayMember({type: 'figure'}),
    defineArrayMember({type: 'gallery'}),
    defineArrayMember({type: 'callout'}),
  ],
})
