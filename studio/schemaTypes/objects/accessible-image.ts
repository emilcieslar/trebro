import {defineField, defineType} from 'sanity'
import {ImageIcon} from '@sanity/icons/Image'

const altField = defineField({
  name: 'alt',
  title: 'Popis obrázku (alt)',
  description: 'Krátký popis toho, co je na fotce. Čtou ho vyhledávače a nevidomí návštěvníci.',
  type: 'string',
  validation: (rule) => rule.required().warning('Doplňte popis obrázku – pomáhá SEO a přístupnosti.'),
})

/** Image with hotspot/crop and required alt text. Used everywhere a photo appears. */
export const accessibleImage = defineType({
  name: 'accessibleImage',
  title: 'Obrázek',
  type: 'image',
  icon: ImageIcon,
  options: {hotspot: true},
  fields: [altField],
})

/** Image placed inside article/page text, with layout and an optional caption. */
export const figure = defineType({
  name: 'figure',
  title: 'Obrázek v textu',
  type: 'image',
  icon: ImageIcon,
  options: {hotspot: true},
  fields: [
    altField,
    defineField({
      name: 'placement',
      title: 'Umístění',
      type: 'string',
      initialValue: 'full',
      options: {
        layout: 'radio',
        direction: 'horizontal',
        list: [
          {title: 'Na celou šířku', value: 'full'},
          {title: 'Vlevo vedle textu', value: 'left'},
          {title: 'Vpravo vedle textu', value: 'right'},
        ],
      },
    }),
    defineField({name: 'caption', title: 'Popisek pod obrázkem', type: 'string'}),
  ],
})
