import AuthPage,{safeNext} from '../../components/auth-page';
export default async function Page({searchParams}){return <AuthPage next={safeNext((await searchParams).next)}/>}
