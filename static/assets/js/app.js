/* ==========================================================================
   Motor Frontend: Interatividade e Mock Data
   Projeto: VEM (Registro de Presença)
   Agente: José (Frontend)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    initRegistroForm();
    initDashboard();
});

/* ==========================================================================
   Estado da Aplicação
   ========================================================================== */
let presencasData = [];

// Autenticação simples para o Dashboard (RF03)
function getAdminToken() {
    let token = sessionStorage.getItem('admin_token');
    if (!token && document.getElementById('dashboard-app')) {
        token = prompt("Digite a senha (Admin Token) para acessar o Dashboard:");
        if (token) {
            sessionStorage.setItem('admin_token', token);
        } else {
            alert("Acesso negado.");
            window.location.href = '/';
        }
    }
    return token;
}

/* ==========================================================================
   Lógica do Formulário do Aluno (index.html)
   ========================================================================== */
function mostrarFormFechado(mensagem) {
    const form = document.getElementById('registro-form');
    const container = document.getElementById('registro-form-container');
    if (!form || !container) return;
    form.classList.add('hidden');
    const aviso = document.createElement('div');
    aviso.style.cssText = 'text-align:center;padding:1.5rem 0;color:var(--text-muted);';
    aviso.innerHTML = `<div style="font-size:2rem;margin-bottom:0.75rem">🔒</div><p style="font-size:1rem;font-weight:600;color:var(--text-main)">${mensagem}</p>`;
    container.appendChild(aviso);
}

async function popularSelect(selectId, tipo, placeholder) {
    const sel = document.getElementById(selectId);
    if (!sel) return;
    try {
        const res = await fetch(`/api/${tipo}`);
        const items = await res.json();
        sel.innerHTML = `<option value="" disabled selected>${placeholder}</option>`;
        items.forEach(nome => {
            const opt = document.createElement('option');
            opt.value = nome;
            opt.textContent = nome;
            sel.appendChild(opt);
        });
    } catch (e) {
        sel.querySelector('option').textContent = 'Erro ao carregar';
    }
}

function initRegistroForm() {
    const form = document.getElementById('registro-form');
    if (!form) return;

    popularSelect('aluno_faculdade', 'faculdades', 'Selecione sua instituição');
    popularSelect('aluno_curso', 'cursos', 'Selecione seu curso');


    // Mascarar campos de telefone e matricula (apenas números)
    const telInput = document.getElementById('aluno_telefone');
    const matInput = document.getElementById('aluno_matricula');

    const apenasNumeros = (e) => {
        e.target.value = e.target.value.replace(/\D/g, '');
    };

    if (telInput) telInput.addEventListener('input', apenasNumeros);
    if (matInput) matInput.addEventListener('input', apenasNumeros);

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const btnSubmit = form.querySelector('button[type="submit"]');
        const oldText = btnSubmit.textContent;
        btnSubmit.textContent = 'Enviando...';
        btnSubmit.disabled = true;

        const payload = {
            aluno_nome: document.getElementById('aluno_nome').value,
            aluno_telefone: document.getElementById('aluno_telefone').value,
            aluno_matricula: document.getElementById('aluno_matricula').value,
            aluno_faculdade: document.getElementById('aluno_faculdade').value,
            aluno_curso: document.getElementById('aluno_curso').value,
            lgpd_aceito: document.getElementById('lgpd_aceito').checked
        };

        try {
            const response = await fetch('/api/registrar', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const result = await response.json();

            if (!response.ok) {
                alert("Erro: " + (result.error || "Falha ao registrar"));
                btnSubmit.textContent = oldText;
                btnSubmit.disabled = false;
                return;
            }

            // Sucesso Vibe: Oculta formulário, mostra Check animado
            form.classList.add('hidden');
            const successScreen = document.getElementById('success-screen');
            if (successScreen) {
                successScreen.classList.remove('hidden');
            }
        } catch (error) {
            alert("Erro de conexão. O sistema fará uma tentativa offline em breve.");
            btnSubmit.textContent = oldText;
            btnSubmit.disabled = false;
        }
    });
}

/* ==========================================================================
   Lógica do Dashboard da Gestora (dashboard.html)
   ========================================================================== */
