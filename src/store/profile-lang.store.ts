import { create } from 'zustand';

export type ProfileLang = 'es' | 'en';

interface ProfileLangState {
  lang: ProfileLang;
  setLang: (lang: ProfileLang) => void;
  toggleLang: () => void;
}

/**
 * Bilingual ES/EN toggle strictly scoped to Profile, /showcase/:token,
 * and dynamic CV PDF download (RN-14).
 */
export const useProfileLangStore = create<ProfileLangState>((set) => ({
  lang: 'es',
  setLang: (lang) => set({ lang }),
  toggleLang: () => set((state) => ({ lang: state.lang === 'es' ? 'en' : 'es' })),
}));
