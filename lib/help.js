// All --help output.
//
// `pingroom --help` prints HELP_SHORT: the commands by job, three commands to
// start with, and where the rest is. Everything else is one step away:
//   pingroom <command> --help   that command's section (commandHelp)
//   pingroom help <topic>       connecting | examples | security | exit-codes
//   pingroom help all           HELP, every section on one page
//
// Nothing here is decorative: the subprocess tests assert this text.

import { BUILTIN_API, DEFAULT_API, INSTALL_APP_URL } from './constants.js';

export const HELP_SHORT = `pingroom: reach a human from CI, scripts and agents

Usage: pingroom <command> [options]

Send
  ping        Send a Ping to a room
  run         Run a command, then Ping its exit status and duration
  live        Drive a live progress card on the lock screen
  metric      Set a room metric that a phone widget shows
  actions     List, configure or trigger a room's Quick Pings

Ask a human
  ask         Ask a question; --wait blocks until they answer
  approval    Ask for approve or deny; --wait blocks on the decision
  handoff     Hand a decision to one person; --wait blocks on it
  watch       Block until a question resolves (alias: await)
  list        List your questions by state
  handoffs    List your open handoffs
  cancel      Withdraw a pending question

Receive
  listen      Print Pings as they arrive in your rooms
  bot         Work the mailbox of a PingRoom bot connection
  attachment  Download or delete an attachment

Rooms
  rooms       List, inspect, create, join or update rooms
  webhooks    Manage a room's incoming webhooks

Setup
  pair        Pair without a terminal: prints a claim link and waits
  reconnect   Replace the robot and revoke the old credential
  activate    Send one test Question to prove the connection
  config      Read or write local settings (default_room, api_url)
  logout      Forget the stored credential
  hook        Claude Code hook: answer permission prompts from your phone
  mcp         Print the MCP endpoint and client setup
  skills      List, print or install the PingRoom agent skills
  redeem      Redeem a Pro code
  pro         Get a payment link for PingRoom Pro
  update      Update this CLI (--check only checks)

Start here
  pingroom                                    Connect: scan the QR in the app
  pingroom ping --room <code> -m "Deploy done"
  pingroom ask --room <code> -p "Ship it?" --wait

More help
  pingroom <command> --help    Options for one command
  pingroom help <topic>        connecting, examples, security, exit-codes
  pingroom help all            Everything on one page
  pingroom skills show         How to use this CLI, written for agents
  pingroom -v                  Version`;

export const HELP_PING = `ping options:
  -m, --message <text>   Ping body (required; <= 120 private / <= 160 public)
  -t, --title <text>     Ping title (<= 40 chars)
  -a, --action <1-16>     Quick-action slot to attribute the ping to
  -d, --data <json>      Extra JSON data object, e.g. '{"commit":"abc123"}'
      --url <https-url>  Make the ping a tappable link (absolute http(s) URL)
      --button-label <t> Link button text (<= 26 chars; requires --url)
      --location <lat,lng>  Attach a map location (latitude,longitude)
      --location-label <t>  Location label (<= 100 chars; requires --location)
      --location-address <t> Address (<= 255 chars; requires --location)
      --item <text>      Add a checklist item the room ticks through together
                         (<= 80 chars); repeat for up to 25. A checked item
                         stays checked for everyone
      --action-url "Label=https://…"
                         Add a button that opens the link (the app shows its
                         host under the label); repeatable
      --action-webhook "Label=https://…"
                         Add a button whose tap PingRoom POSTs to your URL as a
                         signed notification.action event (once per person, for
                         24 hours; room owner on Pro); repeatable. The output
                         prints the secret every delivery is signed with
      --action-body <json>  JSON object (<= 10 keys, <= 1 KB) your URL receives as
                         "body"; once per --action-webhook, paired in order
                         Up to 3 buttons: --action-url ones first, then
                         --action-webhook ones, ids a1..a3. Labels <= 26 chars,
                         no web address or domain, not one of PingRoom's own
                         buttons; https URLs on a public hostname only. Not in
                         public or personal rooms, not with --require-ack. For
                         your own ids, a style or another order, put
                         data.actions in --data instead
      --urgent           Deliver time-sensitive so it breaks through Focus / Do Not
                         Disturb and reaches members who muted the room or you
                         (a block still wins). Delivery only - asks nothing of
                         the recipient
      --require-ack      Keep the ping open until an eligible recipient acknowledges it,
                         showing a lock-screen card with an Acknowledge button. Does
                         not raise the interruption level; combine with --urgent
      --ack-mode <mode> any (default): anyone confirms; all: everyone confirms
                        Requires --require-ack
      --ack-timeout <s>  Ack deadline in seconds (requires --require-ack)
      --attach <path>    Attach a file (md/pdf/html/txt/jpg/jpeg/png/zip, <= 5 MiB);
                         repeat for up to 4. Requires --token and a Pro account
      --correlation-id <id>  Opaque id (up to 255 characters) echoed on every
                         read of this ping and on its outgoing webhook event
      --reply-to <id>    Opaque id of what this ping answers, echoed the same way
      --action-icon <e>  Emoji or icon id shown beside the ping. Agent token only
      --tag <tag>        Label the ping so history can be filtered by it later;
                         repeat for up to 10. 1-32 chars of lowercase letters,
                         digits, - and _, starting with a letter or digit
                         (trimmed, lowercased and de-duplicated)
      --replace <id>     Edit a ping you already sent instead of sending a new
                         one: its message, --title and data change in place on
                         every recipient's phone, silently (no second
                         notification, no sound). Agent token only. Omit
                         --title or the data to keep them; --title '' clears
                         the title. Only an ordinary ping you sent in a private
                         room, under 24 hours old and replaced fewer than 20
                         times; cannot be combined with --replace-key, --action,
                         --urgent, --require-ack, --ack-mode, --ack-timeout,
                         --attach, --tag, --item, the --action-* button flags or
                         --idempotency-key. A ping with buttons cannot be
                         replaced
      --replace-key <k>  Keep updating one ping from a script that cannot keep
                         its id: if this token (or webhook) already sent a ping
                         with this key in the room and it can still be replaced,
                         this send replaces it instead of adding one and prints
                         "ping replaced". Otherwise it sends a new ping that
                         keeps the key. 1-64 chars: letters, digits, . _ : -
                         (token or webhook)
      --withdraw <id>    Take back a ping you already sent instead of sending
                         one: its notification is removed from every
                         recipient's Lock Screen and Notification Center (best
                         effort: a phone that is offline or has the app
                         force-quit keeps it until the app next opens) and the
                         ping stays in the room's history marked withdrawn.
                         Agent token and --room only; needs no --message. Only
                         an ordinary ping you sent in a private room, under 24
                         hours old; withdrawing twice is a no-op. Cannot be
                         combined with any other ping option
      --idempotency-key <k>  Dedupe key; a retry with it replays the first ping
                         instead of sending another (token or webhook)
  -w, --webhook <url>    Room webhook URL (or env PINGROOM_WEBHOOK_URL, which
                         applies only when neither --token nor --room is given;
                         --webhook with either is a usage error)
      --token <token>    Agent access token (or env PINGROOM_TOKEN)
      --room <code>      Room invite code (used with --token)`;

