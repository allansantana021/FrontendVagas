import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { Marca, MensagemCampo } from '../componentes/Basicos';
import { caminhoInicial } from '../componentes/Estrutura';
import { Escudo, Predio, Seta, Usuario } from '../componentes/Icones';
import { validarLogin } from '../utils/validar';

const PERFIS = {
  candidato: { rotulo: 'Acesso Candidato', icone: Usuario, cor: 'bg-brand-50 text-brand-600' },
  empresa: { rotulo: 'Acesso Empresa', icone: Predio, cor: 'bg-emerald-50 text-emerald-700' },
};

export default function Login() {
  const { perfil } = useParams();
  const { usuario, entrarComSenha } = useAuth();
  const navegar = useNavigate();
  const [dados, setDados] = useState({ email: '', senha: '' });
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (!PERFIS[perfil]) return <Navigate to="/" replace />;
  if (usuario) return <Navigate to={caminhoInicial(usuario.papel)} replace />;

  const { rotulo, icone: Icone, cor } = PERFIS[perfil];
  const alterar = (campo) => (e) => setDados({ ...dados, [campo]: e.target.value });

  async function enviar(evento) {
    evento.preventDefault();
    setErroGeral('');
    const encontrados = validarLogin(dados);
    setErros(encontrados);
    if (Object.keys(encontrados).length > 0) return;

    setEnviando(true);
    try {
      const u = await entrarComSenha(dados.email.trim(), dados.senha, perfil);
      navegar(caminhoInicial(u.papel), { replace: true });
    } catch (e) {
      setErroGeral(e.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-50/70 to-fundo">
      <Marca className="px-8 pt-6" />
      <div className="mx-auto mt-10 w-full max-w-[350px] px-4">
        <form onSubmit={enviar} noValidate className="cartao flex flex-col gap-4 p-7 shadow-lg">
          <Link to="/" className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Seta tamanho={13} /> Voltar
          </Link>

          <div className="flex flex-col items-center gap-2 text-center">
            <span className={`grid h-11 w-11 place-items-center rounded-xl ${cor}`}>
              <Icone tamanho={20} />
            </span>
            <span className="rounded-full bg-brand-50 px-3 py-0.5 text-[10px] font-bold text-brand-600">{rotulo}</span>
            <h1 className="mt-2 text-xl font-medium text-slate-900">Entre na sua conta</h1>
            <p className="text-sm text-slate-500">Informe suas credenciais de acesso.</p>
          </div>

          <label className="rotulo">
            E-mail
            <input
              className={`campo ${erros.email ? 'campo-erro' : ''}`}
              type="email"
              value={dados.email}
              onChange={alterar('email')}
              autoComplete="username"
            />
            <MensagemCampo texto={erros.email} />
          </label>
          <label className="rotulo">
            Senha
            <input
              className={`campo ${erros.senha ? 'campo-erro' : ''}`}
              type="password"
              value={dados.senha}
              onChange={alterar('senha')}
              autoComplete="current-password"
            />
            <MensagemCampo texto={erros.senha} />
          </label>

          {erroGeral && (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {erroGeral}
            </div>
          )}

          <button className="btn-primario" type="submit" disabled={enviando}>
            {enviando ? 'Entrando...' : 'Entrar'}
          </button>

          {perfil === 'candidato' && (
            <p className="text-center text-xs text-slate-500">
              Ainda não tem conta? <Link to="/cadastro">Cadastre-se</Link>
            </p>
          )}

          <div className="border-t border-slate-100 pt-3 text-center text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Escudo tamanho={13} /> Seus dados estão protegidos
            </span>
          </div>
        </form>
      </div>
    </div>
  );
}
