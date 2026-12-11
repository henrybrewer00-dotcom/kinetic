export const REPO = "henrybrewer00-dotcom/kinetic";

export const LINKS = {
  github: `https://github.com/${REPO}`,
  githubEdit: `https://github.com/${REPO}/edit/main/src/app/docs/page.tsx`,
  releases: `https://github.com/${REPO}/releases`,
  request: `https://github.com/${REPO}/issues/new?labels=component-request&title=Component%20request%3A%20`,
};

/** The MCP server is packed into the site at build time (see scripts/sync-components.mjs). */
export const MCP_URL = "https://usekinetic.vercel.app/kinetic-mcp.tgz";
export const MCP_CMD = `claude mcp add kinetic -- npx -y ${MCP_URL}`;
