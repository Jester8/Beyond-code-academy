import { BarChart, Cloud, ClipboardCheck, Code, Cpu, Gamepad, Handshake, Megaphone, PenTool, Phone, Shield, Sparkles } from './icons';

const ICONS: Record<string, typeof Code> = {
  'Web and software': Code, 'Mobile apps': Phone, Data: BarChart, 'AI and machine learning': Sparkles, Design: PenTool,
  'Cloud and DevOps': Cloud, 'Cybersecurity and IT': Shield, 'Product and quality': ClipboardCheck, 'Games and 3D': Gamepad,
  'Hardware and Web3': Cpu, Marketing: Megaphone, Sales: Handshake,
};

/** The icon for a field of tech. */
export function FieldIcon({ field, className = 'h-5 w-5' }: { field: string; className?: string }) {
  const Icon = ICONS[field] ?? Code;
  return <Icon className={className} />;
}
