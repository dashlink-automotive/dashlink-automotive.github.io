// DashLink CarPlay (beta): the launch pieces shared by /carplay/ and the home page.
//   screen()     a head unit that wakes up and drives: map (canvas) + music, drawn by assets/carplay.js
//   launchBand() the announcement on the home page
//   join()       the waitlist form and the beta pass that fills in as you type
// The map and music are our own illustration. Never swap in Android Auto, Apple or third-party app shots.

import { icon, button, wordmark, head } from './components.mjs';
import { WAITLIST, SITE } from './config.mjs';

/* the scalloped badge from the app (same maths as its CookieBadge: 9 lobes) */
export const cookie = (() => { let d = ''; for (let i = 0; i <= 180; i++) { const t = (i / 180) * Math.PI * 2, rr = 46 + 3.2 * Math.cos(9 * t); d += (i ? 'L' : 'M') + (50 + rr * Math.cos(t)).toFixed(1) + ' ' + (50 + rr * Math.sin(t)).toFixed(1); } return d + 'Z'; })();
let gid = 0;
export const badge = (inner = '', cls = '') => { const g = 'cpg' + (++gid); return `<span class="cp-badge ${cls}"><svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8ab8ff"/><stop offset="1" stop-color="#5fe0b6"/></linearGradient></defs><path d="${cookie}" fill="url(#${g})"/></svg>${inner}</span>`; };
export const TURN = '<svg class="cp-turn" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 21v-8a5 5 0 0 1 5-5h8M14.5 3.5 19 8l-4.5 4.5"/></svg>';
export const betaTag = () => '<span class="cp-beta">Beta</span>';
export const cpLockup = (cls = '') => `<span class="cp-lockup ${cls}">${wordmark()}<span class="lk-div" aria-hidden="true"></span><span class="cp-name">CarPlay</span>${betaTag()}</span>`;

export function screen() {
  return `
<div class="hu cp-unit" data-cp-screen>
  <div class="hu-screen cp-screen" role="img" aria-label="Illustration: a head unit showing a map with a right turn ahead, beside a music player">
    <canvas class="cp-map" aria-hidden="true"></canvas>
    <div class="cp-ui" aria-hidden="true">
      <div class="cp-rail"><b data-cp-clock>9:41</b><i class="on">${icon('pin')}</i><i>${icon('music')}</i><i>${icon('phone')}</i><i>${icon('chat')}</i><i class="last">${icon('grid')}</i></div>
      <div class="cp-turncard">${TURN}<span><b data-cp-dist>200 m</b><small data-cp-street>Harbour Road</small></span></div>
      <div class="cp-eta"><span><b>12</b>min</span><span><b>6.4</b>km</span></div>
      <div class="cp-music">
        <div class="cp-art"><i></i><i></i><i></i></div>
        <div class="cp-track"><b>Night Drive</b><small>Your music</small></div>
        <div class="cp-bar"><i></i></div>
        <div class="cp-keys">${icon('start', 'flip')}<span><i></i><i></i></span>${icon('start')}</div>
      </div>
    </div>
  </div>
  <div class="cp-glass">
    <button type="button" class="cp-start" data-cp-start>${badge(icon('power'))}<span class="cp-start-l">Start</span></button>
    <p class="cp-linking" aria-hidden="true">${badge(icon('phone'))}<span>Connecting to your iPhone</span></p>
  </div>
</div>`;
}

export const launchPill = (href) => `<a class="cp-pill" href="${href}" data-cta="home_carplay_pill">${betaTag()}<span><i>DashLink </i>CarPlay. <b>iPhone, it&rsquo;s your turn.</b></span>${icon('arrow')}</a>`;

export function launchBand() {
  return `
<section class="t-carplay cp-band" id="carplay">
  <div class="wrap cp-band-in">
    <div class="cp-band-copy">
      <div class="reveal">${cpLockup()}</div>
      <h2 class="display reveal d1">iPhone, it&rsquo;s <span class="grad-text cp-nowrap">your turn.</span></h2>
      <p class="lead reveal d2">CarPlay is coming to the Android head unit already in your car. It&rsquo;s in beta now, and we&rsquo;re building the list of people who want it first.</p>
      <div class="hero-cta reveal d3">${button({ href: 'carplay/#join', label: 'Join the waitlist' }, { name: 'home_carplay_join' })}${button({ href: 'carplay/', label: 'See the beta', ghost: true }, { name: 'home_carplay' })}</div>
    </div>
    <div class="reveal-scale d1">${screen()}</div>
  </div>
</section>`;
}

