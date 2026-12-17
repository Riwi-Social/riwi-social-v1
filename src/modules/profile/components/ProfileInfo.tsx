import { Mail, MapPin } from 'lucide-react';

import { Card } from '@/components/ui';
import { useProfileLangStore } from '@/store/profile-lang.store';

interface ProfileInfoProps {
  email?: string | null;
  location?: string | null;
}

/**
 * Contact information card (email and location).
 */
export function ProfileInfo({ email, location }: ProfileInfoProps) {
  const lang = useProfileLangStore((state) => state.lang);
  const en = lang === 'en';

  const rows = [
    { key: 'email', icon: Mail, label: en ? 'Email' : 'Correo', value: email },
    { key: 'location', icon: MapPin, label: en ? 'Location' : 'Ubicación', value: location },
  ].filter((row) => row.value);

  return (
    <Card padding="lg" className="px-5">
      <section className="space-y-5">
        <h2 className="text-sm font-bold text-fg">
          {en ? 'Information' : 'Información'}
        </h2>

        <ul className="space-y-4">
          {rows.map(({ key, icon: Icon, label, value }) => (
            <li key={key} className="flex items-center gap-3">
              <Icon className="h-4 w-4 shrink-0 text-fg-muted" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-[10px] text-fg-muted">{label}</p>
                <p className="truncate text-xs font-semibold text-fg">{value}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </Card>
  );
}
