const {defineConfig} = require('@playwright/test');
module.exports = defineConfig({testDir:'./tests',timeout:30000,workers:1,reporter:'list',use:{baseURL:process.env.SITE_URL || 'http://127.0.0.1:4311',headless:true,viewport:{width:1440,height:1000}},webServer:process.env.SITE_URL ? undefined : {command:'node scripts/serve.mjs',port:4311,reuseExistingServer:false}});
