import type { LucideIcon } from 'lucide-react';
export function StatCard({ label, value, icon: Icon, tone = 'blue' }: { label: string; value: string | number; icon: LucideIcon; tone?: string }) {
  return <div className="stat-card"><div><p>{label}</p><strong>{value}</strong></div><span className={`stat-icon ${tone}`}><Icon size={20}/></span></div>;
}
