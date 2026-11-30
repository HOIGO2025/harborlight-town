# Open Agentic Web Challenge — submission kit

Everything you paste into Devpost, plus a 90-second demo-video script written for a
human narrator (the rules forbid AI narration).

Event: Open Agentic Web Challenge (Cognizant on Devpost) · deadline **11 Jan 2027,
08:00 PT** · first prize **$5,000 + $1,500 Otari credit**.

---

## 1. Devpost fields (paste as-is)

**Project name**
Harborlight Library of Things

**Tagline (≤ 80 chars)**
A community tool library any AI agent can find, query and book.

**Elevator pitch**
A library of things for a small coastal town, published as an open agentic website:
any personal agent can discover the network in JSON, read the catalogue from the site's
own data, and reserve a tool for a resident — in the browser, on the visitor's own key.

**Inspiration**
Most household tools sit unused almost all year. A library of things fixes that for a
neighbourhood, but today it lives behind a phone number and a paper binder — invisible to
the AI assistants people are starting to use. The Open Agentic Web is the chance to make
a civic service *machine-discoverable* without giving it to a platform.

**What it does**
Harborlight Library of Things is a static website with an on-page assistant. The agent
network is described in public JSON (`agent-manifest.json` + `harborlight.network.json`)
and runs entirely in the browser. The assistant answers only from the site's own data and
calls the site's own functions:

- `get_library_state` — hours, membership, loan rules, pickup window, catalogue,
  availability, and an honest list of what the site cannot do;
- `search_tools` — find an item by a job or a word;
- `get_tool` — one item's condition, deposit, loan length and availability;
- `reserve_tool` — an irreversible demo reservation, behind a written confirmation
  dialog, guarded by a version check so a visitor cannot confirm a stale booking.

The visitor brings their own LLM key (BYOK); the library pays for no inference, and keys
stay in the browser. Any other agentic website can call the network by its URL.

**How we built it**
Followed the `agentify-website` skill against the Worldwide Agentic Web MVP spec: a plain
static page, the skill's browser runtime copied unchanged, the site's operations wrapped
as `website_*` tools, the network written in HOCON and compiled with the skill's own
parser and validator. No backend, no build server, no third-party scripts. The page works
even if the assistant fails to boot.

**Challenges**
Keeping the agent honest: grounding every answer in site data, refusing invented prices,
and making the one irreversible action confirmable and race-safe without a server.

**Accomplishments**
A complete, validated agentic site — build passes the spec validator, seven integration
tests pass, and the runtime mounts in a real browser with only a BYOK key outstanding.

**What we learned**
A civic, non-commercial service is a strong fit for the agent economy: it has no incentive
to lock agents out, and discoverability is exactly what it lacks.

**What's next**
Link to neighbouring services (a repair café, a seed library) so agents can coordinate a
whole neighbourhood's shared resources; add a real library's inventory behind the same
network.

**Built with**
HTML, CSS, JavaScript, JSON, HOCON, the agentify-website browser runtime, Otari router
(BYOK), Node.js (build and tests).

**Try it out**
`https://<your-deployment>/` — see section 5 for the exact files to deploy.

**Open source**
`https://github.com/HOIGO2025/<repo>` (push the folder in section 5 first).

---

## 2. 90-second demo-video script (you narrate; no AI voice)

Record at 1280×720 or larger, 60–90 s, upload to YouTube as **Public** (not unlisted).
Keep the browser zoom at 100%. Have your API key already saved so the chat answers fast.

| Time | On screen | Narration (say it in your own words) |
| --- | --- | --- |
| 0:00–0:08 | Home page hero | "Most of the tools in a house sit unused almost all year. A library of things fixes that — but today no AI assistant can find one." |
| 0:08–0:20 | Scroll to catalogue, hover categories | "So I built Harborlight Library of Things as an open agentic website. The whole catalogue, the loan rules and the reservations are described in public JSON and run in the browser." |
| 0:20–0:32 | Click one item card | "Every answer comes from the site's own data — condition, deposit, loan length — not from the model's imagination." |
| 0:32–0:50 | Type in chat: "Is the four-person tent free this Saturday?" → agent calls `get_library_state` / `search_tools` and answers | "Ask the assistant, and it reads the live state of this page. Here it checks the pickup window and the deposit." |
| 0:50–1:08 | Type: "Reserve it for Sam Lee, sam@example.com, pickup this Saturday." → confirmation dialog appears → click confirm → reference shown | "The one action that can't be undone shows a written confirmation first — item, member, pickup and due dates — then records a demo reservation. Nothing is sent, and no deposit is taken." |
| 1:08–1:20 | Open `agent-manifest.json` and the network URL in a tab | "The network is public JSON, so any other agent site can discover it by URL and call it — on that visitor's own key. The library pays for no inference." |
| 1:20–1:30 | Back to the gallery, slow scroll | "A library of things any agent can find, built open, for everyone." |

**On-screen text to add in editing (optional):** "Open Agentic Web Challenge · Harborlight
Library of Things", "BYOK — visitor's key, browser-only", "Public network: /harborlight".

---

## 3. Screenshots to capture (Devpost gallery)

1. Home page hero.
2. Catalogue with categories and item cards (14 available).
3. The assistant answering a catalogue question.
4. The confirmation dialog before `reserve_tool`.
5. The recorded demo reference after confirming.
6. `agent-manifest.json` open in the browser (proof it is public JSON).
7. Terminal showing `build_network.mjs --check` → OK and `node --test` → 7 pass.

---

## 4. Verification already done (quote in the submission if useful)

- `build_network.mjs harborlight.hocon --manifest agent-manifest.json --check` → OK.
- `node --test "tests/*.test.mjs"` → 7 pass, 0 fail.
- Served locally: index 200; `agent-manifest.json`, `harborlight.network.json`,
  `agent-mcp.json`, both `.well-known` files, `bridge/action-bridge.html` → 200;
  `Access-Control-Allow-Origin: *` on the public files.
- Headless Chrome render: catalogue rendered, runtime mounted (`#ns-msgs`, `#ns-input`),
  status "Assistant needs your AI provider key" (BYOK outstanding, as expected).

---

## 5. Deploy and publish (the only steps that need your account)

The site is the folder `/Users/hoigo/e2/work/harborlight`. Any static host works; it must
serve the public JSON with CORS and must not frame-block `bridge/`.

**Cloudflare Pages** (you have `.cloudflared`):
```shell
cd /Users/hoigo/e2/work/harborlight
npx wrangler pages deploy . --project-name harborlight
```

**Netlify** (honours the included `_headers`):
```shell
cd /Users/hoigo/e2/work/harborlight
npx netlify deploy --prod --dir .
```

**Vercel**: add a `vercel.json` with the same headers as `_headers`, then
`npx vercel --prod`.

After deploying, paste the URL into Devpost. The network URL is
`<site>/harborlight`.

**Open source**: create a repo and push the folder.
```shell
cd /Users/hoigo/e2/work/harborlight
git init && git add . && git commit -m "Harborlight Library of Things — open agentic website"
gh repo create HOIGO2025/harborlight --public --source . --push
```

**Optional discovery**: open a PR adding the site to
`https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/agentic_websites.md`.

---

## 6. Eligibility check before you submit

- Worldwide except sanctioned regions; age of majority.
- English materials (this kit is English).
- Demo video narrated by the entrant, under 2 minutes, public on YouTube.
- Project is open source.
- Submission closes 11 Jan 2027, 08:00 PT.
