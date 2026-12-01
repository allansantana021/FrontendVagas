// Lê o JWT no navegador só para montar a interface; quem valida o token é o backend.

export function decodificarToken(token) {
  try {
    const parte = token.split('.')[1];
    const base64 = parte.replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'))
        .join(''),
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

// O front só tem DOIS perfis: candidato e empresa.
// aluno/candidato -> candidato; empresa/admin/recrutador -> empresa.
const SINONIMOS = {
  aluno: 'aluno',
  candidato: 'aluno',
  empresa: 'empresa',
  recrutador: 'empresa',
  admin: 'admin',
  administrador: 'admin',
};

export function normalizarPapel(valor) {
  return SINONIMOS[String(valor ?? '').toLowerCase()] ?? null;
}

export const ehEmpresa = (papel) => papel === 'empresa' || papel === 'admin';

export function extrairUsuario(token) {
  const payload = token ? decodificarToken(token) : null;
  if (!payload) return null;
  const papel = normalizarPapel(payload.papel ?? payload.role ?? payload.perfil ?? payload.tipo);
  if (!papel) return null;
  return {
    id: Number(payload.sub),
    papel,
    nome: payload.nome ?? payload.name ?? payload.email ?? `Usuário ${payload.sub}`,
    email: payload.email ?? '',
    exp: payload.exp,
  };
}

export function tokenExpirado(usuario) {
  return Boolean(usuario?.exp) && usuario.exp * 1000 < Date.now();
}
