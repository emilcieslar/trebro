import {createElement} from 'react'
import {defineConfig, type StringInputProps} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {csCZLocale} from '@sanity/locale-cs-cz'

import {schemaTypes} from './schemaTypes'
import {structure} from './structure'
import {ColorSwatchInput} from './components/ColorSwatchInput'

export default defineConfig({
  name: 'default',
  title: 'Trebro',
  projectId: '1flfo6rx',
  dataset: 'production',

  plugins: [
    structureTool({structure}),
    csCZLocale(),
    // GROQ playground — handy for development, hidden from editors' main navigation
    visionTool({defaultApiVersion: '2026-11-01'}),
  ],

  schema: {
    types: schemaTypes,
  },

  form: {
    components: {
      // palette fields (options.swatches) get clickable colour swatches instead of a dropdown
      input: (props) =>
        (props.schemaType.options as {swatches?: boolean} | undefined)?.swatches
          ? createElement(ColorSwatchInput, props as StringInputProps)
          : props.renderDefault(props),
    },
  },

  document: {
    // One document each, edited from a fixed entry in the sidebar
    singletons: ['siteSettings', 'homePage'],
  },
})
