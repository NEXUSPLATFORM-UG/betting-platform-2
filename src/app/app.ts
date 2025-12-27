import { Component, AfterViewInit, ViewChild, ElementRef, Renderer2 } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from './components/header/header.component';
import { SidebarComponent } from './components/sidebar/sidebar.component';
import { RightSidebarComponent } from './components/right-sidebar/right-sidebar.component';
import { FooterComponent } from './components/footer/footer.component';
import { AuthModalComponent } from './components/auth-modal/auth-modal.component';
import { ToastContainerComponent } from './components/toast-container/toast-container.component';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, HeaderComponent, SidebarComponent, RightSidebarComponent, FooterComponent, AuthModalComponent, ToastContainerComponent, RouterOutlet],
  template: `
    <app-header></app-header>
    <div class="container">
      <app-sidebar></app-sidebar>
      <div class="main-area" #mainArea>
        <router-outlet></router-outlet>
      </div>
      <app-right-sidebar></app-right-sidebar>
    </div>
    <app-auth-modal></app-auth-modal>
    <app-footer></app-footer>
    <app-toast-container></app-toast-container>
  `,
  styles: [`
    :host {
      display: flex;
      flex-direction: column;
      height: 100vh;
    }

    app-header {
      flex-shrink: 0;
    }

    .container {
      display: flex;
      flex: 1;
      min-height: 0;
      overflow: hidden;
    }

    .main-area {
      flex: 1;
      min-width: 0;
      min-height: 0;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    app-sidebar {
      flex-shrink: 0;
    }

    app-main-content {
      flex: 1;
      min-width: 0;
    }

    app-right-sidebar {
      flex-shrink: 0;
    }

    @media (max-width: 768px) {
      .container {
        flex-direction: column;
      }

      app-sidebar {
        max-height: 200px;
        overflow-y: auto;
      }

      app-main-content {
        flex: 1;
      }

      app-right-sidebar {
        min-height: 300px;
      }
    }

    @media (max-width: 640px) {
      .container {
        flex-direction: column;
      }
    }
  `]
})
export class App implements AfterViewInit {
  @ViewChild('mainArea', { static: true }) mainArea!: ElementRef<HTMLDivElement>;

  constructor(private renderer: Renderer2) {}

  ngAfterViewInit(): void {
    const el = this.mainArea?.nativeElement;
    if (!el) return;

    const check = () => {
      const scTop = el.scrollTop;
      const ch = el.clientHeight;
      const sh = el.scrollHeight;
      if (scTop + ch >= sh - 20) {
        this.renderer.addClass(document.body, 'footer-visible');
      } else {
        this.renderer.removeClass(document.body, 'footer-visible');
      }
    };

    el.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    // initial check
    setTimeout(check, 200);
  }
}
