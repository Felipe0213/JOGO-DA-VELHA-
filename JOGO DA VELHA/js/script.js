const jogador = "X";
const computador = "O";

const combinacoesVencedoras = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const celulas = document.querySelectorAll(".cell");
const mensagem = document.getElementById("mensagem");
const statusChip = document.getElementById("statusChip");
const pontosJogador = document.getElementById("pontosJogador");
const pontosComputador = document.getElementById("pontosComputador");
const empatesTela = document.getElementById("empates");
const tentativasTela = document.getElementById("tentativas");
const tempoTela = document.getElementById("tempo");
const dificuldadeSelect = document.getElementById("dificuldade");
const tempoPartidaSelect = document.getElementById("tempoPartida");
const reiniciarPartida = document.getElementById("reiniciarPartida");
const zerarPlacar = document.getElementById("zerarPlacar");

let tabuleiro = Array(9).fill("");
let jogoAtivo = true;
let tentativas = 0;
let placar = {
  jogador: 0,
  computador: 0,
  empates: 0,
};
let tempoRestante = Number(tempoPartidaSelect.value);
let temporizador = null;

function iniciarJogo() {
  tabuleiro = Array(9).fill("");
  jogoAtivo = true;
  tentativas = 0;
  tempoRestante = Number(tempoPartidaSelect.value);

  celulas.forEach((celula) => {
    celula.textContent = "";
    celula.disabled = false;
    celula.classList.remove("computador", "vencedora");
  });

  atualizarTela();
  atualizarMensagem("Escolha uma casa para iniciar a invasão.", "Sua vez");
  iniciarTemporizador();
}

function iniciarTemporizador() {
  clearInterval(temporizador);
  tempoTela.classList.remove("tempo-baixo");
  tempoTela.textContent = `${tempoRestante}s`;

  temporizador = setInterval(() => {
    tempoRestante--;
    tempoTela.textContent = `${tempoRestante}s`;

    if (tempoRestante <= 10) {
      tempoTela.classList.add("tempo-baixo");
    }

    if (tempoRestante <= 0) {
      finalizarPorTempo();
    }
  }, 1000);
}

function finalizarPorTempo() {
  if (!jogoAtivo) {
    return;
  }

  jogoAtivo = false;
  placar.computador++;
  bloquearTabuleiro();
  atualizarTela();
  atualizarMensagem("Tempo esgotado! A IA venceu esta rodada.", "Derrota");
  clearInterval(temporizador);
}

function jogarCasa(indice) {
  if (!jogoAtivo || tabuleiro[indice] !== "") {
    return;
  }

  marcarCasa(indice, jogador);

  if (verificarFimDaRodada(jogador)) {
    return;
  }

  atualizarMensagem("A IA está calculando a próxima jogada...", "IA pensando");
  bloquearTabuleiro();

  setTimeout(() => {
    if (!jogoAtivo) {
      return;
    }

    const indiceComputador = escolherJogadaComputador();
    marcarCasa(indiceComputador, computador);

    if (!verificarFimDaRodada(computador)) {
      liberarCasasVazias();
      atualizarMensagem("Sua vez. Escolha a próxima casa.", "Sua vez");
    }
  }, 450);
}

function marcarCasa(indice, simbolo) {
  tabuleiro[indice] = simbolo;
  celulas[indice].textContent = simbolo;
  celulas[indice].disabled = true;

  if (simbolo === computador) {
    celulas[indice].classList.add("computador");
  }

  tentativas++;
  atualizarTela();
}

function verificarFimDaRodada(simbolo) {
  const resultado = verificarVitoria(tabuleiro, simbolo);

  if (resultado.venceu) {
    finalizarComVitoria(simbolo, resultado.combinacao);
    return true;
  }

  if (tabuleiro.every((casa) => casa !== "")) {
    finalizarComEmpate();
    return true;
  }

  return false;
}

function verificarVitoria(tabuleiroAtual, simbolo) {
  for (const combinacao of combinacoesVencedoras) {
    const venceu = combinacao.every((indice) => tabuleiroAtual[indice] === simbolo);

    if (venceu) {
      return {
        venceu: true,
        combinacao,
      };
    }
  }

  return {
    venceu: false,
    combinacao: [],
  };
}

function finalizarComVitoria(simbolo, combinacao) {
  jogoAtivo = false;
  clearInterval(temporizador);
  bloquearTabuleiro();

  combinacao.forEach((indice) => {
    celulas[indice].classList.add("vencedora");
  });

  if (simbolo === jogador) {
    placar.jogador++;
    atualizarMensagem("Você venceu! O sistema foi hackeado.", "Vitória");
  } else {
    placar.computador++;
    atualizarMensagem("A IA venceu! O firewall bloqueou sua jogada.", "Derrota");
  }

  atualizarTela();
}