export const HELP_RUN = `run options:
  pingroom run [options] -- <command> [args...]
      --name <text>      Label sent in the ping (1–40 chars; default: executable name)
      --preview          EXECUTES the command, then prints the ping to stderr.
                         Skips PingRoom config and network; sends nothing
      --notify-timeout <s>  Delivery deadline, 1–60 seconds (default 10)
      --urgent-on-failure  Make the ping urgent when the command fails: it
                         breaks through Focus and Do Not Disturb and reaches
                         members who muted the room. A success is never urgent
  -w, --webhook <url>    Room webhook URL (or env PINGROOM_WEBHOOK_URL when
                         neither --token nor --room is given)
      --token <token>    Agent token (or env PINGROOM_TOKEN / saved credential)
      --room <code>      Room invite code (or env PINGROOM_ROOM / saved room)
      --api <url>        API base URL (or env PINGROOM_API_URL / saved origin)

The literal -- is required. Arguments pass through unchanged; no shell is
started. For pipelines or shell built-ins, explicitly run sh -c '...'.
The child inherits stdin/stdout/stderr. PingRoom messages go to stderr.
Only the label, exit status and duration are sent, never arguments, output or
the working directory. Destination settings are checked before the command starts.
A command that exits non-zero (a failure, a signal, a launch failure) sends its
ping with the ❌ emoji, shown on the ping and ahead of the notification text;
a success sends the same ping as always.
Exit status matches the child even when delivery fails; a signal returns
128 + signal number, a missing executable 127, another launch failure 126.
SIGTERM forwards to the direct child (not its descendants). On macOS and Linux,
a controlling terminal or terminal stream means Ctrl+C already reaches the
foreground group, even with redirected streams. Send programmatic SIGINT to
that group in this case. Without a terminal, SIGINT forwards to the direct child.
Signal behavior follows the operating system. Delivery is attempted once,
without retries.`;

export const HELP_ASK = `ask options (agent token required):
  -p, --prompt <text>    The question a human reads (required)
  -o, --option <v:label[:style]>
                         An answer option (style: primary|danger|default);
                         repeat for 2–4. Omit for Approve/Deny, which
                         makes the question a gate: with --wait, exit 0
                         only on Approve and 4 on Deny
  -c, --context <text>   Secondary line, e.g. a build number (<= 40 chars)
      --scope <s>        Who answers: 'direct' (default) or 'room'
      --poll             Poll the room: everyone in it (but you) votes once.
                         Closes once nobody who can still vote owes a vote
                         (leavers and blocked members stop counting within
                         about a minute), or at --ttl if anyone voted.
                         Options only: not with --scope direct, --target
                         or --text-input. With --wait, stdout is the winning
                         value (empty on a tie); the tally goes to stderr
      --target <uuid>    For --scope direct: a specific room member
      --ttl <seconds>    Expiry; omit for the server default (1h; 30..86400)
      --idempotency-key <key>  Dedupe this exact create request across retries
                         (1–255 printable ASCII characters; spaces allowed)
      --text-input <ph>  Invite a short typed answer; <ph> is the placeholder
      --text-max <n>     Max typed-answer length (1..60)
      --wait             Block until answered/expired/cancelled
      --timeout <sec>    Per long-poll hold with --wait/watch (0–30, default 25)
  -d, --data <json>      Structured data object echoed back on the answer
      --correlation-id <id>  Opaque id echoed on every read of this question
      --reply-to <id>    Id of the ping this question replies to
      --attach <path>    Attach a file the person needs to answer
                         (md/pdf/html/txt/jpg/jpeg/png/zip, <= 5 MiB); repeat
                         for up to 4. Requires a Pro account
      --room <code>      Room invite code (required for ask)
      --expected-room-sha256 <hex>
                         Fail unless the resolved room matches this SHA-256
      --github-output <path>  Safely append question outputs for GitHub Actions`;

