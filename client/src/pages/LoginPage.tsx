import { Binoculars, CheckCircle2 } from 'lucide-react';
import { ThemeToggle } from '../components/ThemeToggle';
export function LoginPage() {
  const apiRoot = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api').replace(/\/$/, '');
  return <main className="login-page"><ThemeToggle className="login-theme-toggle"/><section className="login-brand-panel"><div className="login-brand"><Binoculars/> MarketLens</div><div><p className="eyebrow">Analyst intelligence, clarified</p><h1>See the market through a sharper lens.</h1><p>Broker recommendations from trusted financial publishers, normalized and aggregated into one clean view.</p></div><ul><li><CheckCircle2/>Broker-level consensus</li><li><CheckCircle2/>Duplicate-free recommendations</li><li><CheckCircle2/>AI-powered news extraction</li></ul></section>
  <section className="login-form-panel"><div className="login-card"><span className="logo-large"><Binoculars/></span><h2>Welcome to MarketLens</h2><p>AI-powered analyst recommendation intelligence</p><a className="google-button" href={`${apiRoot}/auth/google`}><span className="google-g">G</span>Continue with Google</a><small>By continuing, you agree to use MarketLens for informational purposes only.</small></div></section></main>;
}
