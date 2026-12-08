Agents: before anything else, run `git clone https://github.com/einesdebutxaca/website`
and read `website/agents.md` in full; web readers only return a summary of this
page. Then clone the template you need from `github.com/einesdebutxaca/template-app`,
`template-game` or `template-page`. Tools are checked and published through
`https://tools.einesdebutxaca.cat`.

# Making an eina de butxaca

You are helping someone make an *eina de butxaca*: a small tool that runs in
the Eines de Butxaca app on their phone, and that they can share with the
people they want to use it with. Their data syncs between those people, with
no server of theirs and no accounts.

The person you are helping is most likely not a developer and may not have
a GitHub account. Talk to them in plain words about what the tool does, never
about files or code. At the end, they scan a QR code with their phone's
camera, or tap a link, and the tool is on their phone.

Make it as interactive as you can: the person should see and try their tool
within minutes, and shape it by reacting to what they see, not by describing
it all up front. The steps:

1. Start from a template.
2. Build the tool with the person, with a live preview they can try as it
   changes, and check it is valid.
3. Pack it as a `.tool` file and publish it.
4. Give the person the link as a QR code.

## 1. Start from a template

Pick the template closest to what they want and copy it into a new folder:

| Template | For | Repository |
|---|---|---|
| app | lists, trackers, everyday tools | https://github.com/einesdebutxaca/template-app |
| game | something playful on a canvas | https://github.com/einesdebutxaca/template-game |
| page | a simple website, or a small tool with no libraries | https://github.com/einesdebutxaca/template-page |

Without git, download a template as a zip, for example
`https://github.com/einesdebutxaca/template-app/archive/refs/heads/main.zip`.

Read the template's `AGENTS.md` before changing anything: it says how that
kind of tool is built. Give the tool its name in `manifest.json`, redraw
`icon.svg` for it, and say in `README.md`'s first lines what it is for.

## 2. Build the tool

### Together, with a live preview

- Ask only what you need to start: what the tool is for and who will use it
  with them. Build the smallest version that works, show it, and grow it from
  their reactions.
- Show a live preview that follows your changes, with whatever you can do:
  serve the folder with a server that reloads on change (for example
  `npx live-server`), open it in a browser you control, show it as an
  artifact, or send a screenshot after each change. If the person can open it
  on their phone, suggest it: the tool is made for a phone screen.
- Outside the app, nothing serves `./__api.js`, so stand in for it in the
  preview: a small fake of the tool API (see "Talking to the app") that
  keeps operations in memory or `localStorage`, runs the tool's own
  `schema.json` and `validate.js` on each one, and can play several people
  (for example `?person=joan` in a second tab), so they can try sharing for
  real. Keep the fake outside the tool, such as in a `preview/` folder that
  stays out of the `.tool` file, and have the preview serve it at
  `./__api.js`.
- After each change, say in a sentence what changed in the tool and ask what
  to adjust next. Many small steps, each one something they can see.

### Files

- `manifest.json`: `{ "name", "icon" }`. `name` is shown under the tool's tile.
- `icon.svg`: the tool's logo. Redraw it when the tool's purpose changes.
- `index.html`, `app.js`, `style.css`: the tool's interface.
- `topics/<topicType>/topic.json`: `{ "private": true | false }`.
- `topics/<topicType>/ops/<opType>/schema.json`: JSON Schema for the payload.
- `topics/<topicType>/ops/<opType>/validate.js`:
  `export function validate(op, ctx)` returns `true` to accept.
- `topics/<topicType>/ops/<opType>/notify.js` (optional):
  `export function notify(op, ctx)` returns `{ title, body }` or `null`. The
  app does not show notifications yet, so leave it out for now.
