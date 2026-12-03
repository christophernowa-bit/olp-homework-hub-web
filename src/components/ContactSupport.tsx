import {useState} from 'react'
const answers=[
 ['Login or password','Check your email and password. If you cannot sign in, ask your teacher or OLP Support to reset your password. Never share your password.'],
 ['Teacher registration','Open the OLP homepage and choose teacher registration. Contact support if you need help setting up your classes.'],
 ['Student registration','Ask your teacher for your class code and registration instructions.'],
 ['Assignments','Sign in and open Assignments. Choose your class and subject, complete the work and submit it.'],
 ['Resources','Open My Class Resources for assigned materials. Public learning resources are available in the public library.'],
 ['Technical problem','Refresh the page, check your internet connection and try again. If the problem continues, contact support.']
]
export default function ContactSupport(){const [open,setOpen]=useState(false);const [reply,setReply]=useState('Welcome to OLP Support. Choose a topic for instant assistance.');return <aside style={{position:'fixed',bottom:16,right:16,zIndex:1000,maxWidth:'calc(100vw - 32px)'}}>{open&&<section className="panel" style={{width:320,maxWidth:'100%',maxHeight:'70vh',overflow:'auto',padding:14,boxShadow:'0 4px 24px #0003'}}><h3>OLP Support</h3><p aria-live="polite">{reply}</p><div style={{display:'grid',gap:5}}>{answers.map(([topic,answer])=><button className="secondary" key={topic} onClick={()=>setReply(answer)}>{topic}</button>)}</div><p><a href="https://wa.me/26776993816?text=Hello%20OLP%20Support" target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a></p><small>Do not share passwords or private learner records.</small></section>}<button className="primary" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?'Close support':'Contact us'}</button></aside>}
