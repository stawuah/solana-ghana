import {Bot,Coins,FlaskConical,Layers,Smartphone} from 'lucide-react';
const ICONS={'stablecoin-sandbox':Coins,'agentic-payments':Bot,tokenization:Layers,'mobile-consumer':Smartphone,'core-research':FlaskConical};
export default function TrackIcon({id,size=20}){const Icon=ICONS[id];return <Icon size={size} aria-hidden="true"/>}
