module.exports = {
  apps: [
    {
      name: 'silsilah-keluarga',
      script: 'server.js',
      cwd: '/www/wwwroot/silsilah-keluarga',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '512M',
      env: {
        NODE_ENV: 'production',
        PORT: 2400,
        DATA_DIR: './data',
        SESSION_SECRET: 'GANTI_DENGAN_KUNCI_ACAK_MIN_32_KARAKTER',
      },
    },
  ],
};
