/**
 * Dashboard Plantas JavaScript
 * Gráficos específicos para o painel de plantas
 */

google.charts.load('current', {
  packages: ['corechart', 'geochart', 'bar']
});

let currentTopLimit = 10;

google.charts.setOnLoadCallback(initPlantasDashboard);

function initPlantasDashboard() {
  setupTopPlantasButtons();
  loadPlantasDashboard();
}

function setupTopPlantasButtons() {
  const buttons = document.querySelectorAll('.top-plantas-btn');
  buttons.forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const limit = parseInt(e.target.dataset.limit);
      buttons.forEach(b => {
        b.classList.remove('bg-forest-600', 'text-white', 'hover:bg-forest-700');
        b.classList.add('bg-gray-200', 'text-gray-700', 'hover:bg-gray-300');
      });
      e.target.classList.remove('bg-gray-200', 'text-gray-700', 'hover:bg-gray-300');
      e.target.classList.add('bg-forest-600', 'text-white', 'hover:bg-forest-700');
      currentTopLimit = limit;
      await loadTopPlantasChart(getFilters());
    });
  });
}

async function loadPlantasDashboard() {
  const filters = getFilters();
  await Promise.all([
    loadSummaryCards(filters),
    loadMapState(filters),
    loadOriginChart(filters),
    loadUseTypeChart(filters),
    loadBiomeChart(filters),
    loadTopPlantasChart(filters),
    loadUsesTable(filters),
  ]);
}

function getFilters() {
  return {
    estado: document.getElementById('pf-estado')?.value || '',
    tipo: document.getElementById('pf-tipo')?.value || '',
    anoInicio: document.getElementById('pf-ano-inicio')?.value || '',
    anoFim: document.getElementById('pf-ano-fim')?.value || '',
  };
}

function buildQueryString(filters) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

// ─── Summary Cards ─────────────────────────────────────────────────────────

async function loadSummaryCards(filters) {
  try {
    const res = await fetch(`/painel/plantas/api/stats/summary${buildQueryString(filters)}`);
    const data = await res.json();
    document.getElementById('plantas-total').textContent = (data.total || 0).toLocaleString('pt-BR');
    document.getElementById('plantas-nativas').textContent = (data.nativas || 0).toLocaleString('pt-BR');
    document.getElementById('plantas-exoticas').textContent = (data.exoticas || 0).toLocaleString('pt-BR');
    document.getElementById('plantas-tipos-uso').textContent = (data.tiposUso || 0).toLocaleString('pt-BR');
  } catch (err) {
    console.error('Erro ao carregar summary cards:', err);
    ['plantas-total', 'plantas-nativas', 'plantas-exoticas', 'plantas-tipos-uso'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = '-';
    });
  }
}

// ─── Mapa: Plantas por Estado ───────────────────────────────────────────────

async function loadMapState(filters) {
  const el = document.getElementById('plantas-map-state');
  if (!el) return;
  try {
    const res = await fetch(`/painel/api/stats/plants-by-state${buildQueryString(filters)}`);
    const data = await res.json();
    if (!data.length) { el.innerHTML = '<p class="text-gray-500 text-center py-8">Sem dados</p>'; return; }

    const tableData = new google.visualization.DataTable();
    tableData.addColumn('string', 'Estado');
    tableData.addColumn('number', 'Plantas');
    const stateMap = {
      'Acre': 'BR-AC', 'Alagoas': 'BR-AL', 'Amapá': 'BR-AP', 'Amazonas': 'BR-AM',
      'Bahia': 'BR-BA', 'Ceará': 'BR-CE', 'Distrito Federal': 'BR-DF',
      'Espírito Santo': 'BR-ES', 'Goiás': 'BR-GO', 'Maranhão': 'BR-MA',
      'Mato Grosso': 'BR-MT', 'Mato Grosso do Sul': 'BR-MS', 'Minas Gerais': 'BR-MG',
      'Pará': 'BR-PA', 'Paraíba': 'BR-PB', 'Paraná': 'BR-PR', 'Pernambuco': 'BR-PE',
      'Piauí': 'BR-PI', 'Rio de Janeiro': 'BR-RJ', 'Rio Grande do Norte': 'BR-RN',
      'Rio Grande do Sul': 'BR-RS', 'Rondônia': 'BR-RO', 'Roraima': 'BR-RR',
      'Santa Catarina': 'BR-SC', 'São Paulo': 'BR-SP', 'Sergipe': 'BR-SE',
      'Tocantins': 'BR-TO'
    };
    data.forEach(item => {
      const code = stateMap[item.state];
      if (code) tableData.addRow([code, item.count]);
    });

    const chart = new google.visualization.GeoChart(el);
    chart.draw(tableData, {
      region: 'BR', resolution: 'provinces',
      colorAxis: { colors: ['#d1fae5', '#16a34a'] },
      backgroundColor: '#f9fafb',
      datalessRegionColor: '#e5e7eb',
      legend: 'none',
    });
  } catch (err) {
    console.error('Erro mapa plantas por estado:', err);
    el.innerHTML = '<p class="text-red-500 text-center py-8">Erro ao carregar mapa</p>';
  }
}

