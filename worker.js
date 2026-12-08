import { publicConfig } from './worker-public-config.js';
const origin='https://olp-homework-hub-web.olphomeworkhub.workers.dev';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=(p,t)=>'<a href="'+esc(p)+'">'+esc(t)+'</a>';
const curriculum=c=>'/library/curriculum/'+encodeURIComponent(c);
const subject=(c,s)=>curriculum(c)+'/subject/'+encodeURIComponent(s);
const detail=r=>'/library/'+r.resource_id;
const valid=r=>/^[0-9a-f-]{36}$/i.test(r.resource_id);
async function catalog(env){
 const base=env.VITE_SUPABASE_URL||publicConfig.url;
 const key=env.VITE_SUPABASE_PUBLISHABLE_KEY||publicConfig.key;
 if(!base||!key||key.startsWith('sb_secret_'))throw Error('Public configuration required');
 if(key.startsWith('eyJ')&&JSON.parse(atob(key.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role!=='anon')throw Error('Anonymous key required');
 const all=[];
 for(let offset=0;offset<50000;offset+=500){
  const endpoint=new URL('/rest/v1/public_resource_catalog',base);
  endpoint.searchParams.set('select','resource_id,title,description,curriculum,subject,level,year,resource_type');
  endpoint.searchParams.set('order','resource_id.asc');
  endpoint.searchParams.set('limit','500');
  endpoint.searchParams.set('offset',String(offset));
  const response=await fetch(endpoint,{headers:{apikey:key,...(key.startsWith('eyJ')?{Authorization:'Bearer '+key}:{})},cache:'no-store'});
  if(!response.ok)throw Error('Catalogue unavailable');
  const rows=await response.json();all.push(...rows.filter(valid));if(rows.length<500)return all;
 }
 throw Error('Catalogue exceeds supported size');
}
const unique=a=>[...new Set(a.filter(Boolean))].sort();
const list=a=>'<ul>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
const resourceList=rows=>list(rows.map(r=>link(detail(r),r.title)+' — '+esc([r.curriculum,r.subject,r.level,r.year].filter(Boolean).join(' · '))));
function page(path,title,description,body,status=200){
 return new Response('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+esc(title)+'</title><meta name="description" content="'+esc(description)+'"><meta name="robots" content="'+(status===200?'index, follow':'noindex')+'"><link rel="canonical" href="'+esc(origin+path)+'"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(description)+'"><meta property="og:url" content="'+esc(origin+path)+'"><style>body{font:16px system-ui;color:#17213a;margin:0;background:#f8fafc}main{max-width:1050px;margin:auto;padding:24px}a{color:#244fc5}li{margin:12px 0}nav{padding:12px 0}</style></head><body><main><nav>'+link('/','OLP Homework Hub')+' · '+link('/library','Resource Centre')+'</nav><h1>'+esc(title)+'</h1>'+body+'</main></body></html>',{status,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
}
export default {async fetch(request,env){
 const path=new URL(request.url).pathname;
 if(path!=='/sitemap.xml'&&path!=='/library'&&!path.startsWith('/library/'))return env.ASSETS.fetch(request);
 try{
  const rows=await catalog(env);
  const curricula=unique(rows.map(r=>r.curriculum));
  if(path==='/sitemap.xml'){
   const urls=new Set(['/','/library']);
   for(const r of rows){urls.add(detail(r));if(r.curriculum){urls.add(curriculum(r.curriculum));if(r.subject)urls.add(subject(r.curriculum,r.subject));}}
   if(urls.size>50000)throw Error('Sitemap exceeds limit');
   return new Response('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+[...urls].map(p=>'<url><loc>'+esc(origin+p)+'</loc></url>').join('')+'</urlset>',{headers:{'Content-Type':'application/xml; charset=utf-8','Cache-Control':'no-store'}});
  }
  const parts=path.split('/').slice(2).map(decodeURIComponent);
  let title='African Educational Resources | OLP Resource Centre',description='Browse approved educational resources, past papers, worksheets and revision notes.',body='';
  if(path==='/library'){
   body='<h2>Browse by curriculum</h2>'+list(curricula.map(c=>link(curriculum(c),c)))+'<h2>All published resources</h2>'+resourceList(rows);
  }else if(parts[0]==='curriculum'&&(parts.length===2||(parts.length===4&&parts[2]==='subject'))){
   const c=parts[1],s=parts[3];const subset=rows.filter(r=>r.curriculum===c&&(!s||r.subject===s));
   if(!subset.length)return page(path,'Resources not found','No approved resources found.','',404);
   title=[c,s,'Educational Resources | OLP'].filter(Boolean).join(' · ');description='Browse approved '+[c,s].filter(Boolean).join(' ')+' learning resources.';
   body=link(curriculum(c),c)+'<h2>Subjects</h2>'+list(unique(subset.map(r=>r.subject)).map(t=>link(subject(c,t),t)))+'<h2>Resources</h2>'+resourceList(subset);
   return page(path,title,description,body);
  }else{
   const r=parts.length===1&&rows.find(r=>r.resource_id===parts[0]);
   if(!r)return page(path,'Resource not found','This resource is not publicly available.','',404);
   title=r.title+' | OLP Resource Centre';description=(r.description||[r.title,r.curriculum,r.subject,r.level,r.year].filter(Boolean).join(' · ')).slice(0,160);
   body='<p>'+esc(r.description)+'</p><p>'+esc([r.curriculum,r.subject,r.level,r.year].filter(Boolean).join(' · '))+'</p>'+link(curriculum(r.curriculum),r.curriculum)+' · '+link(subject(r.curriculum,r.subject),r.subject);
  }
  // Preserve the interactive React library while providing meaningful initial HTML.
  const asset=await env.ASSETS.fetch(new Request(new URL('/',request.url),{method:'GET'}));
  if(!asset.ok)throw Error('Application unavailable');
  const html=await asset.text();
  const response=html.replace(/<title>[\s\S]*?<\/title>/i,'<title>'+esc(title)+'</title>').replace(/(<meta name="description" content=")[^"]*(")/i,(_,a,b)=>a+esc(description)+b).replace(/(<link rel="canonical" href=")[^"]*(")/i,(_,a,b)=>a+esc(origin+path)+b).replace(/(<meta property="og:title" content=")[^"]*(")/i,(_,a,b)=>a+esc(title)+b).replace(/(<meta property="og:description" content=")[^"]*(")/i,(_,a,b)=>a+esc(description)+b).replace(/(<meta property="og:url" content=")[^"]*(")/i,(_,a,b)=>a+esc(origin+path)+b).replace(/<div id="root">[\s\S]*?<\/div>\s*(?=<script type="module")/i,()=>'<div id="root"><main><h1>'+esc(title)+'</h1>'+body+'</main></div>');
  return new Response(response,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
 }catch{return new Response('Public catalogue temporarily unavailable',{status:503,headers:{'Cache-Control':'no-store','Retry-After':'60'}});}
}};
