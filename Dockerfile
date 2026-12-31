# Minimal, zero-dependency, non-root Node.js container for Kestrel Data MCP Server
# Compatible with Glama MCP Inspection, Docker MCP Toolkit, and local stdio runners.
FROM node:22-alpine

WORKDIR /app

# Copy only runtime files (zero npm dependencies required)
COPY package.json server.json glama.json mcp.json LICENSE README.md ./
COPY bin/ ./bin/
COPY src/ ./src/
COPY examples/ ./examples/
COPY .well-known/ ./.well-known/

ENV NODE_ENV=production
USER node

ENTRYPOINT ["node", "/app/bin/kestrel-data-mcp.js"]
