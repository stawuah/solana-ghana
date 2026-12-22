'use client';
import {useState} from 'react';
import Link from 'next/link';
import TrackPicker from './track-picker';
export default function AuthForm({signup=false,next='/portal',track}){
 const [error,setError]=useState(''),[busy,setBusy]=useState(false);
 async function submit(event){event.preventDefault();setBusy(true);setError('');try{const data=Object.fromEntries(new FormData(event.currentTarget));const response=await fetch(signup?'/api/signup':'/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const result=await response.json();if(!response.ok)throw new Error(result.error);window.location.assign(next);}catch(e){setError(e.message||'Could not connect. Try again.');setBusy(false);}}
 return <form onSubmit={submit} className="auth-form">{signup&&<TrackPicker selected={track}/>}{signup&&<label>Your name<input name="name" autoComplete="name" placeholder="How should we call you?" required maxLength={80}/></label>}<label>Email address<input name="email" type="email" autoComplete="email" placeholder="you@example.com" required maxLength={254}/></label><label>Password<input name="password" type="password" autoComplete={signup?'new-password':'current-password'} placeholder="At least 12 characters" minLength={12} maxLength={128} required/></label>{error&&<p className="notice error" role="alert">{error}</p>}<button className="button solana full" disabled={busy}>{busy?'One moment…':signup?'Create your account':'Sign in'}</button><p className="fine">{signup?'Already part of the community?':'New to Builder Cloud?'} <Link href={`${signup?'/login':'/signup'}?next=${encodeURIComponent(next)}`}>{signup?'Sign in':'Create an account'}</Link></p></form>
}
