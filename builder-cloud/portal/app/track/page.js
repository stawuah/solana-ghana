import Shell from '../../components/shell';
import TrackForm from '../../components/track-form';
import {safeNext} from '../../components/auth-page';
import {viewer} from '../../lib/viewer';
import {WEBSITE,findTrack} from '../../lib/tracks';
export const dynamic='force-dynamic';
export default async function Track({searchParams}){const next=safeNext((await searchParams).next);const user=await viewer(next,{needsTrack:false});return <Shell name={user.name} track={findTrack(user.track)} active="track"><div className="narrow"><h1>Pick your track.</h1><p>Each track follows one of our four teams and sets your learning path. You can change it at any time.</p><TrackForm selected={user.track} next={next}/><p className="fine">Choosing a track doesn’t place you on the team. <a href={`${WEBSITE}/security#apply`} target="_blank" rel="noreferrer">Apply to join a team</a></p></div></Shell>}
