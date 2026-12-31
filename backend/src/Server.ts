import { app } from "@/Client.js";
import { config } from "@/Config";
import { auth } from "@/lib/Auth";
import { RouteHandler } from "@/RouteHandler.js";
import { buildSwaggerSpec } from "@/Swagger";
import tags from "@/utils/Tags";
import { toNodeHandler } from "better-auth/node";
import cors from "cors";
import express, { type NextFunction, type Request, type Response } from "express";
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
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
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

const swaggerBuildId = Date.now().toString(36);
const swaggerUiHtml = swaggerUi
    .generateHTML(undefined, {
        explorer: true,
        customSiteTitle: "Finedining API Docs",
        customCss: "",
        swaggerUrl: "/docs/openapi.json",
        swaggerOptions: {
            persistAuthorization: true,
            url: "/docs/openapi.json",
            urls: [
                { url: "/docs/openapi.json", name: "Finedining API" },
                { url: "/api/auth/open-api/generate-schema", name: "Auth API (Better Auth)" },
            ],
            "urls.primaryName": "Finedining API",
        },
    })
    .replace("./swagger-ui-init.js", `./swagger-ui-init.js?v=${swaggerBuildId}`);

app.get("/docs/openapi.json", (_req, res) => {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
    res.json(swaggerSpec);
});

app.use(
    "/docs",
    (req: Request, res: Response, next: NextFunction): void => {
        const cleanOriginal = req.originalUrl.split("?")[0] ?? "";
        if (cleanOriginal === "/docs") {
            res.redirect(301, "/docs/");
            return;
        }
        if (req.path === "/" || req.path === "/swagger-ui-init.js") {
            res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
        }
        next();
    },
    swaggerUi.serve,
    (_req: Request, res: Response): void => {
        res.type("html").send(swaggerUiHtml);
    }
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