export function join(j) {
  const field = (name, label, attrs, opt) => `<label class="cp-f" for="cp-${name}"><span>${label}${opt ? ' <em>optional</em>' : ''}</span><input id="cp-${name}" name="${name}" ${attrs}></label>`;
  return `
<section class="block cp-join" id="join">
  <div class="wrap">
    ${head({ eyebrow: j.eyebrow, title: j.title, sub: j.sub, center: true })}
    <div class="cp-join-grid">
      <div class="cp-pass-stage reveal-scale" data-cp-tilt aria-hidden="true">
        <div class="cp-pass" data-cp-pass>
          <div class="cp-pass-top">${wordmark()}${betaTag()}</div>
          <div class="cp-pass-mid">${badge(TURN)}<div><small>CarPlay for</small><b data-pass="name" data-empty="Your name">Your name</b></div></div>
          <dl>
            <div><dt>Car</dt><dd data-pass="car" data-empty="Your car">Your car</dd></div>
            <div><dt>Head unit</dt><dd data-pass="headUnit" data-empty="Your screen">Your screen</dd></div>
            <div><dt>Connects by</dt><dd data-pass="connection" data-empty="Wireless">Wireless</dd></div>
          </dl>
          <span class="cp-stamp">On the list</span>
          <span class="cp-sheen"></span>
        </div>
      </div>
      <div class="cp-panel reveal d1">
        <form class="cp-form" data-cp-form data-endpoint="${WAITLIST.endpoint}" data-doc="${WAITLIST.doc}" data-email="${SITE.email}" data-wa="${SITE.whatsapp}" novalidate>
          <div class="cp-row">
            ${field('name', 'Name', 'type="text" autocomplete="name" maxlength="80" required')}
            ${field('email', 'Email', 'type="email" autocomplete="email" inputmode="email" maxlength="160" required')}
          </div>
          <div class="cp-row">
            ${field('car', 'Car', 'type="text" autocomplete="off" maxlength="80" placeholder="Make, model, year"', true)}
            ${field('country', 'Country', 'type="text" autocomplete="country-name" maxlength="60"', true)}
          </div>
          ${field('headUnit', 'Head unit', 'type="text" autocomplete="off" maxlength="120" placeholder="Brand or model, and Android version"', true)}
          <fieldset class="cp-seg"><legend>How would you connect?</legend>
            ${[['Wireless', 'wifi'], ['USB cable', 'usb'], ['Either', 'check']].map(([v, ic], i) => `<label><input type="radio" name="connection" value="${v}"${i ? '' : ' checked'}><span>${icon(ic)}${v}</span></label>`).join('')}
          </fieldset>
          <label class="cp-hp" aria-hidden="true">Leave this empty<input type="text" name="cp_extra" tabindex="-1" autocomplete="off"></label>
          <p class="cp-err" role="alert" hidden></p>
          <button type="submit" class="btn btn-primary cp-submit"><span>Join the waitlist</span>${icon('arrow', 'ic-arrow')}</button>
          <p class="cp-small">We&rsquo;ll use this only to contact you about DashLink CarPlay. See our <a href="../privacy/#carplay">privacy policy</a>.</p>
          <noscript><p class="cp-small">The form needs JavaScript. You can email <a href="mailto:${SITE.email}?subject=DashLink%20CarPlay%20waitlist">${SITE.email}</a> instead.</p></noscript>
        </form>
        <div class="cp-done" data-cp-done tabindex="-1" hidden>
          ${badge(icon('check'))}
          <h3 data-cp-done-title>You&rsquo;re on the list.</h3>
          <p>We&rsquo;ll email you when there&rsquo;s a beta place for your setup. Know someone else with an iPhone and an Android head unit?</p>
          <div class="hero-cta center"><button type="button" class="btn btn-primary" data-cp-share><span>Share this page</span></button><button type="button" class="btn btn-ghost" data-cp-again><span>Add another person</span></button></div>
        </div>
      </div>
    </div>
  </div>
</section>`;
}
