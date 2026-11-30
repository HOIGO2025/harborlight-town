# Harborlight Library of Things — an open agentic website

A community lending library in the fictional town of Harborlight, built as an entry for
the [Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/). The page is
a normal static site; an on-page assistant runs entirely in the visitor's browser, uses
the visitor's own LLM key, answers only from this site's data, and calls this site's own
functions.

**Demo only.** Reservations are recorded in the visitor's browser tab and are not sent
anywhere. Prices and deposits are the fictional library's own scripted policy. Harborlight
is not a real town or library.

## What makes it "agentic"

- [`agent-manifest.json`](agent-manifest.json) — the public JSON that describes the agent
  network and its router.
- [`harborlight.network.json`](harborlight.network.json) — the compiled network (from
  [`harborlight.hocon`](harborlight.hocon)), validated against the Worldwide Agentic Web
  MVP spec.
- [`runtime/`](runtime/) — the browser runtime that executes the network, unchanged from
  the `agentify-website` skill.
- [`site-actions.js`](site-actions.js) — the site's own operations, exposed to the agent
  as `website_*` tools. The page's own form and the agent call the same functions.
- `.well-known/nsdeploy.json`, `.well-known/nsdeploy-agent.json`, `agent-mcp.json`,
  `bridge/` — discovery and cross-site bridge files written by the build.

## The network and its actions

One front agent, `harborlight_assistant`, in network `harborlight`.

| Action | Effect | What it does |
| --- | --- | --- |
| `get_library_state` | read | Opening hours, membership, loan rules, pickup window, the catalogue with availability, and the site's limits. |
| `search_tools` | read | Search the catalogue by word and/or exact category. |
| `get_tool` | read | One item's description, condition, deposit, loan length and availability. |
| `reserve_tool` | irreversible | Records a **demo** reservation in this tab after the visitor confirms; checks the item, the member, the email, the pickup day and a version. |

Reads run immediately. The one irreversible action shows a written confirmation dialog
with the item, member, pickup and due dates, then runs.

## Run it locally

Node.js 22 or newer. The skill's server sends the CORS headers that other agent sites
need for the public files:

```shell
node /path/to/agentic-web/skills/agentify-website/scripts/serve_site.mjs . --port 8080
```

Open <http://127.0.0.1:8080/>, expand **⚙ AI model settings**, paste your own API key
(have a low spending limit), and save. The site host never sees or pays for the key.

`python3 -m http.server` also serves the page, but sends no CORS header, so other agent
sites cannot call this network.

## Build, check and test

```shell
node /path/to/agentic-web/skills/agentify-website/scripts/build_network.mjs \
  harborlight.hocon --manifest agent-manifest.json --check
node --test "tests/*.test.mjs"
```

The build parses the HOCON with the runtime's own parser, validates the network, checks
the manifest, and writes the discovery and bridge files. The tests drive the page code
with a DOM stand-in and the real action registry.

## Deploy (static hosting)

Any static host works. Serve these files with `Access-Control-Allow-Origin: *`:
`agent-manifest.json`, `harborlight.network.json`, `links.json`, `agent-mcp.json`,
`.well-known/nsdeploy.json`, `.well-known/nsdeploy-agent.json`. Serve
`runtime/sandbox-worker.js` with the Content-Security-Policy above. Do not send
`X-Frame-Options` or `frame-ancestors` for `bridge/`. Use HTTPS: the visitor's key is
stored for this origin.

A ready [`_headers`](_headers) file is included for Netlify and Cloudflare Pages (and
GitHub Pages does not support custom headers, so prefer Netlify, Cloudflare Pages or
Vercel with a `vercel.json` rewrite of the same headers).

Once hosted, the **network URL** is `<site root>/harborlight` — the folder that holds
`agent-manifest.json`, then the network name.

## Limits

- Static hosting only, with a patched copy of nsdeploy's runtime.
- `write` actions would run without a dialog; this site has none. Its only state change is
  the irreversible `reserve_tool`.
- The LLM provider must allow browser (CORS) calls.
- The network file, including its instructions, is public.
- This is a demonstration. It takes no payment, sends no reservation, and is not
  affiliated with any real lending library.
