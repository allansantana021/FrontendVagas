import { API_URL } from '../config';

let tokenAtual = null;
let aoNaoAutorizado = () => {};
let renovador = null; // () => Promise<string|null>  (devolve um novo access token)
let renovando = null;

export function definirToken(token) {
  tokenAtual = token;
}
export function aoReceber401(funcao) {
  aoNaoAutorizado = funcao;
}
export function definirRenovador(funcao) {
  renovador = funcao;
}

export class ErroApi extends Error {
  constructor(mensagem, status) {
    super(mensagem);
    this.status = status;
  }
}

// Várias requisições com 401 ao mesmo tempo compartilham UMA renovação
function renovarUmaVez() {
  if (!renovador) return Promise.resolve(null);
  if (!renovando) renovando = renovador().finally(() => (renovando = null));
  return renovando;
}

export function montarUrl(caminho, params) {
  const url = new URL(API_URL + caminho, window.location.origin);
  Object.entries(params ?? {}).forEach(([chave, valor]) => {
    if (valor !== '' && valor != null) url.searchParams.set(chave, valor);
  });
  return url;
}

export async function requisicao(caminho, { metodo = 'GET', corpo, params, semToken = false, _repetida = false } = {}) {
  const cabecalhos = {};
  if (corpo !== undefined) cabecalhos['Content-Type'] = 'application/json';
  if (tokenAtual && !semToken) cabecalhos.Authorization = `Bearer ${tokenAtual}`;

  let resposta;
  try {
    resposta = await fetch(montarUrl(caminho, params), {
      method: metodo,
      headers: cabecalhos,
      body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
    });
  } catch {
    throw new ErroApi('Não foi possível conectar ao servidor. Verifique se o gateway está no ar.', 0);
  }

  // Token vencido: tenta renovar com o refresh token e repete a chamada UMA vez
  if (resposta.status === 401 && !_repetida && !semToken) {
    const novo = await renovarUmaVez();
    if (novo) return requisicao(caminho, { metodo, corpo, params, _repetida: true });
  }

  const texto = await resposta.text();
  let dados = null;
  try {
    dados = texto ? JSON.parse(texto) : null;
  } catch {
    dados = texto;
  }

  if (!resposta.ok) {
    if (resposta.status === 401 && !semToken) aoNaoAutorizado();
    const mensagem = Array.isArray(dados?.message)
      ? dados.message.join('; ')
      : (dados?.message ?? `Erro ${resposta.status}`);
    throw new ErroApi(mensagem, resposta.status);
  }
  return dados;
}
