import {Bot,Coins,Server,Smartphone} from 'lucide-react';
const ICONS={validators:Server,'stablecoin-sandbox':Coins,'agentic-payments':Bot,'mobile-consumer':Smartphone};
export default function TrackIcon({id,size=20}){const Icon=ICONS[id];return <Icon size={size} aria-hidden="true"/>}
