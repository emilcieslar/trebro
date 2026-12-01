/**
 * Creates (or updates) the Sanity webhook that rebuilds the website on Cloudflare
 * whenever published content changes.
 *
 *   DEPLOY_HOOK_URL=https://api.cloudflare.com/client/v4/workers/builds/deploy_hooks/<id> \
 *     npx sanity exec scripts/deploy-webhook.ts --with-user-token
 *
 * The deploy hook URL works like a password — keep it out of git.
 * Create one with: cf builds deploy-hooks create <worker-tag> --branch main --deploy-hook-name sanity-publish
 */
import {getCliClient} from 'sanity/cli'

const NAME = 'Cloudflare: rebuild website'
const url = process.env.DEPLOY_HOOK_URL
if (!url) throw new Error('Set DEPLOY_HOOK_URL')

const client = getCliClient({apiVersion: '2021-10-04'})
const {projectId, dataset} = client.config()

const hook = {
  type: 'document',
  name: NAME,
  description: 'Starts a Workers Builds deploy of trebro.cz when published content changes.',
  url,
  httpMethod: 'POST',
  apiVersion: 'v2021-03-25',
  dataset,
  includeDrafts: false, // only publishing, unpublishing and deleting rebuild the site
  headers: {},
  rule: {
    on: ['create', 'update', 'delete'],
    // every document type the website renders
    filter: '_type in ["homePage", "siteSettings", "page", "article"]',
    projection: '{_id, _type}',
  },
}

async function main() {
  const hooks = await client.request<any[]>({url: `/hooks/projects/${projectId}`})
  const existing = hooks.find((h) => h.name === NAME)
  const saved = existing
    ? await client.request({url: `/hooks/projects/${projectId}/${existing.id}`, method: 'PATCH', body: hook})
    : await client.request({url: `/hooks/projects/${projectId}`, method: 'POST', body: hook})
  const {url: _secret, ...shown} = saved as any
  console.log(existing ? 'updated' : 'created', JSON.stringify({...shown, url: '<deploy hook url>'}, null, 2))
}

main().catch((err) => {
  console.error(err.response?.body ?? err)
  process.exit(1)
})
