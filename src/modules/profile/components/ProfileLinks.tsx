import { Github, Linkedin } from 'lucide-react';

import { Card } from '@/components/ui';
import { useProfileLangStore } from '@/store/profile-lang.store';

interface ProfileLinksProps {
  githubUrl: string | null;
  linkedinUrl: string | null;
}

const stripProtocol = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

/**
 * Displays the user's professional social links.
 */
export function ProfileLinks({ githubUrl, linkedinUrl }: ProfileLinksProps) {
  const lang = useProfileLangStore((state) => state.lang);

  const links = [
    { label: 'GitHub', url: githubUrl, icon: Github },
    { label: 'LinkedIn', url: linkedinUrl, icon: Linkedin },
  ].filter((link) => link.url);

  return (
    <Card padding="lg" className="px-5">
      <section className="space-y-5">
        <h2 className="text-sm font-bold text-fg">
          {lang === 'en' ? 'Links' : 'Enlaces'}
        </h2>

        {links.length === 0 ? (
          <p className="text-xs text-fg-muted">
            {lang === 'en' ? 'No professional links available.' : 'Sin enlaces profesionales.'}
          </p>
        ) : (
          <ul className="space-y-4">
            {links.map(({ label, url, icon: Icon }) => (
              <li key={label}>
                <a
                  href={url!}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex items-center gap-3 text-xs font-medium text-fg-secondary transition hover:text-riwi-primary"
                >
                  <Icon className="h-4 w-4 shrink-0 text-fg-muted" aria-hidden="true" />
                  <span className="truncate">{stripProtocol(url!)}</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Card>
  );
}
