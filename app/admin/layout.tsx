import Link from 'next/link';
import { requireAdmin } from '@/lib/session';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="wrap py-10">
      <nav aria-label="Admin" className="mb-8 flex gap-6 border-b border-line">
        {[['/admin', 'Overview'], ['/admin/codes', 'Promo codes'], ['/admin/people', 'People']].map(([href, label]) => (
          <Link key={href} href={href} className="inline-flex min-h-[44px] items-center font-bold hover:text-violet">{label}</Link>
        ))}
      </nav>
      {children}
    </div>
  );
}
