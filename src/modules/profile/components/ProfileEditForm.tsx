import { useState } from 'react';

import { Button, Input } from '@/components/ui';
import { useProfileLangStore, type ProfileLang } from '@/store/profile-lang.store';

import { useUpdateMyProfile } from '../hooks/useProfile';
import type { UserProfile } from '../types/profile.types';

interface ProfileEditFormProps {
  profile: UserProfile;
  onCancel: () => void;
  onSaved: () => void;
}

/**
 * Visible copy of the form, following the profile language selector (RN-14).
 */
const COPY: Record<ProfileLang, {
  bioEsLabel: string;
  bioEsPlaceholder: string;
  bioEnLabel: string;
  bioEnPlaceholder: string;
  githubLabel: string;
  linkedinLabel: string;
  updateError: string;
  cancel: string;
  save: string;
}> = {
  es: {
    bioEsLabel: 'Biografía en español',
    bioEsPlaceholder: 'Escribe tu biografía en español...',
    bioEnLabel: 'Biografía en inglés',
    bioEnPlaceholder: 'Escribe tu biografía en inglés...',
    githubLabel: 'URL de GitHub',
    linkedinLabel: 'URL de LinkedIn',
    updateError: 'No pudimos actualizar tu perfil. Inténtalo de nuevo.',
    cancel: 'Cancelar',
    save: 'Guardar cambios',
  },
  en: {
    bioEsLabel: 'Biography in Spanish',
    bioEsPlaceholder: 'Write your biography in Spanish...',
    bioEnLabel: 'Biography in English',
    bioEnPlaceholder: 'Write your biography in English...',
    githubLabel: 'GitHub URL',
    linkedinLabel: 'LinkedIn URL',
    updateError: 'Unable to update your profile. Please try again.',
    cancel: 'Cancel',
    save: 'Save changes',
  },
};

const TEXTAREA_CLASS =
  'w-full rounded-xl border border-subtle bg-surface p-3 text-sm text-fg placeholder:text-fg-muted transition focus:border-riwi-primary focus:outline-none focus:ring-2 focus:ring-riwi-primary/25';

/**
 * Provides a form to edit the user's technical profile (PATCH /users/me).
 */
export function ProfileEditForm({ profile, onCancel, onSaved }: ProfileEditFormProps) {
  const lang = useProfileLangStore((state) => state.lang);
  const copy = COPY[lang];

  const updateProfile = useUpdateMyProfile();

  const [bioEs, setBioEs] = useState(profile.bioEs);
  const [bioEn, setBioEn] = useState(profile.bioEn ?? '');
  const [githubUrl, setGithubUrl] = useState(profile.githubUrl ?? '');
  const [linkedinUrl, setLinkedinUrl] = useState(profile.linkedinUrl ?? '');

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    updateProfile.mutate(
      {
        bioEs: bioEs.trim(),
        bioEn: bioEn.trim() || null,
        githubUrl: githubUrl.trim() || null,
        linkedinUrl: linkedinUrl.trim() || null,
      },
      { onSuccess: onSaved },
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <label htmlFor="bio-es" className="block text-sm font-medium text-fg">
          {copy.bioEsLabel}
        </label>

        <textarea
          id="bio-es"
          value={bioEs}
          onChange={(event) => setBioEs(event.target.value)}
          rows={4}
          maxLength={500}
          className={TEXTAREA_CLASS}
          placeholder={copy.bioEsPlaceholder}
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="bio-en" className="block text-sm font-medium text-fg">
          {copy.bioEnLabel}
        </label>

        <textarea
          id="bio-en"
          value={bioEn}
          onChange={(event) => setBioEn(event.target.value)}
          rows={4}
          maxLength={500}
          className={TEXTAREA_CLASS}
          placeholder={copy.bioEnPlaceholder}
        />
      </div>

      <Input
        label={copy.githubLabel}
        type="url"
        value={githubUrl}
        onChange={(event) => setGithubUrl(event.target.value)}
        placeholder="https://github.com/username"
      />

      <Input
        label={copy.linkedinLabel}
        type="url"
        value={linkedinUrl}
        onChange={(event) => setLinkedinUrl(event.target.value)}
        placeholder="https://www.linkedin.com/in/username"
      />

      {updateProfile.isError && (
        <p role="alert" className="text-sm text-status-danger">
          {copy.updateError}
        </p>
      )}

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel}>
          {copy.cancel}
        </Button>

        <Button type="submit" isLoading={updateProfile.isPending}>
          {copy.save}
        </Button>
      </div>
    </form>
  );
}
