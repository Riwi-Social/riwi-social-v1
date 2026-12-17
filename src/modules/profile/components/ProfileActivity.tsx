import { Card } from '@/components/ui';
import { useProfileLangStore } from '@/store/profile-lang.store';

import type { ProfileActivity as ProfileActivityItem } from '../types/profile.types';

interface ProfileActivityProps {
  items: ProfileActivityItem[];
}

/**
 * Timeline of the user's recent activity.
 */
export function ProfileActivity({ items }: ProfileActivityProps) {
  const lang = useProfileLangStore((state) => state.lang);
  const en = lang === 'en';

  return (
    <Card padding="lg" className="px-6">
      <section className="space-y-5">
        <h2 className="text-sm font-bold text-fg">
          {en ? 'Recent activity' : 'Actividad reciente'}
        </h2>

        {items.length === 0 ? (
          <p className="text-xs text-fg-muted">
            {en ? 'No recent activity.' : 'Sin actividad reciente.'}
          </p>
        ) : (
          <ul className="space-y-5">
            {items.map((item) => (
              <li key={item.id} className="flex items-start gap-3.5">
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-riwi-primary"
                />
                <div>
                  <p className="text-xs font-semibold text-fg">{item.text}</p>
                  <p className="mt-1 text-[10px] text-fg-muted">
                    {en ? item.time_en : item.time_es}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Card>
  );
}