// ─── Gráfico de Origem ──────────────────────────────────────────────────────

async function loadOriginChart(filters) {
  const el = document.getElementById('plantas-chart-origin');
  if (!el) return;
  try {
    const res = await fetch(`/painel/plantas/api/stats/by-origin${buildQueryString(filters)}`);
    const data = await res.json();
    if (!data.length) { el.innerHTML = '<p class="text-gray-500 text-center py-8">Sem dados</p>'; return; }

    const tableData = new google.visualization.DataTable();
    tableData.addColumn('string', 'Origem');
    tableData.addColumn('number', 'Espécies');
    data.forEach(item => tableData.addRow([item.origem, item.count]));

    const colors = { 'Nativa': '#16a34a', 'Exótica': '#3b82f6', 'Cultivada': '#f59e0b', 'Não informada': '#9ca3af' };
    const sliceColors = data.map(item => ({ color: colors[item.origem] || '#6b7280' }));

    const chart = new google.visualization.PieChart(el);
    chart.draw(tableData, {
      pieHole: 0.4,
      colors: data.map(item => colors[item.origem] || '#6b7280'),
      slices: sliceColors,
      legend: { position: 'right', textStyle: { fontSize: 13 } },
      chartArea: { width: '90%', height: '85%' },
      tooltip: { text: 'both' },
      backgroundColor: 'transparent',
    });
  } catch (err) {
    console.error('Erro gráfico origem:', err);
    el.innerHTML = '<p class="text-red-500 text-center py-8">Erro ao carregar gráfico</p>';
  }
}

// ─── Gráfico de Tipo de Uso ─────────────────────────────────────────────────

async function loadUseTypeChart(filters) {
  const el = document.getElementById('plantas-chart-use-type');
  if (!el) return;
  try {
    const res = await fetch(`/painel/plantas/api/stats/by-use-type${buildQueryString(filters)}`);
    const data = await res.json();
    if (!data.length) { el.innerHTML = '<p class="text-gray-500 text-center py-8">Sem dados</p>'; return; }

    const tableData = new google.visualization.DataTable();
    tableData.addColumn('string', 'Tipo de Uso');
    tableData.addColumn('number', 'Registros');
    tableData.addColumn({ type: 'string', role: 'style' });
    data.forEach(item => tableData.addRow([item.tipoUso, item.count, 'color: #16a34a']));

    const chart = new google.visualization.BarChart(el);
    chart.draw(tableData, {
      legend: 'none',
      hAxis: { minValue: 0, textStyle: { fontSize: 12 } },
      vAxis: { textStyle: { fontSize: 12 } },
      chartArea: { width: '65%', height: '85%' },
      backgroundColor: 'transparent',
      bar: { groupWidth: '70%' },
    });
  } catch (err) {
    console.error('Erro gráfico tipo de uso:', err);
    el.innerHTML = '<p class="text-red-500 text-center py-8">Erro ao carregar gráfico</p>';
  }
}

// ─── Gráfico de Bioma ───────────────────────────────────────────────────────

async function loadBiomeChart(filters) {
  const el = document.getElementById('plantas-chart-biome');
  if (!el) return;
  try {
    const res = await fetch(`/painel/plantas/api/stats/by-biome${buildQueryString(filters)}`);
    const data = await res.json();
    if (!data.length) { el.innerHTML = '<p class="text-gray-500 text-center py-8">Sem dados</p>'; return; }

    const biomeColors = {
      'Amazônia': '#15803d',
      'Cerrado': '#ca8a04',
      'Mata Atlântica': '#16a34a',
      'Caatinga': '#b45309',
      'Pampa': '#65a30d',
      'Pantanal': '#0284c7',
    };

    const tableData = new google.visualization.DataTable();
    tableData.addColumn('string', 'Bioma');
    tableData.addColumn('number', 'Registros');
    tableData.addColumn({ type: 'string', role: 'style' });
    data.forEach(item => tableData.addRow([
      item.bioma, item.count,
      `color: ${biomeColors[item.bioma] || '#6b7280'}`
    ]));

    const chart = new google.visualization.BarChart(el);
    chart.draw(tableData, {
      legend: 'none',
      hAxis: { minValue: 0, textStyle: { fontSize: 12 } },
      vAxis: { textStyle: { fontSize: 12 } },
      chartArea: { width: '65%', height: '85%' },
      backgroundColor: 'transparent',
      bar: { groupWidth: '70%' },
    });
  } catch (err) {
    console.error('Erro gráfico bioma:', err);
    el.innerHTML = '<p class="text-red-500 text-center py-8">Erro ao carregar gráfico</p>';
  }
}

