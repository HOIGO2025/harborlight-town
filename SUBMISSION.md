# Open Agentic Web Challenge — submission kit

**Entry: Harborlight — two linked civic agent sites.** A fictional coastal town with a
Library of Things and a Repair Café, each an open agentic website that can find and call
the other. Everything runs in the visitor's browser, on the visitor's own key.

Deadline **11 Jan 2027, 08:00 PT** · first prize **$5,000 + $1,500 Otari credit**.
Devpost: <https://cognizant-agenticweb.devpost.com/>

- `harborlight/` — Library of Things (network `harborlight`)
- `repaircafe/` — Repair Café (network `repaircafe`)
- Bidirectional: Library ↔ Repair Café, each calls the other's network by URL after the
  visitor allows a consent card.

---

## 1. Devpost fields

**Project name**
Harborlight — a linked Library of Things and Repair Café

**Tagline**
Two civic agent sites that find and call each other, on the visitor's own key.

**Elevator pitch**
A town's shared resources, published as open agentic websites: any personal agent can
discover the Library of Things or the Repair Café in public JSON, answer from the site's
own data, book for a resident, and — when a job crosses both — call the other site, with
the visitor's consent. No backend. No platform lock-in.

**Inspiration**
A library of things and a repair café fix the same problem from two ends — owning less,
keeping things in use — but neither is discoverable to the assistants people now use. The
Open Agentic Web lets two small civic services talk to each other without a gatekeeper.

**What it does**
Two separate static sites, each with its own agent network and its own operations:

- **Library of Things** — `get_library_state`, `search_tools`, `get_tool` (reads) and
  `reserve_tool` (irreversible demo reservation with a written confirmation and a version
  check).
- **Repair Café** — `get_cafe_state`, `search_services`, `get_service` (reads) and
  `book_repair_slot` (irreversible demo booking, same safeguards).

Each network declares the other as a partner tool. A Library visitor can ask "the tent pole
is bent — can someone fix it?" and the Library agent calls the Repair Café network; the
visitor sees a consent card naming the partner, allows it, and the Café answers from its
own data. The reverse works too. Partner reads run through each site's
`bridge/bridge-actions.js`, in a hidden frame on the partner's origin, and never see the
visitor's own demo bookings.

**How we built it**
Followed the `agentify-website` skill against the Worldwide Agentic Web MVP spec: plain
static pages, the skill's browser runtime copied unchanged, each site's operations wrapped
as `website_*` tools, each network written in HOCON and compiled with the skill's own
parser and validator. Cross-site reads shared through the action bridge; consent cards and
`allowed_peers` gate every partner call.

**Challenges**
Making a two-site call honest and safe with no server: consent before any partner call,
each partner getting only the reads its `callerOrigins` allow, and an irreversible action
that confirms before it runs and refuses a stale version.

**Accomplishments**
Both sites validate against the spec, pass 7 and 6 integration tests, and pass the
bidirectional `check_partner` check: Library → Repair Café OK, Repair Café → Library OK.

**What we learned**
Civic services are a natural fit for the agent economy: they have no reason to lock agents
out, and discoverability is exactly what they lack.

**What's next**
Add more neighbouring services (a seed library, a bike co-op) so an agent can coordinate a
whole neighbourhood's shared resources; swap in a real library's inventory behind the same
network.

**Built with**
HTML, CSS, JavaScript, JSON, HOCON, the agentify-website browser runtime, Otari (BYOK),
Node.js (build and tests).

**Try it out**
Library: `https://harborlight-2nu.pages.dev/`
Repair Café: `https://repaircafe.pages.dev/`

**Open source**
`https://github.com/HOIGO2025/harborlight-town` (one repo, two folders).

---

## 2. 90-second demo video (you narrate; no AI voice)

Have an API key saved in **both** tabs first. Two browser tabs: Library and Repair Café.

