import {TRACKS} from '../lib/tracks';
import TrackIcon from './track-icon';
export default function TrackPicker({selected}){return <fieldset className="tracks"><legend>Choose your track</legend>{TRACKS.map(track=><label key={track.id} className="track"><input type="radio" name="track" value={track.id} defaultChecked={track.id===selected} required/><span><b>{track.name}</b><small>{track.summary}</small></span><i><TrackIcon id={track.id}/></i></label>)}</fieldset>}
