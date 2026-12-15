import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="wrap py-24">
      <h1 className="text-4xl font-extrabold">We could not find that page</h1>
      <p className="mt-3 text-muted">The link may be old, or the lesson may have moved.</p>
      <Link href="/" className="btn mt-8">Go to the Academy home page</Link>
    </div>
  );
}
