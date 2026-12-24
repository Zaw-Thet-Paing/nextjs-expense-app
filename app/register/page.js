import AuthPage from '../../lib/auth-page';

export default async function Page({ searchParams }) {
  return <AuthPage creating error={(await searchParams).error} />;
}
