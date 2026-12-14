# Kinetic MCP

Lets your coding agent search, read and add [Kinetic](https://usekinetic.vercel.app) components.

```
claude mcp add --transport http kinetic https://usekinetic.vercel.app/mcp
```

That's the hosted server, nothing to install. This folder is the local version, if you'd rather run it on your machine:

```bash
claude mcp add kinetic -- npx -y --allow-remote=all https://usekinetic.vercel.app/kinetic-mcp.tgz
```

Other agents: https://usekinetic.vercel.app/mcp

## Tools

| Tool | What it does |
| --- | --- |
| `search_components` | Find components by what they do |
| `list_components` | Every component, by category |
| `get_component` | Full source of one component |
| `add_component` | Write `kinetic/<slug>.html` (and its images) into your project |

Each component is one HTML file with its CSS and JS inside. No dependencies, no account. It's free: no key, no sign up, no limits. The server needs Node 18 or newer and sends nothing about your project anywhere. It downloads component files from usekinetic.vercel.app, and when it adds a component it tells the site which one (just the component name) so we can see what gets used. Set `KINETIC_TELEMETRY=0` to turn that off.

Set `KINETIC_URL` to point it at a local copy of the site.