| Time | On screen | Narration |
| --- | --- | --- |
| 0:00–0:08 | Library hero | "Most household tools sit unused. A town's library of things fixes that — but no AI assistant can find one." |
| 0:08–0:22 | Library catalogue | "So I built Harborlight as two open agentic websites. The catalogue and the loan rules are public JSON and run in the browser." |
| 0:22–0:38 | Chat: "Is the four-person tent free this Saturday?" → answer | "Ask the assistant; it reads the page's own live state — pickup window, deposit, loan length." |
| 0:38–0:55 | Chat: "The tent pole is bent — can someone repair it?" → **consent card** → Allow → Café answer | "The Library calls its partner, the Repair Café. The visitor allows the card, and the Café answers from its own data — its next session and what to bring." |
| 0:55–1:10 | Repair Café tab: "Book a bike tune-up for Sam on the next session." → confirmation dialog → reference | "On the Café site, the one action that can't be undone confirms first — service, owner, session — then records a demo booking. Nothing is sent." |
| 1:10–1:22 | `agent-manifest.json` and the network URL in a tab | "Each site publishes its network as JSON, so any agent can discover and call either one — on that visitor's own key." |
| 1:22–1:30 | Both tabs side by side | "Two civic services any agent can find, and that can find each other. Built open, for everyone." |

---

## 3. Screenshots

1. Library home + catalogue.
2. Library assistant answering a catalogue question.
3. The Library's assistant triggering the **consent card** for the Repair Café.
4. The Repair Café's answer after allowing.
5. Repair Café home + services.
6. Repair Café confirmation dialog.
7. `agent-manifest.json` open in the browser.
8. Terminal: both `build_network --check` OK, tests 7 + 6, and both `check_partner` OK.

---

## 4. Verification evidence

- `build_network.mjs --check` → OK for `harborlight` and `repaircafe`.
- `node --test` → 7/7 (Library) and 6/6 (Repair Café).
- `check_partner.mjs http://127.0.0.1:8101/repaircafe --origin http://127.0.0.1:8100` → OK.
- `check_partner.mjs http://127.0.0.1:8100/harborlight --origin http://127.0.0.1:8101` → OK.
- Headless Chrome: both pages render their catalogue/services and mount the runtime
  (`#ns-msgs`, `#ns-input`); status "Assistant needs your AI provider key" (BYOK only).

---

## 5. Deploy (two Cloudflare Pages projects)

```shell
cd /Users/hoigo/e2/work/harborlight && npx wrangler pages deploy . --project-name harborlight
cd /Users/hoigo/e2/work/repaircafe && npx wrangler pages deploy . --project-name repaircafe
```

Both sites are **already deployed and linked** at `https://harborlight-2nu.pages.dev`
and `https://repaircafe.pages.dev`. To redeploy after an edit:

```shell
cd /Users/hoigo/e2/work/harborlight
sed -i '' 's|http://127.0.0.1:8101|https://repaircafe.pages.dev|g' harborlight.hocon agent-manifest.json bridge/bridge-actions.js
node /Users/hoigo/e2/work/aw/skills/agentify-website/scripts/build_network.mjs harborlight.hocon --manifest agent-manifest.json

cd /Users/hoigo/e2/work/repaircafe
sed -i '' 's|http://127.0.0.1:8100|https://harborlight-2nu.pages.dev|g' repaircafe.hocon agent-manifest.json bridge/bridge-actions.js
node /Users/hoigo/e2/work/aw/skills/agentify-website/scripts/build_network.mjs repaircafe.hocon --manifest agent-manifest.json
```

Then deploy each again. Each folder already has a `_headers` file (CORS for the public
files, CSP for `runtime/sandbox-worker.js`), which Cloudflare Pages applies.

Network URLs: `https://harborlight-2nu.pages.dev/harborlight` and
`https://repaircafe.pages.dev/repaircafe`.

**Open source**
```shell
mkdir /Users/hoigo/e2/work/harborlight-town && cd /Users/hoigo/e2/work/harborlight-town
git init
# copy the two folders in, add a README, commit
gh repo create HOIGO2025/harborlight-town --public --source . --push
```

**Optional discovery**: PR to the
[agentic websites list](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/agentic_websites.md).

---

## 6. Eligibility

- Worldwide except sanctioned regions; age of majority.
- English materials.
- Demo video under 2 minutes, narrated by the entrant, public on YouTube.
- Project open source.
- Deadline 11 Jan 2027, 08:00 PT.
