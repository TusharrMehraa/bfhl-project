import { User, Mail, Hash } from 'lucide-react';

const FIELDS = [
  { key: 'user_id', label: 'User ID', icon: User },
  { key: 'email_id', label: 'Email', icon: Mail },
  { key: 'college_roll_number', label: 'Roll Number', icon: Hash },
];

export default function IdentityCards({ data }) {
  if (!data) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {FIELDS.map(({ key, label, icon: Icon }) => (
        <div
          key={key}
          className="rounded-lg border border-ink-600 bg-ink-800/60 p-4 flex items-start gap-3"
        >
          <div className="mt-0.5 rounded-md bg-signal/10 p-1.5 text-signal">
            <Icon size={16} strokeWidth={2.25} />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-wider text-zinc-500 font-display">
              {label}
            </p>
            <p className="text-sm text-zinc-100 font-display break-all">{data[key]}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
