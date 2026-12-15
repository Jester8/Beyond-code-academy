import Link from 'next/link';
import { signOut } from '@/app/actions';
import { currentUser } from '@/lib/session';
import { AcademyLogo } from './logo';

export async function Header() {
  const user = await currentUser();
  const item = 'inline-flex min-h-[44px] items-center whitespace-nowrap font-bold hover:text-violet';
  return (
    <header className="border-b border-line bg-white">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-3">
        <Link href={user ? '/dashboard' : '/'} aria-label="Beyond Code Academy, home" className="flex items-center">
          <AcademyLogo />
        </Link>
        <nav aria-label="Main" className="flex items-center gap-5 text-[15px]">
          <Link href="/courses" className={item}>Courses</Link>
          <Link href="/live" className={item}>Live classes</Link>
          {user ? (
            <>
              {user.role === 'admin' ? <Link href="/admin" className={item}>Admin</Link> : <Link href="/dashboard" className={item}>My learning</Link>}
              <form action={signOut}><button className={`${item} text-muted`}>Sign out</button></form>
            </>
          ) : (
            <>
              <Link href="/sign-in" className={item}>Sign in</Link>
              <Link href="/sign-up" className="btn hidden min-h-[44px] px-4 sm:inline-flex">Create account</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