function finalizarComEmpate() {
  jogoAtivo = false;
  clearInterval(temporizador);
  placar.empates++;
  atualizarMensagem("Empate! A rede ficou estável por enquanto.", "Empate");
  atualizarTela();
}

function escolherJogadaComputador() {
  const dificuldade = dificuldadeSelect.value;

  if (dificuldade === "facil") {
    return escolherJogadaAleatoria();
  }

  if (dificuldade === "medio") {
    return escolherJogadaMedia();
  }

  return escolherMelhorJogada();
}

function escolherJogadaAleatoria() {
  const casasLivres = obterCasasLivres(tabuleiro);
  const sorteio = Math.floor(Math.random() * casasLivres.length);
  return casasLivres[sorteio];
}

function escolherJogadaMedia() {
  const jogadaVencedora = encontrarJogadaEstrategica(computador);
  const bloqueio = encontrarJogadaEstrategica(jogador);

  if (jogadaVencedora !== null) {
    return jogadaVencedora;
  }

  if (bloqueio !== null) {
    return bloqueio;
  }

  return escolherJogadaAleatoria();
}

function encontrarJogadaEstrategica(simbolo) {
  const casasLivres = obterCasasLivres(tabuleiro);

  for (const indice of casasLivres) {
    const copia = [...tabuleiro];
    copia[indice] = simbolo;

    if (verificarVitoria(copia, simbolo).venceu) {
      return indice;
    }
  }

  return null;
}

function escolherMelhorJogada() {
  let melhorPontuacao = -Infinity;
  let melhorIndice = null;

  for (const indice of obterCasasLivres(tabuleiro)) {
    const copia = [...tabuleiro];
    copia[indice] = computador;
    const pontuacao = minimax(copia, false);

    if (pontuacao > melhorPontuacao) {
      melhorPontuacao = pontuacao;
      melhorIndice = indice;
    }
  }

  return melhorIndice;
}

function minimax(tabuleiroAtual, vezDoComputador) {
  if (verificarVitoria(tabuleiroAtual, computador).venceu) {
    return 10;
  }

  if (verificarVitoria(tabuleiroAtual, jogador).venceu) {
    return -10;
  }

  if (tabuleiroAtual.every((casa) => casa !== "")) {
    return 0;
  }

  if (vezDoComputador) {
    let melhorPontuacao = -Infinity;

    for (const indice of obterCasasLivres(tabuleiroAtual)) {
      const copia = [...tabuleiroAtual];
      copia[indice] = computador;
      melhorPontuacao = Math.max(melhorPontuacao, minimax(copia, false));
    }

    return melhorPontuacao;
  }

  let piorPontuacao = Infinity;

  for (const indice of obterCasasLivres(tabuleiroAtual)) {
    const copia = [...tabuleiroAtual];
    copia[indice] = jogador;
    piorPontuacao = Math.min(piorPontuacao, minimax(copia, true));
  }

  return piorPontuacao;
}

function obterCasasLivres(tabuleiroAtual) {
  return tabuleiroAtual
    .map((casa, indice) => (casa === "" ? indice : null))
    .filter((indice) => indice !== null);
}

function bloquearTabuleiro() {
  celulas.forEach((celula) => {
    celula.disabled = true;
  });
}

function liberarCasasVazias() {
  celulas.forEach((celula, indice) => {
    celula.disabled = tabuleiro[indice] !== "";
  });
}

function atualizarTela() {
  pontosJogador.textContent = placar.jogador;
  pontosComputador.textContent = placar.computador;
  empatesTela.textContent = placar.empates;
  tentativasTela.textContent = tentativas;
}

function atualizarMensagem(texto, status) {
  mensagem.textContent = texto;
  statusChip.textContent = status;
}

function zerarPontuacao() {
  placar = {
    jogador: 0,
    computador: 0,
    empates: 0,
  };

  iniciarJogo();
}

celulas.forEach((celula) => {
  celula.addEventListener("click", () => {
    jogarCasa(Number(celula.dataset.index));
  });
});

reiniciarPartida.addEventListener("click", iniciarJogo);
zerarPlacar.addEventListener("click", zerarPontuacao);
dificuldadeSelect.addEventListener("change", iniciarJogo);
tempoPartidaSelect.addEventListener("change", iniciarJogo);

iniciarJogo();
