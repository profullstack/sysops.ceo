// Fleet SysOps MCP server (stdio). Exposes the curriculum as tools an agent
// can call. Over HTTP this same surface sits behind the x402 gate (see
// server.ts); over stdio it runs locally for the sysop's own agents.

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { curriculum, CURRICULUM, BOOKS, VERSION } from "./curriculum.ts";

const server = new Server(
  { name: "sysops-ceo", version: VERSION },
  { capabilities: { tools: {} } },
);

const tools = [
  { name: "curriculum", description: "The whole Fleet SysOps curriculum as JSON.", inputSchema: { type: "object", properties: {} } },
  { name: "list_modules", description: "List the curriculum modules.", inputSchema: { type: "object", properties: {} } },
  {
    name: "get_module",
    description: "Get one module and its lessons by id (loop, fleet, economics).",
    inputSchema: { type: "object", properties: { id: { type: "string" } }, required: ["id"] },
  },
  { name: "books", description: "The three source texts and where to read them.", inputSchema: { type: "object", properties: {} } },
];

server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools }));

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const { name, arguments: args } = req.params;
  const text = (v: unknown) => ({ content: [{ type: "text", text: JSON.stringify(v, null, 2) }] });
  switch (name) {
    case "curriculum":
      return text(curriculum());
    case "list_modules":
      return text(CURRICULUM.map((m) => ({ id: m.id, title: m.title, blurb: m.blurb, lessons: m.lessons.length })));
    case "get_module": {
      const mod = CURRICULUM.find((m) => m.id === (args as any)?.id);
      return mod ? text(mod) : { isError: true, content: [{ type: "text", text: "no such module" }] };
    }
    case "books":
      return text(BOOKS);
    default:
      return { isError: true, content: [{ type: "text", text: `unknown tool: ${name}` }] };
  }
});

await server.connect(new StdioServerTransport());
console.error("sysops.ceo MCP server on stdio");
