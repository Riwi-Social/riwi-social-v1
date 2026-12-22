import { Github, Linkedin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Avatar, Badge, Skeleton } from '@/components/ui';
import {
  buildCoderProfilePath,
  CODERS_COPY,
  CODERS_MAX_VISIBLE_SKILLS,
} from '../constants/coders.constants';
import type { ExploreCoder } from '../types/coder.types';

interface CoderCardProps {
  coder: ExploreCoder;
}

const ICON_LINK_CLASSES =
  'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-subtle text-fg-secondary transition hover:border-riwi-primary/40 hover:bg-riwi-soft hover:text-riwi-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-riwi-primary';

/** Directory card with the coder's public technical summary. */
export function CoderCard({ coder }: CoderCardProps) {
  const bio = coder.bioEs?.trim() || coder.bioEn?.trim() || null;
  const visibleSkills = coder.skills.slice(0, CODERS_MAX_VISIBLE_SKILLS);
  const hiddenSkills = coder.skills.length - visibleSkills.length;
  const groupType = CODERS_COPY.groupType[coder.academicGroup.type];

  return (
    <article className="flex h-full flex-col rounded-2xl border border-subtle bg-surface p-5 text-fg shadow-xs transition hover:border-riwi-primary/30 hover:shadow-md sm:p-6">
      <header className="flex items-start gap-4">
        <Avatar src={coder.avatarUrl} name={coder.fullName} size="xl" />
        <div className="min-w-0 pt-1">
          <h3 className="truncate text-base font-bold tracking-tight text-fg">
            {coder.fullName}
          </h3>
          <p className="mt-1 truncate text-sm font-semibold text-riwi-primary">
            {coder.academicGroup.name}
          </p>
          <p className="mt-1 text-[11px] text-fg-muted">
            {groupType} · {coder.role === 'CODER' ? 'Coder' : coder.role}
          </p>
        </div>
      </header>

      <p
        className={`mt-5 line-clamp-3 text-sm leading-relaxed ${
          bio ? 'text-fg-secondary' : 'text-fg-muted italic'
        }`}
      >
        {bio ?? CODERS_COPY.noBio}
      </p>

      <ul className="mt-4 flex flex-wrap gap-2" aria-label="Skills">
        {visibleSkills.length === 0 ? (
          <li className="text-xs text-fg-muted">{CODERS_COPY.noSkills}</li>
        ) : (
          visibleSkills.map((skill) => (
            <li key={skill.id}>
              <Badge variant="primary" className="rounded-lg px-2.5 py-1">
                {skill.name}
              </Badge>
            </li>
          ))
        )}
        {hiddenSkills > 0 ? (
          <li>
            <Badge variant="default" className="rounded-lg px-2.5 py-1">
              {CODERS_COPY.moreSkills(hiddenSkills)}
            </Badge>
          </li>
        ) : null}
      </ul>

      <footer className="mt-auto flex items-center gap-2.5 border-t border-subtle pt-5">
        <Link
          to={buildCoderProfilePath(coder.id)}
          aria-label={CODERS_COPY.viewProfileOf(coder.fullName)}
          className="flex h-11 flex-1 items-center justify-center rounded-xl border border-subtle bg-surface text-sm font-semibold text-fg transition hover:border-riwi-primary hover:bg-riwi-primary hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-riwi-primary"
        >
          {CODERS_COPY.viewProfile}
        </Link>
        {coder.githubUrl ? (
          <a
            href={coder.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={CODERS_COPY.githubOf(coder.fullName)}
            title="GitHub"
            className={ICON_LINK_CLASSES}
          >
            <Github className="h-[18px] w-[18px]" aria-hidden="true" />
          </a>
        ) : null}
        {coder.linkedinUrl ? (
          <a
            href={coder.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={CODERS_COPY.linkedinOf(coder.fullName)}
            title="LinkedIn"
            className={ICON_LINK_CLASSES}
          >
            <Linkedin className="h-[18px] w-[18px]" aria-hidden="true" />
          </a>
        ) : null}
      </footer>
    </article>
  );
}

/** Loading placeholder with the same footprint as CoderCard. */
export function CoderCardSkeleton() {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-subtle bg-surface p-5 shadow-xs sm:p-6">
      <div className="flex items-start gap-4">
        <Skeleton className="h-16 w-16 shrink-0 rounded-full" />
        <div className="flex-1 space-y-2 pt-1">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3.5 w-1/2" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      </div>
      <div className="mt-5 space-y-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-5/6" />
      </div>
      <div className="mt-4 flex gap-2">
        <Skeleton className="h-6 w-16" />
        <Skeleton className="h-6 w-14" />
        <Skeleton className="h-6 w-20" />
      </div>
      <div className="mt-6 border-t border-subtle pt-5">
        <Skeleton className="h-11 w-full rounded-xl" />
      </div>
    </div>
  );
}
