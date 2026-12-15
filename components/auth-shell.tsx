/**
 * Sign-in and sign-up: the form on one side, a photo on the other (from a laptop up).
 * Photos are free under the Unsplash License and served from Unsplash, so nothing is stored here.
 */
export const PHOTOS = {
  // Francis Odeyemi, https://unsplash.com/photos/5WOySQOZ2t4
  signUp: { id: 'photo-1645620766046-b129a9c5f658', position: '40% 70%' },
  // Surface, https://unsplash.com/photos/8HPLpr3hebU
  signIn: { id: 'photo-1612832164313-ac0d7e07b5ce', position: '50% 30%' },
} as const;

const src = (id: string, w: number) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

export function AuthShell({ photo, children }: { photo: keyof typeof PHOTOS; children: React.ReactNode }) {
  const { id, position } = PHOTOS[photo];
  return (
    <div data-auth className="grid lg:min-h-[calc(100vh-65px)] lg:grid-cols-2">
      <div className="flex items-center justify-center px-5 py-10 sm:px-8 lg:py-14">
        <div className="w-full max-w-[420px]">{children}</div>
      </div>
      <div className="hidden p-3 lg:block"><div className="sticky top-3 h-[calc(100vh-24px)] max-h-[1000px]">
        <img
          src={src(id, 1200)} srcSet={[800, 1200, 1800].map((w) => `${src(id, w)} ${w}w`).join(', ')} sizes="50vw"
          alt="" className="h-full w-full rounded-2xl bg-line object-cover" style={{ objectPosition: position }}
        />
      </div></div>
    </div>
  );
}
