const sessions: Record<string,string> = {m:'February/March',s:'May/June',w:'October/November'}
const kinds: Record<string,string> = {qp:'Question paper',ms:'Marking scheme',in:'Insert',er:'Examiner report',gt:'Grade thresholds',sf:'Supporting file',au:'Listening audio'}
const subjects: Record<string,string> = {'0500':'English First Language','0580':'Mathematics','0510':'English as a Second Language','0610':'Biology','0620':'Chemistry','0625':'Physics','0450':'Business Studies','0452':'Accounting','0460':'Geography','0470':'History','0607':'International Mathematics','9709':'Mathematics','9700':'Biology','9701':'Chemistry','9702':'Physics'}
export function detectExam(name:string|null|undefined,curriculum:string,subject:string){
 if(!/cambridge/i.test(curriculum)||!name)return null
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
 return detectExam(r.file_name,r.curriculum,r.subject)||detectExam(r.title,r.curriculum,r.subject)
}
export function examTitle(r:Parameters<typeof examFor>[0]){return examFor(r)?.title||r.title}
