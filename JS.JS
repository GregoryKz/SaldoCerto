(() => {
  const loginScreen = document.getElementById("login-screen");
  const dashboardShell = document.getElementById("dashboard-shell");
  const loginForm = document.getElementById("login-form");
  const emailInput = document.getElementById("email");
  const senhaInput = document.getElementById("senha");
  const togglePasswordBtn = document.getElementById("togglePassword");
  const eyeIcon = document.getElementById("eyeIcon");
  const btnLogout = document.getElementById("btn-logout");

  const appContent = document.getElementById("app-content");
  const navLinks = document.querySelectorAll(".nav-link");
  const globalSearch = document.getElementById("global-search");

  function showToast(message = "Operação concluída.") {
    const toast = document.getElementById("saldocerto-toast");
    const toastMsg = document.getElementById("saldocerto-toast-msg");
    if (!toast || !toastMsg) return;

    toastMsg.textContent = message;
    toast.classList.remove("translate-y-20", "opacity-0", "pointer-events-none");

    clearTimeout(window.__scToastTimer);
    window.__scToastTimer = setTimeout(() => {
      toast.classList.add("translate-y-20", "opacity-0", "pointer-events-none");
    }, 2600);
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function parseValorMonetario(valorStr) {
    if (typeof valorStr === "number") return valorStr;
    const limpo = String(valorStr || "")
      .replace(/[^\d,.-]/g, "")
      .replace(/\.(?=\d{3})/g, "")
      .replace(",", ".");
    const num = parseFloat(limpo);
    return Number.isFinite(num) ? num : 0;
  }

  // ==========================================
  // SALDOCERTO - SISTEMA DE ARMAZENAMENTO
  // ==========================================

  const STORAGE_KEY = "saldocerto_dados";

  const METAS_INICIAIS = [
    {
      id: "meta-1",
      titulo: "Reserva de Emergência (6 meses)",
      categoria: "Segurança",
      alvo: 18000,
      atual: 11700,
      aporteMensal: 900,
      prazo: "2027-05-30",
      icone: "shield"
    },
    {
      id: "meta-2",
      titulo: "Setup & Notebook Novo",
      categoria: "Carreira & Estudos",
      alvo: 6500,
      atual: 4200,
      aporteMensal: 550,
      prazo: "2027-02-28",
      icone: "laptop_mac"
    },
    {
      id: "meta-3",
      titulo: "Viagem Férias no Litoral",
      categoria: "Lazer",
      alvo: 3500,
      atual: 1450,
      aporteMensal: 350,
      prazo: "2027-04-15",
      icone: "beach_access"
    }
  ];

  function carregarDados() {
    const dadosSalvos = localStorage.getItem(STORAGE_KEY);

    if (dadosSalvos) {
      try {
        const parsed = JSON.parse(dadosSalvos);
        if (!Array.isArray(parsed.metas) || parsed.metas.length === 0) {
          parsed.metas = [...METAS_INICIAIS];
        }
        return parsed;
      } catch (erro) {
        console.error("Erro ao carregar dados:", erro);
      }
    }

    return {
      entradas: [],
      gastos: [],
      contas: [],
      metas: [...METAS_INICIAIS],
      categorias: {
        entradas: ["Salário", "Serviços", "Investimentos", "Extra"],
        gastos: ["Moradia", "Alimentação", "Transporte", "Saúde", "Lazer", "Outros"]
      },
      temaEscuro: false
    };
  }

  let dadosFinanceiros = carregarDados();

  function salvarDados() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dadosFinanceiros));
      return true;
    } catch (erro) {
      console.error("Erro ao salvar dados:", erro);
      showToast("Não foi possível salvar os dados.");
      return false;
    }
  }

  // ==========================================
  // MODO ESCURO (TEMA CLARO / ESCURO)
  // ==========================================

  function aplicarTema(escuro) {
    dadosFinanceiros.temaEscuro = Boolean(escuro);
    document.documentElement.classList.toggle("dark", dadosFinanceiros.temaEscuro);

    document.querySelectorAll(".theme-icon").forEach((icon) => {
      icon.textContent = dadosFinanceiros.temaEscuro ? "light_mode" : "dark_mode";
    });

    document.querySelectorAll(".theme-label").forEach((label) => {
      label.textContent = dadosFinanceiros.temaEscuro ? "Modo Claro" : "Modo Escuro";
    });

    const cfgCheckbox = document.getElementById("cfg-dark-mode");
    if (cfgCheckbox) {
      cfgCheckbox.checked = dadosFinanceiros.temaEscuro;
    }
  }

  function alternarTema() {
    aplicarTema(!dadosFinanceiros.temaEscuro);
    salvarDados();
    showToast(dadosFinanceiros.temaEscuro ? "Modo escuro ativado." : "Modo claro ativado.");
  }

  // Aplica tema imediatamente na inicialização
  aplicarTema(dadosFinanceiros.temaEscuro);

  function calcularEntradas() {
    return dadosFinanceiros.entradas.reduce(
      (total, item) => total + Number(item.valor || 0),
      0
    );
  }

  function calcularGastos() {
    return dadosFinanceiros.gastos.reduce(
      (total, item) => total + Number(item.valor || 0),
      0
    );
  }

  function calcularSaldo() {
    return calcularEntradas() - calcularGastos();
  }

  function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  function atualizarSaldoSidebar() {
    const el = document.getElementById("sidebar-saldo-total");
    if (!el) return;
    const baseSaldo = 14850 + calcularSaldo();
    el.textContent = formatarMoeda(baseSaldo);
  }

  function renderMetasCards() {
    if (!dadosFinanceiros.metas.length) {
      return `
        <div class="col-span-full bg-surface-container-lowest dark:bg-[#111d30] rounded-xl p-8 border border-dashed border-outline-variant/60 dark:border-slate-700 text-center space-y-2">
          <span class="material-symbols-outlined text-[32px] text-secondary dark:text-emerald-400">savings</span>
          <p class="text-sm font-semibold text-on-surface dark:text-white">Nenhuma meta ativa no momento</p>
          <p class="text-xs text-on-surface-variant dark:text-slate-400">Crie sua primeira meta financeira para acompanhar sua evolução mês a mês.</p>
        </div>
      `;
    }

    return dadosFinanceiros.metas.map((meta) => {
      const pct = Math.min(100, Math.round((meta.atual / Math.max(meta.alvo, 1)) * 100));
      const faltam = Math.max(0, meta.alvo - meta.atual);
      const mesesEstimados = meta.aporteMensal > 0 ? Math.ceil(faltam / meta.aporteMensal) : null;
      const concluida = pct >= 100;

      return `
        <div class="searchable-row bg-surface-container-lowest dark:bg-[#111d30] rounded-xl p-6 shadow-sm border border-outline-variant/30 dark:border-slate-800 flex flex-col justify-between gap-4">
          <div class="flex items-start justify-between gap-3">
            <div class="flex items-center gap-3">
              <div class="w-11 h-11 rounded-xl flex items-center justify-center ${concluida ? "bg-emerald-500/15 text-secondary dark:text-emerald-400" : "bg-primary/10 dark:bg-slate-800 text-primary dark:text-emerald-400"}">
                <span class="material-symbols-outlined text-[24px]">${escapeHtml(meta.icone || "savings")}</span>
              </div>
              <div>
                <span class="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant dark:text-slate-400">${escapeHtml(meta.categoria)}</span>
                <h3 class="text-base font-bold text-on-surface dark:text-white leading-snug">${escapeHtml(meta.titulo)}</h3>
              </div>
            </div>
            <button
              type="button"
              data-delete-meta="${escapeHtml(meta.id)}"
              title="Remover meta"
              class="p-1.5 rounded-lg text-on-surface-variant dark:text-slate-400 hover:text-error dark:hover:text-rose-400 hover:bg-surface-container-low dark:hover:bg-slate-800 transition-colors"
            >
              <span class="material-symbols-outlined text-[18px]">delete</span>
            </button>
          </div>

          <div class="space-y-2">
            <div class="flex items-baseline justify-between">
              <span class="text-xl font-bold text-on-surface dark:text-white">${formatarMoeda(meta.atual)}</span>
              <span class="text-xs text-on-surface-variant dark:text-slate-400">de ${formatarMoeda(meta.alvo)} (${pct}%)</span>
            </div>
            <div class="w-full h-2.5 rounded-full bg-surface-container-low dark:bg-slate-800 overflow-hidden">
              <div class="h-full rounded-full transition-all duration-300 ${concluida ? "bg-secondary dark:bg-emerald-400" : "bg-primary dark:bg-emerald-500"}" style="width: ${pct}%"></div>
            </div>
            <div class="flex items-center justify-between text-[11px] text-on-surface-variant dark:text-slate-400 pt-0.5">
              <span>${concluida ? "Meta concluída!" : `Faltam ${formatarMoeda(faltam)}`}</span>
              <span>${concluida ? "100% atingido" : (mesesEstimados ? `~${mesesEstimados} ${mesesEstimados === 1 ? "mês" : "meses"} no ritmo atual` : "Defina um aporte")}</span>
            </div>
          </div>

          <div class="pt-3 border-t border-outline-variant/20 dark:border-slate-800 flex items-center justify-between gap-2">
            <div class="text-[11px] text-on-surface-variant dark:text-slate-400">
              Aporte planejado: <strong class="text-on-surface dark:text-slate-200">${formatarMoeda(meta.aporteMensal)}/mês</strong>
            </div>
            <div class="flex items-center gap-1.5">
              <button
                type="button"
                data-aportar-meta="${escapeHtml(meta.id)}"
                data-aportar-valor="${meta.aporteMensal || 100}"
                class="px-3 py-1.5 rounded-lg bg-primary dark:bg-emerald-600 hover:bg-[#0a1f3d] dark:hover:bg-emerald-500 text-white text-xs font-semibold transition-colors inline-flex items-center gap-1"
              >
                <span class="material-symbols-outlined text-[15px]">add</span>
                <span>Aportar ${formatarMoeda(meta.aporteMensal || 100)}</span>
              </button>
            </div>
          </div>
        </div>
      `;
    }).join("");
  }

  const views = {
    "visao-geral": () => {
      const entradasExtras = calcularEntradas();
      const totalEntradas = 7200 + entradasExtras;
      const totalGastos = 2350 + calcularGastos();
      const saldoMes = totalEntradas - totalGastos;

      return `
      <div class="flex flex-col w-full px-6 py-6 space-y-6 fade-in">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="space-y-1">
            <h1 class="text-2xl font-bold text-on-surface dark:text-white">Visão Geral</h1>
            <p class="text-sm text-on-surface-variant dark:text-slate-400">Bem-vindo de volta! Aqui está o resumo das suas finanças em Outubro de 2026</p>
          </div>
          <div class="flex items-center gap-2 flex-wrap">
            <div class="relative inline-flex items-center">
              <span class="material-symbols-outlined absolute left-3 text-on-surface-variant dark:text-slate-400 text-[18px] pointer-events-none">calendar_month</span>
              <select aria-label="Período" class="appearance-none bg-surface-container-lowest dark:bg-[#111d30] text-on-surface dark:text-slate-100 text-xs font-medium pl-9 pr-9 py-2 rounded-xl shadow-sm border border-outline-variant/40 dark:border-slate-700 cursor-pointer focus:outline-none">
                <option selected value="10-2026">Outubro / 2026</option>
                <option value="09-2026">Setembro / 2026</option>
                <option value="08-2026">Agosto / 2026</option>
              </select>
              <span class="material-symbols-outlined absolute right-2 text-on-surface-variant dark:text-slate-400 text-[18px] pointer-events-none">expand_more</span>
            </div>
            <button data-open-entrada="true" type="button" class="inline-flex items-center gap-1.5 bg-primary dark:bg-emerald-600 hover:bg-[#0a1f3d] dark:hover:bg-emerald-500 text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-sm transition-colors">
              <span class="material-symbols-outlined text-[18px]">add</span>
              <span>Nova Transação</span>
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="bg-surface-container-lowest dark:bg-[#111d30] p-6 rounded-xl shadow-sm border border-outline-variant/30 dark:border-slate-800 flex flex-col justify-between space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-xs font-medium text-on-surface-variant dark:text-slate-400">Saldo Atual</span>
              <div class="w-8 h-8 rounded-lg bg-[#f0f4f9] dark:bg-slate-800 flex items-center justify-center text-primary dark:text-emerald-400">
                <span class="material-symbols-outlined text-[18px]">account_balance</span>
              </div>
            </div>
            <span class="text-3xl font-bold text-on-surface dark:text-white tracking-tight">${formatarMoeda(saldoMes)}</span>
          </div>

          <div class="bg-surface-container-lowest dark:bg-[#111d30] p-6 rounded-xl shadow-sm border border-outline-variant/30 dark:border-slate-800 flex flex-col justify-between space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-xs font-medium text-on-surface-variant dark:text-slate-400">Entradas do Mês</span>
              <div class="w-8 h-8 rounded-lg bg-[#eaf6ef] dark:bg-emerald-950/60 flex items-center justify-center text-tertiary dark:text-emerald-400">
                <span class="material-symbols-outlined text-[18px]">south_west</span>
              </div>
            </div>
            <span class="text-3xl font-bold text-tertiary dark:text-emerald-400 tracking-tight">${formatarMoeda(totalEntradas)}</span>
            <span class="text-xs text-on-surface-variant dark:text-slate-400">Recebimentos confirmados até 28/10</span>
          </div>

          <div class="bg-surface-container-lowest dark:bg-[#111d30] p-6 rounded-xl shadow-sm border border-outline-variant/30 dark:border-slate-800 flex flex-col justify-between space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-xs font-medium text-on-surface-variant dark:text-slate-400">Gastos do Mês</span>
              <div class="w-8 h-8 rounded-lg bg-surface-container-low dark:bg-rose-950/50 flex items-center justify-center text-error dark:text-rose-400">
                <span class="material-symbols-outlined text-[18px]">north_east</span>
              </div>
            </div>
            <span class="text-3xl font-bold text-on-surface dark:text-white tracking-tight">${formatarMoeda(totalGastos)}</span>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div class="lg:col-span-8 bg-surface-container-lowest dark:bg-[#111d30] rounded-xl shadow-sm border border-outline-variant/30 dark:border-slate-800 p-6 flex flex-col space-y-4">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2.5">
                <h2 class="text-base font-semibold text-on-surface dark:text-white">Últimas Movimentações</h2>
                <span class="text-xs font-medium text-on-surface-variant dark:text-slate-300 bg-surface-container dark:bg-slate-800 px-2 py-0.5 rounded-full">${5 + dadosFinanceiros.entradas.length} registros</span>
              </div>
              <a href="#entradas" class="text-primary dark:text-emerald-400 hover:underline text-xs font-semibold flex items-center gap-1">
                Ver todas <span class="material-symbols-outlined text-[16px]">arrow_forward</span>
              </a>
            </div>

            <div class="overflow-x-auto">
              <table class="w-full text-left text-sm border-collapse">
                <thead>
                  <tr class="bg-surface-container-low dark:bg-[#0b1526] text-on-surface-variant dark:text-slate-400 text-[11px] font-semibold uppercase">
                    <th class="py-2.5 px-4 rounded-l-lg">Descrição</th>
                    <th class="py-2.5 px-3">Categoria</th>
                    <th class="py-2.5 px-3">Data</th>
                    <th class="py-2.5 px-3 text-center">Tipo</th>
                    <th class="py-2.5 px-4 text-right rounded-r-lg">Valor</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-outline-variant/20 dark:divide-slate-800">
                  ${dadosFinanceiros.entradas.map((item) => `
                    <tr class="searchable-row hover:bg-surface-container-low/40 dark:hover:bg-slate-800/40 transition-colors">
                      <td class="py-3 px-4 font-medium text-on-surface dark:text-white">${escapeHtml(item.descricao)}</td>
                      <td class="py-3 px-3 text-on-surface-variant dark:text-slate-400 text-xs">${escapeHtml(item.categoria)}</td>
                      <td class="py-3 px-3 text-on-surface-variant dark:text-slate-400 text-xs">${escapeHtml(item.data)}</td>
                      <td class="py-3 px-3 text-center"><span class="px-2 py-0.5 rounded-lg bg-[#e3f5ec] dark:bg-emerald-950/70 text-[#0d5c3a] dark:text-emerald-300 text-[11px] font-semibold">Entrada</span></td>
                      <td class="py-3 px-4 text-right font-semibold text-tertiary dark:text-emerald-400">+ ${formatarMoeda(item.valor)}</td>
                    </tr>
                  `).join("")}
                  <tr class="searchable-row hover:bg-surface-container-low/40 dark:hover:bg-slate-800/40 transition-colors">
                    <td class="py-3 px-4 font-medium text-on-surface dark:text-white">Salário Mensal</td>
                    <td class="py-3 px-3 text-on-surface-variant dark:text-slate-400 text-xs">Trabalho</td>
                    <td class="py-3 px-3 text-on-surface-variant dark:text-slate-400 text-xs">28/10/2026</td>
                    <td class="py-3 px-3 text-center"><span class="px-2 py-0.5 rounded-lg bg-[#e3f5ec] dark:bg-emerald-950/70 text-[#0d5c3a] dark:text-emerald-300 text-[11px] font-semibold">Entrada</span></td>
                    <td class="py-3 px-4 text-right font-semibold text-tertiary dark:text-emerald-400">+ R$ 5.500,00</td>
                  </tr>
                  <tr class="searchable-row hover:bg-surface-container-low/40 dark:hover:bg-slate-800/40 transition-colors">
                    <td class="py-3 px-4 font-medium text-on-surface dark:text-white">Supermercado</td>
                    <td class="py-3 px-3 text-on-surface-variant dark:text-slate-400 text-xs">Alimentação</td>
                    <td class="py-3 px-3 text-on-surface-variant dark:text-slate-400 text-xs">25/10/2026</td>
                    <td class="py-3 px-3 text-center"><span class="px-2 py-0.5 rounded-lg bg-surface-container-high dark:bg-slate-800 text-on-secondary-container dark:text-slate-300 text-[11px] font-semibold">Gastos</span></td>
                    <td class="py-3 px-4 text-right font-semibold text-on-surface dark:text-slate-200">- R$ 420,00</td>
                  </tr>
                  <tr class="searchable-row hover:bg-surface-container-low/40 dark:hover:bg-slate-800/40 transition-colors">
                    <td class="py-3 px-4 font-medium text-on-surface dark:text-white">Freelance Design</td>
                    <td class="py-3 px-3 text-on-surface-variant dark:text-slate-400 text-xs">Serviços</td>
                    <td class="py-3 px-3 text-on-surface-variant dark:text-slate-400 text-xs">21/10/2026</td>
                    <td class="py-3 px-3 text-center"><span class="px-2 py-0.5 rounded-lg bg-[#e3f5ec] dark:bg-emerald-950/70 text-[#0d5c3a] dark:text-emerald-300 text-[11px] font-semibold">Entrada</span></td>
                    <td class="py-3 px-4 text-right font-semibold text-tertiary dark:text-emerald-400">+ R$ 1.700,00</td>
                  </tr>
                  <tr class="searchable-row hover:bg-surface-container-low/40 dark:hover:bg-slate-800/40 transition-colors">
                    <td class="py-3 px-4 font-medium text-on-surface dark:text-white">Energia Elétrica</td>
                    <td class="py-3 px-3 text-on-surface-variant dark:text-slate-400 text-xs">Moradia</td>
                    <td class="py-3 px-3 text-on-surface-variant dark:text-slate-400 text-xs">18/10/2026</td>
                    <td class="py-3 px-3 text-center"><span class="px-2 py-0.5 rounded-lg bg-surface-container-high dark:bg-slate-800 text-on-secondary-container dark:text-slate-300 text-[11px] font-semibold">Gastos</span></td>
                    <td class="py-3 px-4 text-right font-semibold text-on-surface dark:text-slate-200">- R$ 180,00</td>
                  </tr>
                  <tr class="searchable-row hover:bg-surface-container-low/40 dark:hover:bg-slate-800/40 transition-colors">
                    <td class="py-3 px-4 font-medium text-on-surface dark:text-white">Internet Fibra</td>
                    <td class="py-3 px-3 text-on-surface-variant dark:text-slate-400 text-xs">Serviços</td>
                    <td class="py-3 px-3 text-on-surface-variant dark:text-slate-400 text-xs">12/10/2026</td>
                    <td class="py-3 px-3 text-center"><span class="px-2 py-0.5 rounded-lg bg-surface-container-high dark:bg-slate-800 text-on-secondary-container dark:text-slate-300 text-[11px] font-semibold">Gastos</span></td>
                    <td class="py-3 px-4 text-right font-semibold text-on-surface dark:text-slate-200">- R$ 120,00</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="lg:col-span-4 flex flex-col space-y-6">
            <div class="bg-surface-container-lowest dark:bg-[#111d30] rounded-xl shadow-sm border border-outline-variant/30 dark:border-slate-800 p-6 flex flex-col space-y-4">
              <div class="flex items-center justify-between">
                <h2 class="text-base font-semibold text-on-surface dark:text-white">Próximos Vencimentos</h2>
                <span class="material-symbols-outlined text-on-surface-variant dark:text-slate-400 text-[20px]">event_upcoming</span>
              </div>
              <div class="space-y-3">
                <div class="flex items-center justify-between p-3 bg-surface-container-low dark:bg-[#0b1526] rounded-lg">
                  <div>
                    <div class="text-xs font-semibold text-on-surface dark:text-white">Aluguel</div>
                    <div class="text-[11px] text-on-surface-variant dark:text-slate-400">Vence em 30/10/2026</div>
                  </div>
                  <div class="text-right">
                    <div class="text-xs font-bold text-on-surface dark:text-white">R$ 1.200,00</div>
                    <div class="text-[11px] text-error dark:text-rose-400">Em 2 dias</div>
                  </div>
                </div>
                <div class="flex items-center justify-between p-3 bg-surface-container-low dark:bg-[#0b1526] rounded-lg">
                  <div>
                    <div class="text-xs font-semibold text-on-surface dark:text-white">Cartão de Crédito</div>
                    <div class="text-[11px] text-on-surface-variant dark:text-slate-400">Vence em 28/10/2026</div>
                  </div>
                  <div class="text-right">
                    <div class="text-xs font-bold text-on-surface dark:text-white">R$ 850,00</div>
                    <div class="text-[11px] text-on-surface-variant dark:text-slate-400">Hoje</div>
                  </div>
                </div>
              </div>
              <a href="#contas-a-pagar" class="w-full py-2 bg-surface-container-high dark:bg-slate-800 hover:bg-secondary-container dark:hover:bg-slate-700 text-on-secondary-container dark:text-slate-200 text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-1">
                <span>Ver Contas</span>
                <span class="material-symbols-outlined text-[16px]">chevron_right</span>
              </a>
            </div>

            <div class="bg-surface-container-lowest dark:bg-[#111d30] rounded-xl shadow-sm border border-outline-variant/30 dark:border-slate-800 p-6 flex flex-col space-y-4">
              <div class="flex items-center justify-between">
                <h2 class="text-base font-semibold text-on-surface dark:text-white">Orçamento por Categoria</h2>
                <span class="material-symbols-outlined text-on-surface-variant dark:text-slate-400 text-[20px]">pie_chart</span>
              </div>
              <div class="space-y-3 text-xs">
                <div>
                  <div class="flex justify-between mb-1"><span>Moradia</span><span class="text-on-surface-variant dark:text-slate-400">85% (R$ 1.380 / R$ 1.600)</span></div>
                  <div class="w-full h-2 rounded-full bg-surface-container-low dark:bg-slate-800 overflow-hidden"><div class="h-full bg-primary dark:bg-emerald-500 rounded-full" style="width: 85%"></div></div>
                </div>
                <div>
                  <div class="flex justify-between mb-1"><span>Alimentação</span><span class="text-on-surface-variant dark:text-slate-400">70% (R$ 420 / R$ 600)</span></div>
                  <div class="w-full h-2 rounded-full bg-surface-container-low dark:bg-slate-800 overflow-hidden"><div class="h-full bg-tertiary dark:bg-emerald-400 rounded-full" style="width: 70%"></div></div>
                </div>
                <div>
                  <div class="flex justify-between mb-1"><span>Lazer</span><span class="text-on-surface-variant dark:text-slate-400">40% (R$ 200 / R$ 500)</span></div>
                  <div class="w-full h-2 rounded-full bg-surface-container-low dark:bg-slate-800 overflow-hidden"><div class="h-full bg-secondary rounded-full" style="width: 40%"></div></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    },

    "entradas": () => {
      const totalRecebido = 7200 + calcularEntradas();
      const linhasSalvas = dadosFinanceiros.entradas.map((item) => `
        <tr class="entrada-item searchable-row hover:bg-surface-container-low/50 dark:hover:bg-slate-800/40 transition-colors" data-cat="${escapeHtml(item.categoria)}">
          <td class="py-4 px-6"><div class="font-semibold">${escapeHtml(item.descricao)}</div><div class="text-[11px] text-on-surface-variant dark:text-slate-400">Lançamento salvo</div></td>
          <td class="py-4 px-4"><span class="px-2 py-0.5 rounded bg-surface-container dark:bg-slate-800 text-xs font-medium text-on-surface-variant dark:text-slate-300">${escapeHtml(item.categoria)}</span></td>
          <td class="py-4 px-4 text-on-surface-variant dark:text-slate-400">${escapeHtml(item.data)}</td>
          <td class="py-4 px-4">${escapeHtml(item.pagamento)}</td>
          <td class="py-4 px-4 text-center"><span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#107246]/15 dark:bg-emerald-950/70 text-[#0d5c3a] dark:text-emerald-300">Recebido</span></td>
          <td class="py-4 px-6 text-right font-bold text-[#0d5c3a] dark:text-emerald-400 tabular-nums">+${formatarMoeda(item.valor)}</td>
          <td class="py-4 px-4 text-center"><button data-toast="Opções de ${escapeHtml(item.descricao)}" type="button" class="p-1 rounded hover:bg-surface-container dark:hover:bg-slate-800"><span class="material-symbols-outlined text-[18px]">more_vert</span></button></td>
        </tr>
      `).join("");

      return `
      <div class="flex flex-col w-full p-6 gap-6 fade-in">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="flex flex-col gap-1">
            <div class="flex items-center gap-1.5 text-on-surface-variant dark:text-slate-400 text-[11px] uppercase tracking-wider">
              <span>Gestão Financeira</span>
              <span>/</span>
              <span class="text-primary dark:text-emerald-400 font-semibold">Receitas</span>
            </div>
            <h1 class="text-3xl font-bold text-on-surface dark:text-white tracking-tight">Entradas</h1>
            <p class="text-sm text-on-surface-variant dark:text-slate-400">Controle de salários, freelas e outros recebimentos</p>
          </div>
          <div class="flex items-center gap-2 flex-wrap">
            <button data-toast="Extrato de entradas exportado (wireframe)" type="button" class="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-surface-container-lowest dark:bg-[#111d30] text-on-surface-variant dark:text-slate-300 hover:bg-surface-container-high dark:hover:bg-slate-800 transition-colors shadow-sm border border-outline-variant/30 dark:border-slate-700 text-xs font-medium">
              <span class="material-symbols-outlined text-[18px]">download</span>
              <span>Exportar Extrato</span>
            </button>
            <button id="btn-nova-entrada" type="button" class="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary dark:bg-emerald-600 text-white hover:bg-[#0a1f3d] dark:hover:bg-emerald-500 transition-all shadow-sm text-xs font-semibold">
              <span class="material-symbols-outlined text-[20px]">add_circle</span>
              <span>+ Adicionar Entrada</span>
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="bg-surface-container-lowest dark:bg-[#111d30] rounded-xl p-6 shadow-sm border border-outline-variant/30 dark:border-slate-800 flex flex-col justify-between gap-3">
            <div class="flex items-start justify-between">
              <div class="flex flex-col gap-1">
                <span class="text-xs font-medium text-on-surface-variant dark:text-slate-400">Total Recebido em Outubro</span>
                <span id="entradas-total-card" class="text-3xl font-bold tracking-tight text-[#0d5c3a] dark:text-emerald-400">${formatarMoeda(totalRecebido)}</span>
              </div>
              <div class="w-11 h-11 rounded-xl flex items-center justify-center bg-[#107246]/15 dark:bg-emerald-950/60 text-[#0d5c3a] dark:text-emerald-400">
                <span class="material-symbols-outlined text-[26px]" style="font-variation-settings: 'FILL' 1;">arrow_circle_up</span>
              </div>
            </div>
          </div>

          <div class="bg-surface-container-lowest dark:bg-[#111d30] rounded-xl p-6 shadow-sm border border-outline-variant/30 dark:border-slate-800 flex flex-col justify-between gap-3">
            <div class="flex items-start justify-between">
              <div class="flex flex-col gap-1">
                <span class="text-xs font-medium text-on-surface-variant dark:text-slate-400">Entradas Previstas</span>
                <span class="text-3xl font-bold tracking-tight text-on-surface dark:text-white">R$ 1.500,00</span>
              </div>
              <div class="w-11 h-11 rounded-xl flex items-center justify-center bg-primary/10 dark:bg-slate-800 text-primary dark:text-emerald-400">
                <span class="material-symbols-outlined text-[26px]">schedule</span>
              </div>
            </div>
            <span class="text-[11px] text-on-surface-variant dark:text-slate-400">Aguardando liquidação até 31/10/2026</span>
          </div>

          <div class="bg-surface-container-lowest dark:bg-[#111d30] rounded-xl p-6 shadow-sm border border-outline-variant/30 dark:border-slate-800 flex flex-col justify-between gap-3">
            <div class="flex items-start justify-between">
              <div class="flex flex-col gap-1">
                <span class="text-xs font-medium text-on-surface-variant dark:text-slate-400">Maior Fonte de Renda</span>
                <span class="text-xl font-bold text-on-surface dark:text-white tracking-tight mt-1">Salário Principal (76%)</span>
              </div>
              <div class="w-11 h-11 rounded-xl flex items-center justify-center bg-primary/10 dark:bg-slate-800 text-primary dark:text-emerald-400">
                <span class="material-symbols-outlined text-[26px]">work</span>
              </div>
            </div>
            <div class="w-full bg-surface-container-high dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div class="h-full rounded-full bg-primary dark:bg-emerald-500" style="width: 76%"></div>
            </div>
          </div>
        </div>

        <div class="bg-surface-container-lowest dark:bg-[#111d30] rounded-xl shadow-sm border border-outline-variant/30 dark:border-slate-800 flex flex-col overflow-hidden">
          <div class="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-surface-container-low/50 dark:bg-[#0b1526] border-b border-outline-variant/20 dark:border-slate-800">
            <div class="flex flex-1 flex-col sm:flex-row items-center gap-3 w-full">
              <div class="relative w-full sm:w-80">
                <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline dark:text-slate-400 text-[18px]">search</span>
                <input id="entradas-filtro-texto" type="text" placeholder="Filtrar por descrição..." class="w-full h-10 pl-9 pr-3 rounded-lg bg-white dark:bg-[#111d30] text-on-surface dark:text-slate-100 text-sm border border-outline-variant/40 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-emerald-400" />
              </div>
              <select id="entradas-filtro-cat" class="w-full sm:w-52 h-10 px-3 bg-white dark:bg-[#111d30] text-on-surface dark:text-slate-100 text-sm rounded-lg border border-outline-variant/40 dark:border-slate-700">
                <option value="todas">Todas as Categorias</option>
                <option value="Salário">Salário</option>
                <option value="Serviços">Freelance / Serviços</option>
                <option value="Investimentos">Investimentos</option>
                <option value="Extra">Extra</option>
              </select>
              <select class="w-full sm:w-44 h-10 px-3 bg-white dark:bg-[#111d30] text-on-surface dark:text-slate-100 text-sm rounded-lg border border-outline-variant/40 dark:border-slate-700">
                <option selected value="10-2026">Outubro / 2026</option>
                <option value="09-2026">Setembro / 2026</option>
                <option value="08-2026">Agosto / 2026</option>
              </select>
            </div>
            <span id="entradas-count" class="text-[11px] font-semibold text-on-surface-variant dark:text-slate-400">${5 + dadosFinanceiros.entradas.length} registros encontrados</span>
          </div>

          <div class="w-full overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-surface-container-low dark:bg-[#0b1526] text-on-surface-variant dark:text-slate-400 text-[11px] font-semibold uppercase tracking-wider">
                  <th class="py-3.5 px-6">Descrição</th>
                  <th class="py-3.5 px-4">Categoria</th>
                  <th class="py-3.5 px-4">Data Recebimento</th>
                  <th class="py-3.5 px-4">Forma Pagamento</th>
                  <th class="py-3.5 px-4 text-center">Status</th>
                  <th class="py-3.5 px-6 text-right">Valor</th>
                  <th class="py-3.5 px-4 text-center">Ações</th>
                </tr>
              </thead>
              <tbody id="entradas-tbody" class="divide-y divide-outline-variant/20 dark:divide-slate-800 text-on-surface dark:text-slate-100 text-sm">
                ${linhasSalvas}
                <tr class="entrada-item searchable-row hover:bg-surface-container-low/50 dark:hover:bg-slate-800/40 transition-colors" data-cat="Salário">
                  <td class="py-4 px-6"><div class="font-semibold">Salário Mensal Empresa X</div><div class="text-[11px] text-on-surface-variant dark:text-slate-400">Depósito recorrente</div></td>
                  <td class="py-4 px-4"><span class="px-2 py-0.5 rounded bg-surface-container dark:bg-slate-800 text-xs font-medium text-on-surface-variant dark:text-slate-300">Salário</span></td>
                  <td class="py-4 px-4 text-on-surface-variant dark:text-slate-400">05/10/2026</td>
                  <td class="py-4 px-4">PIX</td>
                  <td class="py-4 px-4 text-center"><span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#107246]/15 dark:bg-emerald-950/70 text-[#0d5c3a] dark:text-emerald-300">Recebido</span></td>
                  <td class="py-4 px-6 text-right font-bold text-[#0d5c3a] dark:text-emerald-400 tabular-nums">+R$ 5.500,00</td>
                  <td class="py-4 px-4 text-center"><button data-toast="Opções de Salário Mensal Empresa X" type="button" class="p-1 rounded hover:bg-surface-container dark:hover:bg-slate-800"><span class="material-symbols-outlined text-[18px]">more_vert</span></button></td>
                </tr>
                <tr class="entrada-item searchable-row hover:bg-surface-container-low/50 dark:hover:bg-slate-800/40 transition-colors" data-cat="Serviços">
                  <td class="py-4 px-6"><div class="font-semibold">Freelance Website</div><div class="text-[11px] text-on-surface-variant dark:text-slate-400">Design de Interface & Code</div></td>
                  <td class="py-4 px-4"><span class="px-2 py-0.5 rounded bg-surface-container dark:bg-slate-800 text-xs font-medium text-on-surface-variant dark:text-slate-300">Serviços</span></td>
                  <td class="py-4 px-4 text-on-surface-variant dark:text-slate-400">14/10/2026</td>
                  <td class="py-4 px-4">Transferência</td>
                  <td class="py-4 px-4 text-center"><span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#107246]/15 dark:bg-emerald-950/70 text-[#0d5c3a] dark:text-emerald-300">Recebido</span></td>
                  <td class="py-4 px-6 text-right font-bold text-[#0d5c3a] dark:text-emerald-400 tabular-nums">+R$ 1.200,00</td>
                  <td class="py-4 px-4 text-center"><button data-toast="Opções de Freelance Website" type="button" class="p-1 rounded hover:bg-surface-container dark:hover:bg-slate-800"><span class="material-symbols-outlined text-[18px]">more_vert</span></button></td>
                </tr>
                <tr class="entrada-item searchable-row hover:bg-surface-container-low/50 dark:hover:bg-slate-800/40 transition-colors" data-cat="Investimentos">
                  <td class="py-4 px-6"><div class="font-semibold">Rendimento Tesouro Direto</div><div class="text-[11px] text-on-surface-variant dark:text-slate-400">Juros Semestrais</div></td>
                  <td class="py-4 px-4"><span class="px-2 py-0.5 rounded bg-surface-container dark:bg-slate-800 text-xs font-medium text-on-surface-variant dark:text-slate-300">Investimentos</span></td>
                  <td class="py-4 px-4 text-on-surface-variant dark:text-slate-400">20/10/2026</td>
                  <td class="py-4 px-4">Automático</td>
                  <td class="py-4 px-4 text-center"><span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#107246]/15 dark:bg-emerald-950/70 text-[#0d5c3a] dark:text-emerald-300">Recebido</span></td>
                  <td class="py-4 px-6 text-right font-bold text-[#0d5c3a] dark:text-emerald-400 tabular-nums">+R$ 180,00</td>
                  <td class="py-4 px-4 text-center"><button data-toast="Opções de Rendimento Tesouro Direto" type="button" class="p-1 rounded hover:bg-surface-container dark:hover:bg-slate-800"><span class="material-symbols-outlined text-[18px]">more_vert</span></button></td>
                </tr>
                <tr class="entrada-item searchable-row hover:bg-surface-container-low/50 dark:hover:bg-slate-800/40 transition-colors" data-cat="Serviços">
                  <td class="py-4 px-6"><div class="font-semibold">Consultoria UX</div><div class="text-[11px] text-on-surface-variant dark:text-slate-400">Mentoria Técnica Pontual</div></td>
                  <td class="py-4 px-4"><span class="px-2 py-0.5 rounded bg-surface-container dark:bg-slate-800 text-xs font-medium text-on-surface-variant dark:text-slate-300">Serviços</span></td>
                  <td class="py-4 px-4 text-on-surface-variant dark:text-slate-400">26/10/2026</td>
                  <td class="py-4 px-4">PIX</td>
                  <td class="py-4 px-4 text-center"><span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#107246]/15 dark:bg-emerald-950/70 text-[#0d5c3a] dark:text-emerald-300">Recebido</span></td>
                  <td class="py-4 px-6 text-right font-bold text-[#0d5c3a] dark:text-emerald-400 tabular-nums">+R$ 320,00</td>
                  <td class="py-4 px-4 text-center"><button data-toast="Opções de Consultoria UX" type="button" class="p-1 rounded hover:bg-surface-container dark:hover:bg-slate-800"><span class="material-symbols-outlined text-[18px]">more_vert</span></button></td>
                </tr>
                <tr class="entrada-item searchable-row hover:bg-surface-container-low/50 dark:hover:bg-slate-800/40 transition-colors" data-cat="Extra">
                  <td class="py-4 px-6"><div class="font-semibold">Venda de Item Usado</div><div class="text-[11px] text-on-surface-variant dark:text-slate-400">Monitor Antigo</div></td>
                  <td class="py-4 px-4"><span class="px-2 py-0.5 rounded bg-surface-container dark:bg-slate-800 text-xs font-medium text-on-surface-variant dark:text-slate-300">Extra</span></td>
                  <td class="py-4 px-4 text-on-surface-variant dark:text-slate-400">28/10/2026</td>
                  <td class="py-4 px-4">Dinheiro</td>
                  <td class="py-4 px-4 text-center"><span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-primary/10 dark:bg-slate-800 text-primary dark:text-slate-200">Previsto</span></td>
                  <td class="py-4 px-6 text-right font-bold text-primary dark:text-slate-200 tabular-nums">+R$ 250,00</td>
                  <td class="py-4 px-4 text-center"><button data-toast="Opções de Venda de Item Usado" type="button" class="p-1 rounded hover:bg-surface-container dark:hover:bg-slate-800"><span class="material-symbols-outlined text-[18px]">more_vert</span></button></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Modal Nova Entrada -->
        <div id="modal-entrada" class="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 dark:bg-slate-950/70 backdrop-blur-sm hidden">
          <div class="bg-surface-container-lowest dark:bg-[#111d30] rounded-xl p-6 max-w-lg w-full mx-4 shadow-xl flex flex-col gap-4 border border-outline-variant/30 dark:border-slate-700">
            <div class="flex items-center justify-between">
              <div>
                <h3 class="text-lg font-bold text-on-surface dark:text-white">Nova Entrada</h3>
                <p class="text-xs text-on-surface-variant dark:text-slate-400">Registre um novo crédito em sua conta</p>
              </div>
              <button id="btn-fechar-modal" type="button" class="p-1 rounded-lg text-on-surface-variant dark:text-slate-400 hover:bg-surface-container-high dark:hover:bg-slate-800">
                <span class="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <form id="form-nova-entrada" class="flex flex-col gap-3 text-sm">
              <div>
                <label class="block text-xs font-medium mb-1">Descrição</label>
                <input id="nova-entrada-desc" type="text" required placeholder="Ex: Pagamento Consultoria" class="w-full h-10 px-3 rounded-lg bg-surface dark:bg-[#0b1526] border border-outline-variant/50 dark:border-slate-700 text-on-surface dark:text-slate-100" />
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-medium mb-1">Valor (R$)</label>
                  <input id="nova-entrada-valor" type="text" required placeholder="450,00" class="w-full h-10 px-3 rounded-lg bg-surface dark:bg-[#0b1526] border border-outline-variant/50 dark:border-slate-700 text-on-surface dark:text-slate-100" />
                </div>
                <div>
                  <label class="block text-xs font-medium mb-1">Data</label>
                  <input id="nova-entrada-data" type="date" value="2026-10-29" class="w-full h-10 px-3 rounded-lg bg-surface dark:bg-[#0b1526] border border-outline-variant/50 dark:border-slate-700 text-on-surface dark:text-slate-100" />
                </div>
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-medium mb-1">Categoria</label>
                  <select id="nova-entrada-cat" class="w-full h-10 px-3 rounded-lg bg-surface dark:bg-[#0b1526] border border-outline-variant/50 dark:border-slate-700 text-on-surface dark:text-slate-100">
                    <option value="Salário">Salário</option>
                    <option value="Serviços">Serviços</option>
                    <option value="Investimentos">Investimentos</option>
                    <option value="Extra">Extra</option>
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-medium mb-1">Forma de Pagamento</label>
                  <select id="nova-entrada-pgto" class="w-full h-10 px-3 rounded-lg bg-surface dark:bg-[#0b1526] border border-outline-variant/50 dark:border-slate-700 text-on-surface dark:text-slate-100">
                    <option>PIX</option>
                    <option>Transferência</option>
                    <option>Dinheiro</option>
                  </select>
                </div>
              </div>
              <div class="flex items-center justify-end gap-2 mt-2">
                <button id="btn-cancelar-modal" type="button" class="px-4 py-2 rounded-lg bg-surface dark:bg-slate-800 text-on-surface-variant dark:text-slate-300 hover:bg-surface-container dark:hover:bg-slate-700 text-xs font-medium">Cancelar</button>
                <button type="submit" class="px-4 py-2 rounded-lg bg-primary dark:bg-emerald-600 text-white hover:bg-[#0a1f3d] dark:hover:bg-emerald-500 text-xs font-semibold">Salvar Receita</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    `;
    },

    "gastos": () => `
      <div class="flex flex-col w-full p-6 gap-6 fade-in">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div class="text-[11px] uppercase tracking-wider text-on-surface-variant dark:text-slate-400">Gestão Financeira / <strong class="text-on-surface dark:text-white">Despesas</strong></div>
            <h1 class="text-2xl font-bold text-on-surface dark:text-white">Gastos</h1>
            <p class="text-sm text-on-surface-variant dark:text-slate-400">Gerencie suas despesas diárias, custos fixos e variáveis com precisão.</p>
          </div>
          <button data-toast="Novo Gasto registrado no wireframe" type="button" class="inline-flex items-center gap-1.5 px-4 py-2 bg-primary dark:bg-emerald-600 hover:bg-[#0a1f3d] dark:hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-sm">
            <span class="material-symbols-outlined text-[18px]">add</span>
            <span>Novo Gasto</span>
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="bg-surface-container-lowest dark:bg-[#111d30] p-6 rounded-xl shadow-sm border border-outline-variant/30 dark:border-slate-800">
            <span class="text-xs font-semibold uppercase text-primary dark:text-emerald-400">Total Gasto no Mês</span>
            <div class="text-3xl font-bold text-primary dark:text-white my-2">R$ 5.749,80</div>
            <div class="flex justify-between text-xs text-on-surface-variant dark:text-slate-400">
              <span>40,5% da renda do mês</span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-secondary dark:text-emerald-300 font-medium">Meta 50%</span>
            </div>
          </div>
          <div class="bg-surface-container-lowest dark:bg-[#111d30] p-6 rounded-xl shadow-sm border border-outline-variant/30 dark:border-slate-800">
            <span class="text-xs font-semibold uppercase text-primary dark:text-emerald-400">Média Diária</span>
            <div class="text-3xl font-bold text-primary dark:text-white my-2">R$ 239,57</div>
            <div class="flex justify-between text-xs text-on-surface-variant dark:text-slate-400">
              <span>Dentro do limite estipulado</span>
              <span class="text-secondary dark:text-emerald-400 font-medium">Teto R$ 250/dia</span>
            </div>
          </div>
          <div class="bg-surface-container-lowest dark:bg-[#111d30] p-6 rounded-xl shadow-sm border border-outline-variant/30 dark:border-slate-800">
            <span class="text-xs font-semibold uppercase text-primary dark:text-emerald-400">Limite de Gastos Mensal</span>
            <div class="text-3xl font-bold text-primary dark:text-white my-2">R$ 7.000,00</div>
            <div class="flex justify-between text-xs text-on-surface-variant dark:text-slate-400">
              <span>Restam R$ 1.250,20</span>
              <span class="font-semibold text-primary dark:text-emerald-400">82,1% consumido</span>
            </div>
          </div>
        </div>

        <div class="bg-surface-container-lowest dark:bg-[#111d30] p-4 rounded-xl shadow-sm border border-outline-variant/30 dark:border-slate-800 flex flex-col gap-3">
          <input id="expenses-search" type="text" placeholder="Buscar gasto por loja ou categoria..." class="w-full px-3 py-2 bg-surface-container-low dark:bg-[#0b1526] text-on-surface dark:text-slate-100 rounded-lg text-xs border border-outline-variant/40 dark:border-slate-700" />
          <div class="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            <button type="button" data-category="all" class="expense-cat-btn chip-active px-3 py-1 rounded-full bg-surface-container-low dark:bg-slate-800">Todas</button>
            <button type="button" data-category="Alimentação" class="expense-cat-btn px-3 py-1 rounded-full bg-surface-container-low dark:bg-slate-800">Alimentação</button>
            <button type="button" data-category="Moradia" class="expense-cat-btn px-3 py-1 rounded-full bg-surface-container-low dark:bg-slate-800">Moradia</button>
            <button type="button" data-category="Transporte" class="expense-cat-btn px-3 py-1 rounded-full bg-surface-container-low dark:bg-slate-800">Transporte</button>
            <button type="button" data-category="Lazer" class="expense-cat-btn px-3 py-1 rounded-full bg-surface-container-low dark:bg-slate-800">Lazer</button>
            <button type="button" data-category="Saúde" class="expense-cat-btn px-3 py-1 rounded-full bg-surface-container-low dark:bg-slate-800">Saúde</button>
            <button type="button" data-category="Contas Fixas" class="expense-cat-btn px-3 py-1 rounded-full bg-surface-container-low dark:bg-slate-800">Contas Fixas</button>
          </div>
        </div>

        <div class="bg-surface-container-lowest dark:bg-[#111d30] rounded-xl shadow-sm border border-outline-variant/30 dark:border-slate-800 overflow-hidden">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-surface-container-low dark:bg-[#0b1526] text-[11px] uppercase tracking-wider text-on-surface-variant dark:text-slate-400">
                <th class="py-3 px-4">Data</th>
                <th class="py-3 px-4">Estabelecimento / Descrição</th>
                <th class="py-3 px-4">Categoria</th>
                <th class="py-3 px-4">Pagamento</th>
                <th class="py-3 px-4 text-right">Valor</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-outline-variant/20 dark:divide-slate-800 text-xs">
              <tr class="expense-row searchable-row" data-cat="Alimentação">
                <td class="py-3.5 px-4 text-on-surface-variant dark:text-slate-400">23/10/2026</td>
                <td class="py-3.5 px-4 font-medium">Supermercado Pão de Açúcar</td>
                <td class="py-3.5 px-4">Alimentação</td>
                <td class="py-3.5 px-4 text-on-surface-variant dark:text-slate-400">Cartão Black</td>
                <td class="py-3.5 px-4 text-right font-semibold">- R$ 640,00</td>
              </tr>
              <tr class="expense-row searchable-row" data-cat="Moradia">
                <td class="py-3.5 px-4 text-on-surface-variant dark:text-slate-400">22/10/2026</td>
                <td class="py-3.5 px-4 font-medium">Aluguel & Condomínio</td>
                <td class="py-3.5 px-4">Moradia</td>
                <td class="py-3.5 px-4 text-on-surface-variant dark:text-slate-400">Pix (Itaú)</td>
                <td class="py-3.5 px-4 text-right font-semibold">- R$ 2.450,00</td>
              </tr>
              <tr class="expense-row searchable-row" data-cat="Saúde">
                <td class="py-3.5 px-4 text-on-surface-variant dark:text-slate-400">19/10/2026</td>
                <td class="py-3.5 px-4 font-medium">Farmácia Drogasil</td>
                <td class="py-3.5 px-4">Saúde</td>
                <td class="py-3.5 px-4 text-on-surface-variant dark:text-slate-400">Cartão Black</td>
                <td class="py-3.5 px-4 text-right font-semibold">- R$ 180,00</td>
              </tr>
              <tr class="expense-row searchable-row" data-cat="Contas Fixas">
                <td class="py-3.5 px-4 text-on-surface-variant dark:text-slate-400">17/10/2026</td>
                <td class="py-3.5 px-4 font-medium">Conta de Energia Elétrica (Enel)</td>
                <td class="py-3.5 px-4">Contas Fixas</td>
                <td class="py-3.5 px-4 text-on-surface-variant dark:text-slate-400">Débito Automático</td>
                <td class="py-3.5 px-4 text-right font-semibold">- R$ 240,00</td>
              </tr>
              <tr class="expense-row searchable-row" data-cat="Lazer">
                <td class="py-3.5 px-4 text-on-surface-variant dark:text-slate-400">15/10/2026</td>
                <td class="py-3.5 px-4 font-medium">Assinatura Streaming & Internet</td>
                <td class="py-3.5 px-4">Lazer</td>
                <td class="py-3.5 px-4 text-on-surface-variant dark:text-slate-400">Cartão Black</td>
                <td class="py-3.5 px-4 text-right font-semibold">- R$ 159,80</td>
              </tr>
              <tr class="expense-row searchable-row" data-cat="Lazer">
                <td class="py-3.5 px-4 text-on-surface-variant dark:text-slate-400">12/10/2026</td>
                <td class="py-3.5 px-4 font-medium">Restaurante Fasano (Jantar)</td>
                <td class="py-3.5 px-4">Lazer</td>
                <td class="py-3.5 px-4 text-on-surface-variant dark:text-slate-400">Cartão Nubank</td>
                <td class="py-3.5 px-4 text-right font-semibold">- R$ 380,00</td>
              </tr>
              <tr class="expense-row searchable-row" data-cat="Transporte">
                <td class="py-3.5 px-4 text-on-surface-variant dark:text-slate-400">10/10/2026</td>
                <td class="py-3.5 px-4 font-medium">Posto Ipiranga (Combustível)</td>
                <td class="py-3.5 px-4">Transporte</td>
                <td class="py-3.5 px-4 text-on-surface-variant dark:text-slate-400">Pix</td>
                <td class="py-3.5 px-4 text-right font-semibold">- R$ 220,00</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `,

    "contas-a-pagar": () => `
      <div class="flex flex-col w-full p-6 gap-6 fade-in">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div class="text-[11px] uppercase tracking-wider text-on-surface-variant dark:text-slate-400 mb-1">Gestão de Saídas / <strong class="text-on-surface dark:text-white">Compromissos</strong></div>
            <h1 class="text-2xl font-bold text-on-surface dark:text-white">Contas a Pagar</h1>
            <p class="text-sm text-on-surface-variant dark:text-slate-400">Acompanhe seus compromissos, boletos e datas de vencimento com precisão.</p>
          </div>
          <button data-toast="Nova Conta adicionada no wireframe" type="button" class="inline-flex items-center gap-1.5 px-4 py-2 bg-primary dark:bg-emerald-600 hover:bg-[#0a1f3d] dark:hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-sm">
            <span class="material-symbols-outlined text-[18px]">add</span>
            <span>Nova Conta</span>
          </button>
        </div>

        <div class="bg-primary dark:bg-[#142749] text-white rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md border border-transparent dark:border-slate-700">
          <div class="flex items-start sm:items-center gap-3">
            <div class="p-2.5 bg-white/10 rounded-lg text-[#34d399]"><span class="material-symbols-outlined text-[22px]">notification_important</span></div>
            <div>
              <div class="text-[11px] uppercase tracking-wider text-[#34d399] font-bold">Lembrete Prioritário • Vence em 5 dias (28/10)</div>
              <p class="text-sm text-slate-100 mt-0.5">Sua fatura do <strong>Cartão Black (R$ 1.840,00)</strong> precisa de compensação prévia.</p>
            </div>
          </div>
          <button data-toast="Pagamento da Fatura Cartão Black agendado" type="button" class="px-3.5 py-1.5 bg-secondary text-white rounded-lg text-xs font-medium hover:bg-[#047857] shrink-0">
            Agendar agora
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="bg-surface-container-lowest dark:bg-[#111d30] rounded-xl p-4 shadow-sm border border-outline-variant/30 dark:border-slate-800">
            <span class="text-[11px] uppercase text-on-surface-variant dark:text-slate-400 font-medium">Total Pendente a Vencer</span>
            <div class="text-xl font-bold text-primary dark:text-white mt-1">R$ 2.269,90</div>
            <p class="text-xs text-on-surface-variant dark:text-slate-400 mt-1">3 contas programadas para este período</p>
          </div>
          <div class="bg-surface-container-lowest dark:bg-[#111d30] rounded-xl p-4 shadow-sm border border-outline-variant/30 dark:border-slate-800">
            <span class="text-[11px] uppercase text-on-surface-variant dark:text-slate-400 font-medium">Contas Pagas no Mês</span>
            <div class="text-xl font-bold text-secondary dark:text-emerald-400 mt-1">R$ 3.480,00</div>
            <p class="text-xs text-on-surface-variant dark:text-slate-400 mt-1">5 contas quitadas com sucesso</p>
          </div>
          <div class="bg-surface-container-lowest dark:bg-[#111d30] rounded-xl p-4 shadow-sm border border-outline-variant/30 dark:border-slate-800">
            <span class="text-[11px] uppercase text-on-surface-variant dark:text-slate-400 font-medium">Próximo Vencimento Crítico</span>
            <div class="text-xl font-bold text-primary dark:text-white mt-1">28/10 <span class="text-xs font-normal text-on-surface-variant dark:text-slate-400">(Segunda-feira)</span></div>
            <p class="text-xs text-on-surface-variant dark:text-slate-400 mt-1">Fatura Cartão Black • R$ 1.840,00</p>
          </div>
        </div>

        <div class="bg-surface-container-lowest dark:bg-[#111d30] rounded-xl shadow-sm border border-outline-variant/30 dark:border-slate-800 overflow-hidden">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-surface-container-low dark:bg-[#0b1526] text-[11px] uppercase text-on-surface-variant dark:text-slate-400">
                <th class="py-3 px-4">Vencimento</th>
                <th class="py-3 px-4">Descrição</th>
                <th class="py-3 px-4">Beneficiário</th>
                <th class="py-3 px-4 text-right">Valor</th>
                <th class="py-3 px-4 text-center">Status</th>
                <th class="py-3 px-4 text-right">Ação</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-outline-variant/20 dark:divide-slate-800 text-xs">
              <tr class="searchable-row">
                <td class="py-3 px-4 font-semibold text-primary dark:text-emerald-400">28/10/2026</td>
                <td class="py-3 px-4 font-semibold text-primary dark:text-white">Fatura Cartão Black</td>
                <td class="py-3 px-4">Banco Itaú</td>
                <td class="py-3 px-4 text-right font-bold">R$ 1.840,00</td>
                <td class="py-3 px-4 text-center"><span class="px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 font-medium">Em 5 dias</span></td>
                <td class="py-3 px-4 text-right"><button data-toast="Pagamento iniciado para Fatura Cartão Black" type="button" class="px-3 py-1.5 bg-primary dark:bg-emerald-600 text-white rounded-lg font-medium">Pagar Agora</button></td>
              </tr>
              <tr class="searchable-row">
                <td class="py-3 px-4 font-semibold text-primary dark:text-emerald-400">02/11/2026</td>
                <td class="py-3 px-4 font-semibold text-primary dark:text-white">Seguro Automóvel</td>
                <td class="py-3 px-4">Porto Seguro</td>
                <td class="py-3 px-4 text-right font-bold">R$ 310,00</td>
                <td class="py-3 px-4 text-center"><span class="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium">A Vencer</span></td>
                <td class="py-3 px-4 text-right"><button data-toast="Seguro Automóvel agendado" type="button" class="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-primary dark:text-slate-200 rounded-lg font-medium">Agendar</button></td>
              </tr>
              <tr class="searchable-row">
                <td class="py-3 px-4 font-semibold text-primary dark:text-emerald-400">05/11/2026</td>
                <td class="py-3 px-4 font-semibold text-primary dark:text-white">Academia Smart</td>
                <td class="py-3 px-4">Smart Fit</td>
                <td class="py-3 px-4 text-right font-bold">R$ 119,90</td>
                <td class="py-3 px-4 text-center"><span class="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium">A Vencer</span></td>
                <td class="py-3 px-4 text-right"><button data-toast="Academia Smart agendada" type="button" class="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-primary dark:text-slate-200 rounded-lg font-medium">Agendar</button></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `,

    // ==========================================
    // NOVA IMERSÃO: METAS & RESERVA INTELIGENTE
    // ==========================================
    "metas": () => {
      const totalAcumulado = dadosFinanceiros.metas.reduce((acc, m) => acc + Number(m.atual || 0), 0);
      const totalObjetivo = dadosFinanceiros.metas.reduce((acc, m) => acc + Number(m.alvo || 0), 0);
      const totalAporteMensal = dadosFinanceiros.metas.reduce((acc, m) => acc + Number(m.aporteMensal || 0), 0);
      const progressoGeral = totalObjetivo > 0 ? Math.min(100, Math.round((totalAcumulado / totalObjetivo) * 100)) : 0;

      return `
      <div class="flex flex-col w-full p-6 gap-6 fade-in">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="space-y-1">
            <div class="text-[11px] uppercase tracking-wider text-on-surface-variant dark:text-slate-400">
              Planejamento & Futuro / <strong class="text-primary dark:text-emerald-400">Metas & Reserva</strong>
            </div>
            <h1 class="text-2xl font-bold text-on-surface dark:text-white">Metas & Reserva Financeira</h1>
            <p class="text-sm text-on-surface-variant dark:text-slate-400">Construa sua reserva de emergência, acompanhe objetivos e simule aportes mensais.</p>
          </div>
          <button id="btn-nova-meta" type="button" class="inline-flex items-center gap-1.5 px-4 py-2 bg-primary dark:bg-emerald-600 hover:bg-[#0a1f3d] dark:hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors">
            <span class="material-symbols-outlined text-[18px]">add_task</span>
            <span>Nova Meta</span>
          </button>
        </div>

        <!-- KPIs de Metas -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="bg-surface-container-lowest dark:bg-[#111d30] p-6 rounded-xl shadow-sm border border-outline-variant/30 dark:border-slate-800 flex flex-col justify-between gap-2">
            <div class="flex items-center justify-between">
              <span class="text-xs font-medium text-on-surface-variant dark:text-slate-400">Total Guardado nas Metas</span>
              <div class="w-9 h-9 rounded-lg bg-emerald-500/15 text-secondary dark:text-emerald-400 flex items-center justify-center">
                <span class="material-symbols-outlined text-[20px]">savings</span>
              </div>
            </div>
            <div id="metas-total-guardado" class="text-3xl font-bold text-tertiary dark:text-emerald-400 tracking-tight">${formatarMoeda(totalAcumulado)}</div>
            <span class="text-xs text-on-surface-variant dark:text-slate-400">De ${formatarMoeda(totalObjetivo)} em objetivos ativos</span>
          </div>

          <div class="bg-surface-container-lowest dark:bg-[#111d30] p-6 rounded-xl shadow-sm border border-outline-variant/30 dark:border-slate-800 flex flex-col justify-between gap-2">
            <div class="flex items-center justify-between">
              <span class="text-xs font-medium text-on-surface-variant dark:text-slate-400">Progresso Consolidado</span>
              <div class="w-9 h-9 rounded-lg bg-primary/10 dark:bg-slate-800 text-primary dark:text-emerald-400 flex items-center justify-center">
                <span class="material-symbols-outlined text-[20px]">track_changes</span>
              </div>
            </div>
            <div class="text-3xl font-bold text-on-surface dark:text-white tracking-tight">${progressoGeral}%</div>
            <div class="w-full h-2 rounded-full bg-surface-container-low dark:bg-slate-800 overflow-hidden">
              <div class="h-full rounded-full bg-secondary dark:bg-emerald-400 transition-all duration-300" style="width: ${progressoGeral}%"></div>
            </div>
          </div>

          <div class="bg-surface-container-lowest dark:bg-[#111d30] p-6 rounded-xl shadow-sm border border-outline-variant/30 dark:border-slate-800 flex flex-col justify-between gap-2">
            <div class="flex items-center justify-between">
              <span class="text-xs font-medium text-on-surface-variant dark:text-slate-400">Compromisso Mensal</span>
              <div class="w-9 h-9 rounded-lg bg-primary/10 dark:bg-slate-800 text-primary dark:text-emerald-400 flex items-center justify-center">
                <span class="material-symbols-outlined text-[20px]">autorenew</span>
              </div>
            </div>
            <div class="text-3xl font-bold text-on-surface dark:text-white tracking-tight">${formatarMoeda(totalAporteMensal)}</div>
            <span class="text-xs text-on-surface-variant dark:text-slate-400">${dadosFinanceiros.metas.length} ${dadosFinanceiros.metas.length === 1 ? "meta ativa" : "metas ativas"}</span>
          </div>
        </div>

        <!-- Simulador Rápido de Reserva de Emergência -->
        <div class="bg-surface-container-lowest dark:bg-[#111d30] rounded-xl p-6 shadow-sm border border-outline-variant/30 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div class="space-y-1 max-w-xl">
            <div class="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-secondary dark:text-emerald-400">
              <span class="material-symbols-outlined text-[16px]">calculate</span>
              <span>Simulador de Reserva Ideal</span>
            </div>
            <h2 class="text-base font-bold text-on-surface dark:text-white">Descubra quanto você precisa para ter tranquilidade</h2>
            <p class="text-xs text-on-surface-variant dark:text-slate-400">Ajuste seu custo mensal essencial e o número de meses de segurança desejados.</p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1 items-end">
            <div>
              <label for="sim-custo-mensal" class="block text-[11px] font-medium text-on-surface-variant dark:text-slate-400 mb-1">Custo Essencial (R$/mês)</label>
              <input id="sim-custo-mensal" type="number" min="500" step="100" value="3000" class="w-full h-10 px-3 rounded-lg bg-surface dark:bg-[#0b1526] border border-outline-variant/50 dark:border-slate-700 text-sm font-semibold text-on-surface dark:text-white" />
            </div>
            <div>
              <label for="sim-meses" class="block text-[11px] font-medium text-on-surface-variant dark:text-slate-400 mb-1">Cobertura (Meses)</label>
              <select id="sim-meses" class="w-full h-10 px-3 rounded-lg bg-surface dark:bg-[#0b1526] border border-outline-variant/50 dark:border-slate-700 text-sm font-semibold text-on-surface dark:text-white">
                <option value="3">3 meses (Básico)</option>
                <option value="6" selected>6 meses (Recomendado)</option>
                <option value="12">12 meses (Conservador)</option>
              </select>
            </div>
            <div class="p-2.5 rounded-lg bg-surface-container-low dark:bg-[#0b1526] border border-outline-variant/40 dark:border-slate-700 flex flex-col">
              <span class="text-[10px] uppercase font-semibold text-on-surface-variant dark:text-slate-400">Reserva Recomendada</span>
              <span id="sim-resultado" class="text-base font-bold text-primary dark:text-emerald-400 mt-0.5">R$ 18.000,00</span>
            </div>
          </div>
        </div>

        <!-- Grid de Metas -->
        <div id="metas-grid" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          ${renderMetasCards()}
        </div>

        <!-- Modal Nova Meta -->
        <div id="modal-meta" class="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 dark:bg-slate-950/70 backdrop-blur-sm hidden">
          <div class="bg-surface-container-lowest dark:bg-[#111d30] rounded-xl p-6 max-w-lg w-full mx-4 shadow-xl flex flex-col gap-4 border border-outline-variant/30 dark:border-slate-700">
            <div class="flex items-center justify-between">
              <div>
                <h3 class="text-lg font-bold text-on-surface dark:text-white">Criar Nova Meta</h3>
                <p class="text-xs text-on-surface-variant dark:text-slate-400">Defina um objetivo financeiro e acompanhe seus aportes</p>
              </div>
              <button id="btn-fechar-modal-meta" type="button" class="p-1 rounded-lg text-on-surface-variant dark:text-slate-400 hover:bg-surface-container-high dark:hover:bg-slate-800">
                <span class="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <form id="form-nova-meta" class="flex flex-col gap-3 text-sm">
              <div>
                <label class="block text-xs font-medium mb-1">Nome da Meta</label>
                <input id="meta-titulo" type="text" required placeholder="Ex: Trocar de Carro" class="w-full h-10 px-3 rounded-lg bg-surface dark:bg-[#0b1526] border border-outline-variant/50 dark:border-slate-700 text-on-surface dark:text-slate-100" />
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-medium mb-1">Valor Objetivo (R$)</label>
                  <input id="meta-alvo" type="text" required placeholder="15000,00" class="w-full h-10 px-3 rounded-lg bg-surface dark:bg-[#0b1526] border border-outline-variant/50 dark:border-slate-700 text-on-surface dark:text-slate-100" />
                </div>
                <div>
                  <label class="block text-xs font-medium mb-1">Já Guardado (R$)</label>
                  <input id="meta-atual" type="text" value="0,00" placeholder="1500,00" class="w-full h-10 px-3 rounded-lg bg-surface dark:bg-[#0b1526] border border-outline-variant/50 dark:border-slate-700 text-on-surface dark:text-slate-100" />
                </div>
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-medium mb-1">Aporte Mensal (R$)</label>
                  <input id="meta-aporte" type="text" required placeholder="500,00" class="w-full h-10 px-3 rounded-lg bg-surface dark:bg-[#0b1526] border border-outline-variant/50 dark:border-slate-700 text-on-surface dark:text-slate-100" />
                </div>
                <div>
                  <label class="block text-xs font-medium mb-1">Categoria</label>
                  <select id="meta-categoria" class="w-full h-10 px-3 rounded-lg bg-surface dark:bg-[#0b1526] border border-outline-variant/50 dark:border-slate-700 text-on-surface dark:text-slate-100">
                    <option value="Segurança">Segurança</option>
                    <option value="Carreira & Estudos">Carreira & Estudos</option>
                    <option value="Lazer">Lazer</option>
                    <option value="Patrimônio">Patrimônio</option>
                  </select>
                </div>
              </div>
              <div class="flex items-center justify-end gap-2 mt-2">
                <button id="btn-cancelar-modal-meta" type="button" class="px-4 py-2 rounded-lg bg-surface dark:bg-slate-800 text-on-surface-variant dark:text-slate-300 hover:bg-surface-container dark:hover:bg-slate-700 text-xs font-medium">Cancelar</button>
                <button type="submit" class="px-4 py-2 rounded-lg bg-primary dark:bg-emerald-600 text-white hover:bg-[#0a1f3d] dark:hover:bg-emerald-500 text-xs font-semibold">Salvar Meta</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    `;
    },

    "relatorios": () => `
      <div class="flex flex-col w-full p-6 gap-6 fade-in">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div class="text-[11px] uppercase tracking-wider text-on-surface-variant dark:text-slate-400 mb-1">Planejamento / <strong class="text-on-surface dark:text-white">Relatórios</strong></div>
            <h1 class="text-2xl font-bold text-on-surface dark:text-white">Relatórios</h1>
          </div>
          <button data-toast="Relatório exportado em formato wireframe" type="button" class="inline-flex items-center gap-2 bg-primary dark:bg-emerald-600 hover:bg-[#0a1f3d] dark:hover:bg-emerald-500 text-white text-xs font-medium px-4 py-2.5 rounded-lg shadow-sm">
            <span class="material-symbols-outlined text-[18px] text-[#34d399] dark:text-white">file_download</span>
            <span>Exportar Relatório (PDF/Excel)</span>
          </button>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div class="bg-surface-container-lowest dark:bg-[#111d30] p-6 rounded-xl shadow-sm border border-outline-variant/30 dark:border-slate-800">
            <span class="text-[11px] uppercase text-on-surface-variant dark:text-slate-400">Receita Total Acumulada</span>
            <div class="text-xl font-bold text-on-surface dark:text-white mt-2">R$ 85.200,00</div>
            <p class="text-xs text-on-surface-variant dark:text-slate-400 mt-1"><strong class="text-primary dark:text-emerald-400">+12,4%</strong> vs semestre anterior</p>
          </div>
          <div class="bg-surface-container-lowest dark:bg-[#111d30] p-6 rounded-xl shadow-sm border border-outline-variant/30 dark:border-slate-800">
            <span class="text-[11px] uppercase text-on-surface-variant dark:text-slate-400">Despesas Totais</span>
            <div class="text-xl font-bold text-on-surface dark:text-white mt-2">R$ 34.490,00</div>
            <p class="text-xs text-on-surface-variant dark:text-slate-400 mt-1"><strong class="text-secondary dark:text-emerald-400">-3,1%</strong> redução de custos</p>
          </div>
          <div class="bg-surface-container-lowest dark:bg-[#111d30] p-6 rounded-xl shadow-sm border border-outline-variant/30 dark:border-slate-800">
            <span class="text-[11px] uppercase text-on-surface-variant dark:text-slate-400">Economia Total</span>
            <div class="text-xl font-bold text-on-surface dark:text-white mt-2">+ R$ 50.710,00</div>
            <span class="inline-block mt-2 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-secondary dark:text-emerald-300 text-[11px] font-semibold">Taxa: 59,5%</span>
          </div>
          <div class="bg-surface-container-lowest dark:bg-[#111d30] p-6 rounded-xl shadow-sm border border-outline-variant/30 dark:border-slate-800">
            <span class="text-[11px] uppercase text-on-surface-variant dark:text-slate-400">Saldo Patrimonial</span>
            <div class="text-xl font-bold text-on-surface dark:text-white mt-2">R$ 68.450,20</div>
            <p class="text-xs text-on-surface-variant dark:text-slate-400 mt-1"><strong class="text-primary dark:text-emerald-400">+R$ 8.920,00</strong> líquido no ciclo</p>
          </div>
        </div>
      </div>
    `,

    "configuracoes": () => `
      <div class="flex flex-col w-full p-6 gap-6 fade-in">
        <div>
          <div class="text-[11px] uppercase tracking-wider text-on-surface-variant dark:text-slate-400 mb-1">Sistema • <strong class="text-on-surface dark:text-white">Preferências Gerais</strong></div>
          <h1 class="text-2xl font-bold text-on-surface dark:text-white">Configurações</h1>
          <p class="text-sm text-on-surface-variant dark:text-slate-400">Gerencie seus dados pessoais, aparência do sistema e contas conectadas.</p>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section class="lg:col-span-7 bg-surface-container-lowest dark:bg-[#111d30] rounded-xl p-6 shadow-sm border border-outline-variant/30 dark:border-slate-800 space-y-4">
            <h2 class="text-base font-semibold text-on-surface dark:text-white">Dados Pessoais</h2>
            <form id="profile-form" class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label class="block font-medium mb-1">Nome Completo</label>
                <input id="cfg-nome" type="text" value="Carlos Silva" class="w-full h-10 px-3 bg-surface-container-low dark:bg-[#0b1526] text-on-surface dark:text-slate-100 rounded-lg border border-outline-variant/40 dark:border-slate-700" />
              </div>
              <div>
                <label class="block font-medium mb-1">E-mail Cadastrado</label>
                <input id="cfg-email" type="email" value="carlos.silva@email.com" class="w-full h-10 px-3 bg-surface-container-low dark:bg-[#0b1526] text-on-surface dark:text-slate-100 rounded-lg border border-outline-variant/40 dark:border-slate-700" />
              </div>
              <div>
                <label class="block font-medium mb-1">Telefone / WhatsApp</label>
                <input type="tel" value="(11) 98765-4321" class="w-full h-10 px-3 bg-surface-container-low dark:bg-[#0b1526] text-on-surface dark:text-slate-100 rounded-lg border border-outline-variant/40 dark:border-slate-700" />
              </div>
              <div>
                <label class="block font-medium mb-1">Moeda Principal</label>
                <select class="w-full h-10 px-3 bg-surface-container-low dark:bg-[#0b1526] text-on-surface dark:text-slate-100 rounded-lg border border-outline-variant/40 dark:border-slate-700">
                  <option selected>Real Brasileiro (BRL - R$)</option>
                  <option>Dólar Americano (USD - $)</option>
                  <option>Euro (EUR - €)</option>
                </select>
              </div>
              <div class="md:col-span-2 flex justify-end pt-2">
                <button type="submit" class="px-5 py-2.5 rounded-lg bg-primary dark:bg-emerald-600 text-white font-semibold hover:bg-[#0a1f3d] dark:hover:bg-emerald-500">
                  Salvar alterações
                </button>
              </div>
            </form>
          </section>

          <section class="lg:col-span-5 flex flex-col gap-6">
            <div class="bg-surface-container-lowest dark:bg-[#111d30] rounded-xl p-6 shadow-sm border border-outline-variant/30 dark:border-slate-800 space-y-3 text-xs">
              <h2 class="text-base font-semibold text-on-surface dark:text-white">Aparência & Tema</h2>
              <label for="cfg-dark-mode" class="p-3.5 rounded-lg border border-outline-variant/40 dark:border-slate-700 flex items-center justify-between cursor-pointer hover:bg-surface-container-low/50 dark:hover:bg-slate-800/50 transition-colors">
                <div class="flex items-center gap-3">
                  <span class="material-symbols-outlined text-[20px] text-primary dark:text-emerald-400">dark_mode</span>
                  <div>
                    <div class="font-semibold text-on-surface dark:text-white">Modo Escuro</div>
                    <div class="text-on-surface-variant dark:text-slate-400">Reduz o brilho da interface e salva sua preferência</div>
                  </div>
                </div>
                <input id="cfg-dark-mode" type="checkbox" ${dadosFinanceiros.temaEscuro ? "checked" : ""} class="w-4 h-4 rounded border-outline-variant text-primary dark:text-emerald-500 focus:ring-primary" />
              </label>
            </div>

            <div class="bg-surface-container-lowest dark:bg-[#111d30] rounded-xl p-6 shadow-sm border border-outline-variant/30 dark:border-slate-800 space-y-3 text-xs">
              <h2 class="text-base font-semibold text-on-surface dark:text-white">Contas & Cartões Conectados</h2>
              <div class="p-3 rounded-lg border border-outline-variant/40 dark:border-slate-700 flex items-center justify-between">
                <div>
                  <div class="font-semibold">Nubank PJ</div>
                  <div class="text-on-surface-variant dark:text-slate-400">Sincronizado há 10 min</div>
                </div>
                <span class="text-secondary dark:text-emerald-400 font-semibold">Ativa</span>
              </div>
              <div class="p-3 rounded-lg border border-outline-variant/40 dark:border-slate-700 flex items-center justify-between">
                <div>
                  <div class="font-semibold">Itaú Personalité</div>
                  <div class="text-on-surface-variant dark:text-slate-400">Sincronizado há 1h</div>
                </div>
                <span class="text-secondary dark:text-emerald-400 font-semibold">Ativa</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    `
,

    "acessibilidade": () => `
      <div class="flex flex-col w-full px-6 py-6 space-y-6 fade-in">
        <div class="space-y-1">
          <h1 class="text-2xl font-bold text-on-surface dark:text-white">Acessibilidade</h1>
          <p class="text-sm text-on-surface-variant dark:text-slate-400">Adapte a experiência do SaldoCerto às suas necessidades. As preferências ficam salvas neste dispositivo.</p>
        </div>
        <section class="bg-surface-container-lowest dark:bg-[#111d30] rounded-xl p-5 sm:p-6 border border-outline-variant/30 dark:border-slate-800 space-y-5">
          <div class="flex items-center gap-3"><div class="w-10 h-10 rounded-xl bg-primary/10 dark:bg-slate-800 flex items-center justify-center text-primary dark:text-emerald-400"><span class="material-symbols-outlined">visibility</span></div><div><h2 class="font-semibold text-on-surface dark:text-white">Visão e leitura</h2><p class="text-xs text-on-surface-variant dark:text-slate-400">Mais conforto para baixa visão e daltonismo</p></div></div>
          <div class="grid sm:grid-cols-2 gap-4">
            <label class="text-sm font-medium text-on-surface dark:text-slate-100">Tamanho do texto<select id="a11y-font" class="a11y-control mt-2"><option value="normal">Padrão</option><option value="large">Grande</option><option value="xlarge">Muito grande</option></select></label>
            <label class="text-sm font-medium text-on-surface dark:text-slate-100">Modo de cores<select id="a11y-color" class="a11y-control mt-2"><option value="normal">Padrão</option><option value="protanopia">Protanopia (vermelho)</option><option value="deuteranopia">Deuteranopia (verde)</option><option value="tritanopia">Tritanopia (azul)</option><option value="mono">Monocromático</option></select></label>
          </div>
          <div class="flex flex-col gap-3">
            <label class="a11y-option"><input id="a11y-contrast" type="checkbox"> <span><strong>Alto contraste</strong><small>Reforça texto, contornos e elementos interativos.</small></span></label>
            <label class="a11y-option"><input id="a11y-underline" type="checkbox"> <span><strong>Sublinhar links</strong><small>Ajuda a identificar links sem depender apenas da cor.</small></span></label>
            <label class="a11y-option"><input id="a11y-motion" type="checkbox"> <span><strong>Reduzir animações</strong><small>Minimiza movimentos e transições da interface.</small></span></label>
          </div>
        </section>
        <section class="bg-surface-container-lowest dark:bg-[#111d30] rounded-xl p-5 sm:p-6 border border-outline-variant/30 dark:border-slate-800 space-y-4">
          <div class="flex items-center gap-3"><div class="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-secondary dark:text-emerald-400"><span class="material-symbols-outlined">record_voice_over</span></div><div><h2 class="font-semibold text-on-surface dark:text-white">Apoio à navegação</h2><p class="text-xs text-on-surface-variant dark:text-slate-400">Atalhos e leitura em voz alta</p></div></div>
          <div class="flex flex-wrap gap-2"><button id="a11y-read" class="a11y-action" type="button"><span class="material-symbols-outlined">volume_up</span> Ler conteúdo desta tela</button><button id="a11y-stop" class="a11y-action secondary" type="button"><span class="material-symbols-outlined">volume_off</span> Parar leitura</button></div>
          <div class="rounded-lg bg-surface dark:bg-[#0b1526] text-on-surface dark:text-slate-200 p-4 text-sm space-y-2"><p><strong>Atalhos disponíveis</strong></p><p><kbd>Tab</kbd> avança entre controles · <kbd>Shift</kbd> + <kbd>Tab</kbd> retorna · <kbd>Enter</kbd> ativa o item focado.</p><p class="text-xs text-on-surface-variant dark:text-slate-400">Compatível com leitores de tela do sistema, como NVDA, VoiceOver e TalkBack. A experiência final deve ser validada com pessoas usuárias dessas tecnologias.</p></div>
          <button id="a11y-reset" type="button" class="text-sm font-semibold text-primary dark:text-emerald-400 hover:underline">Restaurar configurações padrão</button>
        </section>
        <div class="rounded-xl border border-amber-300/70 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-4 text-xs text-amber-950 dark:text-amber-200"><strong>Nota do protótipo:</strong> os filtros visuais são demonstrações de apoio e não substituem testes de acessibilidade, audiodescrição especializada ou leitor de tela. O app não depende exclusivamente de cores para transmitir estados importantes.</div>
      </div>
    `,
    "assistente": () => `
      <div class="flex flex-col w-full px-6 py-6 space-y-5 fade-in max-w-5xl">
        <div class="space-y-1"><h1 class="text-2xl font-bold text-on-surface dark:text-white">Assistente SaldoCerto</h1><p class="text-sm text-on-surface-variant dark:text-slate-400">Converse sobre seu planejamento financeiro e explore os recursos do aplicativo.</p></div>
        <section class="rounded-2xl overflow-hidden border border-outline-variant/30 dark:border-slate-800 bg-surface-container-lowest dark:bg-[#111d30]">
          <div class="p-4 border-b border-outline-variant/30 dark:border-slate-800 flex items-center gap-3"><div class="w-10 h-10 rounded-full bg-primary dark:bg-emerald-600 text-white flex items-center justify-center"><span class="material-symbols-outlined">smart_toy</span></div><div><h2 class="font-semibold text-sm">Assistente virtual</h2><p class="text-xs text-secondary dark:text-emerald-400 flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-emerald-500"></span> Disponível no modo demonstração</p></div><span class="ml-auto text-[10px] uppercase tracking-wider font-bold text-on-surface-variant dark:text-slate-400 border border-outline-variant/40 rounded-full px-2 py-1">Protótipo</span></div>
          <div id="assistant-messages" role="log" aria-live="polite" aria-relevant="additions" aria-label="Conversa com o assistente" class="assistant-messages p-4 sm:p-6 space-y-4">
            <div class="assistant-row"><div class="assistant-avatar">SC</div><div class="assistant-bubble"><strong>Olá! 👋</strong><p>Sou o assistente do SaldoCerto. Posso ajudar a entender suas finanças, explicar recursos e sugerir próximos passos. O que você gostaria de saber?</p></div></div>
          </div>
          <div class="px-4 pb-4"><p class="text-xs text-on-surface-variant dark:text-slate-400 mb-2">Sugestões para começar</p><div class="flex flex-wrap gap-2"><button class="assistant-suggestion" data-prompt="Como posso organizar meus gastos?">Organizar meus gastos</button><button class="assistant-suggestion" data-prompt="Como funcionam as metas?">Entender minhas metas</button><button class="assistant-suggestion" data-prompt="Como posso economizar no mês?">Dicas para economizar</button></div></div>
          <form id="assistant-form" class="assistant-composer"><label for="assistant-input" class="sr-only">Digite sua mensagem</label><input id="assistant-input" type="text" maxlength="500" autocomplete="off" placeholder="Escreva sua mensagem..." /><button type="submit" aria-label="Enviar mensagem"><span class="material-symbols-outlined">send</span></button></form>
          <p class="px-4 pb-3 text-[11px] text-on-surface-variant dark:text-slate-400">Demonstração local: respostas simuladas, sem conexão com uma IA real ou envio de dados.</p>
        </section>
      </div>
    `  };

  function setupEntradasModal() {
    const btnAbrir = document.getElementById("btn-nova-entrada");
    const modal = document.getElementById("modal-entrada");
    const btnFechar = document.getElementById("btn-fechar-modal");
    const btnCancelar = document.getElementById("btn-cancelar-modal");
    const formNova = document.getElementById("form-nova-entrada");

    const fechar = () => modal?.classList.add("hidden");

    btnAbrir?.addEventListener("click", () => modal?.classList.remove("hidden"));
    btnFechar?.addEventListener("click", fechar);
    btnCancelar?.addEventListener("click", fechar);

    formNova?.addEventListener("submit", (e) => {
      e.preventDefault();
      const desc = document.getElementById("nova-entrada-desc")?.value.trim();
      const valorRaw = document.getElementById("nova-entrada-valor")?.value.trim();
      const dataRaw = document.getElementById("nova-entrada-data")?.value || "2026-10-29";
      const cat = document.getElementById("nova-entrada-cat")?.value || "Extra";
      const pgto = document.getElementById("nova-entrada-pgto")?.value || "PIX";

      const valorNumerico = parseValorMonetario(valorRaw);
      if (!desc || valorNumerico <= 0) {
        showToast("Informe uma descrição e um valor válido.");
        return;
      }

      const [ano, mes, dia] = dataRaw.split("-");
      const dataFormatada = `${dia}/${mes}/${ano}`;

      dadosFinanceiros.entradas.unshift({
        id: "ent-" + Date.now(),
        descricao: desc,
        valor: valorNumerico,
        data: dataFormatada,
        categoria: cat,
        pagamento: pgto
      });

      salvarDados();
      atualizarSaldoSidebar();
      fechar();
      showToast("Nova entrada salva!");
      renderRoute();
    });
  }

  function bindEntradasFilters() {
    const filtroTexto = document.getElementById("entradas-filtro-texto");
    const filtroCat = document.getElementById("entradas-filtro-cat");
    const countEl = document.getElementById("entradas-count");
    const items = document.querySelectorAll(".entrada-item");

    const aplicar = () => {
      const q = (filtroTexto?.value || "").toLowerCase().trim();
      const cat = filtroCat?.value || "todas";
      let visiveis = 0;

      items.forEach((row) => {
        const matchCat = cat === "todas" || row.dataset.cat === cat;
        const matchTexto = !q || row.textContent.toLowerCase().includes(q);
        const show = matchCat && matchTexto;
        row.classList.toggle("hidden", !show);
        if (show) visiveis++;
      });

      if (countEl) {
        countEl.textContent = `${visiveis} registro${visiveis === 1 ? "" : "s"} encontrado${visiveis === 1 ? "" : "s"}`;
      }
    };

    filtroTexto?.addEventListener("input", aplicar);
    filtroCat?.addEventListener("change", aplicar);
    aplicar();
  }

  function setupMetasInteractions() {
    const btnNovaMeta = document.getElementById("btn-nova-meta");
    const modalMeta = document.getElementById("modal-meta");
    const btnFecharMeta = document.getElementById("btn-fechar-modal-meta");
    const btnCancelarMeta = document.getElementById("btn-cancelar-modal-meta");
    const formNovaMeta = document.getElementById("form-nova-meta");

    const fecharMeta = () => modalMeta?.classList.add("hidden");

    btnNovaMeta?.addEventListener("click", () => modalMeta?.classList.remove("hidden"));
    btnFecharMeta?.addEventListener("click", fecharMeta);
    btnCancelarMeta?.addEventListener("click", fecharMeta);

    formNovaMeta?.addEventListener("submit", (e) => {
      e.preventDefault();
      const titulo = document.getElementById("meta-titulo")?.value.trim();
      const alvo = parseValorMonetario(document.getElementById("meta-alvo")?.value);
      const atual = parseValorMonetario(document.getElementById("meta-atual")?.value);
      const aporteMensal = parseValorMonetario(document.getElementById("meta-aporte")?.value);
      const categoria = document.getElementById("meta-categoria")?.value || "Segurança";

      if (!titulo || alvo <= 0) {
        showToast("Preencha o nome e um valor objetivo válido.");
        return;
      }

      const iconeMap = {
        "Segurança": "shield",
        "Carreira & Estudos": "school",
        "Lazer": "flight_takeoff",
        "Patrimônio": "account_balance"
      };

      dadosFinanceiros.metas.unshift({
        id: "meta-" + Date.now(),
        titulo,
        categoria,
        alvo,
        atual: Math.max(0, atual),
        aporteMensal: Math.max(0, aporteMensal),
        icone: iconeMap[categoria] || "savings"
      });

      salvarDados();
      fecharMeta();
      showToast("Nova meta criada com sucesso!");
      renderRoute();
    });

    appContent.querySelectorAll("[data-aportar-meta]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-aportar-meta");
        const valor = Number(btn.getAttribute("data-aportar-valor") || 100);
        const meta = dadosFinanceiros.metas.find((m) => m.id === id);
        if (!meta) return;

        meta.atual = Number(meta.atual || 0) + valor;
        salvarDados();
        showToast(`Aporte de ${formatarMoeda(valor)} registrado em "${meta.titulo}"!`);
        renderRoute();
      });
    });

    appContent.querySelectorAll("[data-delete-meta]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-delete-meta");
        dadosFinanceiros.metas = dadosFinanceiros.metas.filter((m) => m.id !== id);
        salvarDados();
        showToast("Meta removida.");
        renderRoute();
      });
    });

    const simCusto = document.getElementById("sim-custo-mensal");
    const simMeses = document.getElementById("sim-meses");
    const simResultado = document.getElementById("sim-resultado");

    const atualizarSimulador = () => {
      const custo = Number(simCusto?.value || 0);
      const meses = Number(simMeses?.value || 6);
      if (simResultado) {
        simResultado.textContent = formatarMoeda(Math.max(0, custo) * meses);
      }
    };

    simCusto?.addEventListener("input", atualizarSimulador);
    simMeses?.addEventListener("change", atualizarSimulador);
  }


  const A11Y_KEY = "saldocerto_acessibilidade";
  function lerPreferenciasA11y() {
    try { return JSON.parse(localStorage.getItem(A11Y_KEY) || "{}"); } catch (_) { return {}; }
  }
  function aplicarPreferenciasA11y(prefs = lerPreferenciasA11y()) {
    const root = document.documentElement;
    ["a11y-large","a11y-xlarge","a11y-contrast","a11y-underline","a11y-reduced-motion",
     "a11y-protanopia","a11y-deuteranopia","a11y-tritanopia","a11y-mono"].forEach(c => root.classList.remove(c));
    if (prefs.font === "large") root.classList.add("a11y-large");
    if (prefs.font === "xlarge") root.classList.add("a11y-xlarge");
    if (prefs.contrast) root.classList.add("a11y-contrast");
    if (prefs.underline) root.classList.add("a11y-underline");
    if (prefs.motion) root.classList.add("a11y-reduced-motion");
    if (prefs.color && prefs.color !== "normal") root.classList.add("a11y-" + prefs.color);
  }
  aplicarPreferenciasA11y();

  function setupAcessibilidade() {
    const prefs = lerPreferenciasA11y();
    const controls = {
      font: document.getElementById("a11y-font"),
      color: document.getElementById("a11y-color"),
      contrast: document.getElementById("a11y-contrast"),
      underline: document.getElementById("a11y-underline"),
      motion: document.getElementById("a11y-motion")
    };
    if (controls.font) controls.font.value = prefs.font || "normal";
    if (controls.color) controls.color.value = prefs.color || "normal";
    ["contrast","underline","motion"].forEach(k => { if (controls[k]) controls[k].checked = Boolean(prefs[k]); });
    const save = () => {
      const next = {
        font: controls.font?.value || "normal",
        color: controls.color?.value || "normal",
        contrast: Boolean(controls.contrast?.checked),
        underline: Boolean(controls.underline?.checked),
        motion: Boolean(controls.motion?.checked)
      };
      localStorage.setItem(A11Y_KEY, JSON.stringify(next));
      aplicarPreferenciasA11y(next);
      showToast("Preferências de acessibilidade salvas.");
    };
    Object.values(controls).forEach(el => el?.addEventListener("change", save));
    document.getElementById("a11y-read")?.addEventListener("click", () => {
      if (!("speechSynthesis" in window)) { showToast("Leitura em voz alta não suportada neste navegador."); return; }
      window.speechSynthesis.cancel();
      const text = document.getElementById("app-content")?.innerText || "";
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "pt-BR";
      window.speechSynthesis.speak(utterance);
    });
    document.getElementById("a11y-stop")?.addEventListener("click", () => window.speechSynthesis?.cancel());
    document.getElementById("a11y-reset")?.addEventListener("click", () => {
      localStorage.removeItem(A11Y_KEY); aplicarPreferenciasA11y({});
      renderRoute();
      showToast("Configurações padrão restauradas.");
    });
  }

  function setupAssistente() {
    const form = document.getElementById("assistant-form");
    const input = document.getElementById("assistant-input");
    const log = document.getElementById("assistant-messages");
    if (!form || !input || !log) return;
    const responder = (mensagem) => {
      const q = mensagem.toLowerCase();
      if (/(gasto|despesa|organizar)/.test(q)) return "Para organizar seus gastos, comece separando despesas fixas e variáveis. Registre cada saída na aba Gastos, revise as categorias semanalmente e observe os maiores grupos no relatório. Uma boa primeira meta é identificar um gasto que pode ser reduzido.";
      if (/(meta|objetivo|reserva)/.test(q)) return "Na aba Metas & Reserva você pode criar objetivos, definir o valor desejado e acompanhar o progresso. Tente escolher um aporte mensal realista e revisar a meta no início de cada mês.";
      if (/(econom|poupar|guardar)/.test(q)) return "Uma estratégia simples é separar uma quantia assim que receber, antes dos gastos variáveis. Revise assinaturas e compras recorrentes e defina um limite semanal. Comece pequeno e ajuste conforme seu orçamento.";
      if (/(saldo|quanto|financeir)/.test(q)) return "Você pode consultar seu resumo na Visão Geral e acompanhar entradas e saídas nas abas correspondentes. Este protótipo usa dados demonstrativos, então os valores não representam uma conta bancária real.";
      if (/(acessibilidade|cego|dalton|leitor de tela)/.test(q)) return "A aba Acessibilidade reúne ajuste de texto, modos de cor, alto contraste, redução de animações e leitura em voz alta. Também é possível navegar por teclado usando Tab, Shift+Tab e Enter.";
      if (/(cart[aã]o|fatura|conta)/.test(q)) return "Use Contas a Pagar para acompanhar vencimentos e consulte a área de cartões/configurações disponível no protótipo. Antes de pagar, confira sempre o valor e a data diretamente com a instituição financeira.";
      return "Posso ajudar com organização de gastos, metas, economia, leitura acessível e navegação no SaldoCerto. Experimente perguntar: “Como posso organizar meus gastos?”";
    };
    const enviar = (mensagem) => {
      const clean = String(mensagem || "").trim();
      if (!clean) return;
      const userRow = document.createElement("div");
      userRow.className = "assistant-row user";
      const userBubble = document.createElement("div");
      userBubble.className = "assistant-bubble";
      userBubble.textContent = clean;
      userRow.appendChild(userBubble);
      log.appendChild(userRow);
      const botRow = document.createElement("div");
      botRow.className = "assistant-row";
      const avatar = document.createElement("div");
      avatar.className = "assistant-avatar";
      avatar.textContent = "SC";
      const bubble = document.createElement("div");
      bubble.className = "assistant-bubble";
      const p = document.createElement("p");
      p.textContent = responder(clean);
      bubble.appendChild(p);
      botRow.append(avatar,bubble);
      log.appendChild(botRow);
      log.scrollTop = log.scrollHeight;
      input.value = "";
    };
    form.addEventListener("submit", e => { e.preventDefault(); enviar(input.value); input.focus(); });
    log.parentElement?.querySelectorAll("[data-prompt]").forEach(btn => btn.addEventListener("click", () => enviar(btn.dataset.prompt)));
  }

  function bindViewInteractions(route) {
    if (route === "acessibilidade") setupAcessibilidade();
    if (route === "assistente") setupAssistente();
    appContent.querySelectorAll("[data-toast]").forEach((el) => {
      el.addEventListener("click", () => showToast(el.getAttribute("data-toast")));
    });

    appContent.querySelectorAll("[data-open-entrada]").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.location.hash = "#entradas";
        setTimeout(() => document.getElementById("modal-entrada")?.classList.remove("hidden"), 50);
      });
    });

    if (route === "entradas") {
      setupEntradasModal();
      bindEntradasFilters();
    }

    if (route === "metas") {
      setupMetasInteractions();
    }

    if (route === "gastos") {
      const search = document.getElementById("expenses-search");
      const catBtns = document.querySelectorAll(".expense-cat-btn");
      const rows = document.querySelectorAll(".expense-row");
      let selectedCat = "all";

      const filterExpenses = () => {
        const q = (search?.value || "").toLowerCase().trim();
        rows.forEach((row) => {
          const matchCat = selectedCat === "all" || row.dataset.cat === selectedCat;
          const matchText = !q || row.textContent.toLowerCase().includes(q);
          row.classList.toggle("hidden", !(matchCat && matchText));
        });
      };

      search?.addEventListener("input", filterExpenses);
      catBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          catBtns.forEach((b) => b.classList.remove("chip-active"));
          btn.classList.add("chip-active");
          selectedCat = btn.dataset.category;
          filterExpenses();
        });
      });
    }

    if (route === "configuracoes") {
      const form = document.getElementById("profile-form");
      form?.addEventListener("submit", (e) => {
        e.preventDefault();
        const nome = document.getElementById("cfg-nome")?.value.trim();
        const email = document.getElementById("cfg-email")?.value.trim();
        if (nome) document.getElementById("header-user-name").textContent = nome;
        if (email) document.getElementById("header-user-email").textContent = email;
        showToast("Alterações salvas com sucesso!");
      });

      const cfgDark = document.getElementById("cfg-dark-mode");
      cfgDark?.addEventListener("change", () => {
        aplicarTema(cfgDark.checked);
        salvarDados();
        showToast(cfgDark.checked ? "Modo escuro ativado." : "Modo claro ativado.");
      });
    }
  }

  function closeMobileSidebar() {
    document.getElementById("app-sidebar")?.classList.add("-translate-x-full");
    document.getElementById("sidebar-backdrop")?.classList.add("hidden");
  }

  function openMobileSidebar() {
    document.getElementById("app-sidebar")?.classList.remove("-translate-x-full");
    document.getElementById("sidebar-backdrop")?.classList.remove("hidden");
  }

  function renderRoute() {
    if (!appContent) return;
    const hashRoute = (window.location.hash || "#visao-geral").replace("#", "");
    const route = views[hashRoute] ? hashRoute : "visao-geral";

    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.dataset.path === route);
    });

    closeMobileSidebar();
    atualizarSaldoSidebar();
    appContent.innerHTML = views[route]();
    bindViewInteractions(route);
  }

  function enterDashboard(email) {
    const headerEmail = document.getElementById("header-user-email");
    if (headerEmail && email) headerEmail.textContent = email;

    loginScreen?.classList.add("hidden");
    dashboardShell?.classList.remove("hidden");
    dashboardShell?.classList.add("fade-in");

    if (!window.location.hash) {
      window.location.hash = "#visao-geral";
    }
    renderRoute();
  }

  function exitDashboard() {
    sessionStorage.removeItem("saldocerto_session");
    dashboardShell?.classList.add("hidden");
    loginScreen?.classList.remove("hidden");
    loginScreen?.classList.add("fade-in");
    showToast("Sessão encerrada.");
  }

  togglePasswordBtn?.addEventListener("click", () => {
    if (!senhaInput || !eyeIcon) return;
    const isPassword = senhaInput.type === "password";
    senhaInput.type = isPassword ? "text" : "password";
    eyeIcon.textContent = isPassword ? "visibility_off" : "visibility";
  });

  loginForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = (emailInput?.value || "").trim() || "carlos.silva@email.com";
    sessionStorage.setItem("saldocerto_session", email);
    enterDashboard(email);
    showToast("Bem-vindo ao SaldoCerto!");
  });

  document.getElementById("btn-forgot-password")?.addEventListener("click", () => {
    showToast("Instruções de recuperação enviadas (wireframe).");
  });

  document.getElementById("btn-register-demo")?.addEventListener("click", () => {
    showToast("Cadastro disponível no fluxo completo do SaldoCerto.");
  });

  btnLogout?.addEventListener("click", exitDashboard);

  document.getElementById("btn-theme-toggle")?.addEventListener("click", alternarTema);
  document.getElementById("btn-theme-login")?.addEventListener("click", alternarTema);
  document.getElementById("btn-open-sidebar")?.addEventListener("click", openMobileSidebar);
  document.getElementById("btn-close-sidebar")?.addEventListener("click", closeMobileSidebar);
  document.getElementById("sidebar-backdrop")?.addEventListener("click", closeMobileSidebar);

  globalSearch?.addEventListener("input", () => {
    const q = globalSearch.value.toLowerCase().trim();
    appContent?.querySelectorAll(".searchable-row").forEach((row) => {
      row.classList.toggle("hidden", Boolean(q) && !row.textContent.toLowerCase().includes(q));
    });
  });

  document.getElementById("btn-notify")?.addEventListener("click", () => {
    showToast("Fatura Cartão Black vence em 5 dias (28/10).");
  });

  document.getElementById("btn-help")?.addEventListener("click", () => {
    showToast("SaldoCerto — navegação por #hash e modo escuro ativos.");
  });

  window.addEventListener("hashchange", renderRoute);

  const savedSession = sessionStorage.getItem("saldocerto_session");
  if (savedSession) {
    enterDashboard(savedSession);
  }
})();
