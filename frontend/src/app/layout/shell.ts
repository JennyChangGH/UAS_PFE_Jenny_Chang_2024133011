import { Component, HostListener, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth.service';

const BODY_CLASSES = ['layout-fixed', 'sidebar-expand-lg', 'sidebar-mini', 'bg-body-tertiary'];

const ICONS: Record<string, string> = {
  '/pos': 'bi-cart-plus',
  '/sales': 'bi-receipt',
  '/reports': 'bi-bar-chart-line',
  '/products': 'bi-box-seam',
  '/categories': 'bi-tags',
  '/sub-categories': 'bi-tag',
  '/customers': 'bi-person-vcard',
  '/provinces': 'bi-map',
  '/cities': 'bi-geo-alt',
  '/payment-methods': 'bi-credit-card',
  '/users': 'bi-people',
  '/roles': 'bi-person-lock',
};

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="app-wrapper">
      <nav class="app-header navbar navbar-expand bg-body">
        <div class="container-fluid">
          <ul class="navbar-nav">
            <li class="nav-item">
              <a class="nav-link" role="button" (click)="toggleSidebar()" aria-label="Buka/tutup sidebar">
                <i class="bi bi-list"></i>
              </a>
            </li>
          </ul>
          <ul class="navbar-nav ms-auto align-items-center">
            <li class="nav-item dropdown user-menu" (click)="$event.stopPropagation()">
              <a class="nav-link dropdown-toggle" role="button" tabindex="0" aria-haspopup="true" [attr.aria-expanded]="userMenu()"
                (click)="userMenu.set(!userMenu())" (keydown.enter)="userMenu.set(!userMenu())">
                <i class="bi bi-person-circle me-1"></i><span class="d-none d-sm-inline">{{ auth.user()?.fullName }}</span>
              </a>
              <ul class="dropdown-menu dropdown-menu-end" data-bs-popper="static" [class.show]="userMenu()">
                <li class="px-3 py-2">
                  <div class="fw-semibold">{{ auth.user()?.fullName }}</div>
                  <small class="text-secondary">{{ auth.user()?.username }}</small>
                </li>
                <li><hr class="dropdown-divider" /></li>
                <li>
                  <a class="dropdown-item" routerLink="/profile" (click)="userMenu.set(false)"><i class="bi bi-person-gear me-2"></i>Profil Saya</a>
                </li>
                <li>
                  <button type="button" class="dropdown-item text-danger" (click)="userMenu.set(false); auth.logout()">
                    <i class="bi bi-box-arrow-right me-2"></i>Keluar
                  </button>
                </li>
              </ul>
            </li>
          </ul>
        </div>
      </nav>

      <aside class="app-sidebar bg-body-secondary shadow" data-bs-theme="dark">
        <div class="sidebar-brand">
          <a routerLink="/" class="brand-link">
            <i class="bi bi-shop brand-image fs-4 opacity-75"></i>
            <span class="brand-text">Sistem Penjualan</span>
          </a>
        </div>
        <div class="sidebar-wrapper">
          <nav class="mt-2" (click)="closeMobile($event)">
            <ul class="nav sidebar-menu flex-column" role="menu">
              <li class="nav-item">
                <a class="nav-link" routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">
                  <i class="nav-icon bi bi-speedometer2"></i>
                  <p>Beranda</p>
                </a>
              </li>
              @for (m of auth.menus(); track m.id) {
                @if (m.url === '#') {
                  <li class="nav-item" [class.menu-open]="isOpen(m.id)">
                    <a class="nav-link" role="button" (click)="toggleGroup(m.id)">
                      <i class="nav-icon bi bi-folder2-open"></i>
                      <p>{{ m.name }} <i class="nav-arrow bi bi-chevron-right"></i></p>
                    </a>
                    <ul class="nav nav-treeview">
                      @for (c of m.children; track c.id) {
                        <li class="nav-item">
                          <a class="nav-link" [routerLink]="c.url" routerLinkActive="active">
                            <i class="nav-icon bi" [class]="icon(c.url)"></i>
                            <p>{{ c.name }}</p>
                          </a>
                        </li>
                      }
                    </ul>
                  </li>
                } @else {
                  <li class="nav-item">
                    <a class="nav-link" [routerLink]="m.url" routerLinkActive="active">
                      <i class="nav-icon bi" [class]="icon(m.url)"></i>
                      <p>{{ m.name }}</p>
                    </a>
                  </li>
                }
              }
            </ul>
          </nav>
        </div>
      </aside>
      <div class="sidebar-overlay" (click)="closeSidebar()"></div>

      <main class="app-main">
        <router-outlet />
      </main>

      <footer class="app-footer">
        Copyright &copy; {{ year }} <strong>Sistem Penjualan</strong>. Hak cipta dilindungi.
      </footer>
    </div>
  `,
})
export class Shell implements OnInit, OnDestroy {
  protected readonly year = new Date().getFullYear();
  protected readonly userMenu = signal(false);

  @HostListener('document:click')
  @HostListener('document:keydown.escape')
  protected closeUserMenu() {
    this.userMenu.set(false);
  }

  protected auth = inject(AuthService);
  private readonly closedGroups = signal<Set<number>>(new Set());

  ngOnInit() {
    document.body.classList.add(...BODY_CLASSES);
  }

  ngOnDestroy() {
    document.body.classList.remove(...BODY_CLASSES, 'sidebar-collapse', 'sidebar-open');
  }

  protected icon(url: string) {
    return ICONS[url] ?? 'bi-circle';
  }

  protected isOpen(id: number) {
    return !this.closedGroups().has(id);
  }

  protected toggleGroup(id: number) {
    this.closedGroups.update((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  }

  protected toggleSidebar() {
    const cls = window.innerWidth >= 992 ? 'sidebar-collapse' : 'sidebar-open';
    document.body.classList.toggle(cls);
  }

  protected closeSidebar() {
    document.body.classList.remove('sidebar-open');
  }

  protected closeMobile(e: Event) {
    if ((e.target as HTMLElement).closest('.nav-treeview a, a[href]')) this.closeSidebar();
  }
}
