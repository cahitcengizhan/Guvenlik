// Ders sonu quiz'i (#quiz, dersin son adımı; V3_5_QUIZ_SON.md): Google Forms düğmesi, QR kod ve final özet kartına dönüş.
// QR kodu build.mjs derleme sırasında QUIZ_URL'den SVG olarak üretir (__QUIZ_QR__); çalışma anında QR kütüphanesi ya da
// dış servis yok. QUIZ_URL boşsa QR yok, yer tutucu metin çıkar.
import { esc } from '../../core/util.js';
import { QUIZ, QUIZ_URL } from '../../content/closing.js';
import { goTo } from '../deck.js';
import { indexOf } from '../steps.js';
import { stepEl } from './common.js';

const QR = typeof __QUIZ_QR__ === 'string' ? __QUIZ_QR__ : '';
// Ekranda gösterilen kısa adres: https:// ve sondaki / yok (ör. forms.gle/AbC123).
export const shownUrl = u => u.replace(/^https?:\/\//, '').replace(/\/$/, '');

export default function quizlink() {
  const url = QUIZ_URL, qr = url ? QR : '';
  const link = (cls, inner) => `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener">${inner}</a>`;
  const el = stepEl('step--quiz' + (qr ? ' has-qr' : ''), `
    <div class="quiz__main">
      <h1 class="title">${esc(QUIZ.title)}</h1>
      ${url ? link('btn btn--primary btn--big quiz__go', esc(QUIZ.go)) : `<p class="quiz__pending">${esc(QUIZ.pending)}</p>`}
      ${qr ? `<p class="quiz__scan">${esc(QUIZ.scan)}</p>` : ''}
      <p class="quiz__foot">${esc(QUIZ.foot)}</p>
      <p class="quiz__privacy">${esc(QUIZ.privacy)}</p>
      <button class="quiz__back" type="button" data-go="ozet">${esc(QUIZ.back)}</button>
    </div>
    ${qr ? `<figure class="quiz__qr">
      ${link('qr', `<span class="qr__img" role="img" aria-label="${esc(QUIZ.qrLabel)}: ${esc(shownUrl(url))}">${qr}</span>`)}
      <figcaption class="quiz__url mono">${esc(shownUrl(url))}</figcaption>
    </figure>` : ''}`);
  el.querySelector('[data-go]').addEventListener('click', () => goTo(indexOf('ozet')));
  const box = el.querySelector('.qr');
  return {
    el, mode: 'text',
    show: () => null,
    // Hareketi azalt kapalıyken QR bir kez yumuşakça belirir (300 ms); başka animasyon yok. Deste enter()'ı yalnızca
    // geçiş animasyonu açıkken çağırır (hareketi azalt, duraklatma ve doğrudan açılışta çağırmaz).
    enter(delay = 0) {
      if (box && window.gsap) window.gsap.fromTo(box, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, delay, ease: 'power1.out', clearProps: 'opacity,visibility' });
    },
  };
}
