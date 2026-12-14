import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // usekinetic.vercel.app/mcp is both the setup page (browsers) and the MCP endpoint (agents).
  // MCP clients send JSON or ask for an event stream, so those requests go to the server.
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/mcp", has: [{ type: "header", key: "content-type", value: ".*application/json.*" }], destination: "/api/mcp" },
        { source: "/mcp", has: [{ type: "header", key: "accept", value: ".*text/event-stream.*" }], destination: "/api/mcp" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
