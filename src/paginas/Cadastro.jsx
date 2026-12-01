import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { Marca, MensagemCampo } from '../componentes/Basicos';
import { caminhoInicial } from '../componentes/Estrutura';
import { Seta } from '../componentes/Icones';
import { validarCadastro } from '../utils/validar';

// Candidatos criam a própria conta. (A conta da empresa é criada pelo administrador do sistema.)
export default function Cadastro() {
  const { usuario, cadastrar } = useAuth();
  const navegar = useNavigate();
  const [dados, setDados] = useState({ nome: '', email: '', senha: '', confirmacao: '' });
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (usuario) return <Navigate to={caminhoInicial(usuario.papel)} replace />;
  const alterar = (campo) => (e) => setDados({ ...dados, [campo]: e.target.value });

  async function enviar(evento) {
    evento.preventDefault();
    setErroGeral('');
    const encontrados = validarCadastro(dados);
    setErros(encontrados);
    if (Object.keys(encontrados).length > 0) return;

    setEnviando(true);
    try {
      const u = await cadastrar({ nome: dados.nome.trim(), email: dados.email.trim(), senha: dados.senha });
      navegar(caminhoInicial(u.papel), { replace: true });
    } catch (e) {
      setErroGeral(e.message);
    } finally {
      setEnviando(false);
    }
  }

  const campo = (nome, rotulo, tipo = 'text', auto) => (
    <label className="rotulo">
      {rotulo}
      <input
        className={`campo ${erros[nome] ? 'campo-erro' : ''}`}
        type={tipo}
        value={dados[nome]}
        onChange={alterar(nome)}
        autoComplete={auto}
      />
      <MensagemCampo texto={erros[nome]} />
    </label>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-50/70 to-fundo">
      <Marca className="px-8 pt-6" />
      <div className="mx-auto mt-8 w-full max-w-[380px] px-4 pb-10">
        <form onSubmit={enviar} noValidate className="cartao flex flex-col gap-4 p-7 shadow-lg">
          <Link to="/entrar/candidato" className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Seta tamanho={13} /> Voltar
          </Link>
          <div className="text-center">
            <h1 className="text-xl font-medium text-slate-900">Crie sua conta</h1>
            <p className="mt-1 text-sm text-slate-500">Cadastre-se para se candidatar às vagas.</p>
          </div>
          {campo('nome', 'Nome completo', 'text', 'name')}
          {campo('email', 'E-mail', 'email', 'username')}
          {campo('senha', 'Senha', 'password', 'new-password')}
          {campo('confirmacao', 'Confirme a senha', 'password', 'new-password')}
          <p className="text-[11px] text-slate-400">Mínimo de 8 caracteres, com letras e números.</p>
          {erroGeral && (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {erroGeral}
            </div>
          )}
          <button className="btn-primario" type="submit" disabled={enviando}>
            {enviando ? 'Criando conta...' : 'Criar conta'}
          </button>
        </form>
      </div>
    </div>
  );
}
