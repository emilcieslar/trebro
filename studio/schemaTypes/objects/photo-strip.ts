import {defineArrayMember, defineField, defineType} from 'sanity'
import {ImagesIcon} from '@sanity/icons/Images'

/** Two rows of square photos that scroll sideways and open in a lightbox (as on the homepage). */
export const photoStrip = defineType({
  name: 'photoStrip',
  title: 'Pás fotek',
  type: 'object',
  icon: ImagesIcon,
  fields: [
    defineField({
      name: 'images',
      title: 'Fotky',
      description: 'Pořadí změníte přetažením.',
      type: 'array',
      of: [defineArrayMember({type: 'accessibleImage'})],
      options: {layout: 'grid'},
      validation: (rule) => rule.min(1),
    }),
  ],
  preview: {
    select: {images: 'images', media: 'images.0'},
    prepare: ({images, media}) => ({title: 'Pás fotek', subtitle: `${images?.length ?? 0} fotek`, media}),
  },
})
