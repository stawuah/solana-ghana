import Brand from '../../components/brand';
import TrackForm from '../../components/track-form';
import {safeNext} from '../../components/auth-page';
import {viewer} from '../../lib/viewer';
export const dynamic='force-dynamic';
export default async function Track({searchParams}){const next=safeNext((await searchParams).next);const user=await viewer(next,{needsTrack:false});return <><header className="landing-header"><Brand/></header><main className="connect-page"><h1>Pick your<br/><em>track.</em></h1><p className="lede">This is where your learning starts. You can change it at any time.</p><div className="connect-card"><TrackForm selected={user.track} next={next}/></div></main></>}