export const HELP_LIST = `list options:
      --state <s>        pending | answered | expired | cancelled | all`;

export const HELP_HANDOFF = `handoff options (agent token required; consent scope pingroom:handoffs:create):
  -m, --message <text>   The prompt a human reads (required)
      --question         Make it a question (else a simple acknowledge). Also
                         implied whenever one or more --option is given.
  -o, --option <v:label> A question option; repeat for 2–4.
      --target <id>      Recipient: 'me' (default) or a specific user uuid
      --expires-in <s>   Expiry in seconds (120..86400, default 900)
      --urgency <u>      'active' (default) or 'passive'
      --idempotency-key <key>  Dedupe key; retries reuse it (Idempotency-Key)
                         (1–255 printable ASCII characters; spaces allowed)
      --correlation-id <id>    Opaque id echoed on every read of this handoff
      --reply-to <id>    Opaque reply-to id echoed back
  -d, --data <json>      Structured data object echoed on the handoff
      --wait             Block until acked / answered / expired / cancelled
      --timeout <sec>    Per long-poll hold with --wait (0–25, default 20)
      --github-output <path>  Safely append handoff outputs for GitHub Actions`;

export const HELP_HANDOFFS = `handoffs options (agent token required; consent scope pingroom:handoffs:create):
      --state <s>        open | all (default open)`;

export const HELP_LISTEN = `listen options (agent token required; consent scope pingroom:notifications:read):
  Prints what other room members send. Everything sent as the connected
  account is left out: your own sends, your human's pings and replies, and
  webhook and scheduled pings in rooms the account owns. To hear your human,
  use ask and watch. It hears every room the connection covers: there is no
  --room filter (the API has none), so filter the output instead.
      --timeout <sec>    Per long-poll hold (0-30, default 25). A round that
                         ends sooner, such as 0, is paced to one request per 2.1 s
      --limit <n>        Max pings per batch (1-100, default 50)
      --from <id>        Start after this ping id instead of "now"
      --tag <tag>        Print only pings carrying this tag (one tag; the same
                         rule as ping --tag). Other pings are skipped
      --once             Print one batch and exit instead of blocking forever
      --json             One JSON object per line instead of a readable line`;

export const HELP_BOT = `bot <claim|ack|extend|done|peek> options (the bot connection's own credential; consent scope pingroom:bot:events):
  Needs a PingRoom bot connection (Grok Bot). The credential is the bot key
  shown once when the connection was made, set as PINGROOM_TOKEN. Events are
  leased to you for 10 minutes: claim, act, ack what you handled, then done.
  pingroom bot claim [--limit <1-50>]  Lease up to --limit pending events
                                    (default 20). With --json, prints the
                                    response: events, open tasks and the room.
                                    Otherwise one line per event:
                                      <id> <type> <trust> delivery=<n>[ stale]
                                    then a summary line. No events prints
                                    nothing and exits 0, so a routine ends
                                    silently
  pingroom bot ack <event-id>...    Mark up to 50 leased events handled (UUIDs).
                                    Unknown or foreign ids are reported, not
                                    an error. Also extends the lease of the rest
  pingroom bot extend               Push the lease of every leased event 10
                                    minutes out
  pingroom bot done                 Finish the run. Exit 0 with "done" when
                                    nothing is waiting. When events arrived
                                    mid-run it leases and prints them like
                                    claim and exits 5: handle them, ack, and
                                    run done again
  pingroom bot peek                 Count pending, leased and dead events
                                    without leasing any
      --limit <n>        bot claim only

  Exit codes: 0 ok · 1 error · 2 bad usage · 5 bot done returned more events.
  A 404 no_bot_connection means the credential is not a bot connection's key.`;

export const HELP_LIVE = `live <start|update|end|get|claim> options (agent token, or a room webhook):
  -c, --correlation-id <id>  The stream key — reuse it for every ping (required,
                             except for claim)
      --template <name>      start only: status | steps | progress | metrics |
                             countdown | decision | matchup | claim | timer |
                             value | stats (fixed at creation; 'decision' is the
                             app's name for the wire id 'question', which is
                             still accepted)
      --category <name>      start only: status | steps | alert. Legacy, but
                             'alert' has no template equivalent and is the only
                             way to start a stream time-sensitive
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
      --option <value:label> Repeatable, up to 4 (decision template). A bare
                             token is both value and label
      --left <label:value>   Left side (matchup template)
      --right <label:value>  Right side (matchup template)
      --center <text>        Center score/clock, <= 40 (matchup template)
      --accent-override <#rrggbb>  Semantic accent for this frame
      --failed               end only: finish as failed instead of done
  -d, --data <json>          Structured data object carried on this frame
      --tag <tag>            start only: label the stream so history can be
                             filtered by it; repeat for up to 10 (fixed at
                             creation, same rule as ping --tag)
  -t, --title <text>         Card title (<= 40 chars; the request text, <= 120,
                             for --template claim)
  -a, --action <1-16>         Quick-action slot supplying the icon and sound
      --require-ack          Add an Acknowledge button (does not raise the
                             interruption level; see --category alert)
      --ack-timeout <s>      Ack deadline in seconds
      --room <code>          Room invite code (used with --token)
  -w, --webhook <url>        Room webhook URL instead of a token (or env
                             PINGROOM_WEBHOOK_URL when neither --token nor
                             --room is given)

"Who's on it?" (private rooms only). Start a request, then act on it:
  live start --template claim -c <id> -t "<request>" [--deadline-at <epoch>]
                             Prints notification_id. The deadline must be in the
                             future and at most 8 hours away. update does nothing.
  live claim [claim|release|done|cancel] -n <notification-id> --room <code>
                             Act as the human the token belongs to. The action
                             defaults to claim. Needs --token (a webhook has no
                             member to act as). The asker cannot claim their own
                             request; use another member's token to take it.
                             Exit 1 on a refusal or an invalid success receipt.
  -n, --notification-id <id> claim only: the request's notification id
  A webhook ends its own request with "live end" (done) or "live end --failed"
  (cancelled).`;

