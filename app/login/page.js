import AuthPage from '../../lib/auth-page';

export default async function Page({ searchParams }) {
  return <AuthPage error={(await searchParams).error} />;
}
