import {defineArrayMember, defineField, defineType} from 'sanity'
import {UsersIcon} from '@sanity/icons/Users'
import {UserIcon} from '@sanity/icons/User'

export const teamMember = defineType({
  name: 'teamMember',
  title: 'Člen týmu',
  type: 'object',
  icon: UserIcon,
  fields: [
    defineField({name: 'photo', title: 'Fotka', description: 'Zobrazí se v kruhu.', type: 'accessibleImage'}),
    defineField({name: 'name', title: 'Jméno', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'roles', title: 'Čím se zabývá', description: 'Každá činnost na samostatném řádku.', type: 'text', rows: 3}),
    defineField({name: 'phone', title: 'Telefon', type: 'string'}),
    defineField({name: 'email', title: 'E-mail', type: 'string', validation: (rule) => rule.email()}),
  ],
  preview: {select: {title: 'name', subtitle: 'email', media: 'photo'}},
})

/** Contact block: heading, main phone and the people of the team. */
export const teamSection = defineType({
  name: 'teamSection',
  title: 'Kontakty na tým',
  type: 'object',
  icon: UsersIcon,
  fields: [
    defineField({name: 'heading', title: 'Nadpis', type: 'string'}),
    defineField({
      name: 'showPhone',
      title: 'Ukázat hlavní telefon pod nadpisem',
      description: 'Číslo se bere z Nastavení webu.',
      type: 'boolean',
      initialValue: true,
    }),
    defineField({name: 'members', title: 'Lidé', type: 'array', of: [defineArrayMember({type: 'teamMember'})]}),
    defineField({name: 'icon', title: 'Ilustrace pod kontakty', type: 'accessibleImage'}),
  ],
  preview: {
    select: {heading: 'heading', members: 'members'},
    prepare: ({heading, members}) => ({title: heading || 'Kontakty na tým', subtitle: `${members?.length ?? 0} lidí`}),
  },
})