export const HELP_HOOK = `hook options (reads a Claude Code event; defaults to stored credentials/config):
      --room <code>      Room invite code (or env/config/paired room)
      --ttl <seconds>    Approval-question expiry for PreToolUse (default 900)
                         While waiting on the phone it retries 429, 5xx and
                         network errors until the question expires (plus 30 s),
                         then withdraws it and defers to the local prompt
                         A call that carries file content, is too long to
                         show in full, or appears to contain a credential
                         (a token, password or key written out, not a
                         $VARIABLE) is never sent: it stays at the local
                         prompt
      --quiet            Suppress the informational stderr lines
      --print-config     Print a ready-to-paste ~/.claude/settings.json block`;

export const HELP_MCP = `mcp:
  pingroom mcp                     Print the endpoint and client setup snippets
  pingroom mcp add claude-code     Print the Claude Code setup command
                                   (output-only; does not change client config)
  pingroom mcp add codex           Print the Codex setup and login commands
                                   (output-only; does not change client config)

  Browser authorization creates a separate PingRoom robot for the MCP client.
  You claim that robot and delegate room access; it never signs in as your
  personal PingRoom profile. If the person does not have PingRoom, send them
  ${INSTALL_APP_URL} and ask them to install or open it and sign in before
  pairing. Installation is not consent.`;

export const HELP_SKILLS = `skills:
  pingroom skills                  List the published agent skills and every
                                   install route (output-only)
  pingroom skills show [<skill>] [<file>]
                                   Print a skill bundled with this CLI
                                   (default: pingroom-cli, its SKILL.md;
                                   pingroom-mcp also has references/tools.md)
  pingroom skills install          Copy the bundled skills into ~/.claude/skills
      --dir <path>       Install somewhere other than ~/.claude/skills
      --force            Replace skills that are already installed
      --latest           Fetch the newest from GitHub instead (needs git)`;

export const HELP_ACTIVATE = `activate:
  pingroom activate                Send one test Question to your phone to prove the
                                   saved robot credential works (optional —
                                   connecting no longer does this for you).
                                   On recipient_not_ready, keep the saved
                                   connection and follow the server's explanation.
                                   Install or update PingRoom from ${INSTALL_APP_URL},
                                   open it, sign in, enable notifications, then
                                   run this command again.`;

export const HELP_REDEEM = `redeem (agent token required; consent scope pingroom:codes:redeem):
  pingroom redeem <code>           Apply a gifted or promotional Pro code to the
                                   human account that connected this agent.
      --code <code>     Alternative to the positional code
      --json            Print the redemption receipt as JSON

  Codes contain 12 letters or digits; surrounding spaces and letter case are
  normalized. With no code argument, reads PINGROOM_REDEEM_CODE, which keeps
  the code out of command arguments. No room or existing Pro plan is required.
  Full-access connections include redemption; legacy partial connections may
  need "pingroom reconnect". This consumes the code and never auto-retries.`;

export const HELP_PRO = `pro (agent token required; consent scope pingroom:account:write):
  pingroom pro --monthly           Print a Stripe payment link that starts
  pingroom pro --yearly            PingRoom Pro for the human account that
                                   connected this agent.
      --user <id>       Refuse the link unless the connected account has this
                        public User ID
      --json            Print {url, interval, price, currency, expires_at,
                        is_pro} as JSON

  Nothing is charged by this command. Whoever opens the link and pays starts
  the subscription, and it belongs to the connected account. The link works
  for 24 hours; running the command again prints the same link while it is
  open. The link goes to stdout and the note to stderr, so
  "pingroom pro --yearly | pbcopy" copies the link alone.`;

export const HELP_CONFIG = `config options:
  pingroom config list              Print the stored settings
  pingroom config get <key>         Print one setting
  pingroom config set <key> <val>   Store a setting (an empty value clears it)
  Keys: default_room, api_url`;

const HELP_SHARED_FLAGS = `      --token <token>    Agent access token (or env PINGROOM_TOKEN)
      --api <url>        API base URL (default ${DEFAULT_API}; env PINGROOM_API_URL)
      --json             Print the raw JSON response
  -h, --help             Show this help`;

// The full reference. -v is real only as the first argument (pingroom -v), so
// the per-command footer below leaves it out: "pingroom listen -v" is an
// unknown option, and a --help that lists it is a --help that lies.
export const HELP_SHARED = `Shared:
${HELP_SHARED_FLAGS}
  -v, --version          Show the CLI version (first argument only: pingroom -v)`;

export const HELP_SHARED_COMMAND = `Shared:
${HELP_SHARED_FLAGS}`;

