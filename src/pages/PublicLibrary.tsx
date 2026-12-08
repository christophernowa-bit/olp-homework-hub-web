import { examFor, examTitle } from '../examResource'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Files, Video, ClipboardList, BookOpen, GraduationCap, FolderOpen, NotebookPen } from 'lucide-react'
type Entry = {resource_id:string;title:string;description:string|null;curriculum:string;subject:string;level:string;year:number|null;resource_type:string;external_url:string|null;public_file_path:string|null}
const categories = [
 {name:'Past papers, marking keys & listening audio',types:['past_paper','mark_scheme','audio'],Icon:Files,color:'#1d4ed8',bg:'#eaf1ff'},
 {name:'Learning Studio & Video Lessons',types:['video'],Icon:Video,color:'#7e22ce',bg:'#f3e8ff'},
 {name:'Worksheets',types:['worksheet'],Icon:ClipboardList,color:'#15803d',bg:'#e8f7ed'},
 {name:'Revision notes',types:['revision','lesson_note'],Icon:NotebookPen,color:'#b45309',bg:'#fff3dc'},
 {name:'Teacher resources',types:['lesson_plan','scheme_of_work','presentation'],Icon:GraduationCap,color:'#0e7490',bg:'#e5f7fa'},
 {name:'Syllabuses',types:['syllabus'],Icon:BookOpen,color:'#be185d',bg:'#fce7f3'},
 {name:'Other resources',types:['document','image','other'],Icon:FolderOpen,color:'#475569',bg:'#edf1f5'}
]
export default function PublicLibrary(){
 const {id}=useParams()
 const [rows,setRows]=useState<Entry[]>([])
 const [error,setError]=useState('')
 const [loading,setLoading]=useState(true)
 const [search,setSearch]=useState('')
 const [category,setCategory]=useState('')
 const [filters,setFilters]=useState<Record<string,string>>({})
 const [session,setSession]=useState('')
 const [paper,setPaper]=useState('')
 useEffect(()=>{setSession('');setPaper('')},[category,search,filters,id])
 useEffect(()=>{let active=true;supabase.from('public_resource_catalog').select('*').order('title').then(({data,error})=>{if(!active)return;setRows(data??[]);setError(error?.message??'');setLoading(false)});return()=>{active=false}},[])
 const showResults=true
 const selected=rows.find(r=>r.resource_id===id)
 useEffect(()=>{document.title=selected?examTitle(selected)+' | OLP Resource Centre':'African Educational Resources | OLP Resource Centre'},[selected])
 const filtered=rows.filter(r=>(!id||r.resource_id===id)&&(!category||categories.find(c=>c.name===category)?.types.includes(r.resource_type))&&Object.entries(filters).every(([k,v])=>!v||String(r[k as keyof Entry])===v)&&search.toLowerCase().trim().split(/\s+/).every(w=>[examTitle(r),r.title,r.description,r.curriculum,r.subject,r.level,r.year].join(' ').toLowerCase().includes(w)))
 const examRows=filtered.filter(r=>examFor(r))
 const otherRows=filtered.filter(r=>!examFor(r))
 const sessionKey=(r:Entry)=>{const e=examFor(r)!;return [r.curriculum,r.level,r.subject,e.year,e.session].join(' · ')}
 const paperKey=(r:Entry)=>{const e=examFor(r)!;return e.code+' · '+(e.paperLabel||'General examination documents')}
 const sessions=Array.from(new Set(examRows.map(sessionKey))).sort()
 const sessionRows=examRows.filter(r=>sessionKey(r)===session)
 const papers=Array.from(new Set(sessionRows.map(paperKey))).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}))
 const visible=id?filtered:!session?filtered:[...otherRows,...sessionRows.filter(r=>!paper||paperKey(r)===paper)]
 async function openFile(r:Entry){if(!r.public_file_path)return;const {data,error}=await supabase.storage.from('approved-resources').createSignedUrl(r.public_file_path,60);if(error||!data){setError(error?.message??'File unavailable');return}window.location.assign(data.signedUrl)}
 return <main className="main compact-resource-workspace" style={{maxWidth:1100,margin:'auto',padding:24}}><nav><Link to="/">OLP Homework Hub</Link> · <Link to="/library">All resources</Link> · <Link to="/login">Sign in</Link></nav><section className="welcome"><div><h1>African Educational Resource Centre</h1><p>Discover past papers, marking keys, listening audio, worksheets, syllabuses and Learning Studio lessons.</p></div></section>{!id&&<><nav aria-label="Browse by curriculum">{Array.from(new Set(rows.map(r=>r.curriculum))).filter(Boolean).sort().map(c=><a key={c} style={{marginRight:12}} href={'/library/curriculum/'+encodeURIComponent(c)}>{c}</a>)}</nav><div className="library-category-grid"><button onClick={()=>setCategory('')} aria-pressed={!category}>All resources</button>{categories.map(c=><button key={c.name} style={{color:c.color,background:c.bg}} aria-pressed={category===c.name} onClick={()=>setCategory(c.name)}><c.Icon size={26}/>{c.name}</button>)}</div><input style={{width:"100%",padding:"8px",border:"1px solid #cbd5e1",borderRadius:10,margin:"16px 0"}} aria-label="Search resources" placeholder="Search title, subject or topic" value={search} onChange={e=>setSearch(e.target.value)}/><div className="library-filter-grid">{(['curriculum','subject','level','year'] as const).map(k=><label key={k}>{k}<select value={filters[k]??''} onChange={e=>setFilters({...filters,[k]:e.target.value})}><option value="">All</option>{Array.from(new Set(rows.map(r=>r[k]).filter(v=>v!==null).map(String))).sort().map(v=><option key={v}>{v}</option>)}</select></label>)}<button onClick={()=>{setSearch('');setCategory('');setFilters({})}}>Clear filters</button></div></>}{error&&<p role="alert">{error}</p>}{!showResults?<p>Select a category or search for a resource to begin.</p>:loading?<p>Loading resources…</p>:filtered.length===0?<p>No approved resources match your search.</p>: <>{!id&&examRows.length>0&&<section className="academic-browser-stage" style={{marginTop:12,marginBottom:12}}>{session&&<button className="academic-back" onClick={()=>{setSession('');setPaper('')}}>← Examination sessions</button>}{!session?<div className="academic-browser">{sessions.map(key=><button type="button" className="academic-browser-card" key={key} onClick={()=>{setSession(key);setPaper('')}}><FolderOpen size={16}/><span><strong>{key}</strong></span></button>)}</div>:<><h3>{session}</h3>{paper?<><button className="academic-back" onClick={()=>setPaper('')}>← All papers</button><h3>{paper}</h3></>:<div className="academic-year-grid">{papers.map(key=><button type="button" className="academic-year-card" key={key} onClick={()=>setPaper(key)}><FolderOpen size={16}/><strong>{key}</strong></button>)}</div>}</>}</section>}{visible.map(r=><article style={{marginBottom:8}} className="panel" key={r.resource_id}><h2 style={{fontSize:15}}><Link to={'/library/'+r.resource_id}>{examTitle(r)}</Link></h2><p>{r.curriculum} · {r.subject} · {r.level} · {r.year??''}</p><p>{r.description}</p>{r.external_url&&<a href={r.external_url} target="_blank" rel="noopener noreferrer">Watch video</a>}{r.public_file_path&&<button onClick={()=>void openFile(r)}>View resource</button>}</article>)}</>}</main>
}
