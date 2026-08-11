(function () {
  'use strict';

  const MODULES = [
    { id: 'modulo1', title: 'Módulo 1', file: 'modulos/modulo1.html' },
    { id: 'modulo2', title: 'Módulo 2', file: 'modulos/modulo2.html' },
    { id: 'modulo3', title: 'Módulo 3', file: 'modulos/modulo3.html' },
    { id: 'modulo4', title: 'Módulo 4', file: 'modulos/modulo4.html' },
    { id: 'modulo5', title: 'Módulo 5', file: 'modulos/modulo5.html' },
    { id: 'modulo6', title: 'Módulo 6', file: 'modulos/modulo6.html' }
  ];

  var STORAGE_KEY = 'cdb_progreso';

  function getProgress() {
    try {
      var data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : {};
    } catch (e) {
      return {};
    }
  }

  function saveProgress(moduloId, data) {
    var progress = getProgress();
    progress[moduloId] = Object.assign(progress[moduloId] || {}, data);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    return progress;
  }

  function isModuleCompleted(moduloId) {
    var progress = getProgress();
    return !!(progress[moduloId] && progress[moduloId].completed === true);
  }

  function updateNavLinks() {
    var links = document.querySelectorAll('.navbar__menu a[data-module]');
    links.forEach(function (link) {
      var mid = link.getAttribute('data-module');
      if (isModuleCompleted(mid)) {
        link.classList.add('completed');
      }
    });

    var currentPage = window.location.pathname.split('/').pop();
    links.forEach(function (link) {
      link.classList.remove('active');
      var href = link.getAttribute('href').split('/').pop();
      if (href === currentPage || (currentPage === '' && href === 'index.html')) {
        link.classList.add('active');
      }
    });
  }

  function updateGlobalProgress() {
    var barFill = document.getElementById('progress-fill');
    var barText = document.getElementById('progress-text');
    if (!barFill || !barText) return;

    var completed = MODULES.filter(function (m) { return isModuleCompleted(m.id); }).length;
    var pct = Math.round((completed / MODULES.length) * 100);
    barFill.style.width = pct + '%';
    barText.textContent = completed + ' / ' + MODULES.length + ' módulos completados (' + pct + '%)';
  }

  function setupNavToggle() {
    var toggle = document.getElementById('nav-toggle');
    var menu = document.getElementById('nav-menu');
    if (!toggle || !menu) return;
    toggle.addEventListener('click', function () {
      menu.classList.toggle('open');
    });
    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        menu.classList.remove('open');
      });
    });
  }

  /* ── Quiz ── */
  function initAllQuizzes() {
    var quizzes = document.querySelectorAll('.quiz');
    if (quizzes.length === 0) return;

    quizzes.forEach(function (quiz, idx) {
      initQuiz(quiz, idx + 1);
    });
  }

  function initQuiz(quiz, quizNum) {
    var questions = quiz.querySelectorAll('.quiz__question');
    var submitBtn = quiz.querySelector('.quiz__submit');
    var resultDiv = quiz.querySelector('.quiz__result');

    if (!submitBtn || questions.length === 0) return;

    var quizId = quiz.getAttribute('data-quiz-id');
    if (quizId && isModuleCompleted(quizId)) {
      showQuizResult(resultDiv, true);
      submitBtn.disabled = true;
      submitBtn.textContent = '✓ Ya completado';
    }

    submitBtn.addEventListener('click', function () {
      var correct = 0;
      questions.forEach(function (q) {
        var selected = q.querySelector('input[type="radio"]:checked');
        var feedback = q.querySelector('.quiz__feedback');
        var isCorrect = selected && selected.getAttribute('data-correct') === 'true';

        if (isCorrect) {
          correct++;
          feedback.textContent = '✓ ¡Correcto!';
          feedback.className = 'quiz__feedback quiz__feedback--correct';
        } else {
          feedback.textContent = '✗ Incorrecto. Inténtalo de nuevo.';
          feedback.className = 'quiz__feedback quiz__feedback--incorrect';
        }
        feedback.style.display = 'block';
      });

      var passed = correct >= questions.length;
      showQuizResult(resultDiv, passed);

      if (passed && quizId) {
        saveProgress(quizId, { completed: true, score: correct, total: questions.length });
        updateNavLinks();
        updateGlobalProgress();
        submitBtn.disabled = true;
        submitBtn.textContent = '✓ ¡Módulo completado!';

        var badge = document.getElementById('module-badge');
        if (badge) {
          badge.textContent = '✓ Completado';
          badge.className = 'module-card__badge module-card__badge--done';
        }
      }
    });
  }

  function showQuizResult(resultDiv, passed) {
    if (!resultDiv) return;
    resultDiv.textContent = passed
      ? '🎉 ¡Felicidades! Has aprobado el cuestionario. Tu progreso se ha guardado.'
      : '📚 Sigue repasando. Necesitas acertar todas las preguntas para completar el módulo.';
    resultDiv.className = 'quiz__result ' + (passed ? 'quiz__result--pass' : 'quiz__result--fail');
  }

  /* ── Home page: populate module list ── */
  function populateHomeModules() {
    var grid = document.getElementById('module-grid');
    if (!grid) return;

    MODULES.forEach(function (mod, i) {
      var completed = isModuleCompleted(mod.id);
      var card = document.createElement('a');
      card.className = 'module-card';
      card.href = mod.file;
      var badgeClass = completed ? 'module-card__badge--done' : 'module-card__badge--pending';
      var badgeText = completed ? '✓ Completado' : 'Pendiente';

      card.innerHTML =
        '<span class="module-card__badge ' + badgeClass + '">' + badgeText + '</span>' +
        '<h3>' + mod.title + '</h3>' +
        '<p class="module-card__desc" id="desc-' + mod.id + '"></p>' +
        '<div class="module-card__meta"><span>' + (10 - i) + ' horas estimadas</span><span class="time-badge">▶ Comenzar</span></div>';

      grid.appendChild(card);
    });

    fetchDescriptions();
  }

  function fetchDescriptions() {
    var descs = {
      modulo1: 'Interacción entre dispositivos, gestión de archivos y carpetas, y navegación eficiente en PC y móvil.',
      modulo2: 'Almacenamiento en la nube con Google Drive y OneDrive, trabajo colaborativo y uso compartido de archivos.',
      modulo3: 'Gestión del correo electrónico, mensajería empresarial, videoconferencias y trámites digitales oficiales.',
      modulo4: 'Creación de contenido visual con Canva, uso de IA generativa para textos y conceptos de propiedad intelectual.',
      modulo5: 'Protección de cuentas con 2FA, detección de fraudes digitales, gestión de permisos y copias de seguridad.',
      modulo6: 'Diagnóstico y solución de problemas comunes, optimización de dispositivos y técnicas de búsqueda avanzada.'
    };

    Object.keys(descs).forEach(function (key) {
      var el = document.getElementById('desc-' + key);
      if (el) el.textContent = descs[key];
    });
  }

  /* ── Mark current module badge on module pages ── */
  function initModulePage() {
    var quiz = document.querySelector('.quiz');
    if (!quiz) return;

    var quizId = quiz.getAttribute('data-quiz-id');
    if (quizId && isModuleCompleted(quizId)) {
      var badge = document.getElementById('module-badge');
      if (badge) {
        badge.textContent = '✓ Completado';
        badge.className = 'module-card__badge module-card__badge--done';
      }
    }
  }

  /* ── Reset progress ── */
  function initResetButton() {
    var btn = document.getElementById('reset-progress');
    if (!btn) return;
    btn.addEventListener('click', function () {
      if (confirm('¿Estás seguro de que quieres borrar todo tu progreso? Esta acción no se puede deshacer.')) {
        localStorage.removeItem(STORAGE_KEY);
        location.reload();
      }
    });
  }

  /* ── Init ── */
  document.addEventListener('DOMContentLoaded', function () {
    setupNavToggle();
    updateNavLinks();
    updateGlobalProgress();
    populateHomeModules();
    initAllQuizzes();
    initModulePage();
    initResetButton();
  });
})();
