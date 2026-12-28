export interface ShowcaseBadge {
  name: string;
  description: string;
  iconUrl: string | null;
  awardedAt: string;
}

export interface ShowcaseProject {
  id: string;
  title: string;
  description: string;
  githubRepoUrl: string | null;
  deployUrl: string | null;
  projectRole: string;
}

export interface ShowcaseCandidate {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  role: string;
  cohortName: string | null;
  academicGroupName: string | null;
  bioEs: string | null;
  bioEn: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  skills: string[];
  badges: ShowcaseBadge[];
  projects: ShowcaseProject[];
  selectedForInterview: boolean;
}

export interface ShowcaseResponse {
  companyName: string;
  expiresAt: string;
  candidates: ShowcaseCandidate[];
}

export interface ShowcaseSelectionsResponse {
  companyName: string;
  selectedCoderIds: string[];
  notifiedAdminCount: number;
  updatedAt: string;
}
