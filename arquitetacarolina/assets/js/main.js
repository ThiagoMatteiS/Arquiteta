/* ==========================================================================
   Caroline Moresco Garaffa | Arquitetura
   JavaScript principal — sem bibliotecas externas

   01. Ano do rodapé
   02. Cabeçalho: estado ao rolar + barra de progresso + botão WhatsApp
   03. Menu mobile
   04. Navegação suave (âncoras)
   05. Link ativo conforme a seção visível
   06. Animação de entrada ao rolar (reveal)
   07. Contadores numéricos
   08. Filtro de projetos
   09. Formulário de contato (validação + envio)
   ========================================================================== */

(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ========================================================================
     01. ANO DO RODAPÉ
     ======================================================================== */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ========================================================================
     02. CABEÇALHO, BARRA DE PROGRESSO E BOTÃO FLUTUANTE
     ======================================================================== */
  var header = document.getElementById('header');
  var progressBar = document.getElementById('progressBar');
  var ticking = false;

  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;

    // fundo claro do cabeçalho depois de sair do topo
    if (header) header.classList.toggle('is-scrolled', y > 60);

    // barra de progresso de leitura
    if (progressBar) {
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var pct = docHeight > 0 ? (y / docHeight) * 100 : 0;
      progressBar.style.width = pct + '%';
    }


    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });

  onScroll();

  /* ========================================================================
     03. MENU MOBILE
     ======================================================================== */
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');

  function closeMenu() {
    if (!burger || !nav) return;
    burger.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Abrir menu');
    nav.classList.remove('is-open');
    document.body.classList.remove('is-locked');
  }

  function openMenu() {
    if (!burger || !nav) return;
    burger.classList.add('is-open');
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Fechar menu');
    nav.classList.add('is-open');
    document.body.classList.add('is-locked');
  }

  if (burger && nav) {
    burger.addEventListener('click', function () {
      if (nav.classList.contains('is-open')) closeMenu();
      else openMenu();
    });

    // fecha com a tecla ESC
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) closeMenu();
    });

    // fecha ao voltar para o desktop
    window.addEventListener('resize', function () {
      if (window.innerWidth > 900) closeMenu();
    });
  }

  /* ========================================================================
     04. NAVEGAÇÃO SUAVE
     Todo link com o atributo data-scroll rola suavemente até a seção,
     descontando a altura do cabeçalho fixo.
     ======================================================================== */
  function headerHeight() {
    return header ? header.offsetHeight : 0;
  }

  document.querySelectorAll('[data-scroll]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var hash = this.getAttribute('href');
      if (!hash || hash.charAt(0) !== '#') return;

      var target = document.querySelector(hash);
      if (!target) return;

      e.preventDefault();
      closeMenu();

      // pequeno atraso para o menu mobile terminar de fechar
      var delay = window.innerWidth <= 900 ? 280 : 0;

      setTimeout(function () {
        var top = hash === '#hero'
          ? 0
          : target.getBoundingClientRect().top + window.pageYOffset - headerHeight() + 1;

        window.scrollTo({
          top: top,
          behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });
      }, delay);
    });
  });

  /* ========================================================================
     05. LINK ATIVO CONFORME A SEÇÃO VISÍVEL
     ======================================================================== */
  var navLinks = document.querySelectorAll('.nav__link');
  var sections = [];

  navLinks.forEach(function (link) {
    var sec = document.querySelector(link.getAttribute('href'));
    if (sec) sections.push(sec);
  });

  if ('IntersectionObserver' in window && sections.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (link) {
          link.classList.toggle('is-active', link.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    sections.forEach(function (sec) { navObserver.observe(sec); });
  }

  /* ========================================================================
     06. ANIMAÇÃO DE ENTRADA AO ROLAR
     ======================================================================== */
  var revealItems = document.querySelectorAll('.reveal');

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

    revealItems.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ========================================================================
     07. CONTADORES NUMÉRICOS (seção Sobre)
     ======================================================================== */
  var counters = document.querySelectorAll('[data-count]');

  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;

    if (prefersReducedMotion) { el.textContent = target; return; }

    var duration = 1400;
    var start = null;

    function step(timestamp) {
      if (!start) start = timestamp;
      var progress = Math.min((timestamp - start) / duration, 1);
      // easeOutCubic
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target);
      if (progress < 1) window.requestAnimationFrame(step);
      else el.textContent = target + (target >= 100 ? '+' : '');
    }

    window.requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window && counters.length) {
    var countObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });

    counters.forEach(function (el) { countObserver.observe(el); });
  } else {
    counters.forEach(function (el) { el.textContent = el.getAttribute('data-count'); });
  }

  /* ========================================================================
     08. FILTRO DE PROJETOS
     ======================================================================== */
  var filterBtns = document.querySelectorAll('.filters__btn');
  var cards = document.querySelectorAll('.grid-projects .card');
  var emptyMsg = document.getElementById('projetosEmpty');

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var filter = this.getAttribute('data-filter');

      filterBtns.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      var visible = 0;

      cards.forEach(function (card) {
        var match = filter === 'todos' || card.getAttribute('data-category') === filter;
        if (match) visible++;

        card.classList.add('is-filtering');

        setTimeout(function () {
          card.classList.toggle('is-hidden', !match);
          // força o recálculo para a transição de entrada acontecer
          void card.offsetWidth;
          card.classList.remove('is-filtering');
        }, 220);
      });

      if (emptyMsg) emptyMsg.hidden = visible !== 0;
    });
  });

  /* ========================================================================
     09. FORMULÁRIO DE CONTATO
     Validação no navegador + envio.
     Se o formulário tiver data-demo="true", o envio é apenas simulado.
     Remova esse atributo e defina um action real para enviar de verdade.
     ======================================================================== */
  var form = document.getElementById('contactForm');
  var feedback = document.getElementById('formFeedback');

  function setError(field, message) {
    var wrapper = field.closest('.field');
    if (!wrapper) return;
    var errorEl = wrapper.querySelector('.field__error');
    wrapper.classList.toggle('has-error', !!message);
    if (errorEl) errorEl.textContent = message || '';
  }

  function validateField(field) {
    var value = (field.value || '').trim();

    if (field.hasAttribute('required') && !value) {
      setError(field, 'Campo obrigatório.');
      return false;
    }

    if (field.type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      setError(field, 'Informe um e-mail válido.');
      return false;
    }

    if (field.type === 'tel' && value && value.replace(/\D/g, '').length < 10) {
      setError(field, 'Informe um telefone com DDD.');
      return false;
    }

    setError(field, '');
    return true;
  }

  function showFeedback(message, type) {
    if (!feedback) return;
    feedback.textContent = message;
    feedback.className = 'form__feedback is-visible ' + (type === 'success' ? 'is-success' : 'is-error');
  }

  if (form) {
    var fields = form.querySelectorAll('input[required], textarea[required], select[required], input[type="email"], input[type="tel"]');

    // valida ao sair do campo e limpa o erro ao digitar
    fields.forEach(function (field) {
      field.addEventListener('blur', function () { validateField(field); });
      field.addEventListener('input', function () {
        if (field.closest('.field').classList.contains('has-error')) validateField(field);
      });
      field.addEventListener('change', function () { validateField(field); });
    });

    form.addEventListener('submit', function (e) {
      // robô preencheu o campo oculto: ignora silenciosamente
      var honeypot = form.querySelector('.honeypot');
      if (honeypot && honeypot.value) { e.preventDefault(); return; }

      var valid = true;
      fields.forEach(function (field) {
        if (!validateField(field)) valid = false;
      });

      if (!valid) {
        e.preventDefault();
        showFeedback('Revise os campos destacados antes de enviar.', 'error');
        var firstError = form.querySelector('.field.has-error input, .field.has-error textarea, .field.has-error select');
        if (firstError) firstError.focus();
        return;
      }

      // MODO DEMONSTRAÇÃO: simula o envio.
      // Apague o atributo data-demo="true" do <form> no HTML quando
      // configurar um destino real (Formspree, Getform ou enviar.php).
      if (form.getAttribute('data-demo') === 'true') {
        e.preventDefault();

        var submitBtn = form.querySelector('.form__submit');
        if (submitBtn) { submitBtn.disabled = true; submitBtn.firstChild.textContent = 'Enviando '; }

        setTimeout(function () {
          form.reset();
          form.querySelectorAll('.field').forEach(function (f) { f.classList.remove('has-error'); });
          showFeedback('Mensagem enviada. Obrigada pelo contato — responderemos em breve.', 'success');
          if (submitBtn) { submitBtn.disabled = false; submitBtn.firstChild.textContent = 'Enviar mensagem '; }
        }, 900);
      }
      // Se data-demo não existir, o formulário faz o POST normal para o action.
    });
  }

})();
