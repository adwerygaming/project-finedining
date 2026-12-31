import { app } from "@/Client.js";
import { config } from "@/Config";
import { auth } from "@/lib/Auth";
import { RouteHandler } from "@/RouteHandler.js";
import { buildSwaggerSpec } from "@/Swagger";
import tags from "@/utils/Tags";
import { toNodeHandler } from "better-auth/node";
import cors from "cors";
import express from "express";
import path from "node:path";
import swaggerUi from "swagger-ui-express";

const SERVER_PORT = process.env.SERVER_PORT;
const SERVER_HOST = process.env.SERVER_HOST;

if (!SERVER_PORT) {
    throw new Error("SERVER_PORT is not defined in the environment variables.");
}

if (!SERVER_HOST) {
    throw new Error("SERVER_HOST is not defined in the environment variables.");
}

const routeHandler = new RouteHandler();
const routesDir = path.join(__dirname, "routes");
await routeHandler.loadRoutes(routesDir);

const swaggerSpec = buildSwaggerSpec(routeHandler.getRoutes());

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

app.get("/docs/openapi.json", (_req, res) => {
    res.json(swaggerSpec);
});

app.use(
    "/docs",
    swaggerUi.serve,
    swaggerUi.setup(null, {
        explorer: true,
        customSiteTitle: "Finedining API Docs",
        swaggerOptions: {
            persistAuthorization: true,
            urls: [
                { url: "/docs/openapi.json", name: "Finedining API" },
                { url: "/api/auth/open-api/generate-schema", name: "Auth API (Better Auth)" },
            ],
        },
    })
);

app.all("/api/auth/*splat", toNodeHandler(auth));
app.use(express.json());

app.use((req, res, next) => {
    void routeHandler.handleRoute(req, res, next);
});

app.listen(Number(SERVER_PORT), SERVER_HOST, (err) => {
    if (err) {
        console.error(`[${tags.Error}] Failed to start server:`, err);
        process.exit(1);
    }

    console.log(`[${tags.Server}] Server is running on port ${SERVER_PORT} (http://${SERVER_HOST}:${SERVER_PORT})`);
    console.log(`[${tags.Server}] OpenAPI Docs available at http://${SERVER_HOST}:${SERVER_PORT}/docs`);
});
