import {defineArrayMember, defineField, defineType} from 'sanity'
import {ImagesIcon} from '@sanity/icons/Images'

/** A set of photos shown as a gallery with a lightbox. */
export const gallery = defineType({
  name: 'gallery',
  title: 'Galerie',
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
    select: {images: 'images', image: 'images.0'},
    prepare: ({images, image}) => ({
      title: 'Galerie',
      subtitle: `${images?.length ?? 0} fotek`,
      media: image,
    }),
  },
})
