import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { NavigationComponent } from './shared/navigation.component';
import { ThemeService } from './core/services/theme.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, NavigationComponent],
  templateUrl: './app.html',
  styleUrls: ['./app.scss']
})

export class App {
  protected readonly title = signal('ibom-frontend');
  protected readonly showNavigation = signal(true);

  constructor(
    private readonly router: Router,
    private readonly themeService: ThemeService
  ) {
    // Apply theme as early as possible (also restored from localStorage).
    this.themeService.applyThemeToDom();

    this.updateNavigationVisibility(router.url);
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event) => {
        const navEnd = event as NavigationEnd;
        this.updateNavigationVisibility(navEnd.urlAfterRedirects);
      });
  }

  private updateNavigationVisibility(url: string): void {
    const authRoutes = ['/login', '/register', '/forgot-password', '/404'];
    this.showNavigation.set(!authRoutes.some((route) => url.startsWith(route)));
  }
}
