import { Phone } from 'lucide-react';

interface CallButtonProps {
  phone: string;
  title: string;
  className?: string;
  fullWidth?: boolean;
}

export default function CallButton({ phone, title, className = '', fullWidth = false }: CallButtonProps) {
  return (
    <a
      href={`tel:+${phone}`}
      className={`
        inline-flex items-center justify-center gap-2
        bg-emerald-500 hover:bg-emerald-600 text-white
        font-medium rounded-xl transition-all duration-200
        shadow-sm hover:shadow-md active:scale-[0.98]
        px-6 py-3
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
    >
      <Phone size={20} />
      <span>{title}</span>
    </a>
  );
}
