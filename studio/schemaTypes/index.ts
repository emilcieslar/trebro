import {siteSettings} from './documents/site-settings'
import {homePage} from './documents/home-page'
import {article} from './documents/article'
import {page} from './documents/page'

import {accessibleImage, figure} from './objects/accessible-image'
import {simpleText, richText} from './objects/text'
import {gallery} from './objects/gallery'
import {callout} from './objects/callout'
import {sectionText} from './objects/section-text'
import {splitSection} from './objects/split-section'
import {teamMember, teamSection} from './objects/team-section'
import {photoStrip} from './objects/photo-strip'
import {seo} from './objects/seo'
import {testimonial} from './objects/testimonial'
import {navItem, navLink} from './objects/navigation'
import {socialLink} from './objects/social-link'

export const schemaTypes = [
  // documents
  siteSettings,
  homePage,
  article,
  page,
  // objects
  accessibleImage,
  figure,
  simpleText,
  richText,
  gallery,
  callout,
  sectionText,
  splitSection,
  teamMember,
  teamSection,
  photoStrip,
  seo,
  testimonial,
  navItem,
  navLink,
  socialLink,
]
