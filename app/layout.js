import './style.css';

export const metadata = {
  title: 'Ledger · Expense Dashboard',
  description: 'Track your daily expenses in Myanmar kyat.',
};

export default function Layout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
