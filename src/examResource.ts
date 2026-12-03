const sessions: Record<string,string> = {m:'February/March',s:'May/June',w:'October/November'}
const kinds: Record<string,string> = {qp:'Question paper',ms:'Marking scheme',in:'Insert',er:'Examiner report',gt:'Grade thresholds',sf:'Supporting file',au:'Listening audio'}
const subjects: Record<string,string> = {'0500':'English First Language','0580':'Mathematics','0510':'English as a Second Language','0610':'Biology','0620':'Chemistry','0625':'Physics','0450':'Business Studies','0452':'Accounting','0460':'Geography','0470':'History','0607':'International Mathematics','9709':'Mathematics','9700':'Biology','9701':'Chemistry','9702':'Physics'}
export function detectExam(name:string|null|undefined,curriculum:string,subject:string){
 if(!name)return null
 const explicit=name.match(/^(.*?) – (February\/March|May\/June|October\/November|January|February|March|April|May|June|July|August|September|October|November|December) (20\d{2}) – Paper (\d+)(?: · Variant (\d+))? – (Question paper|Marking scheme|Insert|Listening audio)$/i)
 if(explicit){const [,label,session,y,p,v,k]=explicit;return {code:label,session,year:Number(y),paper:p+(v||''),paperLabel:'Paper '+p+(v?' · Variant '+v:''),kind:k,title:name,type:k.toLowerCase()==='marking scheme'?'mark_scheme':k.toLowerCase()==='listening audio'?'audio':'past_paper'}}
 if(!/cambridge/i.test(curriculum)){
  const clean=name.replace(/\.[a-z0-9]+$/i,'').replace(/[_-]+/g,' ')
  const m=clean.match(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+(20\d{2})\b/i)||clean.match(/\b(20\d{2})\s+(January|February|March|April|May|June|July|August|September|October|November|December)\b/i)
  const p=clean.match(/\bpaper\s*(\d+)\b/i), k=clean.match(/\b(marking scheme|marking key|memorandum|question paper|insert|listening audio)\b/i)
  if(!m||!p||!k)return null
  const year=Number(/^20/.test(m[1])?m[1]:m[2]),month=/^20/.test(m[1])?m[2]:m[1],session=month[0].toUpperCase()+month.slice(1).toLowerCase(),kind=/marking|memorandum/i.test(k[0])?'Marking scheme':/insert/i.test(k[0])?'Insert':/audio/i.test(k[0])?'Listening audio':'Question paper',paperLabel='Paper '+p[1]
  return {code:subject,session,year,paper:p[1],paperLabel,kind,title:[subject,session+' '+year,paperLabel,kind].join(' – '),type:kind==='Marking scheme'?'mark_scheme':kind==='Listening audio'?'audio':'past_paper'}
 }
 const match=name.trim().replace(/\.[a-z0-9]+$/i,'').match(/^(\d{4})[ _-]+([msw])(\d{2})[ _-]+(qp|ms|in|er|gt|sf|au)(?:[ _-]+(\d{1,2}))?$/i)
 if(!match)return null
 const [,code,season,yy,rawKind,paper]=match
 const kind=rawKind.toLowerCase(), session=sessions[season.toLowerCase()],year=2000+Number(yy)
 const paperLabel=paper?(paper.length===2?'Paper '+paper[0]+' · Variant '+paper[1]:'Paper '+paper):''
 const title=[(subjects[code]||subject)+' ('+code+')',session+' '+year,paperLabel,kinds[kind]].filter(Boolean).join(' – ')
 return {code,session,year,paper:paper||'',paperLabel,kind,title,type:kind==='ms'?'mark_scheme':kind==='au'?'audio':'past_paper'}
}
export function examFor(r:{title:string;file_name?:string|null;curriculum:string;subject:string;resource_type:string}){
 if(!['past_paper','mark_scheme','audio','document','other'].includes(r.resource_type))return null
 return detectExam(r.title,r.curriculum,r.subject)||detectExam(r.file_name,r.curriculum,r.subject)
}
export function examTitle(r:Parameters<typeof examFor>[0]){return examFor(r)?.title||r.title}
