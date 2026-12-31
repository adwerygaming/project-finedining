import fs from 'node:fs';
import tailwindcss from '@tailwindcss/vite';
import laravel from 'laravel-vite-plugin';
import { defineConfig, loadEnv } from 'vite';

export function parseHmrConfig(env) {
    const rawHost = env.VITE_HMR_HOST?.trim() || 'localhost';
    let host = rawHost;
    let protocol = env.VITE_HMR_PROTOCOL?.trim() || undefined;
    const parsedPort = env.VITE_HMR_CLIENT_PORT ? Number(env.VITE_HMR_CLIENT_PORT) : undefined;
    let clientPort = Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : undefined;

    if (/^https?:\/\//i.test(rawHost)) {
        const parsed = new URL(rawHost);
        host = parsed.hostname;
        protocol ??= parsed.protocol === 'https:' ? 'wss' : 'ws';
        clientPort ??= parsed.port ? Number(parsed.port) : (parsed.protocol === 'https:' ? 443 : undefined);
    }

    return {
        host,
        ...(protocol ? { protocol } : {}),
        ...(clientPort ? { clientPort } : {}),
    };
}

export function parseAllowedHosts(env, hmrHost) {
    const hosts = (env.VITE_ALLOWED_HOSTS ?? '')
        .split(',')
        .map((entry) => entry.trim())
        .filter(Boolean);

    if (hmrHost && hmrHost !== 'localhost' && !hosts.includes(hmrHost)) {
        hosts.push(hmrHost);
    }

    return hosts.length > 0 ? hosts : undefined;
}

export function removeStaleHotFile(hotFile = 'public/hot') {
    return {
        name: 'remove-stale-hot-file',
        apply: 'build',
        buildStart() {
            fs.rmSync(hotFile, { force: true });
        },
    };
}

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');
    const hmr = parseHmrConfig(env);
    const allowedHosts = parseAllowedHosts(env, hmr.host);

    return {
        plugins: [
            laravel({
                input: ['resources/css/app.css', 'resources/js/app.js'],
                refresh: true,
            }),
            tailwindcss(),
            removeStaleHotFile(),
        ],
        server: {
            host: true,
            hmr,
            ...(allowedHosts ? { allowedHosts } : {}),
        },
    };
});
