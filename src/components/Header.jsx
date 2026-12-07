import { Landmark, Sparkles } from 'lucide-react';

export default function Header() {
  return (
    <header className="header">
      <span className="header__icon" aria-hidden="true">
        <Landmark size={30} color="#fff" />
      </span>
      <div className="header__text">
        <h1 className="header__title">Smart Loan Calculator</h1>
        <p className="header__subtitle">Plan smarter. Borrow better. Live stress-free.</p>
      </div>
      <span className="header__badge">
        <span className="header__badge-dot" aria-hidden="true" />
        <Sparkles size={13} aria-hidden="true" />
        Smart EMI Insights
      </span>
    </header>
  );
}
