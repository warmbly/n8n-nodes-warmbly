# Changelog

All notable changes to `n8n-nodes-warmbly` are documented here. This project
adheres to [Semantic Versioning](https://semver.org/).

## [0.3.0] - 2026-12-06

Catches the node up with the Warmbly API: 343 new operations (305 → 648) and
four new trigger events.

### Breaking

- The campaign **Kind** option is gone from Create and from the Get Many
  filters; the API no longer accepts it. Workflows that set it should drop it.
- Form **Get Submissions** now pages with **Return All** and **Limit**; the
  free-text Limit filter it had before is gone. Workflows that set it should
  use the new Limit field.
- Unibox **Set Thread Labels**: **Category IDs** is now a required field of its
  own instead of an option under Filters, because the API requires it. Leave
  it empty to clear every label. Workflows that set it under Filters should set
  it again.
- Contact **Bulk Delete** takes its contacts from **Contacts** under Additional
  Fields, and Contact **Research Many** takes **Contact IDs** there too, because
  both can now select by filter instead. Workflows that set Contact IDs as a
  field of its own should set it again.
- Contact Category, Folder and Mailbox Tag: **Title** on Create and **Position**
  on Move are now required fields of their own. Workflows that set them under
  Additional Fields or Update Fields should set them again.

### Added

- **8 more operations (640 → 648)**: Campaign **Get Sender Capacity**; Campaign
  Lead **Record External Reply**, **Bulk Record External Reply**, **Undo
  External Reply** and **Bulk Get Holds**; Social Account **Get Capacity** and
  **Resume Invites**; Unibox **Get Reply History**.
- Campaign Create and Update: **Priority**, **Allocation Mode**, **Allocation
  Weight** and **Reserved Slots** for campaigns that share a sender, **ESP
  Rules** per recipient provider, **Exclude Contacted** and **Max Per Company**.
  Estimate takes the four allocation fields too.
- Checks that refuse a write when something changed since you read it: **Only If
  Not Held** and **Expected Hold** on campaign lead Pause and Resume, **Expected
  Holds** on their bulk variants, **Expected Updated At** on contact import Start
  and Save Draft and on automation Test, **Expected Attachment IDs** on campaign
  Send Test Email, **Expected Subject** on Unibox Approve Agent Draft and
  **Initial Segment IDs** on campaign Replace Segments.
- More new fields: **Quote Message ID** and **Quote History IDs** on Unibox
  Reply, **Mark Seen** on Unibox Get Message, **Effective** on campaign lead Get
  Hold, **Saved Copy** on campaign Preview Template, **Warmup Days** on mailbox
  Connect via SMTP/IMAP, **Auto-Add Mailboxes** on mailbox import Complete
  GraphKit Link, and **All**, **Filters** and **Exclude** on contact Research
  Many.
- **63 more operations (577 → 640) across 5 new resources**: Sending Domain
  (list, bulk set up, tracking host directly or through the inbox vendor,
  root redirect with DNS and website checks, vendor forwarding), Mailbox Admin
  Grant (Google Workspace and Microsoft 365 administrator grants: start and
  finish a Google grant, a Microsoft consent link, check, list directory users,
  connect them and the sign-in migration view), Workspace Member (list,
  invite, update roles, remove, get and set access, suggested senders),
  Workspace Role and Workspace Invitation (list, cancel, get link).
- Mailbox Import: **Create** and **Preview** from a file, **Get**, **Cancel**,
  **Dismiss**, **Retry** and **Fix Row**, plus inbox vendor connection
  management (catalog, create, update, delete, auto-add, reconnect and its
  status) and GraphKit workspace linking.
- Campaign **Bulk Start**, **Bulk Stop** and **Bulk Delete**; Campaign Lead
  **Bulk Pause** and **Bulk Resume**; Campaign Step **Append**; Contact **Get
  Email**; Mailbox **Get Sign-In** and **Bulk Update**; Outreach Settings
  **Merge Settings**; Unibox **Get Waiting on Me**; Workspace **Get GraphKit
  Connection**.
- New fields: **Link to Previous Step** on campaign step Create, **Clear On
  Reply** on contact category Create and Update, **Gap Minutes** on placement
  test Create, **Sender Account ID** on placement Get Overview, **Thread ID** on
  Unibox Get Agent Drafts, **New Only** and **All Non Admin** on mailbox import
  Import From Vendor, **Status**, **Offset** and **Limit** on Get Vendor
  Mailboxes, and **Waiting On Me**, **Sort**, **Read State**, **Campaign ID**
  and **Contact ID** filters on Unibox Get Many.
- **Trigger event** `thread.archived` (66 event types in total).
- **14 more operations (563 → 577) across 3 new resources**: Mailbox Import
  (inbox vendor connections and their mailboxes, import from a vendor, and
  imports with their rows), CompanyEnrich (run a lookup and fill a contact's
  profile) and Store Cloudflare Account (list, connect with an API token,
  start a Cloudflare sign-in and disconnect).
- Store domain **Change Connection** and **Look Up DNS Host**, and
  **Cloudflare** as a Connect method with a **Cloudflare Account ID** field.
- Campaign step **Reorder**.
- New fields: **Stop On Company Reply** on campaign Create and Update, and
  **Warmed by Another Service** on mailbox Update.
- Mailbox **Set Premium Pool Preference** (563 operations, up from 562): auto,
  prefer or never for a mailbox's Premium pool slot.
- New **Warmup Volume Mode** field (Automatic or Manual) on mailbox Update.
- **42 more operations (520 → 562) across 6 new resources** for the social
  accounts add-on (LinkedIn, Instagram, WhatsApp, Telegram and Facebook):
  Social (add-on status, channels, connect quote, linking a GraphKit
  workspace, voice note uploads, a contact's social activity and profile
  lookup), Social Account (list, get, update limits, hours and warmup, pause,
  resume, resync and remove), Social Connection (start a connect or reconnect,
  sign in, answer a checkpoint, choose a verification method, resend a code
  and cancel), Social Lead Search (LinkedIn search, catalog, filter
  suggestions, URL parsing, AI query building, import into contacts and
  background import status), Social Saved Search and Social Conversation
  (list, get, messages, send a reply and mark as read).
- Campaign **Get Social Accounts** and **Replace Social Accounts**.
- New parameters: **Social Handles** on contact Update, and **Campaign IDs**
  and **Folder IDs** filters on analytics Get Dashboard.
- **40 more operations (480 → 520) across 6 new resources**: Store (status,
  registrant, quotes and profile photos), Store Order, Store Domain (search,
  connect a domain registered elsewhere, renew, transfer out, Microsoft 365
  consent), Store DNS Record, Store Mailbox (sender name, photo, cancel,
  resume and sign-in) and Campaign Review (turn review on or off, list leads
  by review state, approve, reopen and write AI copy ahead).
- Campaign Lead **Get Emails**, **Set Email**, **Delete Email** and **Write
  Email With AI**, for one lead's own copy of an email step.
- Mailbox **Get Partner Enablement**.
- New **Segment IDs** field on Apollo and Salesforce Create Import Source and
  on form Update.
- Apollo and Salesforce **Update Import Source** now offer their fields
  (name, list or source, campaign, categories, segments, schedule, enabled);
  before, they sent an empty body.
- **39 more operations (441 → 480) across 5 new resources**: Client Report
  (create, update, preview, share links and email schedules), Tool Migration
  (bring mailboxes, campaigns, leads and blocklists over from another outreach
  tool), Client Connect Link, Mailbox Sign-In Link and Mailbox OAuth App.
- Mailbox **Connect via OAuth** and **Connect via SMTP/IMAP**, each with a
  bulk variant, and **Get / Set / Clear Warmup Filter Tag**.
- Campaign **Copy to Workspaces** and **Get Lead Timezones**; reply template
  **Copy to Workspaces**.
- New parameters: campaign **Timezone Mode** and **Warmup Graduation** on
  Create and Update, the ramp fields on campaign Estimate, and **Web Search**
  on lead Enrich.
- **136 new operations (305 → 441) across 15 new resources**: Lead (the lead
  finder: search, query, facets, points, enrich, export, bulk edit and add to
  contacts), Lead Person, Lead Enrichment, Lead Search, Contact Import, CRM,
  CRM Contact, Apollo, Salesforce, Placement, Placement Test, Placement Batch,
  Placement Monitor, Campaign Lead and Email Image.
- New operations on existing resources: campaign send plan and warmup
  placement; contact Salesforce link, sync and unlink; mailbox certificates,
  send identity, direct tracking, resume sending, sync settings and bulk
  delete, status and warmup; Clay and community-app settings and connection
  inbound URL and signing key on integrations; OAuth application listing and
  logo; template analysis; unibox thread drafts and folder moves; analytics
  direct mail, inbox tagging and warmup placement; permanent API key delete;
  bulk CRM task update and delete.
- New parameters the API gained: contact selections (all, filters, exclude) on
  bulk contact actions, campaign entry delay, follow-up sender and stop on
  meeting, many mailbox settings, unibox tag, automated and archived filters,
  and more.
- **Three trigger events**: `template.created`, `template.updated` and
  `template.deleted` (65 event types in total). Event descriptions now match
  what the API delivers.

### Fixed

- Spec generation reads optional bodies decoded with a plain JSON decoder,
  bodies bound into a field of a local struct, embedded types in inline request
  structs, numeric query fields bound to a struct, and OpenAPI bodies built with
  `allOf`. Contact Research Many gained its missing selection fields this way.
- **Sender Name** on mailbox Connect via SMTP/IMAP is required, as in the API.
- Spec generation reads bodies decoded with the API's strict JSON decoder
  (Unibox Set Thread Labels and Outreach Settings Update had lost their fields)
  and query parameters read in a loop over a table of names (Unibox Get Many's
  Campaign ID and Contact ID filters).
- A required list field left empty is sent as an empty list instead of being
  left out.
- Upload operations send a JSON field set by an expression as JSON instead of
  `[object Object]`.
- Store domain **Connect** no longer offers the Manual method, which the API
  refuses.
- The advisor recommendations **Category** and **Surface** filters are
  dropdowns of the values the API accepts.
- Spec generation now reads route registrations that wrap over several lines
  (the contact lookup lost its query parameters), embedded request structs
  from another package, same-named structs in different packages, and bodies
  decoded from raw JSON, so these operations get their full set of fields.
- Fields named like a secret use a password input, and result-count fields
  follow n8n's Limit conventions.

## [0.2.0] - 2026-09-07

Full coverage of the current Warmbly API, and the node is now generated from
Warmbly's own source so it stays that way.

### Added

- **126 new operations (179 → 305) across 12 new resources**: segments, the
  workspace suppression list, hosted forms, the deliverability advisor, lead-sync
  sources, meetings, OAuth applications, AI skills, the agent tool registry,
  campaign folders, mailbox tags and contact categories.
- New operations on existing resources: campaign duplicate / estimate / overview
  / segments / step layout and the AI writing helpers; contact custom fields,
  research, verification, segment and campaign membership; mailbox allowance,
  sending behaviour, hold and release, bulk tagging, tracking-domain and sync
  reads; unibox compose, drafts and agent drafts; webhook delivery listing,
  redelivery, endpoint verification and the event-type catalog; automation
  layout; API key self-revocation.
- New parameters the API had gained: campaign guardrails, UTM tracking,
  continuous mode, unsubscribe mode and `steps`; contact search by engagement,
  lead status, segment and verification status; unibox filters (folder,
  direction, address, agent drafts); mailbox timezone and save-to-sent; webhook
  delivery filters; and more.
- **One webhook trigger event**: `form.submitted` (62 event types in total).
- **Generation pipeline**: `npm run api:sync` records the API surface from a
  Warmbly checkout into `spec/`, `npm run generate` rebuilds the registry,
  descriptions and event list from it. CI fails if the committed node and the
  recorded surface disagree, and a unit test asserts every served operation is
  reachable and every registry field has a UI field to come from.

### Fixed

- Multipart responses are no longer force-unwrapped: an upload that answers with
  a single object (the contact import preview) returned the first array it found
  inside it (the column list) instead of the preview.
- `POST`/`PUT`/`PATCH` operations with nothing filled in now send an empty JSON
  body instead of no body at all, which several endpoints reject.
- Pagination is now applied where the API paginates: contact timeline and webhook
  deliveries follow the cursor via **Return All** instead of a bare limit.
- List detection corrected for 11 operations that were returning their envelope
  as one item (integrations, automations, plans, API key permissions) or
  splitting a single object into rows (analytics usage, webhook update).
- Every write operation now offers **Idempotency Key**; twelve were missing it.
- Field types corrected against the API: webhook `event_types` is a list, and
  enum-valued fields render as dropdowns from the server's own value set.

### Removed

- `Campaign → Create`'s `sequences` field and `Campaign Step → Create`'s `body`
  field: the API accepts neither (campaign create takes `steps`; step create
  takes no body at all).

[0.2.0]: https://github.com/warmbly/n8n-nodes-warmbly/releases/tag/v0.2.0

## [0.1.0] - 2026-06-15

Initial release.

### Added

- **Warmbly** action node covering 179 operations across 24 resources:
  campaigns, campaign steps and A/B variants, mailboxes and warmup, contacts
  and contact notes, the unibox, CRM pipelines/deals/tasks/task types, reply
  templates, analytics, audit logs, API keys, integrations, automations,
  webhooks, warmup routing, outreach settings, deliverability ingestion, the
  task dead-letter queue, teams, plans and timezones.
  - Cursor pagination with **Return All** / **Limit** on list operations.
  - **Idempotency Key** support on write operations.
  - Multipart file upload for campaign attachments and contact CSV/XLSX import.
  - Dynamic dropdowns for CRM pipelines and stages.
  - Exposed to n8n AI Agents as a tool; honours *Continue On Fail* and
    `pairedItem`.
- **Warmbly Trigger** node listening on 61 event types via signed webhooks.
  - Registers and removes its Warmbly webhook endpoint with the workflow.
  - Answers the endpoint-verification challenge automatically.
  - Verifies the `X-Warmbly-Signature` HMAC-SHA256 over the raw body.
- **Warmbly API** credential with a configurable base URL for Warmbly Cloud or
  any self-hosted instance, Bearer-token auth, and a connection test.

[0.1.0]: https://github.com/warmbly/n8n-nodes-warmbly/releases/tag/v0.1.0
