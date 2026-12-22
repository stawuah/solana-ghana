import {AuthLayout} from '../../components/auth-page';
import {ForgotForm} from '../../components/reset-forms';
import {mailReady} from '../../lib/mail';
export const dynamic='force-dynamic';
export default function Page(){const ready=mailReady();return <AuthLayout title="Forgot your password?" intro={ready?'Enter your email and we’ll send you a link to choose a new one.':'We’ll help you get back in.'}><ForgotForm ready={ready}/></AuthLayout>}
