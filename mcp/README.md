# Kinetic MCP

Lets your coding agent search, read and add [Kinetic](https://usekinetic.vercel.app) components.

```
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

Each component is one HTML file with its CSS and JS inside. No dependencies, no account. The server needs Node 18 or newer and sends nothing about your project anywhere. It only downloads component files from usekinetic.vercel.app.

Set `KINETIC_URL` to point it at a local copy of the site.