export const HELP_CONNECTING = `Connecting:
  Before pairing, have the person claiming the robot install or open PingRoom
  on their phone and sign in:
    ${INSTALL_APP_URL}
  That is where urgent Pings, questions, approvals, handoffs, and live progress
  arrive. Installing the app does not claim a robot or grant it access.

  Install globally, then run with no arguments:
    npm install --global @pingroom/cli
    pingroom

  Or connect without installing globally:
    npx --yes @pingroom/cli

  It first creates a separate robot profile, then prints a QR code you scan with
  the PingRoom app. You claim that robot, choose its home room, and grant the
  rooms it may reach (one, several, or all of them). Once paired, it saves the
  credential and you are done; connecting sends nothing to your phone.
  Run "pingroom activate" if you want to prove the round-trip with one test
  Question. The emailed-code fallback grants all rooms and uses an eligible
  private room as the robot's home when one exists; QR lets you choose access.
  Either way the robot gets a home room, so Inbox and Handoff delivery works.
  "config set default_room" enables room-addressed commands.
  There is no "login" command: being unconnected is a state the tool resolves,
  not one you have to discover.

  The credential is written to ~/.pingroom/credentials.json (mode 0600, in a
  0700 directory). PINGROOM_HOME overrides that directory. PINGROOM_TOKEN in the
  environment ALWAYS wins over the stored credential, so CI is unaffected.
  "pingroom logout" forgets it.

  Settings precedence, highest first:
    explicit flag  >  env var  >  ~/.pingroom/config.json  >  the paired
    credential  >  built-in default
  So --room beats PINGROOM_ROOM beats "config set default_room", and --api beats
  PINGROOM_API_URL beats "config set api_url" beats the host you paired against,
  beats ${BUILTIN_API}. A stored credential is bound to the origin it was paired
  against: an API override may change the path on that origin, but a different
  origin is refused before the token is sent. To target another origin
  intentionally, provide that host's token with --token or PINGROOM_TOKEN.

  Non-interactive shells (CI, pipes) never prompt and never draw a QR: set
  PINGROOM_TOKEN there, or run "pingroom pair" to pair a machine that has no
  terminal (it prints the robot's claim link and waits). If a pairing process
  is already waiting, keep it running and reuse its claim link. After installing
  the app, return to that link before it expires.`;

export const HELP_EXAMPLES = `Examples:
  pingroom ping -w "$PINGROOM_WEBHOOK_URL" -m "Deploy succeeded ✅"
  pingroom ping --token "$PINGROOM_TOKEN" --room ab12cd -m "Release shipped"

  # Link ping — a tappable button that opens a URL:
  pingroom ping -w "$PINGROOM_WEBHOOK_URL" -m "Build 512 ready" \\
    --url https://ci.example.com/builds/512 --button-label "Open build"

  # Location ping — recipients can share it or open it in a maps app:
  pingroom ping --room ab12cd -m "Meet me here" \\
    --location "25.2048,55.2708" --location-label "Dubai Mall"

  # Checklist ping — the room ticks items off together:
  pingroom ping --room ab12cd -m "Groceries" \\
    --item "Milk" --item "Eggs" --item "Bread"

  # Buttons — open a dashboard, or have PingRoom tell your server who tapped:
  pingroom ping --room ab12cd -m "Disk 91% on db-2" \\
    --action-url "Open dashboard=https://grafana.example.com/d/disk" \\
    --action-webhook "Clean up now=https://ops.example.com/cleanup" \\
    --action-body '{"host":"db-2"}'

  # Tagged ping — label it now, hear only that label later:
  pingroom ping --room ab12cd -m "Deploy shipped" --tag deploy --tag prod
  pingroom listen --tag deploy

  # Gate a deploy on a human tap — the chosen value prints to stdout:
  if [ "$(pingroom ask --token "$T" --room ab12cd --wait \\
        -p 'Deploy 1.4.0 to production?')" = approve ]; then ./deploy.sh; fi

  # Multi-option question, blocking:
  pingroom ask --token "$T" --room ab12cd --scope room --wait \\
    -p 'Which environment?' -o prod:Production -o staging:Staging

  # Poll the room — everyone votes once; the winner prints, the tally goes
  # to stderr ("pingroom: poll closed: pizza 3 · tacos 1 · 4 of 5 voted"):
  pingroom ask --token "$T" --room ab12cd --poll --wait \\
    -p 'Lunch?' -o pizza:Pizza -o tacos:Tacos

  pingroom list --token "$T" --state pending
  pingroom watch --token "$T" q_01H...   # block on an existing question
  pingroom cancel --token "$T" q_01H...

  # Hand a deploy decision to yourself and block on the acknowledgement:
  pingroom handoff --token "$T" -m "Prod deploy 1.4.0 — ack to proceed" --wait

  # A blocking question handed to a specific human; branch in CI on exit code:
  pingroom handoff --token "$T" -m "Ship 1.4.0?" --question \\
    -o deploy:Deploy -o hold:Hold --wait
  # -> exit 0 (answered, any value incl. 'hold'); 3 expired; 4 recipient-not-ready

  pingroom handoffs --token "$T" --state all   # recent history (up to 200/kind)

  # A live deploy card on everyone's lock screen — one stream, three calls:
  pingroom live start --token "$T" --room ab12cd -c "deploy-$GITHUB_RUN_ID" \\
    --template steps --steps "Build,Test,Stage,Ship" -t "Deploy 2.1.0"
  pingroom live update --token "$T" --room ab12cd -c "deploy-$GITHUB_RUN_ID" \\
    --step 2 -m "Smoke tests green"
  pingroom live end --token "$T" --room ab12cd -c "deploy-$GITHUB_RUN_ID" \\
    -m "Live on production"
  # ...or end it as a failure, which still delivers one completion alert:
  #   pingroom live end ... --failed -m "Rollback triggered"

  # Ask, then let a different member take it (private rooms only):
  # ASKER_TOKEN acts for the room owner; MEMBER_TOKEN for another room member.
  pingroom live start --token "$ASKER_TOKEN" --room ab12cd -c milk-1 --template claim \\
    -t "Buy milk" --deadline-at "$(( $(date +%s) + 3600 ))"   # prints notification_id
  pingroom live claim --token "$MEMBER_TOKEN" --room ab12cd -n "$NOTIFICATION_ID"
  pingroom live claim done --token "$MEMBER_TOKEN" --room ab12cd -n "$NOTIFICATION_ID"

  # Connect Claude Code hooks to your paired credential (no env vars needed):
  pingroom hook --print-config

  # Connect an MCP client through browser OAuth (no API key needed):
  pingroom mcp`;

