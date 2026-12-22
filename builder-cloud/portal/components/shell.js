'use client';
import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import {BookOpen,CalendarDays,ExternalLink,Layers,LayoutDashboard,Link2,LogOut,Menu,MessageSquarePlus,Search,User,Users,X} from 'lucide-react';
import Brand from './brand';
import TrackIcon from './track-icon';
import {COURSES,WEBSITE} from '../lib/tracks';
const NAV=[['dashboard','Dashboard',LayoutDashboard,'/portal'],['track','Your track',Layers,'/track'],['connect','Connections',Link2,'/connect'],['account','Account',User,'/portal#account']];
const COMMUNITY=[['Courses',BookOpen,`${WEBSITE}/courses`],['Events',CalendarDays,`${WEBSITE}/events`],['Teams',Users,`${WEBSITE}/security`]];
const external={target:'_blank',rel:'noreferrer'};
function Finder({track}){
 const input=useRef(null),[query,setQuery]=useState('');
 useEffect(()=>{const key=(e)=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();input.current?.focus();}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[]);
 const items=[...NAV.map(([,name,,href])=>[name,href]),...Object.values(COURSES).map(c=>[c.name,c.url]),...COMMUNITY.map(([name,,href])=>[name,href]),...(track?.links||[])];
 const text=query.trim().toLowerCase(),found=text?items.filter(([name])=>name.toLowerCase().includes(text)):[];
 return <div className="finder" onKeyDown={e=>{if(e.key==='Escape'){setQuery('');input.current?.blur();}}} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setQuery('');}}><Search size={18} aria-hidden="true"/><input ref={input} type="search" aria-label="Find a course or page" placeholder="Find a course…" value={query} onChange={e=>setQuery(e.target.value)}/><kbd>⌘K</kbd>{text&&<ul>{found.map(([name,href])=><li key={href}>{href.startsWith('/')?<Link href={href} onClick={()=>setQuery('')}>{name}</Link>:<a href={href} {...external}>{name}<ExternalLink size={14} aria-hidden="true"/></a>}</li>)}{!found.length&&<li className="none">Nothing found</li>}</ul>}</div>
}
export default function Shell({name,track,active,children}){
 const [open,setOpen]=useState(false),[error,setError]=useState('');
 useEffect(()=>{if(!open)return;const key=(e)=>{if(e.key==='Escape')setOpen(false);};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[open]);
 async function logout(){setError('');try{const r=await fetch('/api/logout',{method:'POST'});if(!r.ok)throw 0;window.location.assign('/login');}catch{setError('Could not sign out. Try again.');}}
 return <div className="dash"><aside className={`dash-side ${open?'open':''}`} id="dash-menu"><Brand/><nav aria-label="Workspace">{NAV.map(([id,label,Icon,href])=><Link key={id} className="dash-link" href={href} aria-current={active===id?'page':undefined} onClick={()=>setOpen(false)}><Icon size={20} aria-hidden="true"/>{label}</Link>)}</nav><hr/><p className="dash-label">Community</p><nav aria-label="Community" className="dash-group">{COMMUNITY.map(([label,Icon,href])=><a key={label} className="dash-link" href={href} {...external}><Icon size={20} aria-hidden="true"/>{label}</a>)}</nav><div className="dash-end"><a className="dash-link" href="https://github.com/stawuah/solana-ghana/issues/new" {...external}><MessageSquarePlus size={20} aria-hidden="true"/>Report a bug<ExternalLink size={14} aria-hidden="true"/></a><button className="dash-link" onClick={logout}><LogOut size={20} aria-hidden="true"/>Sign out</button>{error&&<p className="notice error" role="alert">{error}</p>}</div></aside>
 {open&&<div className="dash-shade" onClick={()=>setOpen(false)}/>}
 <div className="dash-body"><header className="dash-top"><button className="dash-menu" aria-label={open?'Close menu':'Open menu'} aria-expanded={open} aria-controls="dash-menu" onClick={()=>setOpen(!open)}>{open?<X size={22}/>:<Menu size={22}/>}</button><Finder track={track}/>{track&&<Link className="dash-chip" href="/track"><TrackIcon id={track.id} size={18}/><span>{track.name}</span></Link>}<Link className="avatar" href="/portal#account" aria-label="Your account">{name[0].toUpperCase()}</Link></header><main className="dash-panel">{children}</main></div></div>
}
