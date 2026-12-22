import {headers} from 'next/headers';
import {redirect} from 'next/navigation';
import {currentUser,origin} from './api';
import {findTrack} from './tracks';
export async function viewer(next='/portal',{needsTrack=true}={}){
  const user=await currentUser(new Request(origin(),{headers:await headers()}));
  if(!user)redirect('/login?next='+encodeURIComponent(next));
  if(needsTrack&&!findTrack(user.track))redirect('/track?next='+encodeURIComponent(next));
  return user;
}
