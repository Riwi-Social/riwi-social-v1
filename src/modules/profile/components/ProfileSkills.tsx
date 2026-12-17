import { Code2 } from 'lucide-react';

import { Badge, Card } from '@/components/ui';
import { useProfileLangStore } from '@/store/profile-lang.store';

import type { ProfileSkill } from '../types/profile.types';

interface ProfileSkillsProps {
  skills: ProfileSkill[];
}

/**
 * Displays the technical skills associated with the user's profile.
 */
export function ProfileSkills({ skills }: ProfileSkillsProps) {
  const lang = useProfileLangStore((state) => state.lang);

  return (
    <Card padding="lg" className="px-6">
      <section className="space-y-4">
        <h2 className="flex items-center gap-2.5 text-sm font-bold text-fg">
          <Code2 className="h-4 w-4 text-riwi-primary" aria-hidden="true" />
          {lang === 'en' ? 'Technologies & skills' : 'Tecnologías y habilidades'}
        </h2>

        {skills.length === 0 ? (
          <p className="text-xs text-fg-muted">
            {lang === 'en' ? 'No skills available.' : 'Sin habilidades registradas.'}
          </p>
        ) : (
          <div className="flex flex-wrap gap-2.5">
            {skills.map((skill) => (
              <Badge
                key={skill.id}
                variant="primary"
                shape="soft"
                className="px-3.5 py-2 text-[11px]"
              >
                {skill.name}
              </Badge>
            ))}
          </div>
        )}
      </section>
    </Card>
  );
}
