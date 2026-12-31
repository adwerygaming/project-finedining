import { app } from '@/Client';
import { type RouteLayout, type RouteMethod } from '@/types/Server.types';
import tags from '@/utils/Tags';
import express, { type NextFunction, type Request, type Response, Router } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const srcDir = path.join(__dirname);
const VALID_METHODS: readonly RouteMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];

function filePathToRoutePath(relativePath: string): string {
    const rawSegments = relativePath.split(path.sep).filter(Boolean);
    if (rawSegments.length === 0) return '/';

    const lastIdx = rawSegments.length - 1;
    rawSegments[lastIdx] = rawSegments[lastIdx]!.replace(/\.(ts|js)$/, '');

    if (rawSegments[lastIdx].toLowerCase() === 'index') {
        rawSegments.pop();
    }

    const expressSegments = rawSegments.map((segment) => {
        const catchAllMatch = /^\[\.\.\.([^\]]+)\]$/.exec(segment);
        if (catchAllMatch) {
            return `*${catchAllMatch[1]}`;
        }

        const paramMatch = /^\[([^\]]+)\]$/.exec(segment);
        if (paramMatch) {
            return `:${paramMatch[1]}`;
        }

        return segment.toLowerCase();
    });

    return expressSegments.length === 0 ? '/' : `/${expressSegments.join('/')}`;
}

function getSegmentPriority(segment: string): number {
    if (segment.startsWith('*')) return 1;
    if (segment.startsWith(':')) return 2;
    return 3;
}

function compareRoutePaths(a: string, b: string): number {
    const segsA = a.split('/').filter(Boolean);
    const segsB = b.split('/').filter(Boolean);
    const maxLen = Math.max(segsA.length, segsB.length);

    for (let i = 0; i < maxLen; i++) {
        if (i >= segsA.length) return -1;
        if (i >= segsB.length) return 1;

        const prioDiff = getSegmentPriority(segsB[i]!) - getSegmentPriority(segsA[i]!);
        if (prioDiff !== 0) return prioDiff;
    }

    return a.localeCompare(b);
}

export class RouteHandler {
    private routes = new Map<string, RouteLayout>();
    private router: Router = express.Router();

    /**
     * Loads all route files from the specified directory and its subdirectories,
     * deriving each route's URL path from its file path and registering them on the internal router.
     * @param dir - The directory to load routes from. Defaults to the "routes" directory in the source folder.
     * @returns A promise that resolves when all routes have been loaded.
     */
    public async loadRoutes(dir = path.join(srcDir, 'routes')): Promise<void> {
        if (!fs.existsSync(dir)) {
            console.log(`[${tags.RouteImporter}] Routes directory not found, skipping...`);
            return;
        }

        this.routes.clear();
        await this.scanDirectory(dir, dir);
        this.buildRouter();
    }

    private async scanDirectory(dir: string, baseDir: string): Promise<void> {
        const entries = fs.readdirSync(dir);
        // console.log(`[${tags.RouteImporter}] Loading routes from directory: ${dir} (Found ${entries.length} files)`);

        for (const file of entries) {
            const fullPath = path.join(dir, file);
            const stat = fs.statSync(fullPath);

            if (stat.isDirectory()) {
                await this.scanDirectory(fullPath, baseDir);
            } else if (file.endsWith('.js') || (file.endsWith('.ts') && !file.endsWith('.d.ts'))) {
                try {
                    const { default: route }: { default: RouteLayout } = await import(pathToFileURL(fullPath).href);
                    const methods = VALID_METHODS.filter((m) => typeof route[m] === 'function');
                    if (methods.length === 0) {
                        console.warn(`[${tags.RouteImporter}] No valid HTTP method found for route: ${fullPath}`);
                        continue;
                    }

                    const relativePath = path.relative(baseDir, fullPath);
                    const routePath = filePathToRoutePath(relativePath);

                    this.routes.set(routePath, route);
                    console.log(`[${tags.RouteImporter}] Loaded route: [${methods.join(', ')}] ${routePath} (${relativePath})`);
                } catch (err) {
                    console.error(`[${tags.Error}] Error loading route ${fullPath}:`, err);
                }
            }
        }
    }

    private buildRouter(): void {
        const router = express.Router();
        const sortedPaths = Array.from(this.routes.keys()).sort(compareRoutePaths);

        console.log("");
        for (const routePath of sortedPaths) {
            const route = this.routes.get(routePath);
            if (!route) continue;
            
            for (const method of VALID_METHODS) {
                const routeFn = route[method];
                if (typeof routeFn !== 'function') continue;

                const handler = async (req: Request, res: Response): Promise<void> => {
                    try {
                        await routeFn(req, res);
                    } catch (e) {
                        const err = e as Error;
                        console.error(`[${tags.Error}] Error executing route [${method}] ${routePath}:`);
                        console.error(`[${tags.Error}] Error Name: ${err.name}`);
                        console.error(`[${tags.Error}] Error Message: ${err.message}`);
                        console.error(`[${tags.Error}] Error Stack: ${err.stack ?? 'N/A'}`);

                        if (!res.headersSent) {
                            res.status(500).json({ error: 'Internal Server Error' });
                        }
                    }
                };

                switch (method) {
                    case 'GET':
                        router.get(routePath, handler);
                        break;
                    case 'POST':
                        router.post(routePath, handler);
                        break;
                    case 'PUT':
                        router.put(routePath, handler);
                        break;
                    case 'PATCH':
                        router.patch(routePath, handler);
                        break;
                    case 'DELETE':
                        router.delete(routePath, handler);
                        break;
                }

                console.log(`[${tags.RouteRegister}] Registered route: ${method} ${routePath}`);
            }
        }

        this.router = router;
    }

    public getRoutes(): ReadonlyMap<string, RouteLayout> {
        return this.routes;
    }

    /**
     * Mounts the internal Express router onto the Express application.
     * This method can be called if using direct Express registration instead of `handleRoute`.
     */
    public registerRoutes(): void {
        app.use(this.router);
    }

    /**
     * Handles an incoming request by dispatching it through the compiled Express router.
     * @param req
     * @param res
     * @param next
     */
    public async handleRoute(req: Request, res: Response, next: NextFunction): Promise<void> {
        this.router(req, res, (err?: unknown) => {
            if (err) {
                next(err);
                return;
            }

            if (!res.headersSent) {
                res.status(404).json({ error: 'Route not found' });
            }
        });
    }
}