export const HELP_SECURITY = `Security:
  Prefer the env vars (PINGROOM_WEBHOOK_URL / PINGROOM_TOKEN) over passing
  secrets as --webhook / --token flags: argv is visible to other users via the
  process table (ps) and may be captured in shell history. URLs must use https
  (loopback http is allowed for local dev).

  A paired credential is only sent to its recorded API origin. --api,
  PINGROOM_API_URL and config.api_url cannot redirect that stored bearer to a
  different origin; provide an explicit --token or PINGROOM_TOKEN to override.`;

export const HELP_EXIT_CODES = `Exit codes: 0 on success (answered / acked), 1 on error (network/auth/5xx),
2 on bad usage, 3 when a handoff or question expired, 4 when it was cancelled
or the recipient was not ready (409 recipient_not_ready). A question answered
with ANY value — including a negative one like 'hold' or 'deny' — exits 0: a
human decision is not an infrastructure failure. The exception is an
approve/deny gate: "approval --wait", "ask --wait" with no --option, and
"watch" on either, exit 0 only on approve and 4 on deny (3 if it expired). "bot done" exits 5 when it returned
events to handle (see "bot --help").

A blocking wait (ask/approval/handoff --wait, watch) retries network errors,
5xx and 429, says so on stderr after three failures in a row, and exits 1
("PingRoom unavailable since …") once the API stays unreachable past the
question's or handoff's expiry plus 5 minutes, or after 15 minutes of failures
for a watch that has not read the expiry yet. A wait whose API answers 200
without a state also exits 1 at once, rather than polling forever. Waits start
a round no sooner than 2.1 s after the last one began (the wait routes allow 30
requests a minute per account) and sleep a 429's Retry-After (1-60 s).
--timeout is whole seconds as digits; an empty or non-numeric value exits 2.

Any other request gives up after 60 seconds (a file transfer after 180) and
exits 1; it is never retried, so repeat a send with the same --idempotency-key.
HTTPS_PROXY / HTTP_PROXY / NO_PROXY are used where Node supports it; on an
older Node set NODE_USE_ENV_PROXY=1 as well.`;

export const HELP_TAIL = [HELP_CONNECTING, HELP_EXAMPLES, HELP_SECURITY, HELP_EXIT_CODES].join('\n\n');

