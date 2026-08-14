document.addEventListener('DOMContentLoaded', function () {
  // Todas as seções escritas, na ordem narrativa do guia.
  // As cinco do meio (controle, impacto, academico, vozes, recursos) existiam
  // no repositório mas nunca chegavam ao leitor por não estarem nesta lista.
  const sections = [
    'introducao',
    'panic',
    'evandro',
    'percepcao',
    'controle',
    'impacto',
    'academico',
    'vozes',
    'acao-direta',
    'engajamento',
    'ferramentas',
    'recursos'
  ];

  // Gerenciamento do Menu Móvel
  const navToggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('nav');

  if (navToggle && nav) {
    navToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      nav.classList.toggle('active');
      navToggle.setAttribute('aria-expanded', nav.classList.contains('active'));
    });

    // Fechar menu ao clicar fora
    document.addEventListener('click', (e) => {
      if (nav.classList.contains('active') && !nav.contains(e.target)) {
        nav.classList.remove('active');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });

    // Fechar menu ao clicar em links
    nav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        nav.classList.remove('active');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });

    // Fechar menu ao redimensionar para desktop
    window.addEventListener('resize', () => {
      if (window.innerWidth >= 768) {
        nav.classList.remove('active');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Carregamento de Conteúdo
  const mainContent = document.querySelector('#content');
  const loadingElement = document.querySelector('#loading');

  async function loadContent() {
    if (!mainContent) return;

    // Uma seção que falha não pode derrubar o guia inteiro: cada fetch
    // resolve isoladamente e o que carregou é exibido do mesmo jeito.
    const results = await Promise.all(
      sections.map(section =>
        fetch(`sections/${section}.html`)
          .then(response => {
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return response.text();
          })
          .catch(error => {
            console.error(`Falha ao carregar a seção "${section}":`, error);
            return null;
          })
      )
    );

    if (loadingElement) loadingElement.style.display = 'none';

    const loaded = results.filter(html => html !== null);

    if (loaded.length === 0) {
      mainContent.innerHTML =
        '<div class="section-content visible">' +
        '<h2>Não foi possível carregar o conteúdo</h2>' +
        '<p>Verifique sua conexão e recarregue a página. Se o problema continuar, ' +
        'o conteúdo também está disponível diretamente no ' +
        '<a href="https://github.com/Lucasdoreac/magia-negra-analysis/tree/main/sections">repositório</a>.</p>' +
        '</div>';
      return;
    }

    mainContent.innerHTML = loaded.join('');

    // Animações de entrada para seções. A classe .js-anim só entra agora,
    // com o conteúdo já no DOM e só se o observer existir — assim o estado
    // inicial invisível do CSS nunca vale numa página onde nada vai revelá-lo.
    if ('IntersectionObserver' in window) {
      document.documentElement.classList.add('js-anim');
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      });
      document.querySelectorAll('.section-content').forEach(s => observer.observe(s));
    }

    // Se a URL já vinha com âncora, o alvo só existe agora que o conteúdo entrou
    if (window.location.hash) {
      const target = document.querySelector(window.location.hash);
      if (target) target.scrollIntoView();
    }
  }

  loadContent();

  // Navegação Suave
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const targetElement = document.querySelector(targetId);
      if (!targetElement) return;

      e.preventDefault();
      const headerOffset = 70;
      const elementPosition = targetElement.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

      window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
    });
  });

  // Highlight seção ativa no scroll
  window.addEventListener('scroll', () => {
    const scrollPos = window.scrollY + 100;

    sections.forEach(sectionId => {
      const section = document.querySelector(`#${sectionId}`);
      if (!section) return;

      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      const link = document.querySelector(`nav a[href="#${sectionId}"]`);
      if (!link) return;

      if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  });
});
