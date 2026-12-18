// Mantener en sincronía con src/states/ThemeContext.tsx (clave y valores).
(function () {
  try {
    var stored = localStorage.getItem('ceis_theme');
    var isDark =
      stored === 'dark' ||
      ((!stored || stored === 'system') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', isDark);
  } catch (e) {
    /* localStorage bloqueado: se queda en claro */
  }
})();
