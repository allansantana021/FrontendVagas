import { NOME_EMPRESA } from '../config';
import { Maleta } from './Icones';

const COR_POR_TEXTO = {
  Ativa: 'cor-verde',
  Aprovado: 'cor-verde',
  Pendente: 'cor-amarelo',
  Pausada: 'cor-amarelo',
  'Em análise': 'cor-amarelo',
  'Em andamento': 'cor-azul',
  Encerrada: 'cor-cinza',
  Rejeitada: 'cor-vermelho',
  Reprovado: 'cor-vermelho',
};

export function Selo({ texto }) {
  return <span className={`selo ${COR_POR_TEXTO[texto] ?? 'cor-cinza'}`}>{texto}</span>;
}

export function Etiqueta({ children, cor = 'azul' }) {
  return <span className={`etiqueta cor-${cor}`}>{children}</span>;
}

export function Carregando({ texto = 'Carregando...' }) {
  return <p className="py-10 text-center text-sm text-slate-500">{texto}</p>;
}

export function Vazio({ texto }) {
  return <p className="py-10 text-center text-sm text-slate-500">{texto}</p>;
}

export function ErroTela({ mensagem, aoTentar }) {
  return (
    <div
      role="alert"
      className="flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
    >
      <p>{mensagem}</p>
      {aoTentar && (
        <button className="btn-claro btn-sm" onClick={aoTentar}>
          Tentar de novo
        </button>
      )}
    </div>
  );
}

export function MensagemCampo({ texto }) {
  return texto ? (
    <span role="alert" className="msg-erro">
      {texto}
    </span>
  ) : null;
}

// Logo + nome da empresa (canto superior esquerdo)
export function Marca({ className = '' }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white shadow">
        <Maleta tamanho={18} />
      </span>
      <span className="flex flex-col leading-tight">
        <strong className="text-sm text-slate-900">{NOME_EMPRESA}</strong>
        <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">Carreiras</span>
      </span>
    </div>
  );
}

// Anterior 1 2 3 Próxima
export function Paginacao({ pagina, total, porPagina, aoMudar }) {
  const paginas = Math.ceil(total / porPagina);
  if (paginas <= 1) return null;
  return (
    <nav className="mt-4 flex items-center justify-center gap-1.5" aria-label="Paginação">
      <button className="btn-claro btn-sm" disabled={pagina === 1} onClick={() => aoMudar(pagina - 1)}>
        Anterior
      </button>
      {Array.from({ length: paginas }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          aria-current={n === pagina ? 'page' : undefined}
          className={`h-8 w-8 rounded-lg border text-xs font-semibold ${
            n === pagina
              ? 'border-brand-600 bg-brand-600 text-white'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
          onClick={() => aoMudar(n)}
        >
          {n}
        </button>
      ))}
      <button className="btn-claro btn-sm" disabled={pagina === paginas} onClick={() => aoMudar(pagina + 1)}>
        Próxima
      </button>
    </nav>
  );
}
