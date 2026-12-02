import {loadEnv} from 'vite';
import {writeFileSync} from 'node:fs';
const env={...loadEnv('production',process.cwd(),'VITE_'),...process.env};
const key=env.VITE_SUPABASE_PUBLISHABLE_KEY||'';
if(key.startsWith('sb_secret_')) throw new Error('Sitemap requires a public key');
if(key.startsWith('eyJ')) {const claims=JSON.parse(Buffer.from(key.split('.')[1],'base64url').toString());if(claims.role!=='anon') throw new Error('Sitemap requires an anonymous key');}
writeFileSync('worker-public-config.js','export const publicConfig = '+JSON.stringify({url:env.VITE_SUPABASE_URL||'',key})+';\n');
