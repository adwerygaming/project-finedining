/**
 * PM2 configuration file
 * Use 'pm2 start ecosystem.config.cjs' to start the application
 * FOR PRODUCTION USE
 */

/**
 * npm path: /usr/bin/npm
 * node path: /usr/bin/node
 * bun path: /root/.bun/bin/bun
 */

/* eslint-disable no-undef */

module.exports = {
  apps: [
    {
      name: "Finedining Server [Eco]",
      cwd: "/root/project-finedining/backend",
      script: "/root/.bun/bin/bun",
      args: "start",
      interpreter: "none",

      exec_mode: "fork",
      instances: 1,

      watch: false,
      autorestart: true,

      min_uptime: "60s",
      max_restarts: 10,
      restart_delay: 60000,

      env: {
        NODE_ENV: "production",
      },

      merge_logs: true,
      time: true,
    },
    {
      name: "Finedining Web [Eco]",
      cwd: "/root/project-finedining/frontend/web",
      script: "/usr/bin/composer",
      args: "run prod",
      interpreter: "none",

      exec_mode: "fork",
      instances: 1,

      watch: false,
      autorestart: true,

      min_uptime: "60s",
      max_restarts: 10,
      restart_delay: 60000,

      env: {
        APP_ENV: "production",
        APP_DEBUG: "false",
        APP_LOCALE: "id",
        APP_URL: "https://fancydining.masdepan.my.id",
        PHP_CLI_SERVER_WORKERS: "4",
        COMPOSER_ALLOW_SUPERUSER: "1",
      },

      merge_logs: true,
      time: true,
    },
  ],
};

