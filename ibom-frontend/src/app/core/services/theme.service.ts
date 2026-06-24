import { Injectable } from '@angular/core';

export type ThemeMode = 'light' | 'dark';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private static readonly STORAGE_KEY = 'ibom-theme';
  private readonly themeAttribute = 'data-theme';

  getTheme(): ThemeMode {
    const saved = localStorage.getItem(ThemeService.STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;

    const prefersDark =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;

    return prefersDark ? 'dark' : 'light';
  }

  setTheme(theme: ThemeMode): void {
    localStorage.setItem(ThemeService.STORAGE_KEY, theme);
    this.applyThemeToDom(theme);
  }

  toggleTheme(): ThemeMode {
    const next: ThemeMode = this.getTheme() === 'dark' ? 'light' : 'dark';
    this.setTheme(next);
    return next;
  }

  applyThemeToDom(theme?: ThemeMode): void {
    const resolvedTheme = theme ?? this.getTheme();

    // Use documentElement so it affects all CSS scopes.
    // Requirement: DOM attribute update (e.g. data-theme="dark").
    document.documentElement.setAttribute(this.themeAttribute, resolvedTheme);
  }
}

