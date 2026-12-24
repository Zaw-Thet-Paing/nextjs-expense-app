import { redirect } from 'next/navigation';
import { account, db } from '../lib/store';
import { addExpense, logout } from './actions';

const categories = ['Food', 'Transport', 'Shopping', 'Bills', 'Other'];
const money = amount => `${Number(amount).toLocaleString('en-US')} MMK`;

export default async function Dashboard({ searchParams }) {
  const user = await account();
  if (!user) redirect('/login');
  const { error } = await searchParams;
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Yangon', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const [{ rows: recent }, { rows: breakdown }] = await Promise.all([
    db().query("SELECT id, title, amount, category, to_char(spent_on, 'YYYY-MM-DD') AS date FROM expenses WHERE user_id = $1 ORDER BY spent_on DESC, id DESC LIMIT 30", [user.id]),
    db().query("SELECT category, sum(amount) AS total, count(*) AS count FROM expenses WHERE user_id = $1 AND spent_on >= date_trunc('month', $2::date) AND spent_on < date_trunc('month', $2::date) + interval '1 month' GROUP BY category ORDER BY total DESC", [user.id, today]),
  ]);
  const total = breakdown.reduce((sum, row) => sum + Number(row.total), 0);
  const count = breakdown.reduce((sum, row) => sum + Number(row.count), 0);
  const environment = process.env.APP_ENV_LABEL;
  return <main className="dashboard">
    <header><div className="brand"><span>◈</span> Ledger {environment && <small className="tag">{environment}</small>}</div>
      <form action={logout}><span className="email">{user.email}</span><button className="secondary">Sign out</button></form>
    </header>
    <section className="intro"><h1>Expense Dashboard</h1><p>See where your money goes and track what you spend.</p></section>
    <section className="stats">
      <article><span>Spent this month</span><strong>{money(total)}</strong></article>
      <article><span>Expenses this month</span><strong>{count}</strong></article>
      <article><span>Top category this month</span><strong>{breakdown[0]?.category ?? '—'}</strong></article>
    </section>
    <div className="grid">
      <section className="panel"><h2>Add expense</h2>
        {error && <p className="error" role="alert">Check the details and try again.</p>}
        <form action={addExpense}>
          <label>Expense name<input name="title" placeholder="e.g. Lunch" maxLength={100} required /></label>
          <label>Amount (MMK)<input name="amount" type="number" min="1" max="999999999" step="1" placeholder="0" required /></label>
          <div className="fields">
            <label>Category<select name="category">{categories.map(item => <option key={item}>{item}</option>)}</select></label>
            <label>Date<input name="date" type="date" defaultValue={today} required /></label>
          </div>
          <button>Add expense</button>
        </form>
      </section>
      <section className="panel"><h2>Spending by category</h2><p>This month</p>
        {breakdown.length ? breakdown.map(row => <div className="bar-row" key={row.category}>
          <div><span>{row.category}</span><strong>{money(row.total)}</strong></div>
          <progress value={Number(row.total)} max={total} aria-label={row.category} />
        </div>) : <p className="empty">Your monthly breakdown will appear here.</p>}
      </section>
    </div>
    <section className="panel history"><h2>Recent expenses</h2>
      {recent.length ? <div className="table"><table><thead><tr><th>Expense</th><th>Category</th><th>Date</th><th>Amount</th></tr></thead>
      <tbody>{recent.map(row => <tr key={row.id}><td>{row.title}</td><td><span className="tag">{row.category}</span></td><td>{row.date}</td><td>{money(row.amount)}</td></tr>)}</tbody></table></div>
      : <p className="empty">Add your first expense to start tracking.</p>}
    </section>
  </main>;
}
