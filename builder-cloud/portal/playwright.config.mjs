import {defineConfig} from '@playwright/test';
export default defineConfig({testDir:'./tests/browser',workers:1,use:{baseURL:'http://localhost:3100'},webServer:{command:'npm run start -- --port 3100',url:'http://localhost:3100',reuseExistingServer:false,env:{APP_URL:'http://localhost:3100',DATABASE_PATH:'./data/e2e.sqlite',GITHUB_CLIENT_ID:'',GITHUB_CLIENT_SECRET:''}},reporter:'list'});
