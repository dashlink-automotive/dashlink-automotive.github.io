import { button, head, icon, explorer, steps, faq } from '../components.mjs';
import { screen, join, cpLockup, TURN } from '../carplay.mjs';

// DashLink CarPlay launch page (beta). One job: get people with an iPhone onto the waitlist.
// Don't promise a date, a price or a place. Real app screens live in assets/images/v15/.
export default {
  key: 'carplay',
  slug: 'carplay',
  pillar: 'carplay',
  theme: 't-carplay',
  assets: ['carplay'],
  title: 'DashLink CarPlay (beta) — CarPlay on your Android head unit',
  description: 'CarPlay is coming to the Android head unit already in your car. DashLink CarPlay is in beta, over USB or wireless. Join the waitlist.',
  navCta: { href: '#join', label: 'Join the waitlist' },
  bar: { title: 'DashLink CarPlay', sub: 'Now in beta', cta: { href: '#join', label: 'Join the waitlist' } },
  body() {
    const uses = [
      ['pin', 'Maps', 'Your route, full screen, with the next turn where you can see it.'],
      ['music', 'Music', 'It can dip while directions are spoken, then come back up.'],
      ['mic', 'Calls and Siri', 'Hands-free, through your car&rsquo;s speakers and the head unit&rsquo;s microphone.'],
      ['wheel', 'Wheel buttons', 'Skip a song from the steering wheel, or hold to fast-forward.'],
    ];
    return [
      `<section class="hero cp-hero" id="hero">
        <div class="wrap">
          <div class="cp-hero-copy">
            <div class="reveal">${cpLockup()}</div>
            <h1 class="display reveal d1">iPhone, it&rsquo;s <span class="cp-nowrap"><span class="grad-text">your turn.</span>${TURN}</span></h1>
            <p class="lead reveal d2">CarPlay is coming to the Android head unit already in your car.</p>
            <div class="hero-cta center reveal d3">${button({ href: '#join', label: 'Join the waitlist' }, { name: 'hero_primary' })}${button({ href: '#beta', label: 'See the beta', ghost: true }, { name: 'hero_secondary' })}</div>
          </div>
          <div class="cp-hero-stage reveal-scale d2">${screen()}</div>
          <p class="fine center">Map and music are illustrated. In your car, you&rsquo;ll see CarPlay with your own apps.</p>
        </div>
      </section>`,
      `<section class="block cp-uses-sec" id="what">
        <div class="wrap">
          ${head({ title: 'The screen stays. <span class="grad-text">Your iPhone moves in.</span>', sub: 'DashLink already brings Android Auto to Android head units. DashLink CarPlay does the same for iPhone, as an app. No new stereo.' })}
          <ul class="cp-uses">${uses.map(([ic, t, d], i) => `<li class="reveal d${i % 4}">${icon(ic)}<b>${t}</b><span>${d}</span></li>`).join('')}</ul>
        </div>
      </section>`,
      explorer({ id: 'beta', eyebrow: 'Real screens from the beta', title: 'Plug in, or <span class="grad-text">leave it in your pocket.</span>', sub: 'This is the app as it runs today. It will keep changing while we test.', w: 2000, h: 1156, items: [
        { key: 'wireless', name: 'Wireless', desc: 'Pair over Bluetooth once. CarPlay then joins over Wi-Fi.', img: 'v15/cp-wireless.webp', alt: 'DashLink CarPlay beta: the Wireless CarPlay screen, with a paired iPhone and network choices' },
        { key: 'usb', name: 'USB', desc: 'Connect a data cable. Your iPhone charges as you drive.', img: 'v15/cp-usb.webp', alt: 'DashLink CarPlay beta: the Wired CarPlay screen, with a Start USB button and three steps' },
        { key: 'picture', name: 'Fit your screen', desc: 'Set icon size, sharpness and smoothness for your head unit.', img: 'v15/cp-screen.webp', alt: 'DashLink CarPlay beta: settings for icon and text size, picture sharpness and smoothness' },
      ] }),
      join({ eyebrow: 'The waitlist', title: 'Put your name <span class="grad-text">on the first pass.</span>', sub: 'Tell us who you are and what you drive. We&rsquo;ll contact you when there&rsquo;s a beta place for your setup.' }),
      steps({ id: 'next', title: 'What happens next', items: [
        { icon: 'pencil', title: 'You join', body: 'Name and email are enough. Your car and head unit help us match you to a test.' },
        { icon: 'unit', title: 'We test by setup', body: 'Head units differ a lot. Your details help us decide which ones to test next.' },
        { icon: 'mail', title: 'We email you', body: 'When there&rsquo;s a beta place for your setup, we&rsquo;ll write to you with the details.' },
      ] }),
      faq({ title: 'Before you join', items: [
        ['What do I need?', 'An iPhone and an Android head unit running Android 7.0 or newer. For a cable you need a USB port that carries data. For wireless, the head unit needs Bluetooth and Wi-Fi.'],
        ['Will it work on my head unit?', 'We can&rsquo;t promise that yet, and finding out is what the beta is for. Add your head unit and its Android version to the form so we know what to test.'],
        ['When will I get it?', 'There&rsquo;s no date yet. Joining the list doesn&rsquo;t guarantee a place in the beta, but it&rsquo;s how we choose who to contact.'],
        ['Does joining cost anything?', 'No. Joining the list is free and you&rsquo;re not signing up to buy anything.'],
        ['Does this change DashLink for Android Auto?', 'No. DashLink carries on as it is. DashLink CarPlay is a separate app while it&rsquo;s in beta.'],
        ['Is this made by Apple?', 'No. DashLink is independent, and isn&rsquo;t affiliated with, certified or endorsed by Apple.'],
      ] }),
    ].join('');
  },
};
