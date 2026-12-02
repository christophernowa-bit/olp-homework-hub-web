import { publicConfig } from './worker-public-config.js';
const origin = 'https://olp-homework-hub-web.olphomeworkhub.workers.dev';
const escapeXml = s => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
export default {
 async fetch(request, env) {
  if (new URL(request.url).pathname !== '/sitemap.xml') return env.ASSETS.fetch(request);
  try {
   const base = env.VITE_SUPABASE_URL || publicConfig.url;
   const key = env.VITE_SUPABASE_PUBLISHABLE_KEY || publicConfig.key;
   if (!base || !key) throw new Error('Missing public configuration');
   const urls = [origin+'/', origin+'/library'];
   for(let offset=0;offset<50000;offset+=500) {
    const endpoint = new URL('/rest/v1/public_resource_catalog',base);
    endpoint.searchParams.set('select','resource_id');
    endpoint.searchParams.set('order','resource_id.asc');
    endpoint.searchParams.set('limit','500');
    endpoint.searchParams.set('offset',String(offset));
    const response = await fetch(endpoint,{headers:{apikey:key, ...(key.startsWith('eyJ')?{Authorization:'Bearer '+key}:{})},cache:'no-store'});
    if(!response.ok) throw new Error('Catalogue unavailable');
    const rows = await response.json();
    for(const row of rows) if(/^[0-9a-f-]{36}$/i.test(row.resource_id) && urls.length<50000) urls.push(origin+'/library/'+row.resource_id);
    if(rows.length<500) break;
   }
   return new Response('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>'<url><loc>'+escapeXml(u)+'</loc></url>').join('')+'</urlset>',{headers:{'Content-Type':'application/xml; charset=utf-8','Cache-Control':'no-store'}});
  } catch {return new Response('Sitemap temporarily unavailable',{status:503,headers:{'Cache-Control':'no-store','Retry-After':'60'}});}
 }
};
