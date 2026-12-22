import AuthPage,{safeNext} from '../../components/auth-page';
export default async function Page({searchParams}){return <AuthPage signup next={safeNext((await searchParams).next)}/>}
