import { requisicao } from './cliente';

// ===== Login (passa pelo gateway) =====
export const entrar = (email, senha) =>
  requisicao('/auth/login', { metodo: 'POST', corpo: { email, senha }, semToken: true });
export const cadastrarConta = (dados) =>
  requisicao('/auth/cadastro', { metodo: 'POST', corpo: dados, semToken: true });
export const renovarToken = (refreshToken) =>
  requisicao('/auth/refresh', { metodo: 'POST', corpo: { refreshToken }, semToken: true });
export const encerrarSessao = (refreshToken) =>
  requisicao('/auth/logout', { metodo: 'POST', corpo: { refreshToken }, semToken: true });
export const listarUsuarios = () => requisicao('/usuarios');

// ===== Microsserviço de vagas =====
export const listarAreas = () => requisicao('/areas');
export const listarNiveis = () => requisicao('/niveis');
export const listarStatus = () => requisicao('/status');

export const listarVagas = (filtros) => requisicao('/vagas', { params: filtros });
export const minhasVagas = (filtros) => requisicao('/vagas/minhas', { params: filtros });
export const buscarVaga = (id) => requisicao(`/vagas/${id}`);
export const criarVaga = (dados) => requisicao('/vagas', { metodo: 'POST', corpo: dados });
export const atualizarVaga = (id, dados) => requisicao(`/vagas/${id}`, { metodo: 'PATCH', corpo: dados });
export const removerVaga = (id) => requisicao(`/vagas/${id}`, { metodo: 'DELETE' });
// acao: aprovar | rejeitar | pausar | reativar | encerrar
export const mudarStatusVaga = (id, acao) => requisicao(`/vagas/${id}/${acao}`, { metodo: 'PATCH' });

export const criarRequisito = (vagaId, descricao) =>
  requisicao('/requisitos', { metodo: 'POST', corpo: { vagaId, descricao } });
export const removerRequisito = (id) => requisicao(`/requisitos/${id}`, { metodo: 'DELETE' });

// ===== Microsserviço de candidaturas (Felipe) =====
// O serviço dele recebe o usuarioId no corpo/filtro (o gateway garante que é o do próprio token).
export const candidatar = (usuarioId, vagaId) =>
  requisicao('/candidaturas', { metodo: 'POST', corpo: { usuarioId, vagaId } });
export const listarCandidaturas = (filtros) => requisicao('/candidaturas', { params: filtros });
export const cancelarCandidatura = (id) => requisicao(`/candidaturas/${id}`, { metodo: 'DELETE' });
export const atualizarSituacaoCandidatura = (id, situacao) =>
  requisicao(`/candidaturas/${id}`, { metodo: 'PATCH', corpo: { situacao } });