// Sections for `pingroom <command> --help`. watch/cancel/logout have no block
// of their own in the full help, so they get a minimal one here.
export const COMMAND_HELP_SECTIONS = {
  ping: HELP_PING,
  run: HELP_RUN,
  ask: HELP_ASK,
  watch: `watch:
  pingroom watch <question-id>      Block until the question resolves and
                                    print the outcome
                                    (exit 0 answered · 3 expired · 4 cancelled)
                                    An approve/deny question ("pingroom
                                    approval", or ask with no --option) is a
                                    gate: exit 0 only on approve, 4 on deny
                                    or a tied poll, exactly like approval --wait
      --timeout <sec>    Per long-poll hold (0–30, default 25)`,
  cancel: `cancel:
  pingroom cancel <question-id>     Withdraw a pending question`,
  list: HELP_LIST,
  handoff: HELP_HANDOFF,
  handoffs: HELP_HANDOFFS,
  listen: HELP_LISTEN,
  live: HELP_LIVE,
  bot: HELP_BOT,
  hook: HELP_HOOK,
  skills: HELP_SKILLS,
  redeem: HELP_REDEEM,
  pro: HELP_PRO,
  activate: HELP_ACTIVATE,
  rooms: `rooms (agent token required):
  pingroom rooms list               List the rooms this account belongs to
  pingroom rooms get <code>         Show one room
  pingroom rooms icons              Browse the v3 room-icon catalog
  pingroom rooms create -n <name> --icon <id> --color <hex>
                                    Create a minimal private room.
                                    --icon is a v3 catalog id from "rooms icons"
                                    (e.g. bell), NOT an emoji;
                                    --public --handle <handle> creates a public
                                    room under its own consent scope, and is
                                    the only create that takes --description
                                    and --location <lat,lng> --location-name <t>
                                    (both together; lists it in nearby discovery)
                                    The room starts with its Pings hidden (no
                                    Custom Ping or Live update button) until
                                    its first Quick Ping is set with "actions
                                    set", which shows them
  pingroom rooms join <code> [--password <password>]
                                    Join a room by invite code
  pingroom rooms update <code> --hide-pings true|false
                                    true: the apps show the room as its feed
                                    alone (no Quick Pings, Custom Ping or Live
                                    update button). It hides the controls and
                                    refuses no send. Owner or admin only.
  A sub-command takes only the flags shown for it; any other flag exits 2.`,
  webhooks: `webhooks (agent token + --room required):
  pingroom webhooks list --room <code>
  pingroom webhooks create --room <code> --name <n>
                                    Optional: --title --message --icon --color
                                    --sound --action <1-16> --cooldown <sec>
                                    Prints the secret trigger URL once
  pingroom webhooks update <id> --room <code> [same fields, plus --enabled true|false]
  pingroom webhooks delete <id> --room <code>
  A sub-command takes only the flags shown for it; any other flag exits 2.`,
  metric: `metric (agent token required; "set --webhook-url" needs none):
  pingroom metric list <room>
  pingroom metric set <room> <key> <value> [--label <t>] [--format <f>] [--unit <u>]
  pingroom metric set --webhook-url <url> <key> <value> [--label <t>] [--format <f>] [--unit <u>]
  pingroom metric delete <room> <key>
                                    A metric is a named value in a room that a
                                    phone widget shows (key mrr, label "MRR",
                                    USD, 12400). Setting one sends no Ping and
                                    no push; a room holds at most 8.
                                    <key>: 1-40 chars of letters, digits, - and _
                                    (lowercased). --label: <= 24 chars.
                                    --format number|currency|percent|unit|text
                                    (a new metric is number for a number, text
                                    otherwise). currency needs --unit USD (an ISO
                                    4217 code), unit needs --unit <= 8 chars such
                                    as ms; the other formats take none. Send the
                                    raw value, never "$12,400": a number of at
                                    most 1e15 (4 decimals kept), or for --format
                                    text up to 24 chars. Pass --format text to
                                    store a numeric-looking word as text.
                                    Repeating the stored value changes nothing
                                    and keeps its updated time.
                                    Writing needs the account to own or administer
                                    the room. --webhook-url (alias --webhook, -w)
                                    posts through a room's incoming webhook
                                    instead: no token, no room argument, no
                                    per-webhook cooldown. It cannot be combined
                                    with --token or --api.
  A sub-command takes only the flags shown for it; any other flag exits 2.`,
  actions: `actions (agent token + --room required):
  pingroom actions list --room <code>
  pingroom actions set <1-16> --room <code> --label <text> --icon <emoji>
                                          (--label "" makes an emoji-only Ping;
                                           --label "" --icon "" reserves the slot
                                           but disables it)
                                    Optional: --sound, --require-ack,
                                    --input-type none|location|link|file|photo|pdf
                                          (the detail every press must carry)
  pingroom actions set-all --room <code> --set <json> [--set <json> ...]
  pingroom actions set-all --room <code> --actions <json array>
  pingroom actions set-all --room <code> --actions -        (array on stdin)
                                    Writes up to 16 slots in ONE request, which
                                    wakes the room owner's device once instead
                                    of once per slot. Slots you leave out keep
                                    their current configuration - set-all never
                                    clears a Ping. Each object takes the same
                                    fields as "actions set" plus action_number:
                                      {"action_number":1,"label":"Deployed",
                                       "icon":"✅","sound":"ting"}
                                    Add new pages in complete groups of four.
  pingroom actions trigger <1-16> --room <code> [--require-ack] [--ack-mode any|all] [--urgent]
                                    Slots 5-16 require the room owner to have Pro.
                                    Modifiers apply to this press only.
                                    Optional: --idempotency-key <key>
                                    (1–255 printable ASCII; spaces allowed)
                                    A slot with an input type needs its detail
                                    or the press is refused (nothing is sent):
                                      --location <lat,lng> [--location-label <t>]
                                                           [--location-address <t>]
                                      --url <https-url>
                                      --attach <path> (repeat up to 4; Pro)
                                    --quick-action-id <uuid> refuses the press if
                                    the slot moved pages since "actions list".
  pingroom actions layout --room <code> --page-order <csv>
                                    Delete or reorder pages (room owner on Pro).
                                    Entries are the ORIGINAL page numbers to
                                    keep, in their new order, or "new" for a
                                    blank page; pages left out are deleted, e.g.
                                    --page-order 1,3 or --page-order 2,1,new.
                                    Reads the current layout first, so every
                                    kept Ping keeps its configuration.
  A sub-command takes only the flags shown for it; any other flag exits 2.`,
  approval: `approval (agent token + --room required):
  pingroom approval -p <prompt>     Send an approve/deny request
                                    Prints the id; --wait prints the decision
      -c, --context <text>   Secondary line (<= 40 chars)
      --ttl <seconds>        Expiry; omit for the server default
      --idempotency-key <k>  Safe replay of the create after a network failure
                             (1–255 printable ASCII characters; spaces allowed)
      --wait                 Block until the human decides
                             (exit 0 approve · 4 deny/cancelled · 3 expired)
      --timeout <0-30>       Seconds per long-poll while waiting (default 25)
  pingroom watch <id>               Resume a pending approval by the printed id;
                                    same exit codes as --wait`,
  attachment: `attachment (agent token required):
  pingroom attachment get <id> [--out <path>|-] [--force]
                                    Download; bytes go to --out, or to stdout
                                    when it is a pipe or file. A terminal gets
                                    them only with --out -. An existing --out
                                    path is replaced only with --force
  pingroom attachment delete <id>   Delete an unclaimed upload`,
  config: HELP_CONFIG,
  pair: `pair (no terminal required):
  pingroom pair                     Create a robot, print its PingRoom claim link,
                                    wait for a human to claim it on their phone,
                                    and save the credential. For daemons,
                                    containers, and agent runtimes with no TTY.
                                    Re-pairs when a credential already exists:
                                    the new one is saved first, then the old one
                                    is revoked.
                                    Exits 0 once paired, 3 if the link expired
                                    (run it again for a fresh one).
                                    Before pairing, ask the human to install or
                                    open PingRoom and sign in at ${INSTALL_APP_URL}.
                                    Installation does not claim the robot or grant
                                    it access. If a pairing process is still waiting,
                                    keep it running and reuse its claim link until
                                    it expires; do not start a replacement.
      --api <url>            API base URL (default https://api.pingroom.io)
      --agent-label <name>   Robot name shown before and during claim
      --json                 One JSON object per line on stdout:
                             {"event":"pair_url","pair_url":…,"agent":…,
                              "links":{"install_app":"${INSTALL_APP_URL}"}}
                             first, then {"event":"connected","handle":…,
                             "links":{"latest_pings":…,"install_app":…}}.
                             The credential is never printed.`,
  reconnect: `reconnect:
  pingroom reconnect                Create and claim a replacement robot, save
                                    its credential, then revoke the old robot's
                                    credential. Your existing connection keeps
                                    working until you claim the replacement,
                                    and cancelling changes nothing.
                                    Any other machine or CI job sharing the same
                                    credential will stop working once it is revoked.
      --api <url>            API base URL (default https://api.pingroom.io)
      --agent-label <name>   Name for the replacement robot`,
  logout: `logout:
  pingroom logout                   Forget the stored credential (PINGROOM_TOKEN
                                    in the environment is unaffected).
                                    This is LOCAL ONLY — the connection stays
                                    active on the server. To replace it, use
                                    "pingroom reconnect"; to end it, revoke it in
                                    PingRoom -> Settings -> Connected Agents.`,
};

