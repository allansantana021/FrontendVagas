import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { Marca } from '../componentes/Basicos';
import { caminhoInicial } from '../componentes/Estrutura';
import { Predio, Usuario } from '../componentes/Icones';
import { NOME_EMPRESA } from '../config';

const OPCOES = [
  {
    perfil: 'candidato',
    titulo: 'Sou Candidato',
    texto: `Conheça as vagas abertas na ${NOME_EMPRESA.split(' ')[0]} e acompanhe suas candidaturas.`,
    icone: Usuario,
    cor: 'bg-brand-50 text-brand-600',
  },
  {
    perfil: 'empresa',
    titulo: 'Sou Empresa',
    texto: `Publique e gerencie as vagas da ${NOME_EMPRESA}.`,
    icone: Predio,
    cor: 'bg-emerald-50 text-emerald-700',
  },
];

// Primeira tela: só duas opções (candidato ou empresa)
export default function Entrada() {
  const { usuario } = useAuth();
  if (usuario) return <Navigate to={caminhoInicial(usuario.papel)} replace />;

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-50/70 to-fundo">
      <Marca className="px-8 pt-6" />
      <div className="mx-auto flex max-w-3xl flex-col items-center px-5 pt-28 text-center">
        <p className="sobretitulo">Carreiras {NOME_EMPRESA}</p>
        <h1 className="text-3xl font-medium tracking-tight text-slate-900">Como você deseja acessar?</h1>
        <p className="mt-2 text-sm text-slate-500">Selecione o seu perfil para entrar na plataforma.</p>

        <div className="mt-8 grid w-full gap-4 text-left sm:grid-cols-2">
          {OPCOES.map(({ perfil, titulo, texto, icone: Icone, cor }) => (
            <Link
              key={perfil}
              to={`/entrar/${perfil}`}
              className="cartao flex flex-col gap-2 p-6 transition hover:border-brand-600 hover:shadow-md"
            >
              <span className={`mb-2 grid h-10 w-10 place-items-center rounded-xl ${cor}`}>
                <Icone tamanho={20} />
              </span>
              <strong className="text-base text-slate-900">{titulo}</strong>
              <span className="text-xs text-slate-500">{texto}</span>
              <span className="mt-1 text-xs font-semibold text-brand-600">Acessar ›</span>
            </Link>
          ))}
        </div>
        <p className="mt-8 text-xs text-slate-400">Portal oficial de oportunidades da {NOME_EMPRESA}.</p>
      </div>
    </div>
  );
}
