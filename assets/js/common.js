/* =========================================================
   NANOHWAIN — shared header / mobile menu / footer
   Every page has:
     <html lang="ko|en">
     <body data-page="company">   (page key, see SITEMAP below)
     <header id="site-header"></header> ... <footer id="site-footer"></footer>
   The same file name exists in /ko and /en, so the language
   button simply swaps the folder.
   ========================================================= */
(function () {
  'use strict';

  var LANG = document.documentElement.lang === 'en' ? 'en' : 'ko';
  var PAGE = document.body.getAttribute('data-page') || 'index';
  var FILE = (location.pathname.split('/').pop() || 'index.html');
  if (FILE.indexOf('.html') === -1) FILE = 'index.html';
  var IMG = '../assets/img/common/';

  /* Top menu → 2depth links. `pages` = page keys that light up this menu. */
  var SITEMAP = [
    {
      ko: '회사소개', en: 'Company', href: 'company.html',
      pages: ['company', 'history', 'performance'],
      sub: [
        { key: 'company',     href: 'company.html',     ko: '회사소개', en: 'Company' },
        { key: 'history',     href: 'history.html',     ko: '연혁',     en: 'History' },
        { key: 'performance', href: 'performance.html', ko: '추진실적', en: 'Promotion<br>Performance' }
      ]
    },
    {
      ko: '제품', en: 'Products', href: 'product-membrane.html',
      pages: ['membrane', 'filter'],
      sub: [
        { key: 'membrane', href: 'product-membrane.html', ko: '세라믹<br>멤브레인 모듈', en: 'Ceramic<br>Membrane<br>Module' },
        { key: 'filter',   href: 'product-filter.html',   ko: '정수기용<br>세라믹 필터',   en: 'Ceramic Filters<br>For Water<br>Purifiers' }
      ]
    },
    {
      ko: '기술', en: 'Technology', href: 'tech-core.html',
      pages: ['core', 'business', 'esg', 'patents'],
      sub: [
        { key: 'core',    href: 'tech-core.html',    ko: '기술소개',    en: 'Technology', also: ['business', 'esg'] },
        { key: 'patents', href: 'tech-patents.html', ko: '특허 및 인증', en: 'Patents and<br>certifications' }
      ]
    },
    { ko: '소식',   en: 'News',    href: 'news.html',    pages: ['news', 'news-view'] },
    { ko: '컨택트', en: 'Contact', href: 'contact.html', pages: ['contact'] }
  ];

  function t(o) { return o[LANG]; }
  function isCurrentSub(s) { return s.key === PAGE || (s.also && s.also.indexOf(PAGE) > -1); }

  /* ---------- header ---------- */
  function logoHTML() {
    var mark = '<img class="gnb__logo-mark" src="' + IMG + 'logo.svg" alt="">';
    var text = LANG === 'ko'
      ? '<img class="gnb__logo-text-ko" src="' + IMG + 'logo-text-ko.svg" alt="(주)나노화인">'
      : '<span class="gnb__logo-text-en">NANOHWAIN</span>';
    return '<a class="gnb__logo" href="index.html" aria-label="' + (LANG === 'ko' ? '(주)나노화인 홈' : 'NANOHWAIN home') + '">' + mark + text + '</a>';
  }

  function langBtnHTML(target, extraClass) {
    var label = target === 'ko' ? 'KOR' : 'ENG';
    return '<a class="btn-lang btn-lang--' + target + (extraClass || '') + '" href="../' + target + '/' + FILE + '" hreflang="' + target + '" lang="' + target + '">' +
      label + '<img src="' + IMG + 'arrow-down.svg" alt=""></a>';
  }

  function renderHeader(el) {
    var items = SITEMAP.map(function (m) {
      var current = m.pages.indexOf(PAGE) > -1 ? ' is-current' : '';
      var sub = '';
      if (m.sub) {
        sub = '<div class="gnb__sub">' + m.sub.map(function (s) {
          return '<a href="' + s.href + '"' + (isCurrentSub(s) ? ' class="is-current" aria-current="page"' : '') + '>' + t(s) + '</a>';
        }).join('') + '</div>';
      }
      return '<li class="gnb__item' + current + '"><a class="gnb__link" href="' + m.href + '">' + t(m) + '</a>' + sub + '</li>';
    }).join('');

    var other = LANG === 'ko' ? 'en' : 'ko';
    var menuLabel = LANG === 'ko' ? '전체 메뉴' : 'Menu';

    el.className = 'gnb';
    el.innerHTML =
      '<div class="gnb__inner inner">' +
        logoHTML() +
        '<nav class="gnb__right" aria-label="' + (LANG === 'ko' ? '주 메뉴' : 'Main menu') + '">' +
          '<ul class="gnb__menu">' + items + '</ul>' +
          langBtnHTML(other) +
        '</nav>' +
        '<button class="gnb__burger" type="button" aria-expanded="false" aria-controls="m-menu">' +
          '<span class="sr-only">' + menuLabel + '</span>' +
          '<img class="icon-open" src="' + IMG + 'menu.svg" alt="">' +
          '<img class="icon-close" src="' + IMG + 'close.svg" alt="">' +
        '</button>' +
      '</div>' +
      '<div class="m-menu" id="m-menu">' +
        '<ul class="m-menu__list">' + SITEMAP.map(function (m) {
          var cur = m.pages.indexOf(PAGE) > -1 ? ' class="is-current"' : '';
          return '<li><a href="' + m.href + '"' + cur + '>' + t(m) + '</a></li>';
        }).join('') + '</ul>' +
        '<div class="m-menu__lang">' +
          langBtnHTML('ko', LANG === 'ko' ? ' is-current' : '') +
          langBtnHTML('en', LANG === 'en' ? ' is-current' : '') +
        '</div>' +
      '</div>';

    var burger = el.querySelector('.gnb__burger');
    burger.addEventListener('click', function () {
      var open = document.body.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1024 && document.body.classList.contains('menu-open')) {
        document.body.classList.remove('menu-open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('menu-open')) {
        document.body.classList.remove('menu-open');
        burger.setAttribute('aria-expanded', 'false');
        burger.focus();
      }
    });
  }

  /* ---------- footer ---------- */
  /* Korean pages use the domestic format, English pages the international one
     (drop the leading 0 of the area code, add +82). */
  var PHONE = LANG === 'ko'
    ? { tel: '063-543-5190', fax: '063-543-5191' }
    : { tel: '+82-63-543-5190', fax: '+82-63-543-5191' };

  function renderFooter(el) {
    var text = LANG === 'ko'
      ? '<img class="footer__logo-text-ko" src="' + IMG + 'logo-text-ko-footer.svg" alt="(주)나노화인">'
      : '<span class="footer__logo-text-en">NANOHWAIN</span>';
    el.className = 'footer';
    el.innerHTML =
      '<div class="footer__logo">' +
        '<img class="footer__logo-mark" src="' + IMG + 'logo-footer.svg" alt="">' + text +
        '<span class="footer__logo-text-m">Nanohwain Inc.</span>' +
      '</div>' +
      '<span class="footer__divider" aria-hidden="true"></span>' +
      '<div class="footer__info">' +
        '<ul class="footer__cont">' +
          '<li><b>Tel.</b><a href="tel:' + PHONE.tel + '">' + PHONE.tel + '</a></li>' +
          '<li><b>Fax.</b><span>' + PHONE.fax + '</span></li>' +
          '<li><b>E-mail.</b><a href="mailto:knolee@naver.com">knolee@naver.com</a></li>' +
        '</ul>' +
        '<p class="footer__copy">Copyright © 2023 NANOHWAIN All Rights Reserved.</p>' +
      '</div>';
  }

  var h = document.getElementById('site-header');
  var f = document.getElementById('site-footer');
  if (h) renderHeader(h);
  if (f) renderFooter(f);
})();
