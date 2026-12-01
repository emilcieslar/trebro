import {defineArrayMember, defineType} from 'sanity'
import {linkAnnotation} from './text'

/** Text inside a page section: paragraphs, small subheadings, indented paragraphs and lists. */
export const sectionText = defineType({
  name: 'sectionText',
  title: 'Text',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [
        {title: 'Odstavec', value: 'normal'},
        {title: 'Podnadpis', value: 'h3'},
        {title: 'Odsazený odstavec', value: 'indent'},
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
  ],
})
