import {defineField, defineType} from 'sanity'
import {SplitHorizontalIcon} from '@sanity/icons/SplitHorizontal'
import {colorField, PALETTE} from './palette'

/**
 * The building block of the service pages: a coloured half with text next to a half with a photo
 * (framed, or filling the whole half) or a video. On phones the photo comes first.
 */
export const splitSection = defineType({
  name: 'splitSection',
  title: 'Text + fotka',
  type: 'object',
  icon: SplitHorizontalIcon,
  groups: [
    {name: 'text', title: 'Text', default: true},
    {name: 'media', title: 'Fotka / video'},
  ],
  fields: [
    defineField({name: 'heading', title: 'Nadpis', type: 'string', group: 'text'}),
    defineField({
      name: 'subheading',
      title: 'Podtitulek pod nadpisem',
      type: 'string',
      group: 'text',
      hidden: ({parent}) => !parent?.heading,
    }),
    defineField({
      name: 'headingAlign',
      title: 'Zarovnání nadpisu',
      type: 'string',
      group: 'text',
      initialValue: 'center',
      options: {layout: 'radio', direction: 'horizontal', list: [{title: 'Na střed', value: 'center'}, {title: 'Vlevo', value: 'left'}]},
      hidden: ({parent}) => !parent?.heading,
    }),
    colorField('headingColor', 'Barva nadpisu', {
      group: 'text',
      description: 'Když zůstane prázdné, zvolí se podle pozadí (limetková na tmavém, šalvějová na světlém).',
      hidden: ({parent}: {parent?: {heading?: string}}) => !parent?.heading,
    }),
    defineField({name: 'text', title: 'Text', type: 'sectionText', group: 'text'}),
    defineField({
      name: 'icon',
      title: 'Malá ilustrace',
      description: 'Volitelná kresba (list, rostlinka…) nad nebo pod textem.',
      type: 'accessibleImage',
      group: 'text',
    }),
    defineField({
      name: 'iconWidth',
      title: 'Šířka ilustrace (px)',
      type: 'number',
      group: 'text',
      initialValue: 120,
      validation: (rule) => rule.min(24).max(300),
      hidden: ({parent}) => !parent?.icon,
    }),
    defineField({
      name: 'iconPosition',
      title: 'Umístění ilustrace',
      type: 'string',
      group: 'text',
      initialValue: 'bottom',
      options: {layout: 'radio', direction: 'horizontal', list: [{title: 'Nad textem', value: 'top'}, {title: 'Pod textem', value: 'bottom'}]},
      hidden: ({parent}) => !parent?.icon,
    }),
    colorField('textBackground', 'Barva pozadí textu', {group: 'text', initialValue: 'cream', validation: (rule: any) => rule.required()}),

    defineField({
      name: 'mediaType',
      title: 'Co bude vedle textu',
      type: 'string',
      group: 'media',
      initialValue: 'image',
      options: {layout: 'radio', direction: 'horizontal', list: [{title: 'Fotka', value: 'image'}, {title: 'Video z YouTube', value: 'video'}]},
    }),
    defineField({
      name: 'image',
      title: 'Fotka',
      type: 'accessibleImage',
      group: 'media',
      hidden: ({parent}) => parent?.mediaType === 'video',
    }),
    defineField({
      name: 'imageStyle',
      title: 'Zobrazení fotky',
      type: 'string',
      group: 'media',
      initialValue: 'framed',
      options: {layout: 'radio', direction: 'horizontal', list: [{title: 'Čtverec v barevném rámu', value: 'framed'}, {title: 'Přes celou polovinu', value: 'fill'}]},
      hidden: ({parent}) => parent?.mediaType === 'video',
    }),
    defineField({
      name: 'videoUrl',
      title: 'Odkaz na video (YouTube)',
      type: 'url',
      group: 'media',
      hidden: ({parent}) => parent?.mediaType !== 'video',
      validation: (rule) => rule.uri({scheme: ['https']}),
    }),
    colorField('mediaBackground', 'Barva pozadí za fotkou / videem', {group: 'media', initialValue: 'sage'}),
    defineField({
      name: 'mediaSide',
      title: 'Strana fotky',
      type: 'string',
      group: 'media',
      initialValue: 'right',
      options: {layout: 'radio', direction: 'horizontal', list: [{title: 'Vlevo', value: 'left'}, {title: 'Vpravo', value: 'right'}]},
    }),
  ],
  preview: {
    select: {heading: 'heading', text: 'text', media: 'image', bg: 'textBackground', mediaType: 'mediaType'},
    prepare: ({heading, text, media, bg, mediaType}) => {
      const firstLine = (text ?? [])
        .map((b: {children?: {text?: string}[]}) => (b.children ?? []).map((c) => c.text).join(''))
        .find((t: string) => t.trim())
      return {
        title: heading || firstLine || 'Text + fotka',
        subtitle: [mediaType === 'video' ? 'video' : 'fotka', PALETTE.find((c) => c.value === bg)?.title].filter(Boolean).join(' · '),
        media,
      }
    },
  },
})
