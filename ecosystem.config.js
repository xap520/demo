module.exports = {
  apps: [
    {
      name: process.env.NEXT_PUBLIC_PLATFORM,
      exec_mode: 'cluster',
      instances: 'max', // Or a number of instances
      script: './server.js',
      max_memory_restart: '400M',
      max_restarts: 10,
      log_type: 'json',
      watch: true,

      ignore_watch: ['node_modules', 'logs'],
      log_date_format: 'DD-MM-YYYY HH:mm:ss.SSS',
      output: `./logs/out.log`,
      error_file: `./logs/error/error.log`
    }
  ]
};
