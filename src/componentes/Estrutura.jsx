import { useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { NOME_EMPRESA } from '../config';
import { ehEmpresa } from '../utils/token';
import { Marca } from './Basicos';
import { Chevron, Documento, Maleta } from './Icones';

export const caminhoInicial = (papel) => (ehEmpresa(papel) ? '/empresa/vagas' : '/vagas');

const MENU = {
  candidato: [
    { para: '/vagas', rotulo: 'Vagas', icone: Maleta },
    { para: '/candidaturas', rotulo: 'Minhas Candidaturas', icone: Documento },
  ],
  empresa: [{ para: '/empresa/vagas', rotulo: 'Minhas Vagas', icone: Maleta }],
};

function MenuUsuario() {
  const { usuario, sair } = useAuth();
  const navegar = useNavigate();
  const [aberto, setAberto] = useState(false);
  const iniciais = (usuario.nome ?? '?').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

  return (
    <div className="relative">
      <button
        className="flex items-center gap-2.5 rounded-lg px-2 py-1 hover:bg-slate-50"
        aria-haspopup="menu"
        aria-expanded={aberto}
        onClick={() => setAberto(!aberto)}
      >
        <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-50 text-xs font-bold text-brand-600">
          {iniciais}
        </span>
        <span className="hidden flex-col text-left leading-tight sm:flex">
          <strong className="text-sm text-slate-900">{usuario.nome}</strong>
          <small className="text-xs text-slate-500">{usuario.email}</small>
        </span>
        <Chevron tamanho={14} />
      </button>
      {aberto && (
        <div role="menu" className="absolute right-0 top-full z-20 mt-1 w-40 rounded-lg border border-slate-200 bg-white p-1 shadow-lg">
          <button
            role="menuitem"
            className="w-full rounded-md px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
            onClick={() => {
              sair();
              navegar('/');
            }}
          >
            Sair
          </button>
        </div>
      )}
    </div>
  );
}

// Cabeçalho + menu lateral + conteúdo da página. Exige login e (opcional) o perfil certo.
export default function Estrutura({ perfil }) {
  const { usuario } = useAuth();
  if (!usuario) return <Navigate to="/" replace />;

  const ehDaEmpresa = ehEmpresa(usuario.papel);
  if (perfil === 'empresa' && !ehDaEmpresa) return <Navigate to={caminhoInicial(usuario.papel)} replace />;
  if (perfil === 'candidato' && ehDaEmpresa) return <Navigate to={caminhoInicial(usuario.papel)} replace />;

  const menu = ehDaEmpresa ? MENU.empresa : MENU.candidato;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-6 py-3">
          <Link to={caminhoInicial(usuario.papel)} aria-label={NOME_EMPRESA}>
            <Marca />
          </Link>
          <nav className="hidden gap-1 md:flex" aria-label="Principal">
            {menu.map((item) => (
              <NavLink
                key={item.para}
                to={item.para}
                className={({ isActive }) =>
                  `rounded-lg px-3.5 py-2 text-sm font-medium ${
                    isActive ? 'bg-brand-50 text-brand-600' : 'text-slate-500 hover:bg-slate-50'
                  }`
                }
              >
                {item.rotulo}
              </NavLink>
            ))}
          </nav>
          <MenuUsuario />
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[1200px] flex-1 gap-6 px-6 py-7">
        <aside className="hidden w-52 shrink-0 self-start lg:block">
          <div className="cartao p-3">
            <p className="px-2 pb-2 text-[11px] font-bold uppercase tracking-widest text-slate-400">
              {ehDaEmpresa ? 'Minhas vagas' : 'Vagas'}
            </p>
            {menu.map(({ para, rotulo, icone: Icone }) => (
              <NavLink
                key={para}
                to={para}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium ${
                    isActive ? 'bg-brand-50 text-brand-600' : 'text-slate-600 hover:bg-slate-50'
                  }`
                }
              >
                <Icone tamanho={16} />
                {rotulo}
              </NavLink>
            ))}
          </div>
        </aside>
        <main className="min-w-0 flex-1">
          <Outlet />
          {ehDaEmpresa && (
            <footer className="mt-10 border-t border-slate-200 pt-4 text-center text-xs text-slate-400">
              Carreiras {NOME_EMPRESA} · Gestão de Vagas
            </footer>
          )}
        </main>
      </div>
    </div>
  );
}
