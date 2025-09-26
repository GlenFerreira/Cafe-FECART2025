// ==========================
// Dados dos itens (edite à vontade)
// price: preço por unidade exibida em 'unit'
// step: passo do controle de quantidade
// ==========================
const CATALOG = [
    { id: 'pao', name: 'Pão (francês)', unit: 'unid', price: 1.50, step: 1 },
    { id: 'ovos', name: 'Ovos (dúzia)', unit: 'dúzia', price: 12.00, step: 1 },
    { id: 'frios', name: 'Frios', unit: '100 g', price: 6.50, step: 1 },
    { id: 'frutas', name: 'Frutas da estação', unit: 'unid', price: 3.00, step: 1 },
    { id: 'manteiga', name: 'Manteiga', unit: '100 g', price: 2.50, step: 1 },
    { id: 'tapioca', name: 'Tapioca', unit: 'porção', price: 4.00, step: 1 },
    { id: 'cereais', name: 'Cereais', unit: 'porção', price: 5.00, step: 1 },
    { id: 'leite', name: 'Leite', unit: '1 L', price: 5.50, step: 1 },
    { id: 'cafe', name: 'Café', unit: 'porção', price: 2.00, step: 1 },
    { id: 'achoc', name: 'Achocolatado', unit: 'porção', price: 2.50, step: 1 },
];


// Utilidades
const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const $ = sel => document.querySelector(sel);
const $$ = sel => [...document.querySelectorAll(sel)];

// Estado
const state = {
    items: {}, // {id: {enabled:boolean, qty:number, price:number}}
    year: new Date().getFullYear(),
    rate: 4.5
};

// Função para imprimir itens selecionados:
function printSelectedItems() {
    const selectedItems = CATALOG
        .filter(item => state.items[item.id]?.enabled)
        .map(item => item.name);

    itensSelecionados(selectedItems);
}


//Função para remover os itens selecionados

//Formando o texto para imagem
let inputUsuario;

function itensSelecionados(itens) {

    inputUsuario = itens.join(', ');
    return inputUsuario;
}

function enviarImagem() {
    const itens = inputUsuario;

    console.log('🍳 Enviando ingredientes:', itens);

    // Mostrar loading
    const btn = document.getElementById('fakeGen');
    const originalText = btn.textContent;
    btn.textContent = '⏳ Gerando...';
    btn.disabled = true;

    axios({
        method: "get",
        url: "http://localhost:3000/criarImagem",
        params: {
            imagem: itens
        }
    })
    .then(response => {
        console.log('✅ Resposta do servidor:', response.data);
        
        if (response.data.success) {
            // Atualizar a imagem na página
            const img = document.querySelector('.hero-i .img img');
            if (img) {
                // Forçar reload da imagem
                img.src = `img/output.png?t=${Date.now()}`;
            }
            
            // Mostrar mensagem de sucesso
            alert('🎉 Imagem gerada com sucesso!');
        } else {
            throw new Error(response.data.error || 'Erro desconhecido');
        }
    })
    .catch(error => {
        console.error('❌ Erro ao gerar imagem:', error);
        alert('❌ Erro ao gerar imagem: ' + (error.response?.data?.error || error.message));
    })
    .finally(() => {
        // Restaurar botão
        btn.textContent = originalText;
        btn.disabled = false;
    });
}


// Carregar do URL (para compartilhar estado)
function loadFromURL() {
    const params = new URLSearchParams(location.search);
    CATALOG.forEach(it => {
        const on = params.get(it.id + "_on");
        const qty = params.get(it.id + "_q");
        const prc = params.get(it.id + "_p");
        state.items[it.id] = {
            enabled: on === '1' || false,
            qty: qty ? Number(qty) : 0,
            price: prc ? Number(prc) : it.price
        }
    });
    const yr = params.get('year');
    const rt = params.get('rate');
    if (yr) state.year = Number(yr);
    if (rt) state.rate = Number(rt);
}

function saveToURL() {
    const params = new URLSearchParams();
    CATALOG.forEach(it => {
        const s = state.items[it.id] || { enabled: false, qty: 0, price: it.price };
        if (s.enabled) params.set(it.id + "_on", '1');
        if (s.qty > 0) params.set(it.id + "_q", String(s.qty));
        if (s.price !== it.price) params.set(it.id + "_p", String(s.price));
    });
    params.set('year', String(state.year));
    params.set('rate', String(state.rate));
    history.replaceState(null, '', location.pathname + '?' + params.toString());
}

// Atualizar itens baseado no estado
function updateItems() {
    CATALOG.forEach(it => {
        const s = state.items[it.id] ?? { enabled: false, qty: 0, price: it.price };
        const chk = $(`#chk-${it.id}`);
        const qty = $(`#qty-${it.id}`);
        const prc = $(`#prc-${it.id}`);

        if (chk) chk.checked = s.enabled;
        if (qty) qty.value = s.qty;
        if (prc) prc.value = s.price.toFixed(2);

        const setDisabled = () => {
            if (qty) qty.disabled = !s.enabled;
            if (prc) prc.disabled = !s.enabled;
        };
        setDisabled();
    });
}

