import {defineArrayMember, defineField, defineType} from 'sanity'
import {LinkIcon} from '@sanity/icons/Link'
import {MenuIcon} from '@sanity/icons/Menu'

const linkTargets = [{type: 'homePage'}, {type: 'page'}, {type: 'article'}]

/** A single link in the menu (also used for dropdown items). */
export const navLink = defineType({
  name: 'navLink',
  title: 'Odkaz v menu',
  type: 'object',
  icon: LinkIcon,
  fields: [
    defineField({
      name: 'label',
      title: 'Text v menu',
      description: 'Když zůstane prázdné, použije se název stránky.',
      type: 'string',
    }),
    defineField({
      name: 'target',
      title: 'Stránka',
      type: 'reference',
      to: linkTargets,
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: {label: 'label', targetTitle: 'target.title'},
    prepare: ({label, targetTitle}) => ({title: label || targetTitle || 'Úvodní stránka'}),
  },
})

/** Top-level menu item: either a link, or a label that opens a dropdown of links. */
export const navItem = defineType({
  name: 'navItem',
  title: 'Položka menu',
  type: 'object',
  icon: MenuIcon,
  fields: [
    defineField({
      name: 'label',
      title: 'Text v menu',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'target',
      title: 'Stránka',
      description: 'Vyplňte, pokud položka vede přímo na stránku.',
      type: 'reference',
      to: linkTargets,
    }),
    defineField({
      name: 'children',
      title: 'Rozbalovací nabídka',
      description: 'Vyplňte, pokud má položka po najetí myší ukázat seznam stránek.',
      type: 'array',
      of: [defineArrayMember({type: 'navLink'})],
    }),
  ],
  validation: (rule) =>
    rule.custom((value: {target?: unknown; children?: unknown[]} | undefined) => {
      if (!value) return true
      if (!value.target && !value.children?.length) return 'Vyberte stránku, nebo přidejte rozbalovací nabídku.'
      if (value.target && value.children?.length) return 'Položka může mít buď stránku, nebo rozbalovací nabídku – ne obojí.'
      return true
    }),
  preview: {
    select: {title: 'label', children: 'children'},
    prepare: ({title, children}) => ({
      title,
      subtitle: children?.length ? `Rozbalovací nabídka · ${children.length} odkazů` : undefined,
    }),
  },
})
