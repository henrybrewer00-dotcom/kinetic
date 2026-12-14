export const REPO = "henrybrewer00-dotcom/kinetic";

export const LINKS = {
  github: `https://github.com/${REPO}`,
  githubEdit: `https://github.com/${REPO}/edit/main/src/app/docs/page.tsx`,
  releases: `https://github.com/${REPO}/releases`,
  request: `https://github.com/${REPO}/issues/new?labels=component-request&title=Component%20request%3A%20`,
};

/** The hosted MCP server. Free, no key. */
export const MCP_URL = "https://usekinetic.vercel.app/mcp";
export const MCP_CMD = `claude mcp add --transport http kinetic ${MCP_URL}`;
