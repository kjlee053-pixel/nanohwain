/* =========================================================
   Contact form (ko|en/contact.html)
   The site has no server, so submissions are delivered by
   FormSubmit (https://formsubmit.co) straight to the inbox below.
   The very first submission sends an "Activate Form" e-mail to
   that inbox; after it is clicked once, every inquiry arrives
   as a normal e-mail.
   To change the recipient: edit TO here and the form's action
   attribute in ko/contact.html and en/contact.html.
   ========================================================= */
(function () {
  'use strict';

  var form = document.getElementById('contact-form');
  if (!form) return;

  var TO = 'knolee@naver.com';
  var ENDPOINT = 'https://formsubmit.co/ajax/' + TO;
  var EN = document.documentElement.lang === 'en';
  var L = EN ? {
    name: 'Name', email: 'E-mail', phone: 'Phone', title: 'Title', message: 'Message',
    subject: '[NANOHWAIN website] Inquiry from ',
    sending: 'Sending…',
    ok: 'Thank you. Your inquiry has been sent — we will get back to you soon.',
    activate: 'The form is being activated. Please try again in a moment.',
    fail: 'Sorry, the message could not be sent. Please try again or e-mail us at '
  } : {
    name: '이름', email: '이메일', phone: '휴대폰', title: '제목', message: '내용',
    subject: '[나노화인 홈페이지 문의] ',
    sending: '보내는 중…',
    ok: '문의가 접수되었습니다. 빠른 시일 내에 답변드리겠습니다.',
    activate: '문의 양식을 활성화하는 중입니다. 잠시 후 다시 보내 주세요.',
    fail: '전송에 실패했습니다. 잠시 후 다시 시도하시거나 다음 주소로 메일을 보내 주세요: '
  };

  function $(id) { return document.getElementById(id); }
  function val(id) { var el = $(id); return el ? el.value.trim() : ''; }

  /* e-mail domain picker: fills the domain box, or frees it for "direct input" */
  var domain = $('cf-email-domain');
  var picker = $('cf-email-select');
  if (domain && picker) {
    picker.addEventListener('change', function () {
      if (picker.value) {
        domain.value = picker.value;
        domain.readOnly = true;
      } else {
        domain.readOnly = false;
        domain.value = '';
        domain.focus();
      }
    });
  }

  /* phone boxes: digits only */
  ['cf-phone-1', 'cf-phone-2', 'cf-phone-3'].forEach(function (id) {
    var el = $(id);
    if (!el) return;
    el.addEventListener('input', function () {
      var digits = el.value.replace(/\D/g, '');
      if (digits !== el.value) el.value = digits;
    });
  });

  var btn = form.querySelector('.cf-submit');
  var status = $('cf-status');
  var btnLabel = btn ? btn.textContent : '';

  function setStatus(kind, text, withMail) {
    if (!status) return;
    status.className = 'cf-status' + (kind ? ' is-' + kind : '');
    status.textContent = text;
    if (withMail) {
      var a = document.createElement('a');
      a.href = 'mailto:' + TO;
      a.textContent = TO;
      status.appendChild(a);
    }
  }

  function busy(on) {
    if (!btn) return;
    btn.disabled = on;
    btn.textContent = on ? L.sending : btnLabel;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (typeof form.reportValidity === 'function' && !form.reportValidity()) return;

    var name = val('cf-name');
    var email = val('cf-email-id') + '@' + val('cf-email-domain');
    var number = [val('cf-phone-1'), val('cf-phone-2'), val('cf-phone-3')].filter(Boolean).join('-');
    var phone = number ? ((val('cf-phone-code') ? val('cf-phone-code') + ' ' : '') + number) : '-';
    var title = val('cf-subject');

    var data = {
      _subject: L.subject + (title || name),
      _replyto: email,          /* "reply" in the inbox goes to the visitor */
      _template: 'table',
      _captcha: 'false',
      _honey: form.elements._honey ? form.elements._honey.value : ''
    };
    data[L.name] = name;
    data[L.email] = email;
    data[L.phone] = phone;
    data[L.title] = title || '-';
    data[L.message] = $('cf-message').value;

    busy(true);
    setStatus('', '');

    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    })
      .then(function (r) { return r.json().catch(function () { return {}; }); })
      .then(function (res) {
        var ok = res && (res.success === true || res.success === 'true');
        if (ok) {
          form.reset();
          if (domain) domain.readOnly = false;
          setStatus('ok', L.ok);
        } else if (res && /activat/i.test(res.message || '')) {
          setStatus('err', L.activate);
        } else {
          setStatus('err', L.fail, true);
        }
      })
      .catch(function () { setStatus('err', L.fail, true); })
      .then(function () { busy(false); });
  });
})();
