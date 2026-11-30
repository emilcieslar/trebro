import type {StructureResolver} from 'sanity/structure'
import {DocumentIcon} from '@sanity/icons/Document'
import {DocumentTextIcon} from '@sanity/icons/DocumentText'

// Singletons (homePage, siteSettings) are registered in sanity.config.ts → document.singletons;
// title and icon come from their schema types.
export const structure: StructureResolver = (S) =>
  S.list()
    .title('Obsah webu')
    .items([
      S.listItem().singleton('homePage'),
      S.listItem().singleton('siteSettings'),
      S.divider(),
      S.documentTypeListItem('page').title('Stránky').icon(DocumentIcon),
      S.documentTypeListItem('article').title('Články').icon(DocumentTextIcon),
    ])
