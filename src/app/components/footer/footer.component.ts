import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule],
  template: `
    <footer class="site-footer">
      <div class="footer-inner">
        <div class="col company">
          <h4>Company</h4>
          <ul>
            <li>About us</li>
            <li>Contact us</li>
            <li>Cooperation</li>
            <li>Terms &amp; Conditions</li>
            <li>Register</li>
            <li>Privacy policy</li>
          </ul>
        </div>

        <div class="col social">
          <h4>Social media</h4>
          <ul>
            <li>facebook</li>
          </ul>

          <h4>Site languages</h4>
          <ul>
            <li>English</li>
          </ul>
        </div>

        <div class="col version">
          <h4>Version</h4>
          <div class="ver-item">Client: v.0.1.0 | Hash: 55736e2a</div>
          <div class="ver-item">Server: v.0.0.323 | Hash: 8482ecd6</div>
        </div>

        <div class="col top-bets">
          <h4>TOP bets</h4>
          <ul>
            <li>Elite European Leagues (5x)</li>
            <li>England (4x)</li>
            <li>Africa Cup of Nations</li>
            <li>England Premier League</li>
            <li>France Ligue 1</li>
            <li>Germany Bundesliga</li>
            <li>Italy Serie A</li>
            <li>Spain LaLiga</li>
            <li>Portugal Liga</li>
            <li>Scotland Premiership</li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">© <span class="brand">BETWIN.</span> All rights reserved.</div>
    </footer>
  `,
  styles: [`
    :host{display:block}
    /* fixed and hidden by default; slides up when body.footer-visible is present */
    .site-footer{position:fixed;left:0;right:0;bottom:0;transform:translateY(110%);transition:transform .32s ease;background:#061025;color:#bcd0e6;padding:8px 12px;border-top:1px solid rgba(255,255,255,0.03);font-size:12px;z-index:60}
    body.footer-visible .site-footer{transform:translateY(0)}
    .footer-inner{display:flex;gap:12px;flex-wrap:wrap;max-width:1200px;margin:0 auto;align-items:flex-start}
    .col{flex:1;min-width:120px}
    .col h4{margin:0 0 6px 0;color:#dbe9ff;font-size:12px}
    .col ul{list-style:none;padding:0;margin:0;max-height:120px;overflow:auto}
    .col li{padding:3px 0;font-size:11px;color:#9fb0c8}
    .version .ver-item{font-size:11px;color:#9fb0c8;padding:3px 0}
    .footer-bottom{max-width:1200px;margin:6px auto 0 auto;color:#6f90ab;font-size:11px;text-align:center}
    .brand{color:#c024bc;font-weight:700}
    @media(max-width:768px){.footer-inner{gap:8px}.col{min-width:100px}}
  `]
})
export class FooterComponent {}
