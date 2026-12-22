'use client';
import {useState} from 'react';
import TrackPicker from './track-picker';
export default function TrackForm({selected,next}){
 const [error,setError]=useState(''),[busy,setBusy]=useState(false);
 async function submit(event){event.preventDefault();setBusy(true);setError('');try{const response=await fetch('/api/track',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(event.currentTarget)))});const result=await response.json();if(!response.ok)throw new Error(result.error);window.location.assign(next);}catch(e){setError(e.message||'Could not connect. Try again.');setBusy(false);}}
 return <form onSubmit={submit} className="auth-form"><TrackPicker selected={selected}/>{error&&<p className="notice error" role="alert">{error}</p>}<button className="button solana full" disabled={busy}>{busy?'One moment…':'Continue'}</button></form>
}
