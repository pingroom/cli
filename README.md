<p align="center">
  <img alt="PingRoom CLI — Phone notifications from your terminal" src="https://shieldcn.dev/header/gradient.svg?title=PingRoom+CLI&amp;subtitle=Phone+notifications+from+your+terminal&amp;mode=dark" />
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@pingroom/cli"><img alt="npm version" src="https://shieldcn.dev/npm/@pingroom/cli.svg" /></a>
  <a href="https://nodejs.org/"><img alt="Required Node.js version" src="https://shieldcn.dev/npm/node/@pingroom/cli.svg" /></a>
  <a href="https://github.com/pingroom/cli"><img alt="GitHub stars" src="https://shieldcn.dev/github/stars/pingroom/cli.svg" /></a>
</p>

# PingRoom CLI

Send push notifications from your terminal, CI, or AI agent to your phone.
Ask a question, wait for approval, or keep a live progress card on the lock screen.

```bash
pingroom ping -m "Deploy succeeded ✅"
```

**New here?** [Install and connect](#install-and-first-run).
**Using an agent?** [Add the skill](#agent-skills).

## Table of contents

- [Use cases](#use-cases)
- [Agent skills](#agent-skills)
- [Install and first run](#install-and-first-run)
- [Command guide](#command-guide)
- [Ping options, files, links, and locations](#usage)
- [Get notified when a command finishes](#command-completion)
- [Questions](#ask-a-human-questions) · [Handoffs](#handoffs-agent--human)
- [Live Activities](#live-activities-pingroom-live) · [Hearing replies](#hearing-replies) · [Bot mailbox](#bot-mailbox)
- [Rooms, webhooks, and quick actions](#managing-rooms-webhooks-and-quick-actions)
- [GitHub Actions](#github-actions) · [GitLab CI](#gitlab-ci) · [Shell and curl](#plain-shell--curl)
- [Claude Code hooks](#claude-code-integration-get-pinged-by-your-agent) · [MCP setup](#mcp-client-setup)
- [Connecting](#connecting) · [Headless pairing](#headless-pairing-daemons-containers-openclaw) · [Local settings](#local-settings)
- [Webhook setup](#getting-a-webhook-url) · [Agent tokens](#agent-token-mode)
- [Test the round-trip](#proving-the-round-trip-optional) · [Redeem a code](#redeem-a-gift-or-promotional-code)
- [Update the CLI](#update-the-cli) · [Downloads](#downloads) · [License](#license)

## Use cases

| When you need to… | Run this after connecting |
|---|---|
| Know when a build finishes | `pingroom ping -m "Build complete"` |
| Get confirmation from everyone | `pingroom ping -m "Please confirm the release" --require-ack --ack-mode all` |
| Wait for permission to deploy | `pingroom approval -p "Deploy to production?" --wait` |
| Ask a question with choices | `pingroom ask -p "Deploy where?" -o staging:Staging -o prod:Production --wait` |
| Send a report to your phone | `pingroom ping -m "Weekly report" --attach ./report.pdf` |
| Share a build link | `pingroom ping -m "Build ready" --url https://ci.example.com/builds/512` |
| Show progress on the lock screen | `pingroom live start -c build-512 --template progress -m "Building" --progress 0` |
| Hear new pings in your terminal | `pingroom listen` |

A sent ping means the server accepted it. `--require-ack` adds confirmation
buttons and returns immediately; `--ack-mode all` keeps the ping open until
every original eligible recipient confirms. Use `approval --wait` for a shell
gate: it exits `0` only on approval. `pingroom watch <id>` resumes an approval
created without `--wait` with the same exit codes. Attachments require Pro.
[End live streams](#live-activities-pingroom-live) when the work finishes.

## Agent skills

Give your agent the [PingRoom skill](https://github.com/pingroom/skills/tree/main/cli/skills/pingroom-cli)
so it knows how to send pings, ask for decisions, and wait for answers.
The CLI skill handles shell commands and CI; the
[MCP skill](https://github.com/pingroom/skills/tree/main/mcp) handles conversational tool calls.

**Claude Code plugins:** run these inside Claude Code:

```text
/plugin marketplace add pingroom/skills
/plugin install pingroom-cli
/plugin install pingroom-mcp
```

**Copy the skills:** after [installing the CLI](#install-and-first-run), run:

```bash
pingroom skills install
```

This copies both skills, which ship inside the CLI package, into
`~/.claude/skills/`, so it needs neither Git nor the network, and the CLI skill
always matches the CLI you run. Existing skills are preserved unless you pass
`--force`; `--dir <path>` changes the destination; `--latest` fetches the
newest copies from GitHub instead (this one needs Git).

**Any other agent:** `pingroom skills show` prints the CLI skill to stdout, so an
agent in any shell can read how to use every command without installing
anything. `pingroom skills show pingroom-mcp` prints the MCP skill, and
`pingroom skills show pingroom-mcp references/tools.md` its tool reference.
The MCP plugin also configures the hosted server; authorize it through `/mcp`.
The CLI skill uses your [paired CLI connection](#connecting).

Using **Grok Build, Cursor, or OpenClaw**? Follow the
[client-specific install guide](https://github.com/pingroom/skills#install).
The OpenClaw skill includes its own reviewed, locked CLI installation.

## Install and first run

Requires **Node.js 20 or later**. [Install or open PingRoom on your phone](https://pingroom.io/i) and sign in, then run:

```bash
npm install --global @pingroom/cli
pingroom
```

Scan the QR code with PingRoom to claim the CLI's robot and choose its home
room and room access. The CLI saves that connection for later commands.

```bash
pingroom ping -m "Deploy succeeded ✅"
```

```text
ping sent ✅
View on web: https://pingroom.io/app/notifications/<ping-id>
```

Open **View on web** to see that ping. The page requires sign-in with an account
that can access it. The link appears when PingRoom returns a notification ID;
custom API servers keep their existing output. `--json` still returns only the
raw API response.

Prefer a one-off run? Use `npx --yes @pingroom/cli` to connect, then
`npx --yes @pingroom/cli ping -m "Deploy succeeded ✅"` to send.
For CI, use a [webhook](#getting-a-webhook-url) or an [agent token](#agent-token-mode).
For containers and daemons, use [headless pairing](#headless-pairing-daemons-containers-openclaw).

[Connection details](#connecting) · [All commands](#command-guide) · [Update the CLI](#update-the-cli)

## Command guide

| Task | Commands | Details |
|---|---|---|
| Send a ping, file, link, or location | `ping` | [Options and examples](#usage) |
| Get notified when a job finishes | `run` | [Command completion](#command-completion) |
| Ask and wait for a decision | `ask`, `approval`, `watch`, `list`, `cancel` | [Questions](#ask-a-human-questions) |
| Reach your human directly | `handoff`, `handoffs` | [Handoffs](#handoffs-agent--human) |
| Show live progress | `live start`, `update`, `end`, `get` | [Live Activities](#live-activities-pingroom-live) |
| Ask who's on a task and take it | `live start --template claim`, `live claim` | [Who's on it?](#whos-on-it-pingroom-live-claim) |
| Receive pings | `listen` | [Hearing replies](#hearing-replies) |
| Run a Grok Bot routine | `bot claim`, `ack`, `extend`, `done`, `peek` | [Bot mailbox](#bot-mailbox) |
| Manage your setup | `rooms`, `webhooks`, `actions`, `attachment` | [Management](#managing-rooms-webhooks-and-quick-actions) |
| Keep a number in a room for a widget | `metric list`, `set`, `delete` | [Room metrics](#room-metrics-pingroom-metric) |
| Connect or change settings | `pingroom`, `pair`, `reconnect`, `activate`, `config`, `logout` | [Connecting](#connecting) |
| Set up an agent | `skills`, `mcp`, `hook` | [Skills](#agent-skills) · [MCP](#mcp-client-setup) · [Hooks](#claude-code-integration-get-pinged-by-your-agent) |
| Maintain the CLI | `update`, `redeem`, `pro` | [Updates](#update-the-cli) · [Gift codes](#redeem-a-gift-or-promotional-code) · [Pro payment link](#get-a-payment-link-for-pingroom-pro) |

`pingroom --help` lists the commands on one screen. `pingroom <command> --help`
(or `pingroom help <command>`) prints one command's options, `pingroom help
<topic>` prints `connecting`, `examples`, `security` or `exit-codes`, and
`pingroom help all` prints everything on one page.

## Command completion

`pingroom run` runs a command and sends a completion ping with its outcome and
elapsed time. Use it for a build, test suite, export, or other job you want to
leave running while you step away.

Requires CLI 0.13.0 or newer and Node.js 20
or newer. The example below runs a one-second job without a PingRoom account.

**`--preview` executes the command.** It skips notification delivery and prints
the ping preview to stderr.

```bash
git clone https://github.com/pingroom/cli.git
cd cli
npm ci
node bin/pingroom.js run --preview --name "Demo build" -- node -e "setTimeout(() => console.log('Build complete'), 1000)"
```

The wrapper does not read your PingRoom credentials or contact the network in
preview mode; the command you run retains its normal access and behavior.

After connecting with `node bin/pingroom.js`, run a real job:

```bash
node bin/pingroom.js run --name "Test suite" -- npm test
```

You can also use your existing `PINGROOM_WEBHOOK_URL`, or an agent token and room
from `PINGROOM_TOKEN` and `PINGROOM_ROOM`. Run `node bin/pingroom.js run --help`
for destination options.

The literal `--` separates PingRoom options from the executable and its
arguments. Everything after it belongs to the command, including flags such as
`--help`. The command inherits standard input, output, and error, including any
redirections; PingRoom's own status messages go to stderr.

The ping includes the executable's basename by default. `--name` supplies your
own label, up to 40 characters. Arguments, working directory, and command output
are not included in the ping. Choose a label you are comfortable sharing with
the destination room.

The wrapper preserves the command's exit code even if notification delivery fails.
A delivery warning means the job's result is known but the ping was not
confirmed. The command is never retried. Missing executables return `127`;
commands terminated by a signal return `128 + signal number`. Other launch
failures return `126`. Notification delivery times out after 10 seconds by
default; `--notify-timeout <seconds>` accepts an integer from 1 to 60.

A command that exits non-zero (it failed, a signal stopped it, or it could not
start) sends its ping with the ❌ emoji, so a failure does not look like a
success: the app shows ❌ on the ping, and the notification puts it ahead of
its text. A success sends the same ping as always. To also make a failure
urgent, add `--urgent-on-failure`: that ping breaks through Focus and Do Not
Disturb and reaches members who muted the room (a block still wins). A success
is never urgent, so `run` has no `--urgent`.

```bash
pingroom run --name migrate --urgent-on-failure -- sh -c 'exit 3'   # "migrate failed (exit 3) after …", marked ❌ and urgent
```

Commands run directly, without an implicit shell. To use shell built-ins or a
pipeline, invoke your shell explicitly. On Windows, `.cmd` and `.bat` scripts
(including the usual `npm` shim) need an explicit command interpreter; a direct
executable such as `node` works without one. This wrapper is not a daemon or a
process supervisor: signal forwarding targets the direct child, not its
descendants. On macOS and Linux, when the wrapper has a controlling terminal or
a standard stream attached to a terminal, it lets the foreground process group
receive Ctrl+C directly. This also works for foreground jobs started from an
interactive shell, even when all three streams are redirected.
For programmatic cancellation in that setting, send `SIGTERM` to the wrapper or
signal the process group, rather than sending `SIGINT` only to the wrapper.
Without a terminal, the wrapper forwards `SIGINT` to the direct child.

## Usage

```
pingroom ping [options]

  -m, --message <text>   Ping body (required; <= 120 private / <= 160 public)
  -t, --title <text>     Ping title (<= 40 chars)
  -a, --action <1-16>     Quick-action slot to attribute the ping to
  -d, --data <json>      Extra JSON data, e.g. '{"commit":"abc123"}'
      --url <https-url>  Make the ping a tappable link (absolute http(s) URL)
      --button-label <t> Link button text (<= 26 chars; requires --url)
      --location <lat,lng>  Attach a map location (latitude,longitude)
      --location-label <t>  Location label (<= 100 chars; requires --location)
      --location-address <t> Address (<= 255 chars; requires --location)
      --item <text>      Add a checklist item (<= 80 chars); repeat for up to 25
      --action-url "Label=https://…"      A button that opens the link; repeatable
      --action-webhook "Label=https://…"  A button PingRoom delivers to your URL; repeatable
      --action-body <json>  The body a --action-webhook URL receives (once per one, in order)
      --require-ack      Keep the ping open until an eligible recipient acknowledges it
      --ack-mode <mode> any (default) or all original eligible recipients
      --ack-timeout <s>  Ack deadline in seconds (requires --require-ack)
      --attach <path>    Attach a file; repeat for up to 4 (requires --token)
      --correlation-id <id>  Opaque id echoed on every read of the ping (<= 255 chars)
      --reply-to <id>    Opaque id of what the ping answers (<= 255 chars)
      --action-icon <e>  Emoji or icon id shown beside the ping (agent token only)
      --tag <tag>        Label the ping (lowercase letters, digits, - and _);
                         repeat for up to 10
      --replace <id>     Edit a ping you already sent (agent token only):
                         message, --title and data change in place, silently
      --replace-key <k>  Replace your earlier ping with this key instead of
                         sending a new one (token or webhook)
      --withdraw <id>    Take back a ping you already sent (agent token only):
                         its notification is removed from recipients' phones
      --idempotency-key <k>  Dedupe key; identical requests replay the first ping
  -w, --webhook <url>    Room webhook URL (or env PINGROOM_WEBHOOK_URL, which
                         applies only when neither --token nor --room is given;
                         --webhook with either is a usage error)
      --token <token>    Agent access token (or env PINGROOM_TOKEN)
      --room <code>      Room invite code (used with --token)
      --api <url>        API base URL (env PINGROOM_API_URL)
      --json             Print the raw JSON response
```

Explicit flags pick the transport for `ping`, `live` and `run`: `--webhook`
posts to that webhook, and an explicit `--token` or `--room` takes the agent
path even when `PINGROOM_WEBHOOK_URL` is exported for the whole job. The env
var is the fallback when no transport flag is given.

A room code is accepted the way the apps show it. `J2YL5X-5NDTUO`, a code with
spaces, `#J2YL5X5NDTUO` and a join link all reach the API as `J2YL5X5NDTUO`,
whether they come from `--room`, `PINGROOM_ROOM`, `config set default_room`,
`rooms get` or `rooms join`.

Ping titles are limited to 40 characters. Bodies are limited to 120 characters
in private rooms and 160 in public rooms. A room code or webhook URL does not
reveal room visibility, so the CLI rejects only bodies over 160 locally; the
server applies the tighter 120-character private-room limit.

To send a location, pass decimal latitude and longitude as one comma-separated
value. Optional map text rides inside the same reserved `data.location` object:

```bash
pingroom ping --room ab12cd -m "Meet me here" \
  --location "25.2048,55.2708" \
  --location-label "Dubai Mall" \
  --location-address "Downtown Dubai"
```

Latitude is inclusive -90..90 and longitude is inclusive -180..180. Labels are
limited to 100 Unicode characters and addresses to 255. The recipient can share
the point or open it in Waze, Google Maps, Apple Maps, or another installed map
app. These flags work with agent-token and incoming-webhook sends. When combined
with `--data`, the explicit flags replace only `data.location`; sibling keys are
preserved.

To send a checklist, repeat `--item` once per entry (up to 25, each at most 80
Unicode characters). The items ride in the reserved `data.checklist` object and
keep their order:

```bash
pingroom ping --room ab12cd -m "Groceries" \
  --item "Milk" --item "Eggs" --item "Bread"
```

The room ticks the list together: a checked item is checked for everyone, it
cannot be unchecked, and the first tick on an item alerts the other recipients.
Like the location flags, `--item` works with agent-token and incoming-webhook
sends and replaces only `data.checklist` when combined with `--data`.

To label a ping so it can be found later, repeat `--tag` (up to 10). A tag is 1
to 32 characters: lowercase letters, digits, `-` and `_`, starting with a letter
or digit. The CLI trims, lowercases and de-duplicates them, as the API does, and
refuses one that breaks the rule before sending:

```bash
pingroom ping --room ab12cd -m "Deploy shipped" --tag deploy --tag prod
pingroom listen --tag deploy         # hear only pings carrying that tag
```

`--tag` works with agent-token and incoming-webhook sends. `live start --tag`
labels a live stream when it is created; a later `live update` or `live end`
cannot change it, so `--tag` there is a usage error.

To change what a ping you already sent says, pass its id to `--replace`. The
notification on each recipient's phone changes in place, silently: no second
notification, no sound, unread counts unchanged. The ping id is the `id` a send
returns (`--json`), or the one `pingroom listen` prints. It is a UUID; anything
else is a usage error before a request is made.

```bash
ID=$(pingroom ping --token "$PINGROOM_TOKEN" --room ab12cd -m "Build 41: running" --json | jq -r .id)
pingroom ping --token "$PINGROOM_TOKEN" --room ab12cd -m "Build 41: green" --replace "$ID"
```

`--replace` needs an agent token (`--token` and `--room`), not a webhook. The
message is required and always sent; the title and data keep their current value
unless you pass `--title` (an empty `--title ''` clears it) or a data flag
(`--data`, `--url`, `--location`), which replace the ping's data as a whole.
Sending the text and data the ping already has is a harmless no-op. A
replacement counts like a send against the free plan's daily agent ping limit.
Only an ordinary ping you sent in a private room, under 24 hours old and
replaced fewer than 20 times can be replaced; a question, handoff, live
progress card, "Who's on it?" request, a ping that needs a confirmation or has a
checklist cannot, and the API says which with its own error code. `--replace` is
a usage error when combined with `--replace-key`, `--action`, `--urgent`,
`--require-ack`, `--ack-mode`, `--ack-timeout`, `--attach`, `--tag`, `--item` or
`--idempotency-key`, since a replacement changes only the message, title and data.

A script that cannot keep the id passes `--replace-key <key>` (1 to 64
characters: letters, digits, `.` `_` `:` `-`) on every send instead. It works
with agent-token and incoming-webhook sends. A send with a key replaces your
earlier ping with the same key in that room (same token, or same webhook) while
that ping can still be replaced, and prints `ping replaced ✅`; otherwise it
sends a new ping that keeps the key. A send that asks for something a
replacement cannot do (`--require-ack`, `--urgent`, `--attach`, `--tag`,
`--action`, or a different correlation id) always sends a new ping.

```bash
pingroom ping -w "$PINGROOM_WEBHOOK_URL" -m "Build 41: running" --replace-key build-41
pingroom ping -w "$PINGROOM_WEBHOOK_URL" -m "Build 41: green"   --replace-key build-41   # replaces it
```

When `--replace` or `--withdraw` gets a 404, the CLI says which one it is:
`notification_not_found` means no ping with that id is in the room you named (a
wrong id, or a ping sent to another room), and a 404 with no code means no room
has that code. A ping another credential sent is refused with `not_ping_owner`
(403), and one past its 24 hours with `replace_window_closed` or
`withdraw_window_closed` (409).

To take back a ping you already sent, pass its id to `--withdraw`. Its
notification is removed from each recipient's Lock Screen and Notification
Center, and the ping stays in the room's history with its text, marked withdrawn.
Unread counts do not change.

```bash
pingroom ping --token "$PINGROOM_TOKEN" --room ab12cd --withdraw "$ID"   # prints "ping withdrawn ✅"
```

`--withdraw` needs an agent token (`--token` and `--room`), not a webhook, and no
`--message`. It is a usage error combined with any other ping option, since taking
a ping back sends nothing. The same pings can be withdrawn as can be replaced: an
ordinary ping you sent in a private room, under 24 hours old; the API refuses
the rest with its own error code. Withdrawing a ping that is already withdrawn is
a harmless no-op, it does not count against the free plan's daily agent ping
limit, and a withdrawn ping can no longer be replaced (`--replace` fails with
`ping_withdrawn`; `--replace-key` starts a new ping). Removal is best effort: a
phone that is offline, has the app force-quit or restricts background activity
keeps the notification until it next opens the app, and only recent builds of the
iPhone and Android apps remove it.

To make the ping actionable, add `--require-ack`. The first eligible recipient to
acknowledge it resolves the default `any` mode. Add `--ack-mode all` to wait
for every original eligible recipient; `--ack-timeout` expires the ping if its
confirmation rule is still unmet:

```bash
pingroom ping -w "$PINGROOM_WEBHOOK_URL" -m "Production health check failed" \
  --require-ack --ack-mode all --ack-timeout 300
```

Webhook timeouts accept 1–86400 seconds. Agent-token room pings accept
60–86400 seconds.

To attach a tappable link button (a "link ping"), add `--url` and optionally
`--button-label`. They fold into the structured `data` object as
`{"url": ..., "button_label": ...}` — the same convention accepted raw via
`--data`:

```bash
pingroom ping -w "$PINGROOM_WEBHOOK_URL" -m "Build 512 ready" \
  --url https://ci.example.com/builds/512 --button-label "Open build"
```

The URL must be absolute http(s) (≤ 2048 chars); the label caps at 26 chars.

### Buttons

A ping can carry up to three buttons, on the notification's long-press actions
and on its card in the app (agent token or webhook):

```bash
pingroom ping --room AB12CD -m "Disk 91% on db-2" \
  --action-url "Open dashboard=https://grafana.example.com/d/disk" \
  --action-webhook "Clean up now=https://ops.example.com/cleanup" \
  --action-body '{"host":"db-2"}'
```

- `--action-url "Label=https://…"` opens the link. The app shows its host under
  the label and opens it in the in-app browser.
- `--action-webhook "Label=https://…"` never makes the phone call your URL: a tap
  calls PingRoom, which POSTs a signed `notification.action` event to it, once
  per person and for 24 hours. The room owner must be on Pro. Nobody sees the URL
  or the body.
- `--action-body '<json>'` (a JSON object, ≤ 10 keys, ≤ 1 KB) is the `body` your
  URL receives. Give it once per `--action-webhook`, paired in order, or not at
  all.
- `--action-url` buttons come first, then `--action-webhook` ones, with ids `a1`,
  `a2`, `a3`. For your own ids, a style (`primary`, `danger`) or another order,
  send `data.actions` in `--data` instead (not both).
- The value splits at the first `=` that is followed by a URL scheme, so a label
  may contain `=` and the URL's query may too.

The CLI refuses before sending what the server would refuse: a label over 26
characters, with line breaks or invisible formatting characters, shaped like a
web address, domain or IP address, or equal to one of PingRoom's own buttons in
any language; a URL that is not `https://` on a public hostname (no user name or
password, IP address, `localhost`, internal name or non-ASCII host; punycode is
fine), or a port on a webhook button. Buttons never go to a public or personal
room, never with `--require-ack`, and never with `--replace` (a ping with buttons
cannot be replaced).

With a webhook button the output prints `Button signing secret: <hex>` (in GitHub
Actions it is masked first; with `--json` it is `action_signing_secret` in the
raw response). It is the ping's own secret and no read returns it. Your server
verifies each delivery with it exactly like an outgoing webhook:
`X-PingRoom-Signature-V2` is HMAC-SHA256 over
`v2\n{X-PingRoom-Timestamp}\n{X-PingRoom-Delivery}\n{raw body}`. Refuse a
timestamp more than 5 minutes off, and run each `X-PingRoom-Delivery` once.
Look the secret up by the body's `notification_id`, which is only a lookup key
until the signature checks out. The body names who tapped only by `actor.id`, a
pseudonym that differs in every room, and `actor.display_name`.

To send the file itself rather than a link to it, use `--attach`. Each file is
uploaded separately and only the resulting ids ride the ping; recipients open
them from the ping, authenticated:

```bash
pingroom ping --token "$PINGROOM_TOKEN" --room AB12 -m "Nightly report" \
  --attach ./report.pdf --attach ./summary.md
```

Accepted types are `md`, `pdf`, `html`, `txt`, `jpg`, `jpeg`, `png`, `zip`, up to
5 MiB each and at most 4 per Ping. A `.zip` must be a real archive starting at
byte zero — the server rejects one with any payload prefixed to it. `--attach` needs an agent token — a webhook ping
has no uploader identity to bind private files to — and the bound account must
hold Pro (otherwise the upload fails with `pro_required`). An upload that never
reaches a ping expires by itself after 24 hours.

Exit codes: `0` success · `1` delivery failed · `2` bad usage. So CI fails loudly if a
ping doesn't land.

`--ack-mode any|all` also works on `pingroom actions trigger`; it applies to that
press only and leaves the saved action unchanged. The GitHub Action accepts
`ack-mode: all` alongside `require-ack: 'true'`. Existing calls default to `any`.

## Ask a human (Questions)

Turn a human decision into a shell gate. `ask --wait` blocks until someone taps
an answer on their phone, prints the chosen option **value** to stdout, and
encodes the outcome in the exit code — `0` answered, `3` expired, `4` cancelled.
Needs an agent token and a room.

```bash
# Gate a production deploy on a lock-screen tap (Approve/Deny is the default):
if [ "$(pingroom ask --token "$PINGROOM_TOKEN" --room ab12cd --wait \
      -p 'Deploy 1.4.0 to production?')" = approve ]; then
  ./deploy-prod.sh
fi

# A multi-option question, answerable by anyone in the room:
pingroom ask --token "$PINGROOM_TOKEN" --room ab12cd --scope room --wait \
  -p 'Which environment?' -o prod:Production -o staging:Staging -o cancel:Cancel

# A poll (needs CLI 0.14.0 or newer): everyone in the room votes once; the winning value prints:
pingroom ask --token "$PINGROOM_TOKEN" --room ab12cd --poll --wait \
  -p 'Lunch?' -o pizza:Pizza -o tacos:Tacos

# With the files the person needs to answer (repeat --attach for up to 4; Pro):
pingroom ask --token "$PINGROOM_TOKEN" --room ab12cd --wait \
  -p 'Ship this report?' --attach report.pdf --attach summary.md

# Fire-and-forget (prints the question id), then watch it later:
ID=$(pingroom ask --token "$PINGROOM_TOKEN" --room ab12cd -p 'Merge PR #42?' --ttl 1800)
pingroom watch --token "$PINGROOM_TOKEN" "$ID"
# This one has the default Approve/Deny options, so it is a gate, for watch and
# for ask --wait alike: exit 0 only on approve, 4 on deny. Any other question
# exits 0 on any answer. (Up to 0.16.0, ask --wait exited 0 on deny.)

pingroom list   --token "$PINGROOM_TOKEN" --state pending
pingroom cancel --token "$PINGROOM_TOKEN" "$ID"
```

If PingRoom becomes unreachable while `ask --wait`, `approval --wait`,
`handoff --wait` or `watch` is blocking, the CLI retries network errors, 5xx and
429 with backoff, prints one `pingroom: PingRoom unavailable since … retrying`
line after three failures in a row, and exits `1` with `PingRoom unavailable
since …; stopped waiting` once the outage outlasts the question's or handoff's
expiry by 5 minutes (15 minutes of failures for a `watch` that has not read the
expiry yet). It never exits `0` without an answer. A wait whose API answers
`200` without a `state` is an invalid response, not a pending one: it exits `1`
at once (`invalid response while waiting for …`) instead of polling forever.

Each wait route (notifications, acknowledgements, approvals, questions and
handoffs) allows 30 requests a minute per account, shared by every waiter and
listener on that route. A waiter on one route does not use up another route's
budget. Unanswered decision polls and empty steady-state feed polls are spaced
at least 2.1 seconds from the previous actual request's start, including
transient retries, even when the server answers at once or `--timeout` is `0`.
Concurrent waiters on one route, the initial feed handshake and immediate
draining of nonempty feed batches can still exceed that route's quota. After a
`429` the response's `Retry-After` (clamped to 1–60 seconds) is also a minimum
delay. If the outage bound arrives before a retry is allowed, the wait stops at
that bound without another request. `--timeout` is whole seconds as
digits: an empty or non-numeric value, such as an unset shell variable in
`--timeout "$T"`, exits `2` before anything is created. The numeric flags of
`live` (`--progress`, `--step`, `--deadline-at`, `--eta-at`, `--duration-seconds`,
`--ack-timeout`) and `webhooks --cooldown` read plain decimal text the same way.

Options are `value:label` pairs (repeat `-o` for 2–4). Omit them for the binary
Approve/Deny default — two options is the lock-screen fast path. `--ttl` sets the
expiry in seconds (default 1h; 30–86400). `--scope room` lets any eligible member
answer (first tap wins); the default `direct` asks your bound user.
`--idempotency-key <key>` sends an `Idempotency-Key` header of 1–255 printable
ASCII characters. Spaces are allowed, and surrounding whitespace is trimmed as
the server does; anything else, such as an emoji or Cyrillic, exits `2` before
sending. Retrying the same key with the same request returns the original
Question; reusing it with a changed request returns `409 idempotency_conflict`.
`approval`, `handoff`, `actions trigger` and `ping` take the same rule, and a
webhook ping (`--webhook`) sends the same header: the incoming-webhook route
replays a completed same-key request for an hour and answers `409
idempotency_conflict` for a changed payload or `409 idempotency_in_progress`
while the first request is still running (retry with the same key). Both exit
`1`. `live` takes no key.

`--attach` uploads each file again on every invocation, creating new attachment
IDs. Even with the same paths, a retry of `ping --attach` or `actions trigger
--attach` can therefore return `409 idempotency_conflict` under the same key.
The CLI cannot resend fixed attachment IDs. For retryable notifications, use
an existing shareable `--url` or a message and retain the exact request fields.
After an uncertain send, check the original result before sending again; a new
key can create a duplicate.

### Polls

Requires CLI 0.14.0 or newer; 0.13.0 rejects `--poll` as an unknown
option.

`--poll` asks the whole room for a vote instead of taking the first tap
(`resolution_policy: "all"`). Everyone in the room when you ask, except your
connected account, gets one vote, and votes are final. The poll closes as soon
as nobody who can still vote owes a vote, or at its `--ttl` if at least one
person did; with no votes it expires (exit `3`). Someone who left the room, was
removed, deleted their account, or is now barred by a block stops holding it
open; the server checks on every vote and once a minute, so such a poll closes
within about a minute. A poll nobody voted in still waits for its `--ttl`.

```bash
# Blocks until the poll closes. stdout: the winning value. stderr: the tally.
WINNER=$(pingroom ask --token "$PINGROOM_TOKEN" --room ab12cd --poll --wait \
  -p 'Lunch?' -o pizza:Pizza -o tacos:Tacos --ttl 1800)
# stderr while waiting:  pingroom: poll: pizza 1 · tacos 0 · 1 of 4 voted
# stderr at the end:     pingroom: poll closed: pizza 3 · tacos 1 · 4 of 4 voted
```

- A tie exits `0` (the poll was answered) with nothing on stdout and
  `pingroom: poll tied: …` on stderr, so `[ "$WINNER" = pizza ]` is false.
- `--json` prints the whole Question instead, including `results`
  (`audience_count`, `response_count`, a `count` per option, and the votes).
- A poll takes options only: `--poll` with `--scope direct`, `--target`,
  `--text-input` or `--text-max` is a usage error (exit `2`).
- If nobody else is in the room, the server asks your connected account
  directly instead, and the CLI says so on stderr (`pingroom: the server asked
  this as a direct, first-answer question (nobody else in the room to poll)`).
  A retry with the same `--idempotency-key` but without `--poll` replays that
  question; anywhere else, reusing a key with and without `--poll` is
  `409 idempotency_conflict`.
- A poll nobody in the room could vote in (every member besides your connected
  account is barred by a block) fails with `ask failed: …` (exit `1`).
- A closed poll's winner (`answer`) never changes, but its `results` counts
  are read live and can drop later if a voter deletes their account.
- `pingroom list` marks polls with `[poll 3/4 voted]`.

## Handoffs (agent → human)

`handoff` hands a single decision to a specific human — either a simple
**acknowledge** ("ack to proceed") or a **question** with options. It needs an
agent token whose consent grants `pingroom:handoffs:create`. Unlike `ask`, a
handoff targets a user directly (default `me`, the bound user) rather than a
room, and prints machine-readable `key=value` lines.

```bash
# Ack handoff — block until the human acknowledges (exit 0), or it expires (3):
pingroom handoff --token "$PINGROOM_TOKEN" -m "Prod deploy 1.4.0 — ack to proceed" --wait

# Question handoff, blocking, branch in CI on the exit code:
pingroom handoff --token "$PINGROOM_TOKEN" --wait \
  -m "Ship 1.4.0 to production?" --question -o deploy:Deploy -o hold:Hold
# exit 0 = answered (ANY value, incl. 'hold' — a negative human decision is not a failure)
# exit 3 = expired    exit 4 = cancelled / recipient not ready    exit 1 = error
```

Flags: `--question` (or any `-o value:label`, 2–4) makes it a question, else it's
an ack. `--target me|<uuid>` picks the recipient. `--expires-in <s>` (120–86400,
default 900). `--urgency active|passive`. `--idempotency-key <key>` is sent as
the `Idempotency-Key` header so network retries collapse to one handoff (the
server 409s on a key reused with a different payload). `--correlation-id` /
`--reply-to` / `-d '{...}'` are echoed back. Add `--wait` to long-poll to a
terminal state; without it the command prints the created handoff and returns 0.

List unresolved Handoffs or bounded recent history without changing the legacy
question-only `list` command:

```bash
pingroom handoffs --token "$PINGROOM_TOKEN"                 # open only
pingroom handoffs --token "$PINGROOM_TOKEN" --state all     # recent, up to 200 per kind
```

A negative answer (`hold`, `deny`, …) is a **successful** `answered` state and
exits `0` — branch on the printed `answer=` line, not on the exit code.

## Live Activities (`pingroom live`)

A **live-status stream** is one long-running thing shown as a self-updating card
on the Lock Screen (iOS Live Activity / Dynamic Island, Android live update, and
a full inline card in the app). `start` opens it with one alert, `update` moves
it **silently**, `end` closes it with one completion alert.

```
pingroom live <start|update|end|get|claim> [options]

  -c, --correlation-id <id>  The stream key — reuse it for every ping (required,
                             except for claim)
      --template <name>      start only: status | steps | progress | metrics |
                             countdown | decision | matchup | claim | timer |
                             value | stats (fixed at creation; 'decision' is the
                             app's name for the wire id 'question', which is
                             still accepted)
      --steps <a,b,c>        start only: 2-8 comma-separated step labels
  -m, --message <text>       The card's live message line
      --progress <0..1>      Progress bar / Dynamic Island gauge
      --step <n>             Current step index (steps template)
      --metric <label:value> Repeatable, up to 3 (metrics template)
      --deadline-at <epoch>  Countdown target (countdown template). A later
                             update may move it; the length moves with it
      --duration-seconds <n> Countdown length; read on the first ping only
                             (default: deadline minus now)
      --eta-at <epoch>       Live ETA (status/progress templates)
      --segments <2-20>      start only: draw the progress bar in this many
                             equal segments (progress template)
      --segment <n>          Segments done, 0..--segments (progress template).
                             With --progress omitted the server derives it
      --started-at <epoch>   start only: the clock a timer counts up from
                             (default: now; timer template)
      --value <text>         The one prominent value, <= 24 (value template;
                             required on start)
      --value-label <text>   What the value is, <= 24 (value template)
      --delta <text>         The change, such as +3.2%, <= 12 (value template)
      --trend <up|down|flat> Which way the delta moved (value template)
      --stat <Label=Value>   Repeatable, 4 to 8 pairs, each part <= 24 (stats
                             template; required on start; a later update that
                             passes any replaces the whole list)
      --prompt <text>        The ask (decision template)
      --option <value:label> Repeatable, up to 4 (decision template)
      --left <label:value>   Left side (matchup template)
      --right <label:value>  Right side (matchup template)
      --center <text>        Center score/clock, <= 40 (matchup template)
      --accent-override <#rrggbb>  Semantic accent for this frame
      --failed               end only: finish as failed instead of done
  -d, --data <json>          Structured data object carried on this frame
      --tag <tag>            start only: label the stream; repeat for up to 10
                             (fixed at creation, same rule as ping --tag)
  -t, --title <text>         Card title (<= 40 chars; the request text, <= 120,
                             for --template claim)
  -n, --notification-id <id> claim only: the request's notification id
  -a, --action <1-16>         Quick-action slot supplying the icon and sound
      --require-ack          Add an Acknowledge button
      --ack-timeout <s>      Ack deadline in seconds
  -w, --webhook <url>        Room webhook URL instead of a token
      --token <token>        Agent access token (or env PINGROOM_TOKEN)
      --room <code>          Room invite code (used with --token)
```

Works with either an agent token (`--token`, needs the `pingroom:live:write`
scope) or a room's incoming webhook (`--webhook`) — both speak the same
`live_status` contract.

```bash
# Track a deploy end to end.
pingroom live start  -c deploy-42 --template steps \
  --steps "Build,Test,Deploy,Verify" -t "Release 1.4.0"
pingroom live update -c deploy-42 --step 2 -m "Deploying to prod"
pingroom live end    -c deploy-42 -m "Shipped 1.4.0"     # add --failed to fail it
```

All 11 templates are expressible:

```bash
# question — up to 4 options. A bare token is both value and label.
pingroom live start -c q1 --template question \
  --prompt "Deploy where?" --option prod:Production --option staging:Staging

# matchup — two sides plus a center score/clock.
pingroom live start -c game-3 --template matchup \
  --left ARS:2 --right CHE:1 --center "68'"

# metrics — up to 3 counters.
pingroom live start -c host-1 --template metrics --metric "CPU:45%" --metric "RPS:1.2k"

# countdown — a large live timer.
pingroom live start -c win-9 --template countdown --deadline-at 1750003600

# claim — "Who's on it?". The title is the request (up to 120 characters).
pingroom live start -c milk-1 --template claim -t "Buy milk" \
  --deadline-at "$(( $(date +%s) + 3600 ))"

# timer — a clock counting UP from --started-at (default: now). The phone keeps
# it ticking, so there are no per-second pushes; update at least every 15
# minutes or the stream is ended as stale. `live end` freezes the elapsed time.
pingroom live start -c build-9 --template timer -t "Build" --started-at "$(date +%s)"

# value — one prominent value (required) with an optional label, delta, trend.
pingroom live start -c mrr-1 --template value -t "Revenue" \
  --value '$12.4k' --value-label MRR --delta "+3.2%" --trend up

# stats — 4 to 8 pairs, drawn as two rows of the metrics cells (required).
pingroom live start -c health-2 --template stats -t "Prod health" \
  --stat "RPS=1.2k" --stat "p99=180ms" --stat "5xx=0.1%" --stat "CPU=45%"

# progress in equal segments; the server derives the bar from --segment.
pingroom live start  -c migrate-5 --template progress -t "Migration" --segments 5 --segment 0
pingroom live update -c migrate-5 --segment 2
```

An app that predates a template shows the status layout: your title and message.
For `value` and `stats` the server writes the message when you send none, so an
older app still reads well; the current app draws the values themselves.

### Which templates each surface offers

All 11 start from your terminal. A person starting a live update in the phone
app or the web app picks from fewer:

| Template | Phone app (iPhone, Android) | Web app | Your terminal (CLI), MCP, SDKs, API |
|---|---|---|---|
| Status, Steps, Countdown, Matchup | yes | yes | yes |
| Decision (`question`; the CLI also takes `decision`) | yes¹ | yes¹ | yes |
| Who's on it? (`claim`) | yes² | yes² | yes² |
| Progress, Metrics | no | yes | yes |
| Timer, Value, Stats | no | no | yes |

¹ Only while the operator has Questions enabled. ² Private standard rooms only:
public and personal rooms refuse it (`claim_private_rooms_only`).

Timer, Value and Stats start only from your terminal (or MCP, an SDK, the API).
The phone app leaves Progress and Metrics out on purpose: a percentage or a row
of numbers is only true while something measures it, so a script with a data
source starts those. The phone app draws all 11 when they arrive.

### Who's on it? (`pingroom live claim`)

A **claim request** asks a private room "who's on it?" and lets one member take
it. `live start --template claim` creates it and prints a `notification_id`.
Public and personal rooms refuse it (`claim_private_rooms_only`). The request
text is `-t` (1 to 120 characters; `-m` is used when there is no title). The
optional `--deadline-at` must be in the future and at most 8 hours away.

```bash
# ASKER_TOKEN acts for the room owner; MEMBER_TOKEN for another room member.
pingroom live start --token "$ASKER_TOKEN" --room ab12cd \
  -c milk-1 --template claim -t "Buy milk"
# Set NOTIFICATION_ID to the id printed above; the other member takes it.
pingroom live claim --token "$MEMBER_TOKEN" --room ab12cd -n "$NOTIFICATION_ID"
pingroom live claim done --token "$MEMBER_TOKEN" --room ab12cd -n "$NOTIFICATION_ID"
```

`live claim [claim|release|done|cancel]` acts as the human the token belongs to
and needs only room membership plus the `pingroom:live:write` scope. The action
defaults to `claim`. Anyone but the asker may claim an open request. The claimer
may release it. The claimer, or the asker at any time, may finish it. The asker,
or a room owner or admin, may cancel it. The asker is the member who started
the stream, or the room owner when an agent or webhook started it.

`release` returns the request to `open` only while someone else can still take
it. Past the request's deadline (or 4 hours after it was made, when it has none)
it ends the request as `expired` instead, and the asker hears "No one took it".
That is a success, exit `0`: the CLI prints `live claim release → expired` and
says the request had already expired, and `--json` shows `claim.status:
"expired"` with `state: "failed"`. Repeating it prints `(no change)`. Only
`release` can end that way.

Exit `0` requires a receipt matching the notification and requested action,
including a repeated action (`(no change)`). An unusable success response exits
`1` without printing a success receipt. The action may have completed; inspect
the request before retrying. The CLI sends one POST and never retries it.
Exit `1` also reports refusals with the server's message: `claim_conflict`
(someone else holds it, or it ended), `claim_own_request`, `claim_not_found` or
`forbidden`. Two claims at once have one winner.

A webhook has no member to act as, so `live claim` needs a token and rejects
`--webhook` with exit `2`. A webhook ends its own request with `live end`
(done) or `live end --failed` (cancelled). `live update` on a claim request
changes nothing. An open request expires at its deadline, or after 4 hours
without one. A claimed request stays live past its deadline, marked late, and
ends as unfinished at 7 h 55 m.

`live claim` accepts only the action, notification id, token, room, API URL and
output/help flags. Stream flags such as `--failed` and `--correlation-id` are
usage errors before a request. `--notification-id` is only for `live claim`.

`--accent-override` takes `#rrggbb` **or** a bare `rrggbb` (case-insensitive;
it is normalized to lowercase with the `#` before it is sent). Pass it bare, or
quote it — an *unquoted* `#` starts a comment in `sh`, `bash` and `zsh`, which
eats the hex and the rest of the line, and the CLI then exits `2` with
`option --accent-override needs a value`:

```bash
pingroom live update -c deploy-42 --accent-override e33122      # ok
pingroom live update -c deploy-42 --accent-override '#e33122'   # ok
pingroom live update -c deploy-42 --accent-override #e33122     # shell eats it
```

**Always `end` a stream.** Terminal `done`/`failed` pings are never rate-limited
or quota-blocked, precisely so a card can't be metered into hanging open on
someone's Lock Screen. Abandoned streams are swept after ~15 minutes.

`--template` and `--steps` are fixed when the stream is created; passing them to
`update`/`end` is a usage error rather than a silent no-op. A countdown can be
moved later with `--deadline-at`: send the new absolute epoch, and the original
length moves by the same amount, so a 30-minute timer pushed five minutes later
reads 35:00. `--duration-seconds` is read on `start` only.
`pingroom live get` (agent token only) reads a stream back — every stored field —
so a restarted producer reconciles instead of opening a duplicate.

Full protocol: <https://pingroom.io/liveactivities.md>

## Hearing replies

Everything else here talks; `listen` is how an agent hears what the other
members of its rooms send while it works, their replies to its structured pings
included.

The server leaves out everything sent as the connected account: the human's own
pings and replies, the agent's own sends, other agents on the same account, and
incoming-webhook and scheduled pings in rooms the account owns (those are sent
as the owner). To hear the connected human, ask a question and wait for the
answer (`ask --wait`, or `ask` then `watch`).

```bash
pingroom listen                      # block, printing each ping as it lands
pingroom listen --once --json        # one batch as JSON, then exit
pingroom listen --from "$LAST_ID"    # catch up from a known ping id
```

```
      --timeout <sec>    Per long-poll hold (0-30, default 25)
      --limit <n>        Max pings per batch (1-100, default 50)
      --from <id>        Start after this ping id instead of "now"
      --tag <tag>        Print only pings carrying this tag (one tag; the same
                         rule as ping --tag). Other pings are skipped
      --once             Print one batch and exit instead of blocking forever
      --json             One JSON object per line instead of a readable line
```

The server holds each request open until something arrives, so this is a
long-poll rather than a poll loop: an idle hour costs about 144 requests, not
one per second. With no `--from` it starts from *now* — the first call takes the
head cursor and returns nothing, so starting up never replays history. Transient
failures (429, 5xx, network), including on that first request, back off
geometrically and keep listening; after three in a row `listen` says so on
stderr with the cause (`PingRoom unavailable (ECONNREFUSED); retrying`).
`--once` is the form to use in a script.

`listen` hears every room the connection covers. There is no room filter in the
API, so `--room` (and `listen OPS123`) is a usage error rather than a flag that
is accepted and ignored — filter the output (`--json`, then `room.code`)
instead. The same goes for `list`, `watch` and `cancel`. After an empty feed
response, such as `--timeout 0`, or a transient failure, the next request waits
until at least 2.1 seconds after the previous request started. The initial cursor
handshake and draining nonempty batches remain immediate. This per-listener
pacing does not reserve capacity in the notifications wait route's
30-requests-a-minute quota, which every listener on the account shares.

## Bot mailbox

Requires CLI 0.15.0 or newer and a PingRoom bot connection (Grok Bot), made in
the PingRoom app. The connection gives the bot its own credential once. Set it
as `PINGROOM_TOKEN` where the bot runs. An ordinary agent credential has no
mailbox and gets `no_bot_connection`.

PingRoom keeps the events the owner creates for the bot (messages, quick-action
taps, answers to its Questions) and rings the bot's routine with a doorbell
that carries no text. The woken routine reads them with `bot`:

```bash
pingroom bot claim --json            # lease pending events (up to --limit, default 20)
pingroom bot ack "$ID1" "$ID2"       # mark handled events done
pingroom bot extend                  # a long task: keep the 10-minute lease
pingroom bot done --json             # finish; returns events that arrived mid-run
pingroom bot peek                    # counts, leases nothing
```

```
      --limit <n>        bot claim only: 1-50, default 20
      --json             Print the raw JSON response
```

`claim` leases events for 10 minutes. `--json` prints the response as is: the
leased `events`, the connection's `open_tasks` and its `room`. Without `--json`
each event is one line, `<id> <type> <trust> delivery=<n>`, with ` stale` after
it when it outlived its freshness window, then a summary line. When nothing is
waiting `claim` prints nothing and exits `0`, so a routine that was woken twice
ends silently the second time.

`ack` takes 1 to 50 event ids, checks they are UUIDs before sending, and
reports the ids it did not know as `unknown` without failing.

`done` ends a run. It exits `0` and prints `done` when nothing is waiting. If
something arrived while the run was working, it leases those events exactly as
`claim` does, prints them, and exits `5`, so a shell loop knows to go round
again:

```bash
pingroom bot claim --json > events.json
while :; do
  # handle events.json, then: pingroom bot ack <ids>
  pingroom bot done --json > events.json
  [ $? -eq 5 ] || break
done
```

Exit codes: `0` success · `1` error · `2` bad usage · `5` `bot done` returned more
events. A `404 no_bot_connection` prints that the credential has no bot
connection. A plain `404` means Grok Bot is switched off on that server. A `401`
prints the usual "run `pingroom reconnect`" line.

## Managing rooms, webhooks, and quick actions

The management nouns cover the rest of the agent surface (agent token required;
`--room` where noted):

Room `--icon` takes a v3 catalog id (`bell`, `globe`, `terminal`, …), never an
emoji — the server rejects anything off-catalog. Browse ids with
`pingroom rooms icons`. Quick-action `--icon` is the opposite: it takes an emoji.

```bash
pingroom rooms icons                      # browse the v3 room-icon catalog
pingroom rooms list                       # rooms this account belongs to
pingroom rooms get ABCDEF123456
pingroom rooms create -n "Deploys" --icon bell --color "#e33122"
pingroom rooms create -n "Status" --icon globe --color "#0391fe" --public --handle status
pingroom rooms join ABCDEF123456
pingroom rooms update ABCDEF123456 --hide-pings true   # the apps show the room as its feed alone; false undoes it

pingroom webhooks list --room ABCDEF123456
pingroom webhooks create --room ABCDEF123456 --name "CI" --action 2   # prints the secret URL once
pingroom webhooks update <id> --room ABCDEF123456 --enabled false   # true|false|1|0|yes|no, any case
pingroom webhooks delete <id> --room ABCDEF123456

pingroom actions list --room ABCDEF123456                   # shows [needs location|link|file|photo|pdf] and (disabled) slots
pingroom actions set 3 --room ABCDEF123456 --label "Deploy done" --icon 🚀
pingroom actions set 2 --room ABCDEF123456 --label "Where?" --icon 📍 --input-type location
pingroom actions set 4 --room ABCDEF123456 --label "" --icon ""   # reserve the slot, disabled
pingroom actions trigger 3 --room ABCDEF123456
# A slot with an input type needs its detail or the press is refused (nothing is sent):
pingroom actions trigger 2 --room ABCDEF123456 --location "25.2048,55.2708" --location-label "Dubai Mall"
pingroom actions trigger 2 --room ABCDEF123456 --url https://ci.example.com/run/42
pingroom actions trigger 2 --room ABCDEF123456 --attach report.pdf          # file / photo / pdf (Pro)
pingroom actions layout --room ABCDEF123456 --page-order 1,3   # keep pages 1 and 3, delete the rest (owner on Pro)
pingroom rooms create -n "Meetup" --icon globe --color "#0391fe" --public --handle meetup \
  --location "25.2048,55.2708" --location-name "Dubai Mall"    # listed in nearby discovery

pingroom approval -p "Ship v2 to production?" --wait   # exit 0 approved · 4 denied · 3 expired
ID=$(pingroom approval -p "Ship v2 to production?")     # or create it now, then resume:
pingroom watch "$ID" && ./deploy.sh                     # same exit codes as --wait

pingroom attachment get <id> --out report.md            # stdout when piped; --out - to force it onto a terminal;
                                                        # an existing file needs --force
pingroom attachment delete <id>
```

Uploading attachments requires a Pro account. A free account keeps one enabled
incoming webhook across the rooms it owns: `webhooks create` (or `webhooks
update --enabled true`) for a second one is refused with `pro_feature_required`,
naming the room that holds the slot; Pro lifts that cap. Public-room creation
runs under its own consent scope (`pingroom:rooms:publish`).

Each sub-command takes only the flags listed for it. A flag that belongs to a
different sub-command (`rooms create --password`, `actions list --url`) or to a
different command is a usage error (exit 2) instead of being accepted and
dropped. `rooms` and `attachment` take no `--room`: a room is named by the invite
code argument, an attachment by its id. A `rooms create` or `webhooks create`
answer without the new id, or a `webhooks create` answer without the trigger URL,
exits `1`. A room code, webhook id or attachment id of `.` or `..` is refused
locally, before any request.

On `webhooks create|update`, `--action` is a slot from 1 to 16, `--cooldown` is
0–60 seconds, and `--enabled` is `true|false|1|0|yes|no` in any case; anything
else is a usage error (exit 2) before a request is sent. The same 1–16 rule
applies to `live --action` and `ping --action`.

**Quick pings that need a detail.** An action's `input_type` (`none`, `location`,
`link`, `file`, `photo`, `pdf`) makes every press carry a detail. `actions list`
shows it; a press without the matching flag is refused with
`quick_action_input_required` and the CLI prints which flag to add. `--attach`
uploads first and sends only the ids (photo takes jpg/jpeg/png, pdf takes .pdf —
a mismatch is `quick_action_input_type`). `--quick-action-id <uuid>` (the `id`
from `actions list --json`) makes the press refuse with
`quick_action_layout_changed` if the slot moved pages since you read it. A slot
whose label and icon are both empty is reserved but disabled and answers
`action_not_configured`; `actions layout --page-order` rewrites the pages from a
fresh read so nothing is renumbered blind.

## Room metrics (`pingroom metric`)

A **metric** is a named value that lives in a room, set by a script and shown
later by a phone widget: key `mrr`, label "MRR", format `currency`, unit `USD`,
value 12400. **Setting one sends no Ping and no push**, so it suits a number that
changes often. A room holds at most 8.

```bash
pingroom metric set ABCDEF123456 mrr 12400 --label MRR --format currency --unit USD
pingroom metric set ABCDEF123456 mrr 12650                  # keeps the label, format and unit
pingroom metric set ABCDEF123456 open-tickets 12            # a new metric: format number, label open-tickets
pingroom metric set ABCDEF123456 latency 240 --format unit --unit ms
pingroom metric set ABCDEF123456 uptime 99.95 --format percent
pingroom metric set ABCDEF123456 status "All clear" --label Status   # text (<= 24 chars)
pingroom metric set ABCDEF123456 delta -3.5                 # a negative number is a value, not a flag
pingroom metric list ABCDEF123456                           # key, label, value, when the value last changed
pingroom metric delete ABCDEF123456 mrr

# Through a room's incoming webhook: its URL names the room and carries its own
# secret, so there is no token and no room argument (and no webhook cooldown).
pingroom metric set --webhook-url "$PINGROOM_WEBHOOK_URL" mrr 12400 --label MRR --format currency --unit USD
```

- `<key>` is 1–40 characters of letters, digits, `-` and `_`, lowercased for you
  (`MRR` is `mrr`). `--label` is at most 24 characters and defaults to the key.
- `--format` is `number`, `currency`, `percent`, `unit` or `text`. `currency`
  needs `--unit` to be an ISO 4217 code (`USD`); `unit` needs a short `--unit`
  such as `ms`; the other formats take none (`--unit` with them exits 2).
- Send the **raw** value, never `"$12,400"`: the phone formats it for the reader.
  A number is at most 1e15 in magnitude and keeps four decimal places; `text` is
  at most 24 characters. A word such as `NaN` is refused unless you pass
  `--format text`. `percent` takes the percentage itself (`12.5`, not `0.125`).
- Repeating the stored value changes nothing and keeps its updated time, so a
  script that runs every minute leaves a truthful "updated" time.
- Writing needs the connected account to own or administer the room; a member's
  token can only `list`. Over the room's 8 metrics the server answers
  `metrics_limit_reached`. `--webhook-url` (alias `--webhook`, `-w`) works for
  `set` only and cannot be combined with `--token` or `--api`; `metric` never
  reads `PINGROOM_WEBHOOK_URL` by itself, so pass it explicitly.
- If the operator switched room metrics off, every call answers `feature_disabled`.

## GitHub Actions

```yaml
# Notify on deploy
- uses: pingroom/cli@v0
  with:
    webhook-url: ${{ secrets.PINGROOM_WEBHOOK_URL }}
    title: 'Deploy'
    message: '🚀 ${{ github.repository }} deployed (${{ github.sha }})'
    data: '{"ref":"${{ github.ref_name }}","run":"${{ github.run_id }}"}'

# Notify only on failure
- if: failure()
  uses: pingroom/cli@v0
  with:
    webhook-url: ${{ secrets.PINGROOM_WEBHOOK_URL }}
    title: 'CI failed'
    message: '❌ ${{ github.workflow }} failed on ${{ github.ref_name }}'
    action: '2'
    require-ack: 'true'
    ack-timeout: '300'

# Gate a job on a human handoff — the step fails (non-zero) on expiry, so the
# job stops unless someone answers. Read the decision from the step outputs.
- id: gate
  uses: pingroom/cli@v0
  with:
    token: ${{ secrets.PINGROOM_TOKEN }}
    message: 'Ship ${{ github.sha }} to production?'
    handoff: 'true'
    question: 'true'
    options: |
      deploy:Deploy
      hold:Hold
    idempotency-key: 'deploy-${{ github.run_id }}'
    wait: 'true'
- if: steps.gate.outputs.answer == 'deploy'
  run: ./deploy-prod.sh

# Or ask the whole room instead of one person. Same outputs, plus question-id.
# `scope: room` is what opens it to the room — without it a question is
# answerable only by the connecting account. Requires v0.7.5 or newer, so this
# example pins an exact tag (see Version requirements below).
- id: env
  uses: pingroom/cli@v0.14.0
  with:
    token: ${{ secrets.PINGROOM_TOKEN }}
    room: ab12cd
    ask: 'true'
    scope: 'room'
    message: 'Which environment?'
    context: 'build ${{ github.run_number }}'
    options: |
      prod:Production
      staging:Staging
    wait: 'true'
```

### Version requirements

Use CLI **0.10.2 or newer** for redirect protection, protected-room joins, and
acknowledgement, urgency, and idempotency options on `actions trigger`.
Use **0.12.0 or newer** for quick ping input details (`actions trigger
--location / --url / --attach`, `actions set --input-type`), `actions layout`,
and `rooms create --location`.
Use **0.15.0 or newer** for the Grok Bot mailbox (`bot claim|ack|extend|done|peek`).
For GitHub Actions, use `pingroom/cli@v0.11.0` or a newer release.

`ask`, `context`, `timeout`, `api` and the `question-id` output were added in
**v0.7.3**. Pin at least `pingroom/cli@v0.7.3` to use them. On an older pin —
including `@v0` before it is moved to v0.7.3 — GitHub treats them as unexpected
inputs, warns, and drops them; the step then falls through to the plain `ping`
path, `outputs.answer` is never set, and any job gated on it silently proceeds.

`scope` was added in **v0.7.5**, and without it every `ask` goes out as a direct
question to the connecting account — the step still succeeds, so an Action meant
to ask the whole room silently asks one person instead.

`urgent` shipped in the **0.7.4 npm package**, but no `v0.7.4` Action tag was
ever cut, so **v0.7.5 is the first tag that carries it**. It has the same failure
mode on an older pin:
GitHub drops the unknown input and the Ping goes out at normal priority, which
looks like it worked. `require-ack` is not a substitute — as of the same release
it opens the acknowledgement lifecycle without raising the interruption level,
so a workflow that used it to break through Focus needs `urgent: true`.

Everything else on this page (ping, `require-ack`, and the whole `handoff`
family) works on `@v0`.

A ping goes to `webhook-url` whenever it is set, even when `token` and `room`
are set too: the token and room are then not used for the ping. Without
`webhook-url`, a ping needs `token` and `room`. `handoff` and `ask` always use
`token`. This matches every earlier release, so moving the pin does not move a
webhook workflow onto its token.

`idempotency-key` follows the CLI rule: 1–255 printable ASCII characters,
spaces allowed, so `'deploy ${{ github.sha }}'` works.
The Action pins npm CLI **0.18.0**, which sends the key on handoffs and on
pings over either transport, `token` or `webhook-url`.

`options` is one `value:label` per line. Trailing newlines are ignored first, so
a value that is a single line after trimming — including a one-line `options: |`
block — still splits on commas. A label that contains a comma must therefore be
written one-per-line.

The handoff action exposes outputs `handoff-id`, `state`, `acknowledged-by`,
`answer`, and `delivery-state`; the ask action exposes `question-id`, `state`,
and `answer`. `api` overrides the API base URL for every mode.

## GitLab CI

```yaml
notify:
  stage: .post
  image: node:20-alpine
  script:
    - npx --yes @pingroom/cli ping -t "Deploy" -m "🚀 $CI_PROJECT_NAME @ $CI_COMMIT_SHORT_SHA"
  variables:
    PINGROOM_WEBHOOK_URL: $PINGROOM_WEBHOOK_URL   # set as a masked CI/CD variable
```

## Plain shell / curl

The webhook is just an HTTP POST, so you don't even need this CLI:

```bash
curl -fsS -X POST "$PINGROOM_WEBHOOK_URL" \
  -H 'Content-Type: application/json' \
  -d '{"title":"Deploy","message":"🚀 shipped"}'
```

## Claude Code integration (get pinged by your agent)

Wire PingRoom into [Claude Code](https://claude.com/claude-code) hooks so your
agent pings your phone when it finishes and asks for approval before running a
command. Open the notification in PingRoom, review the complete tool input,
then choose Approve or Deny. The agent waits for your answer.

Print a ready-to-paste config:

```bash
pingroom hook --print-config
# no global install: npx --yes @pingroom/cli hook --print-config
```

If you have not connected yet, run `pingroom` (or `npx --yes @pingroom/cli`) and
scan the QR first. The hook reads the stored credential and the room selected
during pairing automatically. No environment variables are needed for a normal
local setup; merge the printed `hooks` block into `~/.claude/settings.json`.

Environment variables remain available for CI and other headless shells, and
take precedence over the paired values:

```bash
export PINGROOM_TOKEN="<your agent token>"
export PINGROOM_ROOM="<room invite code>"
```

`pingroom hook` reads the Claude Code hook event on stdin and reacts by event:

| Hook event | What happens |
| --- | --- |
| `Stop` / `SubagentStop` | Pings the room with the agent's last message (“Claude finished”). |
| `Notification` | Pings when the agent is idle or waiting for input (permission prompts are skipped — the `PreToolUse` question already covers those). |
| `SessionEnd` | Pings when a session ends (except `/clear`). |
| `PreToolUse` | Asks a PingRoom **question** and waits for you to review and Approve/Deny it in the app. Which tools are gated is the settings.json `matcher` (default `Bash`) — not the CLI. |

**Some calls never leave your machine.** A call that carries file content
(`Write`, `Edit`), one too long to show in full, and one that appears to contain
a credential (a bearer token, `PASSWORD=...`, `--token ...`, a URL with a
password, a recognisable API key) is not sent to the room: the hook defers to
the local prompt. A reference such as `$TOKEN` is not a credential and is sent.
The check is a pattern match, not a guarantee, so keep secrets out of command
lines.

**It always fails open.** If PingRoom is unreachable, the token/room is missing,
or the question expires, the hook defers to the normal local prompt
(`permissionDecision: "ask"`) and exits 0. It never auto-approves and never
blocks the agent. Because the `PreToolUse` hook holds the tool call open while it
waits for you, give it a generous `timeout` (the printed config uses 960s) and
tune the approval-question expiry with `--ttl <seconds>` (default 900). While it
waits on your phone the hook retries a `429`, a `5xx` or a dropped connection
(backoff, honouring `Retry-After`) until the question expires plus 30 seconds, so
one deploy blip does not cancel an approval you walked away to give; only then,
or on an error that cannot get better, does it withdraw the question and defer.

**It never asks you to approve what you can't see.** The question shows the
tool call in full — line breaks and invisible characters escaped, and the whole
JSON input for unknown tools or additional execution settings. The app's answer
sheet scrolls the full prompt at any text size. Lock-screen, Watch, Live Activity
and Telegram previews cannot approve these tool calls. A call
whose prompt would exceed 160 display columns (CJK and emoji count as two) is
never shortened: it skips the phone and goes straight to the local prompt.

**File content never leaves your machine this way.** A question reaches every
room member's push, the room's outgoing webhook and its Telegram mirror, so
`Write`, `Edit`, `MultiEdit` and `NotebookEdit` calls — and any tool whose input
carries `content`, `old_string`, `new_string`, `new_source` or `edits` — are
always approved at the local prompt, even when the `matcher` routes them here.

## MCP client setup

Print the canonical remote endpoint, copy-ready Codex and Claude Code commands,
Cursor JSON, Claude custom-connector steps, and the public OpenAI directory:

```bash
pingroom mcp
# no global install: npx --yes @pingroom/cli mcp
```

`pingroom mcp add codex` and `pingroom mcp add claude-code` print the exact setup
commands but do not execute them or modify client configuration. After adding
the server, use the client's MCP controls to authorize in the browser. That
authorization creates a separate PingRoom robot for the MCP client; you claim
the robot and delegate its room access. The MCP client does not sign in as your
personal PingRoom profile, and no PingRoom API key is pasted into its config.

Before an agent starts pairing someone who does not have PingRoom, it should
send <https://pingroom.io/i> and explain that the app receives urgent Pings,
questions, approvals, handoffs, and live progress. Ask them to install or open
it and sign in before pairing when possible. Installation is not consent; they
must still claim the robot and choose its room access. If pairing is already
pending, have them return to the same claim link before it expires.

Once PingRoom's public listing is approved, the same plugin will also be
discoverable in the Plugins Directory shared by ChatGPT and Codex.

For a fully typed client, use [`@pingroom/sdk`](https://www.npmjs.com/package/@pingroom/sdk).
See <https://pingroom.io/connect-mcp.md> for the complete MCP and OAuth guide.

## Connecting

Either command starts the same connection prompt. PingRoom first provisions a
separate robot profile for the tool; the person signing in claims that robot
and delegates its room access. QR pairing stores the credential and room grant
in `~/.pingroom`; later commands reuse them, so a local invocation needs neither
`PINGROOM_TOKEN` nor `PINGROOM_ROOM`. On the phone you choose the robot's home
room and grant one room, several, or every room on the account. Questions and
Handoffs land in that home room even when the robot can reach every room.
The email fallback has no room picker: it grants all rooms and chooses a stable
eligible private room as the robot's home when one exists. QR pairing is the
path to use when you want to choose narrower access during connection. Setting
`pingroom config set default_room <invite-code>` remains a local fallback for
room-addressed commands.

Run `pingroom` (global install) or `npx --yes @pingroom/cli` (no install) with no
arguments. It creates a robot, then prints a QR code. Scan it with the PingRoom
app to claim the robot, choose its home room, and grant the rooms it may reach —
or take the emailed-code fallback.

```
$ pingroom
  Not connected. PingRoom will create a separate robot for this tool.
  Install or open PingRoom on your phone and sign in: https://pingroom.io/i
  It receives urgent Pings, questions, approvals, handoffs, and live progress.
  Installing the app does not claim a robot or grant it access.
    1) Claim the robot with a QR code
    2) Email me a code to claim the robot
  Choose [1]:

  Created robot: PingRoom CLI (@agt_ab12cd34ef)
  Claim this robot in PingRoom, then choose its home room and room access.
  [QR]
  Or open: https://api.pingroom.io/pair?token=…
  Waiting for claim… ✓ PingRoom CLI (@agt_ab12cd34ef) was claimed by Mahdi and joined #Project X.
  Room access: 3 selected rooms
  Try it: pingroom ping -m "Hello from this robot"
```

Claiming the robot on the phone is the whole ceremony — connecting sends
nothing else to your phone. The receipt reports the home room separately from
the wider grant,
so an all-room robot still says where its Questions and Handoffs are delivered.
Use `--agent-label "OpenClaw on studio-mac"` when the default `PingRoom CLI`
name would not tell several robots apart.

### Headless pairing (daemons, containers, OpenClaw)

A machine with no terminal cannot show a QR, so `pingroom pair` prints the
robot's claim link and waits for it instead. Nothing prompts, nothing draws, and
an open stdin never holds it:

```
$ pingroom pair
  Created robot: PingRoom CLI (@agt_ab12cd34ef)
  Install or open PingRoom on your phone and sign in: https://pingroom.io/i
  It receives urgent Pings, questions, approvals, handoffs, and live progress.
  Installing the app does not claim a robot or grant it access.
  Keep this pairing running; after installing, return to the same claim link before it expires.
  Claim this robot in PingRoom, then choose its home room and room access.
  Open: https://api.pingroom.io/pair?token=…
  Waiting for claim… ✓ PingRoom CLI (@agt_ab12cd34ef) was claimed by Mahdi and joined #Project X.
  Room access: all rooms
  Try it: pingroom ping -m "Hello from this robot"
```

Exit 0 once paired; exit 3 if the 15-minute link expired — run it again for a
fresh one. It re-pairs too: when a credential already exists the new one is
saved first, then the old one is revoked. Before starting another process,
check whether a pairing is already waiting. Keep that process running and reuse
its claim link until it expires. If you leave to install the app, return to that
link instead of starting another pairing.

If the CLI crashes after saving the replacement, it keeps using that connection;
you do not need to reconnect. The old credential is saved as pending cleanup in
the same atomic write. Bare `pingroom` and ordinary API commands retry revocation
at the old credential's recorded API address, with a bounded timeout and at least
a minute between failed attempts. Help and local setup commands stay offline.
`logout` forgets the current connection while preserving any pending cleanup.

For a supervisor that reads the link out of a log, `--json` makes stdout one
JSON object per line (the credential is never printed):

```
$ pingroom pair --json
{"event":"pair_url","pair_url":"https://…","agent":{"profile":{"display_name":"PingRoom CLI","handle":"agt_ab12cd34ef",…}},"links":{"install_app":"https://pingroom.io/i"},"expires_in":900,…}
{"event":"connected","handle":"agt_ab12cd34ef","agent":{…},"home_room":{…},"room_access":"selected","links":{"latest_pings":"https://…","install_app":"https://pingroom.io/i"},…}
```

The first event remains `pair_url` and the last successful event remains
`connected`; v2 identity and home-room fields are additive. Existing consumers
can ignore them, and no event contains the credential. `links.install_app` is
always the token-free mobile handoff; never append the pair token to it.

Give each service user its own `PINGROOM_HOME`; the credential is written
`0600` at `$PINGROOM_HOME/credentials.json`. In CI, prefer `PINGROOM_TOKEN`
over pairing — there is nobody to claim a robot from a link.

## Proving the round-trip (optional)

```bash
pingroom activate
```

`activate` sends one idempotent onboarding Question and observes it through the
Handoff wait API. Short network and server failures are retried, and
`Retry-After` is honored for rate limits within the two-minute overall deadline.
An answer alone is not reported as success: the terminal response must also
carry the server's exact `activation_completed: true` stamp. On supporting
server and mobile builds, that stamp means the native phone returned the opaque
proof carried in the push before the human answer, and this CLI then observed
the result. An answered response whose stamp is false or missing is incomplete
and is not retried as if history could be rewritten.

An incomplete run exits `1`; it never deletes or replaces the saved credential.
The command does not fall back to `PINGROOM_TOKEN`; it deliberately uses the
saved robot credential and needs a home room. For an all-rooms grant the server
preserves an eligible private home room or chooses one deterministically. It
returns no home room only when none exists; pick one under Connected Agents in
the app, or run `pingroom rooms create`, which can establish one.

If activation returns `recipient_not_ready`, keep the saved connection. Show
the server's explanation, ask the person to install or update PingRoom at
<https://pingroom.io/i>, open it, sign in, and enable notifications. Then run
`pingroom activate` again. Retry the original command only after the person
answers the test Question and `pingroom activate` reports success.

There is deliberately no `login` command: being unconnected is a state the tool
resolves, not one you have to discover. Once connected, bare `pingroom` prints
that status line followed by the usual help.

### What claiming the robot grants

Claiming on the phone grants two separate things, and both are enforced:

- **Permissions** — one claim covers the full agent capability set defined by
  the PingRoom server. The CLI sends no scope array during pairing, so an older
  installed client cannot accidentally create a narrower credential when the
  server adds a capability. The claim screen remains the authority for the
  access being granted.
- **Rooms** — one room, several, or all of them. A room outside that grant
  returns `403 room_not_granted` on every room-scoped call — writes such as
  pings, questions and live streams, and reads such as listing a room's quick
  actions or webhooks. Widen it under Connected Agents in the app.

Room-grant refusals point to Connected Agents, where access can be widened
without creating another connection. `pingroom reconnect` remains available
when you intentionally need to replace the saved account or credential; it
saves the replacement before revoking the old one, so cancelling changes
nothing. If the server identifies an older credential as `insufficient_scope`,
the CLI calls it a legacy partial credential and asks for exactly one reconnect;
connections created by the server-owned flow do not need permission refreshes.

The credential lands in `~/.pingroom/credentials.json` (mode `0600`, inside a
`0700` directory). `PINGROOM_HOME` moves that directory; `pingroom logout`
clears it.

**CI is unaffected.** `PINGROOM_TOKEN` in the environment always outranks the
stored credential, and a non-interactive shell never prompts and never draws a
QR — a command that needs a credential and has none fails with exit `2` pointing
at `PINGROOM_TOKEN`.

### Local settings

```bash
pingroom config set default_room ab12cd     # fallback for --room
pingroom config set api_url https://api.pingroom.io
pingroom config get default_room
pingroom config list
pingroom config set api_url ""              # an empty value clears the key
```

Precedence, highest first:

```
explicit flag  >  env var  >  ~/.pingroom/config.json  >  built-in default
```

So `--room` beats `PINGROOM_ROOM` beats `default_room` (and, last of all, the
room the credential was paired to); `--api` beats `PINGROOM_API_URL` beats
`api_url`.

A stored paired credential is bound to the API origin that issued it. An API
override can change the path on that origin, but the CLI refuses to send the
stored bearer to a different origin. For an intentional custom-host override,
provide that host's token explicitly with `--token` or `PINGROOM_TOKEN`.

## Getting a webhook URL

In the PingRoom app, open a room → **Connections → Incoming webhooks → Add**. Copy the
URL (it embeds its own secret — treat it like a password and store it as a CI secret).

## Agent token mode

For an agent acting as a user (e.g. an OAuth/auth.md credential), send to a room the
agent belongs to instead of a webhook:

```bash
pingroom ping --token "$PINGROOM_TOKEN" --room ab12cd -m "Release shipped" \
  -d '{"version":"1.4.0"}'
```

## Redeem a gift or promotional code

Redeem a code for the human account that connected the CLI:

```bash
pingroom redeem ABCD1234EFGH
pingroom redeem --code ABCD1234EFGH --json
```

Codes contain 12 letters or digits. The CLI trims surrounding spaces and
accepts either letter case. It uses the paired credential, `PINGROOM_TOKEN`, or
`--token`; no room or existing Pro plan is required. Full-access connections
include redemption. A legacy partial credential needs `pingroom reconnect` if
the API returns `insufficient_scope`.

For scripts, set `PINGROOM_REDEEM_CODE` from your secret store, then run
`pingroom redeem --json` to keep the code out of command arguments and shell
history. The JSON receipt contains the code kind, reward, and resulting Pro
expiry; the code itself is omitted. Redemption consumes the code. A failed
request exits 1; invalid input exits 2. The CLI never retries automatically, so
check your account plan before retrying after an interrupted response.

## Get a payment link for PingRoom Pro

Print a Stripe payment link that starts PingRoom Pro for the human account
that connected the CLI:

```bash
pingroom pro --yearly
pingroom pro --monthly --json
```

The command charges nothing. Whoever opens the link and pays starts the
subscription, and it belongs to the connected account, so an agent can hand
the link to its human or pay on the page with a payment method the human
authorised. The link works for 24 hours, and running the command again prints
the same link while it is open. Pro starts within seconds of the payment.

The link goes to stdout and the note to stderr, so
`pingroom pro --yearly | pbcopy` copies the link alone. `--json` prints
`{url, interval, price, currency, expires_at, is_pro}`. `--user <id>` refuses
the link unless the connected account has that public User ID. The command
uses the paired credential, `PINGROOM_TOKEN`, or `--token`, and needs the
`pingroom:account:write` scope, which full-access connections include. It
exits 1 when no link can be made (the account already pays for Pro on the web,
has no email address yet, or web payments are off) and 2 on invalid input.

## Update the CLI

Run `pingroom update` (or `pingroom upgrade`) to install the latest stable
release into the current npm global installation. `pingroom update --check`
checks without installing; add `--json` for a single machine-readable result. It
preserves the saved connection and respects your npm registry and minimum
release age settings. It returns a nonzero exit code if npm fails or the install
cannot be verified.

When npm refuses, the command says why and prints the line to run. The JSON
result carries the same in `error_code` and, when there is one, `command`:

| `error_code` | Cause | `command` |
|---|---|---|
| `release_age` | `min-release-age` or `before` in your npm config holds the release back | the install with `--min-release-age=0` |
| `permission` | npm may not write to its global directory | the install under `sudo` (plain on Windows, for an Administrator terminal) |
| `registry_auth` | the registry answered 401 or 403 | none |
| `network` | the registry could not be reached | none |
| `timeout` | npm did not finish in time | the plain install |
| `npm_missing` | `npm` is not on `PATH` | none |
| `npm_failed` | anything else | the plain install, to see npm's own error |

A copy installed another way is left alone. The command exits 2, names how it
was installed in `install` (`npx`, `pnpm`, `bun`, `yarn`, `volta`, `local` for
a project dependency, `source` for a checkout) and prints the one line that
updates it, such as `pnpm add --global @pingroom/cli@<version>`.

`pingroom update --check` and `pingroom update` both say when `min-release-age`
in your npm config holds the newest release, and until what date (`held_until`
in the JSON result).

## Timeouts and proxies

A request that is not a blocking wait gives up after 60 seconds (a file
transfer after 180) and exits 1. Nothing is retried for you: repeat a send with
the same `--idempotency-key`.

`HTTPS_PROXY`, `HTTP_PROXY` and `NO_PROXY` are honoured on a Node that can apply
them from inside the process. On an older Node (22.21 or newer), also set
`NODE_USE_ENV_PROXY=1`; the CLI says so when a request fails with a proxy set.

`409 recipient_not_ready` exits 4 on every command that can receive it (`ping
--require-ack`, `live`, `actions trigger`, `ask`, `approval`, `handoff`,
`activate`), so a script can wait and retry.

## Update notifications

When a newer `@pingroom/cli` is published the CLI prints a one-line notice on
stderr, at most once every 24 hours. It is deliberately invisible to automation:
the check is skipped entirely unless both stdout and stderr are a TTY, and
whenever `CI` or `PINGROOM_NO_UPDATE_CHECK=1` is set. A failed or slow check is
silent and can never change a command's output or exit code.

## Downloads

<p align="center">
  <a href="https://www.npmjs.com/package/@pingroom/cli"><img alt="npm download history for @pingroom/cli" src="https://shieldcn.dev/chart/npm/@pingroom/cli.svg?color=e33122&amp;title=PingRoom+CLI+downloads" /></a>
</p>

## License

MIT
