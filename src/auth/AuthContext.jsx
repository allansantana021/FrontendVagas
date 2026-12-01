import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { aoReceber401, definirRenovador, definirToken } from '../api/cliente';
import { cadastrarConta, encerrarSessao, entrar } from '../api/servicos';
import { ehEmpresa, extrairUsuario } from '../utils/token';
import { aoMudarSessao, limparSessao, renovarSessao, sairDaSessao, salvarSessao, sessaoInicial } from './sessao';

const AuthContext = createContext(null);

definirRenovador(renovarSessao);

function iniciarSessao(dados) {
  const usuario = extrairUsuario(dados.accessToken);
  if (!usuario) throw new Error('Não foi possível ler o perfil na resposta do login.');
  salvarSessao(dados.accessToken, dados.refreshToken);
  return usuario;
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    const salvo = sessaoInicial();
    definirToken(salvo); // configura a API antes das telas fazerem requisições
    return salvo;
  });

  useEffect(() => aoMudarSessao(setToken), []);
  // 401 que o refresh não resolveu: a sessão acabou, volta para a tela inicial
  useEffect(() => {
    aoReceber401(() => limparSessao());
  }, []);

  const usuario = useMemo(() => extrairUsuario(token), [token]);

  // "perfil" (candidato | empresa) é o botão escolhido na primeira tela: a conta precisa combinar com ele
  const entrarComSenha = useCallback(async (email, senha, perfil) => {
    const dados = await entrar(email, senha);
    const u = extrairUsuario(dados.accessToken);
    if (u && perfil && (perfil === 'empresa') !== ehEmpresa(u.papel)) {
      encerrarSessao(dados.refreshToken).catch(() => {}); // descarta a sessão que o servidor acabou de abrir
      throw new Error(
        perfil === 'empresa'
          ? 'Esta conta é de candidato. Volte e escolha "Sou Candidato".'
          : 'Esta conta é da empresa. Volte e escolha "Sou Empresa".',
      );
    }
    return iniciarSessao(dados);
  }, []);
  const cadastrar = useCallback(async (dados) => iniciarSessao(await cadastrarConta(dados)), []);
  const sair = useCallback(() => sairDaSessao(), []);

  const valor = useMemo(
    () => ({ usuario, entrarComSenha, cadastrar, sair }),
    [usuario, entrarComSenha, cadastrar, sair],
  );
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