function initDashboard() {
    const dashboardContainer = document.getElementById('dashboard-app');
    if (!dashboardContainer) return;

    const token = getAdminToken();
    if (!token) return;

    loadPresencas(token);
    loadHistorico(token);
    loadCatalogo('faculdades', token);
    loadCatalogo('cursos', token);

    const exportBtn = document.getElementById('btn-exportar');
    if (exportBtn) {
        exportBtn.addEventListener('click', exportToCSV);
    }

    document.getElementById('btn-add-faculdade').addEventListener('click', () => {
        const input = document.getElementById('input-faculdade');
        adicionarItem('faculdades', input.value, token, () => { input.value = ''; });
    });
    document.getElementById('input-faculdade').addEventListener('keydown', e => {
        if (e.key === 'Enter') document.getElementById('btn-add-faculdade').click();
    });

    document.getElementById('btn-add-curso').addEventListener('click', () => {
        const input = document.getElementById('input-curso');
        adicionarItem('cursos', input.value, token, () => { input.value = ''; });
    });
    document.getElementById('input-curso').addEventListener('keydown', e => {
        if (e.key === 'Enter') document.getElementById('btn-add-curso').click();
    });
}

const PIZZA_CORES = ['#3b82f6','#8b5cf6','#06b6d4','#10b981','#f59e0b','#ef4444','#ec4899','#84cc16'];