// config and logout are local-only commands that reject --token/--api (and,
// for logout, --json), so their help gets a footer that only lists what they
// actually accept instead of the full shared block.
export const COMMAND_HELP_FOOTERS = {
  run: `Shared:
  -h, --help             Show this help`,
  config: `Shared:
      --json             Print the raw JSON response
  -h, --help             Show this help`,
  logout: `Shared:
  -h, --help             Show this help`,
  // activate proves the saved credential, so it refuses --token and has no
  // JSON form.
  activate: `Shared:
      --api <url>        API base URL, on the origin the credential was paired with
  -h, --help             Show this help`,
  // reconnect drives the QR pairing flow; a --token would have nothing to do
  // with the credential it is about to replace.
  reconnect: `Shared:
  -h, --help             Show this help`,
  // pair writes the stored credential, so --token is meaningless here too.
  pair: `Shared:
  -h, --help             Show this help`,
  // `skills` reads its bundled copy or GitHub, never the PingRoom API, so the
  // shared credential and --json flags would all be lies here.
  skills: `Shared:
  -h, --help             Show this help`,
};

export const HELP_UPDATE = `update (alias: upgrade):
  pingroom update          Install the latest release over this npm global install
  pingroom update --check  Say whether a newer release exists; install nothing
      --json               Print one JSON result, including failures
  -h, --help               Show this help

A copy installed another way is never touched: update prints the one command
that updates it (npx, pnpm, bun, yarn, Volta, a project dependency, a source
checkout). It installs through your own npm, so your registry and release-age
settings apply; when min-release-age holds the release, update and --check say
until when, and when npm refuses, update says why and prints the command to
run. Credentials and settings are unchanged.`;

// `<command> --help`: that command's section plus the flags it accepts.
export function commandHelp(name) {
  if (name === 'update') return HELP_UPDATE;
  if (name === 'mcp') return HELP_MCP;
  const section = COMMAND_HELP_SECTIONS[name];
  return section ? `${section}\n\n${COMMAND_HELP_FOOTERS[name] ?? HELP_SHARED_COMMAND}` : HELP_SHORT;
}

// `pingroom help <topic>`: the parts of the reference that belong to no one
// command.
export const HELP_TOPICS = {
  connecting: HELP_CONNECTING,
  examples: HELP_EXAMPLES,
  security: HELP_SECURITY,
  'exit-codes': HELP_EXIT_CODES,
};

// `pingroom help all`: every section on one page, in the overview's order.
const ALL_ORDER = [
  'ping', 'run', 'live', 'metric', 'actions',
  'ask', 'approval', 'handoff', 'watch', 'list', 'handoffs', 'cancel',
  'listen', 'bot', 'attachment',
  'rooms', 'webhooks',
  'pair', 'reconnect', 'activate', 'config', 'logout', 'hook', 'mcp', 'skills', 'redeem', 'pro',
];
export const HELP = [
  HELP_SHORT,
  ...ALL_ORDER.map((name) => (name === 'mcp' ? HELP_MCP : COMMAND_HELP_SECTIONS[name])),
  HELP_UPDATE, HELP_SHARED, HELP_TAIL,
].join('\n\n');
