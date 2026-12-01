import { vi } from 'vitest';

const base64url = (obj) =>
  btoa(JSON.stringify(obj)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');

// Token JWT "de mentira" (o front só lê o conteúdo; a assinatura é conferida no backend)
export function fazerToken(payload) {
  return `${base64url({ alg: 'HS256', typ: 'JWT' })}.${base64url(payload)}.assinatura`;
}

export const tokenCandidato = (extra = {}) =>
  fazerToken({ sub: 7, papel: 'aluno', nome: 'Marina Costa', email: 'marina@email.com', ...extra });
export const tokenEmpresa = (extra = {}) =>
  fazerToken({ sub: 1, papel: 'admin', nome: 'Nexora Tecnologia', email: 'talentos@nexora.com.br', ...extra });

// Simula o gateway: rotas = { 'GET /gateway/vagas': dados | (opcoes, url) => dados | { __status, corpo } }
export function instalarApi(rotas) {
  const chamadas = [];
  globalThis.fetch = vi.fn(async (url, opcoes = {}) => {
    const u = new URL(url);
    const chave = `${opcoes.method ?? 'GET'} ${u.pathname}`;
    const chamada = {
      chave,
      busca: u.search,
      corpo: opcoes.body ? JSON.parse(opcoes.body) : undefined,
      cabecalhos: opcoes.headers ?? {},
    };
    chamadas.push(chamada);
    const resposta = rotas[chave];
    const dados = typeof resposta === 'function' ? resposta(chamada, u) : resposta;
    if (dados === undefined) {
      return new Response(JSON.stringify({ message: `sem mock para ${chave}` }), { status: 404 });
    }
    if (dados && dados.__status) {
      return new Response(JSON.stringify(dados.corpo ?? {}), { status: dados.__status });
    }
    return new Response(JSON.stringify(dados), { status: 200 });
  });
  return chamadas;
}
