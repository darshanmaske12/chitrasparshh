import { Info } from 'lucide-react';

export function SampleDataNotice({ label = 'Preview Mode', message, dark = false, className = '' }) {
  return (
    <div
      role="status"
      className={`flex items-start gap-3 rounded-2xl border px-4 py-3 text-xs leading-relaxed ${
        dark
          ? 'border-gold/30 bg-gold/10 text-gold-pale'
          : 'border-gold/35 bg-ivory-warm text-charcoal'
      } ${className}`}
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
      <p>
        <strong className="font-semibold">{label}:</strong> {message}
      </p>
    </div>
  );
}
