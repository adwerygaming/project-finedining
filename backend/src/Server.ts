import { app } from "@/Client.js";
import { config } from "@/Config";
import { auth } from "@/lib/Auth";
import { RouteHandler } from "@/RouteHandler.js";
import tags from "@/utils/Tags";
import { toNodeHandler } from "better-auth/node";
import cors from "cors";
import express from 'express';
import path from "node:path";

const SERVER_PORT = Number(process.env.SERVER_PORT || 80);
const SERVER_HOST = process.env.SERVER_HOST || "localhost";

const routeHandler = new RouteHandler();

await app.listen(SERVER_PORT, SERVER_HOST, (err) => {
    if (err) {
        console.error(`[${tags.Error}] Failed to start server:`, err);
        process.exit(1);
    }

    console.log(`[${tags.Server}] Server is running on port ${SERVER_PORT} (http://${SERVER_HOST}:${SERVER_PORT})`);

    (async (): Promise<void> => {
        const routesDir = path.join(__dirname, "routes");
        
        await routeHandler.loadRoutes(routesDir);
    })();
});

app.set("trust proxy", true);

app.use(
  cors({
    origin: config.allowedOrigins,
    methods: ["GET", "POST", "PUT", "DELETE"], 
    credentials: true, 
  })
);

app.all("*splat", (req, res, next) => {
    const start = Date.now();
    res.on("finish", () => {
        const end = Date.now();
        const diff = end - start;
        console.log(`[${tags.Server}] [${req.method}] ${req.originalUrl} -> ${res.statusCode} (${diff}ms) ${req.url}`);
    });
    next();
});

app.all("/api/auth/*splat", toNodeHandler(auth));
app.use(express.json());

app.use(async (req, res, next) => {
    await routeHandler.handleRoute(req, res, next);
});