function renderPizza(dias) {
    const svg = document.getElementById('pizza-historico');
    const legenda = document.getElementById('pizza-legenda');
    if (!svg || !legenda) return;

    const total = dias.reduce((s, d) => s + d.total, 0);
    if (total === 0) return;

    const cx = 110, cy = 110, r = 90;
    let angulo = -Math.PI / 2;
    let paths = '';

    dias.forEach((dia, i) => {
        const cor = PIZZA_CORES[i % PIZZA_CORES.length];
        const fatia = (dia.total / total) * 2 * Math.PI;
        const x1 = cx + r * Math.cos(angulo);
        const y1 = cy + r * Math.sin(angulo);
        angulo += fatia;
        const x2 = cx + r * Math.cos(angulo);
        const y2 = cy + r * Math.sin(angulo);
        const largeArc = fatia > Math.PI ? 1 : 0;
        const pct = ((dia.total / total) * 100).toFixed(1);
        const dataFmt = new Date(dia.data + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
        paths += `<path d="M${cx},${cy} L${x1.toFixed(2)},${y1.toFixed(2)} A${r},${r} 0 ${largeArc},1 ${x2.toFixed(2)},${y2.toFixed(2)} Z"
            fill="${cor}" stroke="rgba(15,23,42,0.6)" stroke-width="2">
            <title>${dataFmt}: ${dia.total} presentes (${pct}%)</title>
        </path>`;
    });

    svg.innerHTML = paths;

    legenda.innerHTML = dias.map((dia, i) => {
        const cor = PIZZA_CORES[i % PIZZA_CORES.length];
        const pct = ((dia.total / total) * 100).toFixed(1);
        const dataFmt = new Date(dia.data + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' });
        return `<li class="pizza-legenda-item">
            <span class="pizza-cor" style="background:${cor}"></span>
            <span>${dataFmt}</span>
            <span class="pizza-val">${dia.total} <small>(${pct}%)</small></span>
        </li>`;
    }).join('');
}

async function loadHistorico(token) {
    const container = document.getElementById('historico-lista');
    if (!container) return;
    try {
        const res = await fetch('/api/historico', { headers: { 'X-Admin-Token': token } });
        const dias = await res.json();

        if (!dias.length) {
            container.innerHTML = '<p style="color:var(--text-muted);font-size:0.875rem">Nenhum registro de dias anteriores.</p>';
            return;
        }

        renderPizza(dias);

        container.innerHTML = dias.map((dia, i) => {
            const dataFmt = new Date(dia.data + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });
            const cor = PIZZA_CORES[i % PIZZA_CORES.length];
            const linhas = dia.presencas.map(p =>
                `<tr><td>${p.aluno_nome}</td><td>${p.aluno_faculdade}</td><td>${p.aluno_curso}</td><td>${p.horario}</td></tr>`
            ).join('');
            return `
            <div class="historico-dia">
                <button class="historico-header" onclick="toggleHistorico(${i})">
                    <span class="pizza-cor" style="background:${cor};margin-right:0.5rem;flex-shrink:0"></span>
                    <span>${dataFmt}</span>
                    <span class="historico-badge">${dia.total} presentes</span>
                    <span class="historico-chevron" id="chev-${i}">▼</span>
                </button>
                <div class="historico-detalhe hidden" id="hist-${i}">
                    <table>
                        <thead><tr><th>Nome</th><th>Faculdade</th><th>Curso</th><th>Horário</th></tr></thead>
                        <tbody>${linhas}</tbody>
                    </table>
                </div>
            </div>`;
        }).join('');
    } catch (e) {
        console.error('Erro ao carregar histórico:', e);
    }
}

function toggleHistorico(i) {
    const detalhe = document.getElementById(`hist-${i}`);
    const chev = document.getElementById(`chev-${i}`);
    if (!detalhe) return;
    detalhe.classList.toggle('hidden');
    chev.textContent = detalhe.classList.contains('hidden') ? '▼' : '▲';
}

async function loadCatalogo(tipo, token) {
    try {
        const res = await fetch(`/api/${tipo}`, { headers: { 'X-Admin-Token': token } });
        const items = await res.json();
        renderCatalogo(tipo, items, token);
    } catch (e) {
        console.error(`Erro ao carregar ${tipo}:`, e);
    }
}

function renderCatalogo(tipo, items, token) {
    const ul = document.getElementById(`list-${tipo}`);
    if (!ul) return;
    ul.innerHTML = '';
    if (items.length === 0) {
        ul.innerHTML = '<li style="color:var(--text-muted);font-size:0.85rem;padding:0.5rem 0">Nenhum item cadastrado.</li>';
        return;
    }
    items.forEach(nome => {
        const li = document.createElement('li');
        li.className = 'catalog-item';
        li.innerHTML = `<span title="${nome}">${nome}</span><button class="btn-delete" aria-label="Remover ${nome}">Remover</button>`;
        li.querySelector('.btn-delete').addEventListener('click', () => removerItem(tipo, nome, token));
        ul.appendChild(li);
    });
}

async function adicionarItem(tipo, nome, token, onSuccess) {
    nome = nome.trim();
    if (!nome) return;
    try {
        const res = await fetch(`/api/${tipo}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-Admin-Token': token },
            body: JSON.stringify({ nome })
        });
        if (res.status === 409) { alert('Já existe.'); return; }
        if (!res.ok) { alert('Erro ao adicionar.'); return; }
        onSuccess();
        loadCatalogo(tipo, token);
    } catch (e) {
        alert('Erro de conexão.');
    }
}

async function removerItem(tipo, nome, token) {
    if (!confirm(`Remover "${nome}"?`)) return;
    try {
        const res = await fetch(`/api/${tipo}/${encodeURIComponent(nome)}`, {
            method: 'DELETE',
            headers: { 'X-Admin-Token': token }
        });
        if (!res.ok) { alert('Erro ao remover.'); return; }
        loadCatalogo(tipo, token);
    } catch (e) {
        alert('Erro de conexão.');
    }
}

async function loadPresencas(token) {
    try {
        const response = await fetch('/api/presencas', {
            headers: { 'X-Admin-Token': token }
        });

        if (response.status === 401) {
            sessionStorage.removeItem('admin_token');
            alert("Token inválido.");
            window.location.reload();
            return;
        }

        if (!response.ok) throw new Error("Falha ao carregar dados");

        presencasData = await response.json();
        
        renderStats();
        renderCharts();
        renderTable();
        renderTransporte();
    } catch (error) {
        console.error(error);
        alert("Erro ao carregar o dashboard. O banco de dados pode estar offline.");
    }
}

function sugerirTransporte(total) {
    if (total === 0) return '—';
    const frotas = [
        { nome: 'Ônibus', capacidade: 50 },
        { nome: 'Micro-ônibus', capacidade: 30 },
        { nome: 'Van', capacidade: 15 },
    ];
    const partes = [];
    let restante = total;
    for (const v of frotas) {
        const qtd = Math.floor(restante / v.capacidade);
        if (qtd > 0) { partes.push(`${qtd}× ${v.nome}`); restante -= qtd * v.capacidade; }
    }
    if (restante > 0) partes.push('1× Van');
    return partes.join(' + ');
}

function renderTransporte() {
    const el = document.getElementById('stat-transporte');
    if (!el) return;
    el.textContent = sugerirTransporte(presencasData.length);
}

function renderStats() {
    document.getElementById('stat-total').textContent = presencasData.length;
    
    // Contar faculdades únicas
    const faculdades = new Set(presencasData.map(p => p.aluno_faculdade));
    document.getElementById('stat-faculdades').textContent = faculdades.size;

    // Contar cursos únicos
    const cursos = new Set(presencasData.map(p => p.aluno_curso));
    document.getElementById('stat-cursos').textContent = cursos.size;
}

function renderCharts() {
    // Agrupar por faculdade
    const countFaculdade = presencasData.reduce((acc, p) => {
        acc[p.aluno_faculdade] = (acc[p.aluno_faculdade] || 0) + 1;
        return acc;
    }, {});

    const chartFaculdade = document.getElementById('chart-faculdade');
    if (chartFaculdade) {
        chartFaculdade.innerHTML = '';
        const maxVal = Math.max(...Object.values(countFaculdade));
        
        for (const [fac, count] of Object.entries(countFaculdade)) {
            const perc = (count / maxVal) * 100;
            chartFaculdade.innerHTML += `
                <div class="bar-row">
                    <div class="bar-label" title="${fac}">${fac}</div>
                    <div class="bar-track">
                        <div class="bar-fill" style="width: 0%" data-target="${perc}%">${count}</div>
                    </div>
                </div>
            `;
        }
    }

    // Agrupar por curso
    const countCurso = presencasData.reduce((acc, p) => {
        acc[p.aluno_curso] = (acc[p.aluno_curso] || 0) + 1;
        return acc;
    }, {});

    const chartCurso = document.getElementById('chart-curso');
    if (chartCurso) {
        chartCurso.innerHTML = '';
        const maxValC = Math.max(...Object.values(countCurso));

        for (const [curso, count] of Object.entries(countCurso)) {
            const perc = (count / maxValC) * 100;
            chartCurso.innerHTML += `
                <div class="bar-row">
                    <div class="bar-label" title="${curso}">${curso}</div>
                    <div class="bar-track">
                        <div class="bar-fill" style="width: 0%" data-target="${perc}%">${count}</div>
                    </div>
                </div>
            `;
        }
    }

    // Animar as barras após um pequeno delay
    setTimeout(() => {
        document.querySelectorAll('.bar-fill').forEach(bar => {
            bar.style.width = bar.getAttribute('data-target');
        });
    }, 100);
}

const TABELA_LIMITE = 10;
let tabelaExpandida = false;

function renderTable() {
    const tbody = document.getElementById('table-body');
    const btn = document.getElementById('btn-toggle-tabela');
    if (!tbody) return;

    const dados = tabelaExpandida ? presencasData : presencasData.slice(0, TABELA_LIMITE);

    tbody.innerHTML = dados.map(p => {
        const hora = new Date(p.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        return `<tr>
            <td>${p.aluno_nome}</td>
            <td>${p.aluno_telefone}</td>
            <td>${p.aluno_matricula}</td>
            <td>${p.aluno_faculdade}</td>
            <td>${p.aluno_curso}</td>
            <td>${hora}</td>
        </tr>`;
    }).join('');

    if (btn) {
        if (presencasData.length <= TABELA_LIMITE) {
            btn.style.display = 'none';
        } else {
            btn.style.display = 'inline-flex';
            btn.textContent = tabelaExpandida
                ? `Mostrar menos ▲`
                : `Mostrar mais (${presencasData.length - TABELA_LIMITE} ocultos) ▼`;
            btn.onclick = () => {
                tabelaExpandida = !tabelaExpandida;
                renderTable();
            };
        }
    }
}

function exportToCSV() {
    // Cabeçalhos (schema)
    let csvContent = "\uFEFF"; // BOM para UTF-8 no Excel
    csvContent += "Nome,Telefone,Matrícula,Faculdade,Curso,Horário\r\n";

    presencasData.forEach(p => {
        const row = [
            `"${p.aluno_nome}"`,
            `"${p.aluno_telefone}"`,
            `"${p.aluno_matricula}"`,
            `"${p.aluno_faculdade}"`,
            `"${p.aluno_curso}"`,
            `"${p.timestamp}"`
        ];
        csvContent += row.join(",") + "\r\n";
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "lista_presenca_VEM.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}
