import AuthPage from '@/components/AuthPage';

export const metadata = {
  title: 'Create your profile — PARICHAYA',
  description: 'Create a local Parichaya profile for resume audits, mock interviews and roadmaps.',
};

export default function SignUpPage() {
  return <AuthPage mode="sign-up" />;
}
