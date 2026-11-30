import {defineArrayMember, defineField, defineType} from 'sanity'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {linkAnnotation} from './text'

/** Grey "Pro zajímavost" box inside an article or page. */
export const callout = defineType({
  name: 'callout',
  title: 'Rámeček (Pro zajímavost)',
  type: 'object',
  icon: InfoOutlineIcon,
  fields: [
    defineField({
      name: 'title',
      title: 'Nadpis rámečku',
      type: 'string',
      initialValue: 'Pro zajímavost',
    }),
    defineField({
      name: 'body',
      title: 'Obsah rámečku',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'block',
          styles: [{title: 'Odstavec', value: 'normal'}],
          lists: [{title: 'Odrážky', value: 'bullet'}],
          marks: {
            decorators: [
              {title: 'Tučně', value: 'strong'},
              {title: 'Kurzíva', value: 'em'},
            ],
            annotations: [linkAnnotation],
          },
        }),
        defineArrayMember({type: 'figure'}),
      ],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: {
    select: {title: 'title', body: 'body'},
    prepare: ({title, body}) => ({
      title: title || 'Rámeček',
      subtitle: (body ?? [])
        .filter((b: {_type: string}) => b._type === 'block')
        .map((b: {children?: {text?: string}[]}) => (b.children ?? []).map((c) => c.text).join(''))
        .join(' ')
        .slice(0, 80),
    }),
  },
})