// ─── Top Plantas Chart ──────────────────────────────────────────────────────

async function loadTopPlantasChart(filters) {
  const el = document.getElementById('plantas-chart-top');
  if (!el) return;
  try {
    const qs = buildQueryString({ ...filters, limit: currentTopLimit });
    const res = await fetch(`/painel/api/stats/top-plants${qs}`);
    const data = await res.json();
    if (!data.length) { el.innerHTML = '<p class="text-gray-500 text-center py-8">Sem dados</p>'; return; }

    const tableData = new google.visualization.DataTable();
    tableData.addColumn('string', 'Planta');
    tableData.addColumn('number', 'Citações');
    tableData.addColumn({ type: 'string', role: 'style' });
    tableData.addColumn({ type: 'string', role: 'tooltip' });

    // Invertido: menor index = menor barra no topo (Google Charts BarChart inverte)
    [...data].reverse().forEach(item => {
      const label = item.nomeCientifico || item.nomeVernacular || '(sem nome)';
      const shortLabel = label.length > 35 ? label.substring(0, 33) + '…' : label;
      const tooltip = `${label}${item.nomeVernacular ? '\n' + item.nomeVernacular : ''}\nCitações: ${item.count}`;
      tableData.addRow([shortLabel, item.count, 'color: #f59e0b', tooltip]);
    });

    const rowHeight = 32;
    const chartHeight = Math.max(300, data.length * rowHeight + 60);
    el.style.minHeight = `${chartHeight}px`;

    const chart = new google.visualization.BarChart(el);
    chart.draw(tableData, {
      legend: 'none',
      hAxis: { minValue: 0, textStyle: { fontSize: 12 }, gridlines: { count: 5 } },
      vAxis: { textStyle: { fontSize: 12 } },
      chartArea: { width: '60%', height: '90%' },
      backgroundColor: 'transparent',
      bar: { groupWidth: '75%' },
      tooltip: { isHtml: false },
    });
  } catch (err) {
    console.error('Erro gráfico top plantas:', err);
    el.innerHTML = '<p class="text-red-500 text-center py-8">Erro ao carregar gráfico</p>';
  }
}

// ─── Tabela: Plantas com mais tipos de uso ──────────────────────────────────

async function loadUsesTable(filters) {
  const el = document.getElementById('plantas-table-uses');
  if (!el) return;
  try {
    const qs = buildQueryString({ ...filters, limit: 20 });
    const res = await fetch(`/painel/api/stats/top-plants${qs}`);
    const data = await res.json();

    if (!data.length) {
      el.innerHTML = '<p class="text-gray-500 text-center py-4">Sem dados</p>';
      return;
    }

    // Ordena pelo número de comunidades (proxy para diversidade de uso)
    const sorted = [...data].sort((a, b) => (b.communityCount || 0) - (a.communityCount || 0));

    const rows = sorted.map(item => `
      <tr class="hover:bg-gray-50">
        <td class="col-text"><em>${item.nomeCientifico || '-'}</em></td>
        <td class="col-text">${item.nomeVernacular || '-'}</td>
        <td class="col-number">${item.count}</td>
        <td class="col-number">${item.communityCount || 0}</td>
        <td class="col-number">${item.referenceCount || 0}</td>
      </tr>
    `).join('');

    el.innerHTML = `
      <table class="dashboard-table">
        <thead>
          <tr>
            <th class="col-text">Nome Científico</th>
            <th class="col-text">Nome Vernacular</th>
            <th class="col-number">Citações</th>
            <th class="col-number">Comunidades</th>
            <th class="col-number">Referências</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `;
  } catch (err) {
    console.error('Erro tabela plantas:', err);
    el.innerHTML = '<p class="text-red-500 text-center py-4">Erro ao carregar tabela</p>';
  }
}

// ─── Redimensionamento ──────────────────────────────────────────────────────

let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => loadPlantasDashboard(), 250);
});
