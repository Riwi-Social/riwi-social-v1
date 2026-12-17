import { useState } from "react";

import { Button, Input } from "@/components/ui";

import { useUpdateMyProfile } from "../hooks/useProfile";
import type { UserProfile } from "../types/profile.types";

interface ProfileEditFormProps {
  profile: UserProfile;
  onCancel: () => void;
}

/**
 * Provides a form to edit the user's technical profile.
 */
export function ProfileEditForm({ profile, onCancel }: ProfileEditFormProps) {
  const updateProfile = useUpdateMyProfile();

  const [bioEs, setBioEs] = useState(profile.bio_es);
  const [bioEn, setBioEn] = useState(profile.bio_en ?? '');
  const [githubUrl, setGithubUrl] = useState(profile.github_url ?? "");
  const [linkedinUrl, setLinkedinUrl] = useState(profile.linkedin_url ?? "");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    updateProfile.mutate({
      bio_es: bioEs.trim(),
      bio_en: bioEn.trim(),
      github_url: githubUrl.trim() || null,
      linkedin_url: linkedinUrl.trim() || null,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <label
          htmlFor="bio-es"
          className="block text-sm font-medium text-fg"
        >
          Biography in Spanish
        </label>

        <textarea
          id="bio-es"
          value={bioEs}
          onChange={(event) => setBioEs(event.target.value)}
          rows={4}
          maxLength={500}
          className="w-full rounded-xl border border-subtle bg-surface p-3 text-sm text-fg placeholder:text-fg-muted transition focus:border-riwi-primary focus:outline-none focus:ring-2 focus:ring-riwi-primary/25"
          placeholder="Write your biography in Spanish..."
        />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="bio-en"
          className="block text-sm font-medium text-fg"
        >
          Biography in English
        </label>

        <textarea
          id="bio-en"
          value={bioEn}
          onChange={(event) => setBioEn(event.target.value)}
          rows={4}
          maxLength={500}
          className="w-full rounded-xl border border-subtle bg-surface p-3 text-sm text-fg placeholder:text-fg-muted transition focus:border-riwi-primary focus:outline-none focus:ring-2 focus:ring-riwi-primary/25"
          placeholder="Write your biography in English..."
        />
      </div>

      <Input
        label="GitHub URL"
        type="url"
        value={githubUrl}
        onChange={(event) => setGithubUrl(event.target.value)}
        placeholder="https://github.com/username"
      />

      <Input
        label="LinkedIn URL"
        type="url"
        value={linkedinUrl}
        onChange={(event) => setLinkedinUrl(event.target.value)}
        placeholder="https://www.linkedin.com/in/username"
      />

      {updateProfile.isError && (
        <p className="text-sm text-status-danger">
          Unable to update your profile. Please try again.
        </p>
      )}

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>

        <Button type="submit" isLoading={updateProfile.isPending}>
          Save changes
        </Button>
      </div>
    </form>
  );
}