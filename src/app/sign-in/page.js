import AuthPage from '@/components/AuthPage';

export const metadata = {
  title: 'Sign in — PARICHAYA',
  description: 'Sign in to your local Parichaya career workspace.',
};

export default function SignInPage() {
  return <AuthPage mode="sign-in" />;
}
