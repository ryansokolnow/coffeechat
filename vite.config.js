import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { generate } from "./server/agents.js";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "OPENAI_");
  return {
    server: { host: "127.0.0.1", cors: false },
    plugins: [
      react(),
      {
        name: "local-agents",
        configureServer(server) {
          server.middlewares.use("/api", async (req, res) => {
            const reply = (status, body) => {
              res.writeHead(status, {
                "Content-Type": "application/json",
                "Cache-Control": "no-store",
              });
              res.end(JSON.stringify(body));
            };
            const host = req.headers.host;
            if (!/^(127\.0\.0\.1|localhost):\d+$/.test(host))
              return reply(403, {});
            if (req.url === "/status" && req.method === "GET")
              return reply(200, { enabled: Boolean(env.OPENAI_API_KEY) });
            if (
              !["/draft", "/research"].includes(req.url) ||
              req.method !== "POST" ||
              req.headers.origin !== "http://" + host ||
              req.headers["content-type"] !== "application/json"
            )
              return reply(403, {});
            if (!env.OPENAI_API_KEY)
              return reply(503, {
                error: "Set OPENAI_API_KEY in .env.local and restart.",
              });
            try {
              let raw = "";
              req.setEncoding("utf8");
              for await (const chunk of req) {
                raw += chunk;
                if (raw.length > 24000)
                  return reply(413, { error: "Input too long." });
              }
              reply(
                200,
                await generate(req.url.slice(1), JSON.parse(raw), env),
              );
            } catch (error) {
              reply(400, {
                error: /^(Check all|OpenAI request|No complete|No cited)/.test(
                  error.message,
                )
                  ? error.message
                  : "Request failed. Please try again.",
              });
            }
          });
        },
      },
    ],
  };
});
