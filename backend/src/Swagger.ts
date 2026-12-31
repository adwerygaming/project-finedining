import type { MethodOpenApi, RouteLayout, RouteMethod } from "@/types/Server.types";
import path from "node:path";
import { fileURLToPath } from "node:url";
import swaggerJsdoc from "swagger-jsdoc";
import { z } from "zod";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const VALID_METHODS: readonly RouteMethod[] = ["GET", "POST", "PUT", "PATCH", "DELETE"];

type OpenApiObject = Record<string, unknown>;
type OpenApiPaths = Record<string, Record<string, OpenApiObject>>;

export interface OpenApiDocument {
    openapi: string;
    info: {
        title: string;
        version: string;
        description?: string;
    };
    servers?: Array<{ url: string; description?: string }>;
    components?: OpenApiObject;
    paths: OpenApiPaths;
    tags?: Array<{ name: string; description?: string }>;
}

function expressPathToOpenApiPath(routePath: string): string {
    return routePath
        .split("/")
        .map((segment) => {
            if (segment.startsWith(":")) {
                return `{${segment.slice(1)}}`;
            }
            if (segment.startsWith("*")) {
                return `{${segment.slice(1)}}`;
            }
            return segment;
        })
        .join("/") || "/";
}

function extractPathParams(
    routePath: string,
    overrides?: Record<string, { description?: string; example?: string }>
): OpenApiObject[] {
    const params: OpenApiObject[] = [];

    for (const segment of routePath.split("/")) {
        if (!segment.startsWith(":") && !segment.startsWith("*")) {
            continue;
        }

        const name = segment.slice(1);
        const meta = overrides?.[name];
        const param: OpenApiObject = {
            name,
            in: "path",
            required: true,
            schema: { type: "string" },
        };

        if (meta?.description) {
            param.description = meta.description;
        }
        if (meta?.example !== undefined) {
            param.example = meta.example;
        }

        params.push(param);
    }

    return params;
}

function inferTagFromPath(routePath: string): string {
    const segments = routePath.split("/").filter(Boolean);
    if (segments.length === 0) {
        return "General";
    }

    const primary = segments[0] === "api" ? segments[1] : segments[0];
    if (!primary || primary.startsWith(":") || primary.startsWith("*")) {
        return "General";
    }

    return primary.charAt(0).toUpperCase() + primary.slice(1);
}

function zodToOpenApiSchema(schema: z.ZodType, io: "input" | "output"): OpenApiObject {
    const raw = z.toJSONSchema(schema, {
        target: "openapi-3.0",
        io,
        unrepresentable: "any",
    }) as OpenApiObject;

    const cleaned: OpenApiObject = { ...raw };
    delete cleaned.$schema;
    return cleaned;
}

function extractQueryParams(querySchema?: z.ZodType): OpenApiObject[] {
    if (!querySchema) {
        return [];
    }

    const jsonSchema = zodToOpenApiSchema(querySchema, "input");
    const properties = jsonSchema.properties as Record<string, OpenApiObject> | undefined;
    if (!properties) {
        return [];
    }

    const requiredList = Array.isArray(jsonSchema.required)
        ? (jsonSchema.required as string[])
        : [];

    return Object.entries(properties).map(([name, propSchema]) => ({
        name,
        in: "query",
        required: requiredList.includes(name),
        schema: propSchema,
    }));
}

function buildResponsesObject(
    responses?: Record<number, { description: string; schema?: z.ZodType }>
): Record<string, OpenApiObject> {
    if (!responses || Object.keys(responses).length === 0) {
        return {
            "200": {
                description: "Successful response",
            },
        };
    }

    const result: Record<string, OpenApiObject> = {};
    for (const [statusCode, config] of Object.entries(responses)) {
        const entry: OpenApiObject = {
            description: config.description,
        };

        if (config.schema) {
            entry.content = {
                "application/json": {
                    schema: zodToOpenApiSchema(config.schema, "output"),
                },
            };
        }

        result[statusCode] = entry;
    }

    return result;
}

