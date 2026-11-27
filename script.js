console.log('MenteScore: JavaScript carregado!');
const menuToggle = document.getElementById('menuToggle');
const sidebar = document.getElementById('sidebar');
const overlay = document.getElementById('mobileOverlay');

function closeMenu() {
  sidebar.classList.remove('open');
  overlay.classList.remove('show');
}

menuToggle.addEventListener('click', () => {
  sidebar.classList.toggle('open');
  overlay.classList.toggle('show');
});
overlay.addEventListener('click', closeMenu);
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    document.querySelectorAll('.nav-link').forEach(item => item.classList.remove('active'));
    link.classList.add('active');
    closeMenu();
  });
});

document.getElementById('closeNotice').addEventListener('click', () => {
  document.querySelector('.notice').remove();
});

document.getElementById('periodButton').addEventListener('click', () => {
  alert('A seleção de período será habilitada após a integração com os dados.');
});

document.getElementById('detailsButton').addEventListener('click', () => {
  alert('Os indicadores serão documentados com definição, fonte, período e metodologia.');
});

document.getElementById('methodButton').addEventListener('click', (event) => {
  event.preventDefault();
  alert('O MenteScore utilizará dados públicos agregados. Não realiza diagnósticos nem avaliações individuais.');
});
function renderizarGraficos(dados) {

  const indicadores = [
    { id: 3, tabela: '12.3.1', nome: 'Sentimentos de tristeza' },
    { id: 1, tabela: '12.1.1', nome: 'Sem amigos próximos' },
    { id: 2, tabela: '12.2.1', nome: 'Preocupação' },
    { id: 7, tabela: '12.7.1', nome: 'Autoavaliação negativa' }
  ];

  const nacionais = indicadores.map(indicador => {
    const registro = dados.observacoes.find(item =>
      item.indicador_id === indicador.id &&
      item.tabela === indicador.tabela &&
      item.localidade === 'Brasil' &&
      item.faixa_etaria === '13 a 17 anos'
    );

    return {
      nome: indicador.nome,
      valor: registro?.estimativas?.total?.percentual
    };
  }).filter(item => Number.isFinite(item.valor));

  const regionais = dados.observacoes
    .filter(item =>
      item.tabela === '12.3.1' &&
      item.nivel_geografico === 'grande_regiao' &&
      item.faixa_etaria === '13 a 17 anos'
    )
    .map(item => ({
      nome: item.localidade,
      valor: item.estimativas.total.percentual
    }));

  function montarBarras(elementoId, itens) {
    const container = document.getElementById(elementoId);

    if (!container) return;

    container.innerHTML = itens.map(item => `
      <div class="chart-row">
        <div class="chart-row-top">
          <span>${item.nome}</span>
          <strong>${item.valor.toLocaleString('pt-BR', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          })}%</strong>
        </div>

        <div class="chart-track">
          <div class="chart-fill"
               style="width: ${item.valor}%">
          </div>
        </div>
      </div>
    `).join('');
  }

  montarBarras('grafico-nacional', nacionais);
  montarBarras('grafico-regional', regionais);
}
async function carregarDadosPeNSE() {
  console.log('Iniciando integração PeNSE...');

  const indicadores = [
    { id: 3, tabela: '12.3.1', elemento: 'tristeza-percentual' },
    { id: 1, tabela: '12.1.1', elemento: 'sem-amigos-percentual' },
    { id: 2, tabela: '12.2.1', elemento: 'preocupacao-percentual' },
    { id: 7, tabela: '12.7.1', elemento: 'autoavaliacao-percentual' }
  ];

  try {
    const resposta = await fetch('./data.json');

    if (!resposta.ok) {
      throw new Error(`Erro HTTP: ${resposta.status}`);
    }

    const dados = await resposta.json();
    renderizarGraficos(dados);
    console.log('Observações carregadas:', dados.observacoes.length);

    indicadores.forEach(indicador => {
      const elemento = document.getElementById(indicador.elemento);

      if (!elemento) {
        console.warn('Card não encontrado:', indicador.elemento);
        return;
      }

      const registro = dados.observacoes.find(item =>
        item.indicador_id === indicador.id &&
        item.tabela === indicador.tabela &&
        item.localidade === 'Brasil' &&
        item.faixa_etaria === '13 a 17 anos'
      );

      if (!registro || !registro.estimativas.total) {
        elemento.textContent = 'Indisponível';
        console.warn('Registro não encontrado:', indicador.tabela);
        return;
      }

      elemento.textContent =
        registro.estimativas.total.percentual.toLocaleString('pt-BR', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        }) + '%';
    });

    console.log('Integração PeNSE concluída!');

  } catch (erro) {
    console.error('Erro na integração:', erro);
  }
}

carregarDadosPeNSE();
