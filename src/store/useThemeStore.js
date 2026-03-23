import { create } from 'zustand';

const useThemeStore = create((set) => ({
  theme: localStorage.getItem('sql-designer-theme') || 'dark',
  toggleTheme: () => set((s) => {
    const next = s.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('sql-designer-theme', next);
    return { theme: next };
  }),
}));

export default useThemeStore;
