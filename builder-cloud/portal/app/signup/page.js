import AuthPage,{safeNext} from '../../components/auth-page';
export default async function Page({searchParams}){const params=await searchParams;return <AuthPage signup track={params.track} next={safeNext(params.next)}/>}
