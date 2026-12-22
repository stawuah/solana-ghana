import Link from 'next/link';
import {ArrowUpRight,Check,GitBranch,Mail,MessageCircle,Pin,Rocket,Send,Terminal,Users} from 'lucide-react';
import Shell from '../../components/shell';
import TrackIcon from '../../components/track-icon';
import {CopyCommand} from '../../components/actions';
import {viewer} from '../../lib/viewer';
import {githubReady,origin} from '../../lib/api';
import {COURSES,WEBSITE,findTrack} from '../../lib/tracks';
export const dynamic='force-dynamic';
const external={target:'_blank',rel:'noreferrer'};
export default async function Portal(){
 const user=await viewer(),track=findTrack(user.track),courses=track.courses.map(id=>COURSES[id]),ready=githubReady();
 const steps=[
  {title:'Create your account',done:true},
  {title:'Choose your track',done:true},
  {title:'Connect GitHub',done:Boolean(user.github_login),text:ready?'Bring your builder identity.':'Not switched on yet. Check back soon.'},
  {title:'Pair your terminal',done:Boolean(user.connected_at),text:ready?'Approve the code the CLI shows you.':'Opens once GitHub is switched on.'},
 ];
 const done=steps.filter(s=>s.done).length,percent=Math.round(done/steps.length*100),left=steps.filter(s=>!s.done);
 return <Shell name={user.name} track={track} active="dashboard">
  <section className="dash-hello"><span className="avatar large" aria-hidden="true">{user.name[0].toUpperCase()}</span><h1>Akwaaba, {user.name.split(' ')[0]}.</h1><div className="pills"><a className="pill" href={`${WEBSITE}/security`} {...external}><Users size={17} aria-hidden="true"/>Teams</a><a className="pill violet" href="https://t.me/solanaghanacommunity" {...external}><Send size={17} aria-hidden="true"/>Telegram</a><a className="pill gold" href="https://chat.whatsapp.com/JTaWqtd3YK78ZMHhChc9Z5?mode=gi_t" {...external}><MessageCircle size={17} aria-hidden="true"/>WhatsApp</a></div></section>
  <section className="card progress"><div className="ring" role="img" aria-label={`Setup ${percent}% complete`} style={{'--done':`${percent}%`}}><span>{percent}%</span></div><div className="progress-text"><h2>{left.length?`${left.length} ${left.length===1?'step':'steps'} left to finish setup`:'You’re all set up'}</h2><p>{!left.length?'Your account, GitHub and terminal are connected.':ready?'Connect your tools to finish your workspace.':'You can start learning now. The rest opens soon.'}</p></div>{left.length>0&&ready&&<Link className="button solana" href="/connect">{left[0].title}</Link>}
   <ul>{left.map(s=><li key={s.title}><i/><div><b>{s.title}</b><small>{s.text}</small></div></li>)}<li className="finished"><Check size={18} aria-hidden="true"/><small>{done} steps already done</small></li></ul></section>
  <hr/>
  <section><div className="dash-heading"><i><Pin size={18} aria-hidden="true"/></i><h2>Your track</h2></div><article className="featured"><div className="featured-art"><span className="tag">TRACK</span><h3>{track.name}</h3><TrackIcon id={track.id} size={120}/></div><div className="featured-text"><div><p>{track.summary}</p><small>{courses.length} courses · {courses.reduce((n,c)=>n+c.exercises,0)} exercises</small></div><div className="featured-actions"><Link className="button outline" href="/track">Change track</Link><a className="button solana" href={courses[0].url} {...external}>Open your lessons</a></div></div></article></section>
  <section><div className="dash-heading"><i><Rocket size={18} aria-hidden="true"/></i><h2>Learning path</h2></div><ol className="path">{courses.map((c,i)=><li key={c.name}><a className="card" href={c.url} {...external}><span>{i+1}</span><div><h3>{c.name}</h3><p>{c.summary}</p><small>{c.exercises} exercises</small></div><ArrowUpRight size={20} aria-hidden="true"/></a></li>)}</ol><div className="reading"><b>Useful for {track.name}</b>{track.links.map(([label,href])=><a key={href} href={href} {...external}>{label}<ArrowUpRight size={16} aria-hidden="true"/></a>)}</div></section>
  <section className="card terminal-setup"><div className="dash-heading"><i><Terminal size={18} aria-hidden="true"/></i><h2>Connect your terminal</h2></div><p>{ready?'Run this, then approve the code in your browser.':'You’ll run this once GitHub is switched on.'} App hosting is coming next.</p><CopyCommand command={`sgbc connect --portal ${origin()}`}/></section>
  <section className="card account" id="account"><div><h2>{user.name}</h2><p><Mail size={17} aria-hidden="true"/>{user.email}</p></div><div><small>GitHub</small><p><GitBranch size={17} aria-hidden="true"/>{user.github_login?'@'+user.github_login:'Not connected yet'}</p></div><div><small>Member since</small><p>{new Date(user.created_at*1000).toLocaleDateString('en-GB',{month:'long',year:'numeric',timeZone:'UTC'})}</p></div></section>
 </Shell>}
