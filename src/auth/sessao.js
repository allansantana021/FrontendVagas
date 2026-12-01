import { definirToken } from '../api/cliente';
import { encerrarSessao, renovarToken } from '../api/servicos';
import { extrairUsuario, tokenExpirado } from '../utils/token';

// Guarda os tokens no navegador (localStorage) e renova o acesso com o refresh token.
const CHAVE_ACESSO = 'vagas.token';
const CHAVE_REFRESH = 'vagas.refresh';
const ouvintes = new Set();

export function aoMudarSessao(funcao) {
  ouvintes.add(funcao);
  return () => ouvintes.delete(funcao);
}

const ler = (chave) => {
  try {
    return localStorage.getItem(chave);
  } catch {
    return null;
  }
};
export const lerAcesso = () => ler(CHAVE_ACESSO);
export const lerRefresh = () => ler(CHAVE_REFRESH);

function gravar(acesso, refresh) {
  try {
    if (acesso) localStorage.setItem(CHAVE_ACESSO, acesso);
    else localStorage.removeItem(CHAVE_ACESSO);
    if (refresh) localStorage.setItem(CHAVE_REFRESH, refresh);
    else localStorage.removeItem(CHAVE_REFRESH);
  } catch {
    /* sem localStorage: segue só em memória */
  }
  definirToken(acesso);
  ouvintes.forEach((f) => f(acesso));
}

export const salvarSessao = (acesso, refresh) => gravar(acesso, refresh);
export const limparSessao = () => gravar(null, null);

// Ao abrir o site: reaproveita a sessão salva (mesmo com o token vencido, se houver refresh)
export function sessaoInicial() {
  const acesso = lerAcesso();
  const usuario = extrairUsuario(acesso);
  if (!usuario) {
    if (acesso || lerRefresh()) limparSessao();
    return null;
  }
  if (tokenExpirado(usuario) && !lerRefresh()) {
    limparSessao();
    return null;
  }
  return acesso;
}

// Devolve o novo access token ou null (aí o usuário precisa entrar de novo)
export async function renovarSessao() {
  const refresh = lerRefresh();
  if (!refresh) return null;
  try {
    const dados = await renovarToken(refresh);
    salvarSessao(dados.accessToken, dados.refreshToken);
    return dados.accessToken;
  } catch {
    return null;
  }
}

export function sairDaSessao() {
  const refresh = lerRefresh();
  limparSessao();
  if (refresh) encerrarSessao(refresh).catch(() => {});
}