function buildOperationObject(
    routePath: string,
    method: RouteMethod,
    route: RouteLayout,
    jsdocOp?: OpenApiObject
): OpenApiObject {
    const meta: MethodOpenApi | undefined = route.openapi?.[method];
    const openApiPath = expressPathToOpenApiPath(routePath);
    const inferredTag = inferTagFromPath(routePath);

    const pathParams = extractPathParams(routePath, meta?.params);
    const queryParams = extractQueryParams(meta?.query);
    const generatedParams = [...pathParams, ...queryParams];

    const operation: OpenApiObject = {
        tags: meta?.tags ?? jsdocOp?.tags ?? [inferredTag],
        summary: meta?.summary ?? jsdocOp?.summary ?? `${method} ${openApiPath}`,
        ...jsdocOp,
    };

    if (meta?.tags) {
        operation.tags = meta.tags;
    }
    if (meta?.summary) {
        operation.summary = meta.summary;
    }
    if (meta?.description) {
        operation.description = meta.description;
    }

    if (generatedParams.length > 0 && !operation.parameters) {
        operation.parameters = generatedParams;
    }

    if (meta?.requestBody) {
        operation.requestBody = {
            required: true,
            content: {
                "application/json": {
                    schema: zodToOpenApiSchema(meta.requestBody, "input"),
                },
            },
        };
    }

    const requiresSession = meta?.auth === "session" || (meta?.auth === undefined && route.requiresAuth === true);
    if (requiresSession) {
        operation.security = [{ cookieAuth: [] }, { bearerAuth: [] }];
    } else if (meta?.auth === "none") {
        operation.security = [];
    }

    if (meta?.responses) {
        operation.responses = buildResponsesObject(meta.responses);
    } else if (!operation.responses) {
        operation.responses = buildResponsesObject();
    }

    return operation;
}

function getServerEntries(): Array<{ url: string; description: string }> {
    const servers: Array<{ url: string; description: string }> = [];

    const authBaseUrl = process.env.BETTER_AUTH_BASE_URL?.replace(/\/+$/, "");
    if (authBaseUrl) {
        servers.push({ url: authBaseUrl, description: "Configured server URL" });
    }

    const host = process.env.SERVER_HOST;
    const port = process.env.SERVER_PORT;
    
    if (host && port) {
        const localUrl = `http://${host}:${port}`;
        if (!servers.some((s) => s.url === localUrl)) {
            servers.push({ url: localUrl, description: "Local server" });
        }
    }

    return servers;
}

function loadJsdocSpec(): Partial<OpenApiDocument> {
    const routesGlob = path.join(__dirname, "routes", "**", "*.ts").replace(/\\/g, "/");

    return swaggerJsdoc({
        definition: {
            openapi: "3.0.0",
            info: {
                title: "Finedining API",
                version: "1.0.0",
                description: "Integrated Restaurant Reservation & Management API",
            },
        },
        apis: [routesGlob],
    });
}

export function buildSwaggerSpec(routes: ReadonlyMap<string, RouteLayout>): OpenApiDocument {
    const jsdocSpec = loadJsdocSpec();
    const jsdocPaths: OpenApiPaths = jsdocSpec.paths ?? {};
    const mergedPaths: OpenApiPaths = {};

    for (const [jsdocPath, methods] of Object.entries(jsdocPaths)) {
        mergedPaths[jsdocPath] = { ...methods };
    }

    for (const [routePath, route] of routes.entries()) {
        const openApiPath = expressPathToOpenApiPath(routePath);
        const existingPathItem = mergedPaths[openApiPath] ?? {};

        for (const method of VALID_METHODS) {
            if (typeof route[method] !== "function") {
                continue;
            }

            const methodKey = method.toLowerCase();
            const existingJsdocOp = existingPathItem[methodKey];
            existingPathItem[methodKey] = buildOperationObject(routePath, method, route, existingJsdocOp);
        }

        mergedPaths[openApiPath] = existingPathItem;
    }

    const existingComponents = jsdocSpec.components ?? {};
    const existingSecuritySchemes =
        (existingComponents.securitySchemes as Record<string, unknown> | undefined) ?? {};

    return {
        openapi: "3.0.0",
        info: {
            title: "Finedining API",
            version: "1.0.0",
            description: "Integrated Restaurant Reservation & Management API",
        },
        servers: getServerEntries(),
        components: {
            ...existingComponents,
            securitySchemes: {
                ...existingSecuritySchemes,
                cookieAuth: {
                    type: "apiKey",
                    in: "cookie",
                    name: "better-auth.session_token",
                },
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                },
            },
        },
        paths: mergedPaths,
        tags: jsdocSpec.tags ?? [],
    };
}