// Configurar eventos dos itens
function setupItemEvents() {
    CATALOG.forEach(it => {
        const chk = $(`#chk-${it.id}`);
        const qty = $(`#qty-${it.id}`);
        const prc = $(`#prc-${it.id}`);

        if (chk) {
            chk.addEventListener('change', () => {
                const s = state.items[it.id] || { qty: 0, price: it.price };
                s.enabled = chk.checked;

                // Imprimir nome do item quando checkbox é ativada
                if (s.enabled) {
                    console.log(`Item ativado: ${it.name}`);
                } else {
                    console.log(`Item desativado: ${it.name}`);
                }

                // Ao marcar e qty==0, inicia em 1
                if (s.enabled && Number(qty.value) === 0) { qty.value = it.step; s.qty = it.step; }
                state.items[it.id] = s;
                qty.disabled = !chk.checked;
                prc.disabled = !chk.checked;

                // Imprimir todos os itens selecionados
                printSelectedItems();

                calc(); saveToURL();
            });
        }

        if (qty) {

            qty.addEventListener('input', () => {
                const s = state.items[it.id] || { enabled: false, price: it.price };
                s.qty = Number(qty.value) || 0;

                if (s.qty <= 0) {
                    s.enabled = false;
                    s.qty = 0;
                    $(`#chk-${it.id}`).checked = false;
                    qty.disabled = true;
                    $(`#prc-${it.id}`).disabled = true;
                } else {
                    s.enabled = true;
                    $(`#chk-${it.id}`).checked = true;
                    qty.disabled = false;
                    $(`#prc-${it.id}`).disabled = false;
                }

                state.items[it.id] = s;
                printSelectedItems();
                calc(); saveToURL();
            });

        }

        if (prc) {
            prc.addEventListener('input', () => {
                const s = state.items[it.id] || { enabled: false, qty: 0 };
                s.price = Number(prc.value) || 0;
                state.items[it.id] = s;
                calc(); saveToURL();
            });
        }
    });

    // botões de + / -
    $$('#items .qty button').forEach(btn => {
        btn.addEventListener('click', () => {
            const { act, id } = btn.dataset;
            const input = $(`#qty-${id}`);
            const chk = $(`#chk-${id}`);
            const prc = $(`#prc-${id}`);
            const step = Number(input.step) || 1;
            let v = Number(input.value) || 0;
            v = act === 'inc' ? v + step : Math.max(0, v - step);
            input.value = v;
            const s = state.items[id] || { enabled: true, price: (CATALOG.find(i => i.id === id) || {}).price || 0 };
            s.enabled = true; s.qty = v; state.items[id] = s;
            if (v <= 0) {
                s.enabled = false;
                s.qty = 0;
                chk.checked = false;
                input.disabled = true;   // desativa input
                prc.disabled = true;     // desativa input
                console.log(`Item removido: ${(CATALOG.find(i => i.id === id) || {}).name}`);
            } else {
                s.enabled = true;
                chk.checked = true;
                input.disabled = false;
                prc.disabled = false;
                console.log(`Item ativado: ${(CATALOG.find(i => i.id === id) || {}).name}`);
            }


            // Imprimir todos os itens selecionados
            printSelectedItems();

            calc(); saveToURL();
        })
    })
}

// Totalização
function calc() {
    const now = CATALOG.reduce((sum, it) => {
        const s = state.items[it.id];
        if (!s || !s.enabled) return sum;
        return sum + (s.qty * s.price);
    }, 0);
    $('#totalNow').textContent = BRL.format(now);

    // Futuro
    const currentYear = new Date().getFullYear();
    const years = Math.max(0, Number(state.year) - currentYear);
    const rate = (Number(state.rate) || 0) / 100;
    const future = now * Math.pow(1 + rate, years);
    $('#totalFuture').textContent = BRL.format(future);
    $('#yearsAhead').textContent = years === 0 ? 'Hoje' : `${years} ano(s) à frente`;
}

// Cenários rápidos
function setupScenarios() {
    $$('.scenario').forEach(btn => {
        btn.addEventListener('click', () => {
            $$('.scenario').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const r = Number(btn.dataset.rate);
            $('#rate').value = r.toString();
            state.rate = r; calc(); saveToURL();
        })
    })
}

// Ano
function setupYear() {
    const sel = $('#year');
    const base = new Date().getFullYear();
    for (let y = base; y <= base + 10; y++) {
        const opt = document.createElement('option');
        opt.value = String(y); opt.textContent = String(y);
        sel.appendChild(opt);
    }
    sel.value = String(state.year || base);
    sel.addEventListener('change', () => { state.year = Number(sel.value); calc(); saveToURL(); })
}

// Ações extras
function setupActions() {
    $('#clear').addEventListener('click', () => {
        CATALOG.forEach(it => state.items[it.id] = { enabled: false, qty: 0, price: it.price });
        updateItems(); calc(); saveToURL();
        console.log('Todos os itens foram limpos');
        printSelectedItems();
    });
}

// Init
(function () {
    // estado inicial
    CATALOG.forEach(it => state.items[it.id] = { enabled: false, qty: 0, price: it.price });
    loadFromURL();
    updateItems();
    setupItemEvents();
    setupScenarios();
    setupYear();
    setupActions();
    calc();
})();

