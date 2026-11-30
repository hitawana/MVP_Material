document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // UTILITÁRIOS
  // ==========================================
  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // ==========================================
  // ESTADO GLOBAL
  // ==========================================
  const state = {
    template: 'nome-com-linha',
    students: [],
    perPage: 1,
    orientation: 'portrait',
    showName: true,
    nameAlign: 'left',
    nameStyle: 'normal',
    nameSize: 32,
    showLines: true,
    lineCount: 3,
    lineSpacing: 'medium',
    showMarkers: true,
    markerCount: 6,
    markerFormat: 'circle',
    markerLine: true,
    markerSpacing: 'medium',
    currentPage: 1,
    zoom: window.innerWidth <= 680 ? 0.45 : 0.75
  };

  // ==========================================
  // SELETORES DO DOM
  // ==========================================
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const DOM = {
    a4Preview: $('#a4Preview'),
    headerTemplateName: $('#headerTemplateName'),
    templateGrid: $('#templateGrid'),
    txtStudents: $('#txtStudents'),
    studentsStatus: $('#studentsStatus'),
    studentsCounter: $('#studentsCounter'),
    chkShowName: $('#chkShowName'),
    fieldsName: $('#fieldsName'),
    nameAlignControl: $('#nameAlignControl'),
    selNameStyle: $('#selNameStyle'),
    rngNameSize: $('#rngNameSize'),
    valNameSize: $('#valNameSize'),
    chkShowLines: $('#chkShowLines'),
    fieldsLines: $('#fieldsLines'),
    rngLineCount: $('#rngLineCount'),
    valLineCount: $('#valLineCount'),
    lineSpacingControl: $('#lineSpacingControl'),
    blockLines: $('#blockLines'),
    blockMarkers: $('#blockMarkers'),
    chkShowMarkers: $('#chkShowMarkers'),
    fieldsMarkers: $('#fieldsMarkers'),
    rngMarkerCount: $('#rngMarkerCount'),
    numMarkerCount: $('#numMarkerCount'),
    valMarkerCount: $('#valMarkerCount'),
    markerFormatControl: $('#markerFormatControl'),
    chkMarkerLine: $('#chkMarkerLine'),
    markerSpacingControl: $('#markerSpacingControl'),
    btnZoomIn: $('#btnZoomIn'),
    btnZoomOut: $('#btnZoomOut'),
    zoomLevel: $('#zoomLevel'),
    pageNavigator: $('#pageNavigator'),
    btnPrevPage: $('#btnPrevPage'),
    btnNextPage: $('#btnNextPage'),
    currentPageText: $('#currentPageText'),
    studentsOnPageText: $('#studentsOnPageText'),
    btnTheme: $('#btnTheme'),
    btnPrint: $('#btnPrint'),
    btnClear: $('#btnClear')
  };

  // ==========================================
  // TEMA CLARO / ESCURO (data-theme="dark")
  // ==========================================
  function applyTheme(theme) {
    const isDark = theme === 'dark';
    if (isDark) {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    if (DOM.btnTheme) {
      DOM.btnTheme.setAttribute('aria-pressed', String(isDark));
      DOM.btnTheme.innerHTML = `<i class="ph ${isDark ? 'ph-sun' : 'ph-moon'}" aria-hidden="true"></i>`;
      DOM.btnTheme.title = isDark ? 'Mudar para tema claro' : 'Mudar para tema escuro';
    }
  }

  try {
    const savedTheme = localStorage.getItem('mvp-material-theme');
    if (savedTheme === 'dark') applyTheme('dark');
  } catch (_) {
    // Armazenamento local indisponível — segue tema claro padrão
  }

  if (DOM.btnTheme) {
    DOM.btnTheme.addEventListener('click', () => {
      const nextTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme);
      try {
        localStorage.setItem('mvp-material-theme', nextTheme);
      } catch (_) {
        // Ignora erro de persistência
      }
    });
  }

  // ==========================================
  // ACCORDION TOGGLE
  // ==========================================
  $$('[data-accordion-trigger]').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const accordion = trigger.closest('[data-accordion]');
      const isOpen = accordion.classList.toggle('open');
      trigger.setAttribute('aria-expanded', String(isOpen));
    });
  });

  // ==========================================
  // TEMPLATE SELECTION (Cards)
  // ==========================================
  DOM.templateGrid.addEventListener('click', (e) => {
    const card = e.target.closest('.template-card');
    if (!card || card.classList.contains('disabled') || card.disabled) return;

    $$('.template-card').forEach(c => {
      c.classList.remove('active');
      if (!c.disabled) c.setAttribute('aria-pressed', 'false');
    });
    card.classList.add('active');
    card.setAttribute('aria-pressed', 'true');

    state.template = card.dataset.template;
    const label = card.querySelector('span:not(.template-card-icon)').textContent;
    DOM.headerTemplateName.innerHTML = `<i class="ph ph-file-text" aria-hidden="true"></i><span>${escapeHtml(label)}</span><span class="badge badge-mvp">MVP</span>`;
    updateSidebarVisibility();
    updatePreview();
  });

  // ==========================================
  // VISIBILIDADE CONDICIONAL DOS BLOCOS
  // ==========================================
  function updateSidebarVisibility() {
    // Linhas: só para "nome-com-linha"
    DOM.blockLines.style.display = state.template === 'nome-com-linha' ? '' : 'none';
    // Marcadores: só para "marcadores"
    DOM.blockMarkers.style.display = state.template === 'marcadores' ? '' : 'none';
  }

  // ==========================================
  // STUDENTS INPUT
  // ==========================================
  DOM.txtStudents.addEventListener('input', (e) => {
    const lines = e.target.value.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    state.students = lines;
    state.currentPage = 1;
    DOM.studentsCounter.textContent = lines.length;
    if (lines.length > 0) {
      DOM.studentsStatus.className = 'field-hint has-students';
      DOM.studentsStatus.innerHTML = `<i class="ph ph-check-circle" aria-hidden="true"></i><span>${lines.length} aluno${lines.length > 1 ? 's' : ''} identificado${lines.length > 1 ? 's' : ''}</span>`;
    } else {
      DOM.studentsStatus.className = 'field-hint';
      DOM.studentsStatus.innerHTML = `<i class="ph ph-info" aria-hidden="true"></i><span>Nenhum aluno adicionado</span>`;
    }
    updatePreview();
  });

  // ==========================================
  // OPTION CARDS (Radio buttons visuais)
  // ==========================================
  $$('.option-card input[type="radio"]').forEach(radio => {
    radio.addEventListener('change', () => {
      const name = radio.name;
      $$(`.option-card input[name="${name}"]`).forEach(r => r.closest('.option-card').classList.remove('active'));
      radio.closest('.option-card').classList.add('active');

      if (name === 'perPage') { state.perPage = parseInt(radio.value, 10); state.currentPage = 1; }
      if (name === 'orientation') { state.orientation = radio.value; }
      updatePreview();
    });
  });

  // ==========================================
  // TOGGLE SWITCHES
  // ==========================================
  DOM.chkShowName.addEventListener('change', () => {
    state.showName = DOM.chkShowName.checked;
    DOM.fieldsName.style.display = state.showName ? 'block' : 'none';
    updatePreview();
  });

  DOM.chkShowLines.addEventListener('change', () => {
    state.showLines = DOM.chkShowLines.checked;
    DOM.fieldsLines.style.display = state.showLines ? 'block' : 'none';
    updatePreview();
  });

  // ==========================================
  // SEGMENTED CONTROLS
  // ==========================================
  function initSegmented(container, callback) {
    container.querySelectorAll('.seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        container.querySelectorAll('.seg-btn').forEach(b => {
          b.classList.remove('active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
        callback(btn.dataset.value);
      });
    });
  }

  initSegmented(DOM.nameAlignControl, (val) => { state.nameAlign = val; updatePreview(); });
  initSegmented(DOM.lineSpacingControl, (val) => { state.lineSpacing = val; updatePreview(); });
  initSegmented(DOM.markerFormatControl, (val) => { state.markerFormat = val; updatePreview(); });
  initSegmented(DOM.markerSpacingControl, (val) => { state.markerSpacing = val; updatePreview(); });

  // Marcadores toggle
  DOM.chkShowMarkers.addEventListener('change', () => {
    state.showMarkers = DOM.chkShowMarkers.checked;
    DOM.fieldsMarkers.style.display = state.showMarkers ? 'block' : 'none';
    updatePreview();
  });

  // Marcadores slider + campo numérico sincronizados
  function syncMarkerCount(val) {
    val = Math.max(1, Math.min(20, parseInt(val, 10) || 1));
    state.markerCount = val;
    DOM.rngMarkerCount.value = val;
    DOM.numMarkerCount.value = val;
    DOM.valMarkerCount.textContent = val;
    updatePreview();
  }
  DOM.rngMarkerCount.addEventListener('input', () => syncMarkerCount(DOM.rngMarkerCount.value));
  DOM.numMarkerCount.addEventListener('input', () => syncMarkerCount(DOM.numMarkerCount.value));

  // Marcadores: toggle da linha
  DOM.chkMarkerLine.addEventListener('change', () => {
    state.markerLine = DOM.chkMarkerLine.checked;
    updatePreview();
  });

  // ==========================================
  // SELECTS & RANGES
  // ==========================================
  DOM.selNameStyle.addEventListener('change', () => { state.nameStyle = DOM.selNameStyle.value; updatePreview(); });

  DOM.rngNameSize.addEventListener('input', () => {
    state.nameSize = parseInt(DOM.rngNameSize.value, 10);
    DOM.valNameSize.textContent = state.nameSize + 'px';
    updatePreview();
  });

  DOM.rngLineCount.addEventListener('input', () => {
    state.lineCount = parseInt(DOM.rngLineCount.value, 10);
    DOM.valLineCount.textContent = state.lineCount;
    updatePreview();
  });

  // ==========================================
  // ZOOM
  // ==========================================
  function applyZoom() {
    DOM.a4Preview.style.transform = `scale(${state.zoom})`;
    DOM.zoomLevel.textContent = `${Math.round(state.zoom * 100)}%`;
  }
  DOM.btnZoomIn.addEventListener('click', () => { if (state.zoom < 1.5) { state.zoom = Math.round((state.zoom + 0.1) * 10) / 10; applyZoom(); } });
  DOM.btnZoomOut.addEventListener('click', () => { if (state.zoom > 0.3) { state.zoom = Math.round((state.zoom - 0.1) * 10) / 10; applyZoom(); } });

  // ==========================================
  // PAGINAÇÃO
  // ==========================================
  DOM.btnPrevPage.addEventListener('click', () => { if (state.currentPage > 1) { state.currentPage--; updatePreview(); } });
  DOM.btnNextPage.addEventListener('click', () => {
    const total = Math.ceil((state.students.length || 1) / state.perPage);
    if (state.currentPage < total) { state.currentPage++; updatePreview(); }
  });

  // ==========================================
  // AÇÕES (PRINT / CLEAR)
  // ==========================================
  DOM.btnPrint.addEventListener('click', () => window.print());
  DOM.btnClear.addEventListener('click', () => { if (confirm('Limpar todas as configurações e voltar ao início?')) location.reload(); });

  // ==========================================
  // RENDERIZAÇÃO DO PREVIEW
  // ==========================================
  function updatePreview() {
    // Orientação
    DOM.a4Preview.classList.toggle('landscape', state.orientation === 'landscape');

    // Dados
    const list = state.students.length > 0 ? state.students : ['Nome do Aluno'];
    const totalPages = Math.ceil(list.length / state.perPage);
    state.currentPage = Math.max(1, Math.min(state.currentPage, totalPages));

    const startIdx = (state.currentPage - 1) * state.perPage;
    const pageStudents = list.slice(startIdx, startIdx + state.perPage);

    // Paginação UI
    if (list.length > state.perPage) {
      DOM.pageNavigator.style.display = 'flex';
      DOM.currentPageText.textContent = `Página ${state.currentPage} de ${totalPages}`;
      DOM.studentsOnPageText.textContent = pageStudents.join(', ');
      DOM.btnPrevPage.disabled = state.currentPage === 1;
      DOM.btnNextPage.disabled = state.currentPage === totalPages;
    } else {
      DOM.pageNavigator.style.display = 'none';
    }

    // Gerar HTML
    DOM.a4Preview.innerHTML = pageStudents.map(name => renderCard(name)).join('');
  }

  function renderCard(studentName) {
    let nameHtml = '';
    if (state.showName) {
      const alignMap = { left: 'flex-start', center: 'center', right: 'flex-end' };
      let css = `font-size: ${state.nameSize}px; `;
      if (state.nameStyle === 'bold') css += 'font-weight: bold; ';
      if (state.nameStyle === 'uppercase') css += 'text-transform: uppercase; font-weight: bold; ';
      if (state.nameStyle === 'dashed') css += `color: transparent; letter-spacing: 3px;
        -webkit-text-stroke: 1.5px #888; font-family: 'Comic Neue', sans-serif;`;

      nameHtml = `<div class="aluno-nome" style="justify-content: ${alignMap[state.nameAlign]}">
        <span class="aluno-nome-texto" style="${css}">${escapeHtml(studentName)}</span>
      </div>`;
    }

    let bodyHtml = '';
    if (state.template === 'nome-com-linha' && state.showLines) {
      const spacingMap = { small: '28px', medium: '48px', large: '68px' };
      let lines = '';
      for (let i = 0; i < state.lineCount; i++) {
        lines += `<div class="aluno-linha" style="margin-bottom: ${spacingMap[state.lineSpacing]}"></div>`;
      }
      bodyHtml = `<div class="aluno-linhas">${lines}</div>`;
    }
    else if (state.template === 'pontilhados') {
      const dots = Array.from({ length: 5 }, (_, i) => `<div class="dot-circle">${i + 1}</div>`).join('');
      bodyHtml = `<div class="dots-row">${dots}</div>
        <p class="dots-instruction">Ligue os pontinhos na ordem correta</p>`;
    }
    else if (state.template === 'marcadores' && state.showMarkers) {
      const spacingMap = { small: '20px', medium: '36px', large: '52px' };
      let items = '';
      for (let i = 0; i < state.markerCount; i++) {
        let bullet = '';
        if (state.markerFormat === 'circle') bullet = '<div class="marker-bullet"></div>';
        else if (state.markerFormat === 'dash') bullet = '<div class="marker-bullet dash"></div>';
        else if (state.markerFormat === 'number') bullet = `<span class="marker-number">${i + 1}.</span>`;
        items += `<div class="marker-item" style="margin-bottom: ${spacingMap[state.markerSpacing]}">${bullet}${state.markerLine ? '<div class="marker-line"></div>' : ''}</div>`;
      }
      bodyHtml = `<div class="marker-list">${items}</div>`;
    }

    return `<div class="aluno-card">${nameHtml}${bodyHtml}</div>`;
  }

  // ==========================================
  // INIT
  // ==========================================
  applyZoom();
  updateSidebarVisibility();
  updatePreview();

});
