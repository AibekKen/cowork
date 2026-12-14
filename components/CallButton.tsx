'use client';

import { Phone } from 'lucide-react';
import { reachContactGoal } from '@/utils/analytics';

interface CallButtonProps {
  phone: string;
  title: string;
  className?: string;
  fullWidth?: boolean;
  coworkingName: string;
}

export default function CallButton({ phone, title, className = '', fullWidth = false, coworkingName }: CallButtonProps) {
  return (
    <a
      href={`tel:+${phone}`}
      onClick={() => reachContactGoal('call_click', coworkingName)}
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