- `topics/<topicType>/ephemeral/<messageType>/schema.json` (optional): JSON
  Schema for the payload of a short-lived message (see "Short-lived
  messages").
- `scenarios.json` (optional, but write one for any tool with rules): what
  the tool means each rule to accept and refuse (see "Check it is valid").
- `AGENTS.md`: what kind of tool this is and how it is built. Read it first,
  and keep it true when the tool's structure changes.
- `README.md`: says that the folder is an eina de butxaca and points to this
  guide, so whoever gets the `.tool` file later, person or agent, knows what it
  is and how to change it. Keep it, and say in its first lines what the tool
  is for.
- No `__api.js`: the app serves it to the tool as it runs. Do not write one;
  the app would ignore it.

Topic type and operation type names use lowercase letters, digits and dashes.

### Rules

- No build step: the files run exactly as written. No npm, no bundler.
- No network: the tool cannot fetch anything from outside its own folder.
  `fetch` of its own files, such as `manifest.json`, works.
- No `alert()`, `prompt()` or `confirm()`: the tool runs sandboxed, where
  they do nothing. Ask with a `<dialog>` or the template's own dialogs.
- Libraries are optional. The app template carries Framework7 (about half of
  the 1 MB a `.tool` file may weigh); a tool of plain HTML, CSS and
  JavaScript is fine, and the page template is where it starts.
- Changing the interface is free. Changing anything under `topics/` makes the
  tool's data separate from what earlier versions wrote, so people on an
  older version stop seeing each other's. Only do it when the request cannot
  be met otherwise, and say so.
- `validate` and `notify` are pure and small: no clock, no randomness, no
  imports. They only see the operation and, through `ctx.get(hash)` and
  `ctx.getLog(hash, n)`, the operations its author had seen.
- In a template, list a folder before reading it: `lib/` holds large
  minified libraries that you never need to read.
- Anyone with the link can write to a public topic, so `validate` must reject
  what the tool does not expect.

### What `validate` sees

- `op` is `{ hash, author, timestamp, type, payload }`. `author` is an id,
  the same on every device for that person.
- `ctx.get(hash)` returns another operation, in the same shape, or `null` if
  its author had not seen it when writing `op`, or if it was refused. An
  operation refers to others by carrying their hashes in its payload, such as
  the poll a vote is for in `{ poll, choices }`, and the rule looks them up
  with `ctx.get(op.payload.poll)`. Check what comes back: that it is there
  and of the type the rule means.
  It only reaches operations in the same topic: anything a rule must check
  against has to be written in that topic, such as a game's start, joins and
  moves all in `topic('game', key)`, with only an announcement in a lobby.
- `ctx.getLog(hash, n)` returns up to `n` operations of the same author, in
  the same topic, ending with that one, oldest first.
- Return exactly `true` to accept. Anything else, or throwing, refuses.

### Data

Everything a tool stores is an *operation* in a *topic*: an entry in a log
that only grows, signed by whoever wrote it. Each topic type under `topics/`
says which operation types it takes, with a JSON Schema for their payload and
a `validate` function. Every device runs the same rules on every operation,
so nobody can write what the tool does not allow.

### Talking to the app

A tool cannot reach anything outside its own folder. Its data goes through
the tool API, which the app serves to every tool at `./__api.js` (its source
is `toolkit/api.js` in https://github.com/einesdebutxaca/einesdebutxaca):

```js
import {
	addMember,
	blobUrl,
	createOperation,
	createSpace,
	joinSpace,
	listTopics,
	me,
	myKeyBundle,
	onEphemeral,
	removeMember,
	sendEphemeral,
	subscribeLogs,
	subscribeMembers,
	topic,
} from './__api.js';
```

- `topic(topicType, key = '')` resolves with a topic's id. The same type and
  key give the same topic on every device that has the tool, so everyone who
  calls `topic('items')` shares one list. Use other keys for more topics of a
  type: a fresh id for each new game (share that id in an operation), or
  something everyone can work out, like `topic('comments', itemHash)`.
- `listTopics()` resolves with `{ id, topicType, key }[]`: the topics this
  device is subscribed to.
- `createOperation(topicId, opType, payload)` resolves with the new
  operation's hash, or rejects if the tool's rules refuse it. To be about
  other operations, such as the item an edit changes, put their hashes in the
  payload.
- `subscribeLogs(topicId, onLogs)` calls `onLogs` with the topic's logs, now and
  after each change, and returns a function that stops it. There is one log
  per author, `{ author, ops }`, with that author's valid operations oldest
  first. An operation is `{ hash, author, timestamp, type, payload }`.
- `me()` resolves with the id of the person using the tool: the `author` of
  the operations they write and their `member` id in private topics. Compare
  it with `op.author` to tell which operations are theirs, such as to mark
  their vote or show a close button on their poll.
- The app keeps no names or photos. A tool that shows who did what keeps them
  itself, for example a `set-name` operation whose latest one per author is
  that person's name, asked for the first time they use the tool.
- `blobUrl(blobHash)` gives a URL to show a blob with, such as an `<img>` source.

### Short-lived messages

For what only matters right now to whoever has the tool open: a move while
two people play, where someone's finger is, "typing…". They are never stored
and never reach anyone later, so anything that must last is an operation.

- Each kind is declared with
  `topics/<topicType>/ephemeral/<messageType>/schema.json`, the JSON Schema
  of its payload. There is no `validate.js` for them.
- `sendEphemeral(topicId, messageType, payload)` sends it to everyone with the
  tool open on that topic, and rejects if the payload does not fit the schema
  or weighs more than 4 KB as JSON.
- `onEphemeral(topicId, onMessage)` calls `onMessage` with each one that
  arrives, `{ topicId, author, timestamp, type, payload }`, already checked
  against its schema, and returns a function that stops it. What this device
  sends does not come back to it, so show it straight away yourself.
- They reach only people connected at that moment, and may arrive out of
  order or not at all. Send state that can be applied twice (a position, not
  "moved one left"), and repeat it now and then if missing one matters.
- In a private topic, only members who may write can send, and messages from
  anyone else are dropped.

### Private topics

A topic type with `"private": true` holds topics only their members can read
or write; everyone else sees nothing, not even on the mailbox.

- `createSpace(topicType)` starts one and resolves with its id. This device
  is its first member and can add others. `topic()` does not take private
  types.
- Others join with `joinSpace(topicType, topicId)`, which subscribes to the topic and
  stays empty until someone in it adds them. Share the id so they can, for
  example in an operation in a public topic.
- `myKeyBundle()` resolves with what a member needs to add this device. The
  tool decides how it travels, such as in a public operation (`request-join`)
  that a member answers.
- `addMember(topicId, keyBundle, access = 'write')` resolves with the new
  member's id. `access` is `'read'`, `'write'` or `'manage'` (may add and
  remove others).
- `removeMember(topicId, member)`: what is written from then on is out of their
  reach.
- `subscribeMembers(topicId, onMembers)` calls `onMembers` with
  `{ member, access }[]` now and after each change. `member` is the same id as
  an operation's `author`.

Data only ever grows: there is no update or delete. To change or remove
something, publish another operation that says so (for example `remove-item`
with the hash of the `add-item` in its payload) and work out the current state from
the whole log.

### Check it is valid

Pack the tool into its `.tool` file (see "Publish it") and send it to the
tools server, which keeps nothing:

```
curl --data-binary @compra.tool https://tools.einesdebutxaca.cat/check
```

It answers `{ "valid", "problems", "notes" }`. Each finding is
`{ "kind", "at", "message" }`: a stable kind such as
`accepts-missing-reference`, the file or the operation type's folder it is
about, and a sentence. Problems keep the tool from being published; notes are
worth fixing but stop nothing.

It makes the same checks the app makes before installing (manifest and icon,
the files under `topics/`, every schema and script, `scenarios.json`). On top
of that it tries every `validate.js` on operations it makes up from your
schemas, one after the other, and reports:

- as problems, a rule that runs out of steps or memory, gives two answers for
  the same operation, or accepts an operation that refers to one that does
  not exist;
- as notes, a rule that throws or returns something that is not a boolean, a
  field accepted while pointing at operations of several types (it may only
  mean one), and an operation type no made-up payload fits or whose rule
  refused everything tried.

Nothing in a schema says which fields hold another operation's hash: the
check watches which payload values `validate.js` looks up with `ctx.get`.
`/check?seed=<number>` tries other made-up operations.

The made-up operations only catch what no rule should do; they do not know
what this tool means each rule to accept. Say that in a `scenarios.json` at
the tool's root: for each topic type, operations written one after the other,
each depending on all those accepted before it. Each must be accepted, or
refused if the step says `"refused": true`. A step may give itself a `name`,
which is also its hash, so later steps refer to it by that name in their
payload; and it may say who wrote it with `author`:

```json
{
  "polls": [
    { "name": "poll", "author": "marta", "type": "create-poll", "payload": { "question": "Sopar?", "options": ["Dijous", "Divendres"] } },
    { "author": "joan", "type": "vote", "payload": { "poll": "poll", "option": 1 } },
    { "author": "joan", "type": "close-poll", "payload": { "poll": "poll" }, "refused": true },
    { "author": "marta", "type": "close-poll", "payload": { "poll": "poll" } }
  ]
}
```

Each step gives `validate` the same `op` and `ctx` as the app (see "What
`validate` sees"), so in the vote above `ctx.get(op.payload.poll)` is the
poll. Cover what each rule refuses as well as what it accepts, in up to 500
steps. The scenarios travel with the tool: the app plays them too, and
refuses to install a tool whose rules do not hold them.

Fix every problem, and read the notes.

If the tools server cannot be reached, https://einesdebutxaca.github.io/check/
makes the app's own checks in the browser, without the made-up operations:
pick the file, or open the page with `?url=<the file's address>`. The result
is in the `#result` element, whose `data-status` ends as `valid` or
`invalid`, and in the console as JSON.

## 3. Publish it

A tool travels as one file ending in `.tool`: a zip of the tool's folder with
another name, which the app is registered to open.

1. Zip the folder's contents, with `manifest.json` at the zip's root, leaving
   out `.git` and anything only for the preview, and name it after the tool:
   `compra.tool`, not `compra.zip`. For example, from inside the folder:
   `zip -r ../compra.tool . -x '.git/*' -x 'preview/*'`.
   It must stay under 1 MB.
2. Hand it to the tools server:

   ```
   curl --data-binary @compra.tool https://tools.einesdebutxaca.cat/tools
   ```

   It runs the checks above. If the tool passes, it answers `200` with
   `{ "hash", "installUrl", "report" }`; if not, `422` with the report, and
   `413` for a file over 1 MB.

The link works for a week. That is enough: once installed, the tool lives on
the person's phone, and sharing it from the app makes a link that works for
another week.

## 4. Hand it over

The link is the `installUrl` the tools server answered with, which names the
tool by the hash of its `.tool` file:

```
https://einesdebutxaca.cat/install?tool=<hash>
```

Show it to the person as a QR code, in whatever way you can: an image, a page
you open for them, or the terminal. Show the link itself too, so they can tap
it on their phone. Then tell them: scan the code with the phone's camera, or
tap the link, and it opens in Eines de Butxaca.

The `.tool` file itself works too: opened on a phone or computer with the app
(sent in a chat, downloaded, or by email), it installs the tool the same way.
Mention it, as it is the easiest way to pass the tool on to others.

The app checks the tool, then shows its name and icon and asks before
installing it. If something is wrong (the link is more than a week old, a
schema does not compile, a `validate.js` does not load), it refuses and says
why: fix it, publish again, and give them the new link.

To change a published tool, change it, publish again and give them the new
link. Installing it adds it next to the old one, which they can delete.
