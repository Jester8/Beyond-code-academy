/**
 * Photos are free under the Unsplash License and served from Unsplash, so nothing is stored here.
 * Credits are in README.md.
 */
export const unsplash = (id: string, w: number, h?: number) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop${h ? `&h=${h}&crop=faces,center` : ''}&w=${w}&q=80`;

export function Photo({ id, w, h, className = '', position, eager = false, sizes = '(min-width: 1024px) 40vw, 90vw' }: { id: string; w: number; h?: number; className?: string; position?: string; eager?: boolean; sizes?: string }) {
  return (
    <img src={unsplash(id, w, h)} srcSet={h ? undefined : `${unsplash(id, Math.round(w / 2))} ${Math.round(w / 2)}w, ${unsplash(id, w)} ${w}w`}
      sizes={h ? undefined : sizes} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async"
      className={`h-full w-full bg-white/5 object-cover ${className}`} style={position ? { objectPosition: position } : undefined} />
  );
}
