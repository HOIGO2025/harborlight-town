# Harborlight — two linked open agentic websites

An entry for the [Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/):
a fictional coastal town with two civic services, each published as an open agentic
website, that can find and call each other.

- **[`harborlight/`](harborlight/)** — Library of Things (network `harborlight`)
- **[`repaircafe/`](repaircafe/)** — Repair Café (network `repaircafe`)

Each site is a plain static bundle. The agent network is public JSON, the runtime runs in
the visitor's browser, and the visitor brings their own LLM key (BYOK). The two networks
declare each other as partner tools; a call happens only after the visitor allows a consent
card, and each partner gets only the reads its bridge shares.

Live:

- Library: <https://harborlight-2nu.pages.dev/>
- Repair Café: <https://repaircafe.pages.dev/>

Submission write-up, demo-video script and deploy steps: [`SUBMISSION.md`](SUBMISSION.md).

## Run locally

Node.js 22 or newer. Serve each site with the skill's server so the public files get CORS
headers (other agent sites need them):

```shell
# the agentify-website skill from https://github.com/cognizant-ai-labs/agentic-web
node <path>/skills/agentify-website/scripts/serve_site.mjs harborlight --port 8100
node <path>/skills/agentify-website/scripts/serve_site.mjs repaircafe --port 8101
```

Open both, expand **⚙ AI model settings** in each, paste your own key, save. Then ask the
Library assistant to repair a borrowed item to see it call the Repair Café after you allow
the consent card.

## Build and test

```shell
cd harborlight && node <path>/skills/agentify-website/scripts/build_network.mjs \
  harborlight.hocon --manifest agent-manifest.json --check
node --test "tests/*.test.mjs"

cd ../repaircafe && node <path>/skills/agentify-website/scripts/build_network.mjs \
  repaircafe.hocon --manifest agent-manifest.json --check
node --test "tests/*.test.mjs"
```

## Structure

Each site folder holds: the page (`index.html`, `script.js`, `styles.css`, `site.js`,
`site-actions.js`), the network source (`<network>.hocon`) and compiled
`<network>.network.json`, the public `agent-manifest.json`, `links.json`, the browser
`runtime/`, the cross-site `bridge/`, `.well-known/` discovery files, `tests/`, and a
`_headers` file for Cloudflare Pages / Netlify.

## License

MIT for this project (see [`LICENSE`](LICENSE)). The browser runtime in each site's
`runtime/` is copied from the `agentify-website` skill and keeps its own licence in
`runtime/LICENSE.txt`.
