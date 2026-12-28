import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Award,
  Building2,
  CalendarClock,
  CheckCircle2,
  Download,
  ExternalLink,
  FolderGit2,
  Github,
  Linkedin,
  Lock,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  Skeleton,
} from '@/components/ui';
import { useProfileLangStore, type ProfileLang } from '@/store/profile-lang.store';
import { useUiStore } from '@/store/ui.store';
import {
  useShowcaseQuery,
  useShowcaseSelectionsMutation,
} from '../hooks/useShowcase';
import { downloadShowcaseCv } from '../services/showcase.service';
import type { ShowcaseCandidate } from '../types/showcase.types';

const COPY: Record<
  ProfileLang,
  {
    badgeLabel: string;
    subtitle: string;
    expiresPrefix: string;
    candidatesCount: (count: number) => string;
    selectedCount: (count: number) => string;
    saveSelections: string;
    savingSelections: string;
    savedToast: string;
    saveErrorToast: string;
    invalidTitle: string;
    invalidDescription: string;
    retry: string;
    emptyTitle: string;
    emptyDescription: string;
    noBio: string;
    skillsLabel: string;
    badgesLabel: string;
    projectsLabel: string;
    downloadCv: string;
    downloadingCv: string;
    selectForInterview: string;
    selectedForInterview: string;
    repoLink: string;
    deployLink: string;
    cvFallbackHint: string;
  }
> = {
  es: {
    badgeLabel: 'Shortlist Corporativa',
    subtitle:
      'Explora los perfiles verificados, descarga su hoja de vida en PDF y marca a los candidatos que deseas entrevistar.',
    expiresPrefix: 'Enlace vigente hasta',
    candidatesCount: (count) =>
      `${count} ${count === 1 ? 'talento disponible' : 'talentos disponibles'}`,
    selectedCount: (count) =>
      `${count} ${count === 1 ? 'seleccionado' : 'seleccionados'} para entrevista`,
    saveSelections: 'Confirmar selección de entrevista',
    savingSelections: 'Guardando selección...',
    savedToast:
      'Selección enviada correctamente. Nuestro equipo de Empleabilidad ya fue notificado.',
    saveErrorToast:
      'No pudimos registrar la selección. Verifica que el enlace siga vigente.',
    invalidTitle: 'Enlace corporativo inválido o expirado',
    invalidDescription:
      'Esta shortlist fue revocada, superó su fecha límite o el enlace es incorrecto. Solicita un nuevo enlace al equipo de Empleabilidad de Riwi.',
    retry: 'Intentar de nuevo',
    emptyTitle: 'Esta shortlist aún no tiene candidatos asociados',
    emptyDescription:
      'Comunícate con el equipo de Empleabilidad de Riwi para confirmar los perfiles de esta lista.',
    noBio: 'Perfil técnico verificado en Riwi Social.',
    skillsLabel: 'Skills técnicas',
    badgesLabel: 'Insignias acreditadas',
    projectsLabel: 'Proyectos completados',
    downloadCv: 'Descargar CV (PDF)',
    downloadingCv: 'Generando PDF...',
    selectForInterview: 'Seleccionar para entrevista',
    selectedForInterview: 'Seleccionado para entrevista',
    repoLink: 'Repositorio',
    deployLink: 'Despliegue',
    cvFallbackHint: 'CV exportado en Español',
  },
  en: {
    badgeLabel: 'Corporate Shortlist',
    subtitle:
      'Review verified talent profiles, download bilingual PDF resumes, and flag candidates you want to interview.',
    expiresPrefix: 'Link valid until',
    candidatesCount: (count) =>
      `${count} ${count === 1 ? 'verified candidate' : 'verified candidates'}`,
    selectedCount: (count) =>
      `${count} selected for interview`,
    saveSelections: 'Confirm interview selection',
    savingSelections: 'Saving selection...',
    savedToast:
      'Interview selection saved. The Riwi Employability team has been notified.',
    saveErrorToast:
      'Could not save your selection. Please verify that this showcase link is still active.',
    invalidTitle: 'Invalid or expired showcase link',
    invalidDescription:
      'This shortlist has expired, was revoked, or the URL is incorrect. Please request an updated link from the Riwi Employability team.',
    retry: 'Try again',
    emptyTitle: 'No candidates assigned to this shortlist yet',
    emptyDescription:
      'Reach out to the Riwi Employability team to verify the profiles included in this list.',
    noBio: 'Verified technical talent profile at Riwi Social.',
    skillsLabel: 'Technical skills',
    badgesLabel: 'Verified badges',
    projectsLabel: 'Completed projects',
    downloadCv: 'Download CV (PDF)',
    downloadingCv: 'Generating PDF...',
    selectForInterview: 'Select for interview',
    selectedForInterview: 'Selected for interview',
    repoLink: 'Repository',
    deployLink: 'Live deploy',
    cvFallbackHint: 'CV exported in English',
  },
};

