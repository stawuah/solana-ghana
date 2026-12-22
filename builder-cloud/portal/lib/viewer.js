import {headers} from 'next/headers';
import {redirect} from 'next/navigation';
import {currentUser,origin} from './api';
export async function viewer(next='/portal'){const user=currentUser(new Request(origin(),{headers:await headers()}));if(!user)redirect('/login?next='+encodeURIComponent(next));return user;}
