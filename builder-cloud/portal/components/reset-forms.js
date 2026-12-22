'use client';
import {useState} from 'react';
import Link from 'next/link';
async function post(path,data){let response,result;try{response=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});result=await response.json();}catch{throw new Error('Could not connect. Try again.');}if(!response.ok)throw new Error(result.error);}
export function ForgotForm({ready}){
 const [error,setError]=useState(''),[busy,setBusy]=useState(false),[sent,setSent]=useState('');
 async function submit(event){event.preventDefault();setBusy(true);setError('');const email=new FormData(event.currentTarget).get('email');try{await post('/api/forgot',{email});setSent(email);}catch(e){setError(e.message);}setBusy(false);}
 const back=<p className="fine">Remembered it? <Link href="/login">Sign in</Link></p>;
 if(!ready)return <div className="auth-form"><p className="notice">Password reset emails aren’t switched on yet. Ask the organisers for help.</p>{back}</div>;
 if(sent)return <div className="auth-form"><p className="notice" role="status">If <b>{sent}</b> has an account, a reset link is on its way. It works for one hour. Check your spam folder too.</p>{back}</div>;
 return <form onSubmit={submit} className="auth-form"><label>Email address<input name="email" type="email" autoComplete="email" placeholder="you@example.com" required maxLength={254}/></label>{error&&<p className="notice error" role="alert">{error}</p>}<button className="button solana full" disabled={busy}>{busy?'One moment…':'Send reset link'}</button>{back}</form>
}
export function ResetForm(){
 const [error,setError]=useState(''),[busy,setBusy]=useState(false);
 async function submit(event){event.preventDefault();const data=new FormData(event.currentTarget),password=data.get('password');setError('');if(password!==data.get('repeat')){setError('The two passwords don’t match.');return;}setBusy(true);try{await post('/api/reset',{token:window.location.hash.slice(1),password});window.location.replace('/portal');}catch(e){setError(e.message);setBusy(false);}}
 return <form onSubmit={submit} className="auth-form"><label>New password<input name="password" type="password" autoComplete="new-password" placeholder="At least 12 characters" minLength={12} maxLength={128} required/></label><label>Repeat new password<input name="repeat" type="password" autoComplete="new-password" minLength={12} maxLength={128} required/></label>{error&&<p className="notice error" role="alert">{error}</p>}<button className="button solana full" disabled={busy}>{busy?'One moment…':'Save new password'}</button><p className="fine">Link not working? <Link href="/forgot">Get a new one</Link></p></form>
}
