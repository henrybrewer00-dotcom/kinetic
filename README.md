<div align="center">

# Kinetic

**53 animated UI components. Each one is a single HTML file.**

[usekinetic.vercel.app](https://usekinetic.vercel.app) · [Browse components](https://usekinetic.vercel.app/components) · [MIT](LICENSE)

![Kinetic demo](docs/demo.gif)

</div>

## What's inside

- **`components/`**: one `.html` file per component, with its markup, styles and behaviour in that file. Open any of them straight in a browser.
- **`components/index.json`**: name, category, size and search tags of every component.
- **`mcp/`**: the MCP server. The build packs it into `public/kinetic-mcp.tgz`.
- **`src/`**: the Next.js site with the landing page, component browser, docs and sign-in.

## Use a component

- Open the file in [`components/`](components) or on the site, then click **Copy HTML**.
- Paste it into a page, or drop it in an `<iframe>`. No install, no build step and no account.
- Want it as React or Vue? Hand the file to your coding agent and ask it to port it.

## Let your agent add them

The MCP server in [`mcp/`](mcp) gives Claude Code, Cursor, Codex and Zed four tools: search, list, get and add.

```bash
claude mcp add kinetic -- npx -y --allow-remote=all https://usekinetic.vercel.app/kinetic-mcp.tgz
```

Setup for the other agents is on [usekinetic.vercel.app/mcp](https://usekinetic.vercel.app/mcp). It runs locally, needs Node 18 or newer, and only downloads component files from the site.

## Components

| Category | Components |
| --- | --- |
| Backgrounds | [Aurora Background](components/aurora-background.html) · [Dither Field](components/dither-field.html) · [Silk Flow](components/silk-flow.html) · [ASCII Field](components/ascii-field.html) · [Interactive Dot Grid](components/interactive-dot-grid.html) |
| Text | [Shimmer Text](components/shimmer-text.html) · [Scramble Text](components/scramble-text.html) · [Gradient Text](components/gradient-text.html) |
| Effects | [Logo Marquee](components/logo-marquee.html) · [Border Beam](components/border-beam.html) · [Spotlight Cards](components/spotlight-cards.html) · [Tilt Card](components/tilt-card.html) · [Magnifying Dock](components/magnifying-dock.html) · [Hero Block](components/hero-block.html) |
| Buttons | [Odometer Pricing Toggle](components/odometer-pricing-toggle.html) · [Hold-to-Confirm Button](components/hold-to-confirm-button.html) · [Morphing Copy Button](components/morphing-copy-button.html) · [Toggles with Personality](components/toggles-with-personality.html) |
| Inputs | [OTP Code Input](components/otp-code-input.html) · [Password Strength Meter](components/password-strength-meter.html) · [Scrubbable Number Input](components/scrubbable-number-input.html) · [Expanding Search Bar](components/expanding-search-bar.html) · [Glowing Border Input](components/glowing-border-input.html) · [File Upload Dropzone](components/file-upload-dropzone.html) · [Date Range Picker](components/date-range-picker.html) · [Multi-select Tag Input](components/multi-select-tag-input.html) · [Inline Edit Field](components/inline-edit-field.html) · [Avatar Upload with Crop](components/avatar-upload-with-crop.html) · [Phone Number Input](components/phone-number-input.html) |
| Data | [Agent Run Stack](components/agent-run-stack.html) · [Avatar Stack](components/avatar-stack.html) · [Plan Usage Meter](components/plan-usage-meter.html) · [Data Table](components/data-table.html) · [Kanban Board](components/kanban-board.html) · [Event Calendar](components/event-calendar.html) · [Roadmap Timeline](components/roadmap-timeline.html) · [Activity Feed](components/activity-feed.html) · [Feature Request Board](components/feature-request-board.html) |
| Overlays | [Dynamic Island Notification](components/dynamic-island-notification.html) · [Notification Center](components/notification-center.html) · [Invite Teammates Modal](components/invite-teammates-modal.html) · [What's New Popover](components/whats-new-popover.html) · [Keyboard Shortcuts Sheet](components/keyboard-shortcuts-sheet.html) · [Product Tour](components/product-tour.html) |
| Feedback | [Onboarding Checklist](components/onboarding-checklist.html) · [Empty State with Action](components/empty-state-with-action.html) · [Settings Save Bar](components/settings-save-bar.html) · [Feedback Widget](components/feedback-widget.html) · [Skeleton Loader](components/skeleton-loader.html) |
| Navigation | [Card Stack Carousel](components/card-stack-carousel.html) · [Accordion with Morphing Icon](components/accordion-with-morphing-icon.html) · [Filter Bar](components/filter-bar.html) · [File Tree](components/file-tree.html) |

## Run the site

```bash
npm install
npm run dev        # http://localhost:3000
```

`npm run dev` and `npm run build` copy `components/` into `public/c/` first, so the site serves the same files you see in the repo.

Sign-in is optional, and the site works without it. To turn it on, add these to `.env.local` or to your Vercel project:

| Variable | Where it comes from |
| --- | --- |
| `AUTH_SECRET` | Any long random string, e.g. `openssl rand -base64 32` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google Cloud OAuth client. Redirect URI: `<site>/api/auth/google/callback` |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | GitHub OAuth app. Callback URL: `<site>/api/auth/github/callback` |

## Contributing

Want a new component, or a fix to one that exists? Make a PR and I'll take a look.

1. Fork the repo and create a branch.
2. Add your component as a single HTML file in `components/<name>.html`, with markup, styles and script inline.
3. Add a line for it to `components/index.json` (slug, name, category, width, height, tags).
4. Run `npm run dev` and check it at `/components/<name>`.
5. Open a PR with a short clip or screenshot of it moving.

Bugs and ideas can go in an issue too.

## License

MIT
