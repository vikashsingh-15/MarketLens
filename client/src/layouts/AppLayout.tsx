import { BarChart3, Binoculars, BrainCircuit, CalendarDays, Flame, LayoutDashboard, LogOut, Menu, Newspaper, ScanSearch, Search, Star, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { ThemeToggle } from '../components/ThemeToggle';
import { useAuth } from '../context/AuthContext';

const nav = [
  ['/dashboard', 'Dashboard', LayoutDashboard], ['/news', 'News', Newspaper], ['/hot-stocks', 'Hot Stocks', Flame], ['/stocks', 'Stocks', Search],
  ['/recommendations', 'Recommendations', BarChart3], ['/watchlist', 'Watchlist', Star],
  ['/calendar', 'Calendar', CalendarDays],
  ['/strategy-screens', 'Strategy Screens', ScanSearch],
  ['/ai-signals', 'AI & Quant Signals', BrainCircuit],
] as const;
export function AppLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth(); const navigate = useNavigate(); const [open, setOpen] = useState(false);
  const signOut = async () => { await logout(); navigate('/login'); };
  return <div className="app-shell">
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <div className="brand"><span className="brand-mark"><Binoculars size={21}/></span><span>MarketLens</span><button className="mobile-close" onClick={() => setOpen(false)} aria-label="Close menu"><X/></button></div>
      <nav>{nav.map(([to, label, Icon]) => <NavLink key={to} to={to} onClick={() => setOpen(false)} className={({ isActive }) => isActive ? 'active' : ''}><Icon size={18}/>{label}</NavLink>)}</nav>
      <ThemeToggle label className="sidebar-theme-toggle"/>
      <div className="user-panel">{user?.avatar ? <img src={user.avatar} alt=""/> : <span className="avatar-fallback">{user?.name?.[0]}</span>}<div><strong>{user?.name}</strong><small>{user?.email}</small></div><button onClick={signOut} title="Log out"><LogOut size={17}/></button></div>
    </aside>
    {open && <button className="backdrop" onClick={() => setOpen(false)} aria-label="Close menu"/>}
    <main><header className="mobile-header"><button onClick={() => setOpen(true)} aria-label="Open menu"><Menu/></button><strong>MarketLens</strong><ThemeToggle className="mobile-theme-toggle"/></header><div className="content">{children}</div>
    <footer>MarketLens aggregates publicly reported analyst and broker recommendations for informational purposes only. It does not provide personalized investment advice. Always verify information with the original source before making investment decisions.</footer></main>
  </div>;
}