function isHttpUrl(url: string | null): url is string {
  return Boolean(url && /^https?:\/\//i.test(url));
}

function getCandidateBio(candidate: ShowcaseCandidate, lang: ProfileLang): string | null {
  if (lang === 'en') {
    return candidate.bioEn?.trim() || candidate.bioEs?.trim() || null;
  }
  return candidate.bioEs?.trim() || candidate.bioEn?.trim() || null;
}

export function ShowcasePage() {
  const { token = '' } = useParams<{ token: string }>();
  const lang = useProfileLangStore((s) => s.lang);
  const showToast = useUiStore((s) => s.showToast);
  const copy = COPY[lang];

  const { data, isLoading, isError, refetch } = useShowcaseQuery(token);
  const saveSelections = useShowcaseSelectionsMutation(token);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const serverSelectedIds = useMemo(
    () =>
      (data?.candidates ?? [])
        .filter((candidate) => candidate.selectedForInterview)
        .map((candidate) => candidate.id),
    [data],
  );

  useEffect(() => {
    setSelectedIds(serverSelectedIds);
  }, [serverSelectedIds]);

  const hasUnsavedChanges = useMemo(() => {
    if (selectedIds.length !== serverSelectedIds.length) return true;
    const serverSet = new Set(serverSelectedIds);
    return selectedIds.some((id) => !serverSet.has(id));
  }, [selectedIds, serverSelectedIds]);

  const toggleCandidate = (candidateId: string) => {
    setSelectedIds((prev) =>
      prev.includes(candidateId)
        ? prev.filter((id) => id !== candidateId)
        : [...prev, candidateId],
    );
  };

  const handleSaveSelections = async () => {
    try {
      await saveSelections.mutateAsync(selectedIds);
      showToast(copy.savedToast, 'success');
    } catch {
      showToast(copy.saveErrorToast, 'error');
    }
  };

  const handleDownloadCv = async (candidate: ShowcaseCandidate) => {
    setDownloadingId(candidate.id);
    try {
      await downloadShowcaseCv(candidate.id, token, lang, candidate.fullName);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : copy.saveErrorToast;
      showToast(message, 'error');
    } finally {
      setDownloadingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-36 w-full" />
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <Skeleton className="h-80 w-full" />
          <Skeleton className="h-80 w-full" />
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <Card padding="lg" className="mx-auto max-w-xl text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-status-danger-soft text-status-danger">
          <Lock className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-fg">{copy.invalidTitle}</h1>
        <p className="mt-2 text-sm leading-relaxed text-fg-secondary">
          {copy.invalidDescription}
        </p>
        <div className="mt-6 flex justify-center">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              void refetch();
            }}
          >
            {copy.retry}
          </Button>
        </div>
      </Card>
    );
  }

  const formattedExpiry = new Date(data.expiresAt).toLocaleDateString(
    lang === 'en' ? 'en-US' : 'es-CO',
    {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    },
  );

  return (
    <div className="space-y-6">
      <Card padding="lg">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary" className="gap-1">
                <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.badgeLabel}</span>
              </Badge>
              <Badge variant="default" className="gap-1">
                <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {copy.expiresPrefix} {formattedExpiry}
                </span>
              </Badge>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-fg sm:text-3xl">
              {data.companyName}
            </h1>
            <p className="max-w-2xl text-sm text-fg-secondary">
              {copy.subtitle}
            </p>
          </div>

          <div className="flex flex-col items-stretch gap-2.5 rounded-2xl border border-subtle bg-muted/40 p-4 sm:min-w-72">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold text-fg-secondary">
              <span>{copy.candidatesCount(data.candidates.length)}</span>
              <span className="text-riwi-primary">
                {copy.selectedCount(selectedIds.length)}
              </span>
            </div>

            <Button
              type="button"
              variant="primary"
              size="md"
              disabled={
                data.candidates.length === 0 ||
                !hasUnsavedChanges ||
                saveSelections.isPending
              }
              isLoading={saveSelections.isPending}
              leftIcon={<UserCheck className="h-4 w-4" aria-hidden="true" />}
              onClick={() => {
                void handleSaveSelections();
              }}
            >
              {saveSelections.isPending
                ? copy.savingSelections
                : copy.saveSelections}
            </Button>
          </div>
        </div>
      </Card>

      {data.candidates.length === 0 ? (
        <EmptyState
          icon={<Sparkles className="h-5 w-5" aria-hidden="true" />}
          title={copy.emptyTitle}
          description={copy.emptyDescription}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {data.candidates.map((candidate) => {
            const isSelected = selectedIds.includes(candidate.id);
            const bio = getCandidateBio(candidate, lang) ?? copy.noBio;

            return (
              <Card
                key={candidate.id}
                padding="lg"
                className={`flex flex-col justify-between gap-5 transition ${
                  isSelected ? 'border-riwi-primary ring-2 ring-riwi-primary/20' : ''
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3.5">
                      <Avatar
                        src={candidate.avatarUrl}
                        name={candidate.fullName}
                        size="lg"
                      />
                      <div className="min-w-0">
                        <h2 className="truncate text-lg font-bold text-fg">
                          {candidate.fullName}
                        </h2>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <Badge variant="primary">{candidate.role}</Badge>
                          {candidate.academicGroupName ? (
                            <Badge variant="default">
                              {candidate.academicGroupName}
                            </Badge>
                          ) : null}
                          {candidate.cohortName ? (
                            <span className="text-xs text-fg-muted">
                              {candidate.cohortName}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      {isHttpUrl(candidate.githubUrl) ? (
                        <a
                          href={candidate.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={
                            lang === 'en'
                              ? `${candidate.fullName}'s GitHub`
                              : `GitHub de ${candidate.fullName}`
                          }
                          className="rounded-xl border border-subtle p-2 text-fg-secondary transition hover:bg-muted hover:text-fg"
                        >
                          <Github className="h-4 w-4" aria-hidden="true" />
                        </a>
                      ) : null}
                      {isHttpUrl(candidate.linkedinUrl) ? (
                        <a
                          href={candidate.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={
                            lang === 'en'
                              ? `${candidate.fullName}'s LinkedIn`
                              : `LinkedIn de ${candidate.fullName}`
                          }
                          className="rounded-xl border border-subtle p-2 text-fg-secondary transition hover:bg-muted hover:text-fg"
                        >
                          <Linkedin className="h-4 w-4" aria-hidden="true" />
                        </a>
                      ) : null}
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed text-fg-secondary">
                    {bio}
                  </p>

                  {candidate.skills.length > 0 ? (
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold tracking-wide text-fg-muted uppercase">
                        {copy.skillsLabel}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {candidate.skills.map((skill) => (
                          <Badge key={skill} variant="default">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {candidate.badges.length > 0 ? (
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold tracking-wide text-fg-muted uppercase">
                        {copy.badgesLabel}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {candidate.badges.map((badge) => (
                          <Badge
                            key={badge.name}
                            variant="success"
                            className="gap-1"
                            title={badge.description}
                          >
                            <Award className="h-3 w-3" aria-hidden="true" />
                            <span>{badge.name}</span>
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {candidate.projects.length > 0 ? (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold tracking-wide text-fg-muted uppercase">
                        {copy.projectsLabel}
                      </p>
                      <ul className="space-y-2">
                        {candidate.projects.slice(0, 3).map((project) => (
                          <li
                            key={project.id}
                            className="rounded-xl border border-subtle bg-muted/35 p-3"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-fg">
                                <FolderGit2
                                  className="h-3.5 w-3.5 text-riwi-primary"
                                  aria-hidden="true"
                                />
                                <span>{project.title}</span>
                              </span>
                              <Badge variant="default">
                                {project.projectRole}
                              </Badge>
                            </div>
                            <p className="mt-1 line-clamp-2 text-xs text-fg-secondary">
                              {project.description}
                            </p>
                            <div className="mt-2 flex flex-wrap gap-3 text-xs font-semibold text-riwi-primary">
                              {isHttpUrl(project.githubRepoUrl) ? (
                                <a
                                  href={project.githubRepoUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 hover:underline"
                                >
                                  <span>{copy.repoLink}</span>
                                  <ExternalLink
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                  />
                                </a>
                              ) : null}
                              {isHttpUrl(project.deployUrl) ? (
                                <a
                                  href={project.deployUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 hover:underline"
                                >
                                  <span>{copy.deployLink}</span>
                                  <ExternalLink
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                  />
                                </a>
                              ) : null}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>

                <div className="flex flex-col gap-2 border-t border-subtle pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    title={copy.cvFallbackHint}
                    disabled={downloadingId === candidate.id}
                    isLoading={downloadingId === candidate.id}
                    leftIcon={<Download className="h-4 w-4" aria-hidden="true" />}
                    onClick={() => {
                      void handleDownloadCv(candidate);
                    }}
                  >
                    {downloadingId === candidate.id
                      ? copy.downloadingCv
                      : copy.downloadCv}
                  </Button>

                  <Button
                    type="button"
                    variant={isSelected ? 'primary' : 'outline'}
                    size="sm"
                    aria-pressed={isSelected}
                    leftIcon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
                    onClick={() => toggleCandidate(candidate.id)}
                  >
                    {isSelected
                      ? copy.selectedForInterview
                      : copy.selectForInterview}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
