import Link from 'next/link';
import { AccountNav } from './account-nav';
import { AcademyLogo } from './logo';

export function Header() {
  const item = 'inline-flex min-h-[44px] items-center whitespace-nowrap font-bold hover:text-violet';
  return (
    <header className="border-b border-line bg-white">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-3">
        <Link href="/" aria-label="Beyond Code Academy, home" className="flex items-center">
          <AcademyLogo />
        </Link>
        <nav aria-label="Main" className="flex items-center gap-5 text-[15px]">
          <Link href="/courses" className={item}>Courses</Link>
          <Link href="/live" className={item}>Live classes</Link>
          <AccountNav item={item} />
        </nav>
      </div>
    </header>
  );
}
