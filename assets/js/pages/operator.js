document.addEventListener('DOMContentLoaded', () => {
  const loggedUser = JSON.parse(localStorage.getItem('setupmaster_logged_user'));
  if (loggedUser) {
    const nameEl = document.getElementById('op-user-name');
    if (nameEl) nameEl.textContent = loggedUser.fullname;
  }

  const btnLogout = document.getElementById('btn-logout');
  if (btnLogout) {
    btnLogout.addEventListener('click', () => {
      localStorage.removeItem('setupmaster_logged_user');
      window.location.href = '../index.html';
    });
  }

  const selectMachine = document.getElementById('op-machine-select');
  const currentPartEl = document.getElementById('op-current-part');
  const currentMetaEl = document.getElementById('op-current-meta');
  const selectNextPart = document.getElementById('op-next-part-select');
  const nextMetaEl = document.getElementById('op-next-meta');

  const listRemove = document.getElementById('op-list-remove');
  const listAdd = document.getElementById('op-list-add');
  const listKeep = document.getElementById('op-list-keep');

  const countRemove = document.getElementById('count-remove');
  const countAdd = document.getElementById('count-add');
  const countKeep = document.getElementById('count-keep');

  const progressText = document.getElementById('op-progress-text');
  const progressFill = document.getElementById('op-progress-fill');
  const statusBadge = document.getElementById('op-status-badge');
  const btnFinish = document.getElementById('btn-finish-setup');

  const historyList = document.getElementById('op-history-list');
  const historyCount = document.getElementById('history-count');

  // Cronômetro SMED
  let timerSeconds = 0;
  let timerInterval = null;
  const timerDisplay = document.getElementById('op-setup-timer');
  const btnToggleTimer = document.getElementById('btn-toggle-timer');

  function formatTime(totalSeconds) {
    const mins = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
    const secs = String(totalSeconds % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  }

  function startTimer() {
    if (timerInterval) return;
    btnToggleTimer.textContent = 'PAUSAR';
    btnToggleTimer.classList.add('running');
    timerInterval = setInterval(() => {
      timerSeconds++;
      timerDisplay.textContent = formatTime(timerSeconds);
    }, 1000);
  }

  function pauseTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    btnToggleTimer.textContent = 'RETOMAR';
    btnToggleTimer.classList.remove('running');
  }

  function resetTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    timerSeconds = 0;
    timerDisplay.textContent = '00:00';
    btnToggleTimer.textContent = 'INICIAR';
    btnToggleTimer.classList.remove('running');
  }

  btnToggleTimer.addEventListener('click', () => {
    if (timerInterval) {
      pauseTimer();
    } else {
      startTimer();
    }
  });

  // Dados de Máquinas e Peças
  const machines = (typeof mockDatabase !== 'undefined' && mockDatabase.maquinas) ? mockDatabase.maquinas : [];
  const parts = (typeof mockDatabase !== 'undefined' && mockDatabase.pecas) ? mockDatabase.pecas : [];
  let currentPart = parts[0] || null;

  function populateMachines() {
    selectMachine.innerHTML = '';
    if (machines.length === 0) {
      selectMachine.innerHTML = '<option value="1">Torno CNC ROMI 0101-TRN (TORNO CNC)</option>';
      return;
    }
    machines.forEach(m => {
      const opt = document.createElement('option');
      opt.value = m.id_machine;
      opt.textContent = `${m.machine_name} (${m.machine_type}) — ${m.status || 'Disponível'}`;
      selectMachine.appendChild(opt);
    });
  }

  function populateNextParts() {
    selectNextPart.innerHTML = '';
    parts.forEach(p => {
      const opt = document.createElement('option');
      opt.value = p.id_part;
      opt.textContent = `${p.part_code} - ${p.name}`;
      selectNextPart.appendChild(opt);
    });

    if (parts.length > 1) {
      selectNextPart.value = parts[1].id_part;
    }
  }

  function updateChecklistProgress() {
    const checkboxes = document.querySelectorAll('.op-action-checkbox');
    const total = checkboxes.length;
    const checked = Array.from(checkboxes).filter(cb => cb.checked).length;

    const percent = total === 0 ? 100 : Math.round((checked / total) * 100);
    progressText.textContent = `${checked} de ${total} ações concluídas (${percent}%)`;
    progressFill.style.width = `${percent}%`;

    if (checked === total) {
      progressFill.classList.add('complete');
      statusBadge.textContent = 'CHECKLIST CONCLUÍDO';
      statusBadge.className = 'op-status-badge ready';
      btnFinish.disabled = false;
      btnFinish.textContent = 'CONFIRMAR E LIBERAR MÁQUINA \u2192';
    } else {
      progressFill.classList.remove('complete');
      statusBadge.textContent = 'AGUARDANDO CHECKLIST';
      statusBadge.className = 'op-status-badge pending';
      btnFinish.disabled = true;
      btnFinish.textContent = `COMPLETE O CHECKLIST (${checked}/${total}) PARA LIBERAR`;
    }
  }

  function compareAndRenderSetup() {
    if (!currentPart || parts.length === 0) return;

    const nextPartId = Number(selectNextPart.value);
    const nextPart = parts.find(p => p.id_part === nextPartId) || parts[0];

    currentPartEl.textContent = `${currentPart.part_code} - ${currentPart.name}`;
    currentMetaEl.textContent = `${currentPart.tools.length} ferramentas no magazine`;
    nextMetaEl.textContent = `${nextPart.tools.length} ferramentas necessárias • ${nextPart.manufacturer || 'Usinagem'}`;

    const currentIds = new Set(currentPart.tools.map(t => t.id_tool));
    const nextIds = new Set(nextPart.tools.map(t => t.id_tool));

    const toRemove = currentPart.tools.filter(t => !nextIds.has(t.id_tool));
    const toAdd = nextPart.tools.filter(t => !currentIds.has(t.id_tool));
    const toKeep = nextPart.tools.filter(t => currentIds.has(t.id_tool));

    countRemove.textContent = toRemove.length;
    countAdd.textContent = toAdd.length;
    countKeep.textContent = toKeep.length;

    listRemove.innerHTML = toRemove.length
      ? toRemove.map((t, idx) => `
          <li>
            <input type="checkbox" class="op-action-checkbox" id="rem-${t.id_tool}-${idx}">
            <label for="rem-${t.id_tool}-${idx}">
              <strong>T0${t.id_tool} - ${t.tool_name}</strong>
              <small>${t.tool_type} • ${t.supplier || 'Padrão'}</small>
            </label>
          </li>
        `).join('')
      : '<li><span>Nenhuma ferramenta precisa ser removida.</span></li>';

    listAdd.innerHTML = toAdd.length
      ? toAdd.map((t, idx) => `
          <li>
            <input type="checkbox" class="op-action-checkbox" id="add-${t.id_tool}-${idx}">
            <label for="add-${t.id_tool}-${idx}">
              <strong>T0${t.id_tool} - ${t.tool_name}</strong>
              <small>${t.insert_type || t.tool_type} • ${t.supplier || 'Padrão'}</small>
            </label>
          </li>
        `).join('')
      : '<li><span>Nenhuma ferramenta nova necessária.</span></li>';

    listKeep.innerHTML = toKeep.length
      ? toKeep.map(t => `
          <li>
            <span><strong>T0${t.id_tool} - ${t.tool_name}</strong><small>Já montada e zerada</small></span>
          </li>
        `).join('')
      : '<li><span>Nenhuma ferramenta reaproveitada.</span></li>';

    document.querySelectorAll('.op-action-checkbox').forEach(cb => {
      cb.addEventListener('change', (e) => {
        const li = e.target.closest('li');
        if (li) li.classList.toggle('checked', e.target.checked);
        if (!timerInterval && timerSeconds === 0) startTimer();
        updateChecklistProgress();
      });
    });

    updateChecklistProgress();
  }

  selectNextPart.addEventListener('change', () => {
    resetTimer();
    compareAndRenderSetup();
  });

  // Histórico no LocalStorage
  function renderHistory() {
    const logs = JSON.parse(localStorage.getItem('setupmaster_operator_logs')) || [];
    historyCount.textContent = `${logs.length} registro(s)`;

    if (logs.length === 0) {
      historyList.innerHTML = '<p class="empty-history">Nenhum setup finalizado ou ocorrência registrada neste turno.</p>';
      return;
    }

    historyList.innerHTML = logs.map(log => `
      <div class="history-item ${log.type === 'incident' ? 'incident' : ''}">
        <div>
          <strong>${log.title}</strong>
          <div><small>${log.details}</small></div>
        </div>
        <small>${log.timestamp}</small>
      </div>
    `).join('');
  }

  function pushLog(type, title, details) {
    const logs = JSON.parse(localStorage.getItem('setupmaster_operator_logs')) || [];
    const now = new Date();
    const timestamp = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    logs.unshift({ type, title, details, timestamp });
    localStorage.setItem('setupmaster_operator_logs', JSON.stringify(logs.slice(0, 10)));
    renderHistory();
  }

  // Finalizar Setup
  btnFinish.addEventListener('click', () => {
    const nextPartId = Number(selectNextPart.value);
    const nextPart = parts.find(p => p.id_part === nextPartId) || parts[0];
    const machineName = selectMachine.options[selectMachine.selectedIndex]?.text.split('—')[0].trim() || 'CNC';
    const duration = timerSeconds > 0 ? formatTime(timerSeconds) : '00:45';

    pushLog(
      'setup',
      `Setup Concluído: ${currentPart.part_code} \u2192 ${nextPart.part_code}`,
      `Máquina: ${machineName} • Tempo SMED: ${duration} • Operador: ${loggedUser?.fullname || 'Operador CNC'}`
    );

    currentPart = nextPart;
    resetTimer();
    compareAndRenderSetup();
  });

  // Modais (Ficha Técnica & Reportar Avaria)
  const modalDatasheet = document.getElementById('modal-datasheet');
  const modalIncident = document.getElementById('modal-incident');

  document.getElementById('btn-open-datasheet').addEventListener('click', () => {
    const nextPartId = Number(selectNextPart.value);
    const targetPart = parts.find(p => p.id_part === nextPartId) || currentPart;
    if (targetPart) {
      document.getElementById('ds-part-title').textContent = `Ficha Técnica: ${targetPart.name}`;
      document.getElementById('ds-part-code').textContent = `${targetPart.part_code} • ${targetPart.manufacturer || 'Usinagem Padrão'}`;
      document.getElementById('ds-part-img').src = targetPart.image || '../assets/images/fundo-cnc.png';
    }
    modalDatasheet.classList.remove('hidden');
  });

  document.getElementById('btn-open-incident').addEventListener('click', () => {
    modalIncident.classList.remove('hidden');
  });

  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-close-modal');
      document.getElementById(targetId).classList.add('hidden');
    });
  });

  document.getElementById('form-incident').addEventListener('submit', (e) => {
    e.preventDefault();
    const type = document.getElementById('incident-type').value;
    const tool = document.getElementById('incident-tool').value.trim();
    const notes = document.getElementById('incident-notes').value.trim();

    pushLog(
      'incident',
      `Alerta: ${type}${tool ? ` (${tool})` : ''}`,
      notes
    );

    e.target.reset();
    modalIncident.classList.add('hidden');
  });

  populateMachines();
  populateNextParts();
  compareAndRenderSetup();
  renderHistory();
});