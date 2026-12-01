import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { listarAreas, listarVagas } from '../../api/servicos';
import { Carregando, ErroTela, Etiqueta, Paginacao, Vazio } from '../../componentes/Basicos';
import { Busca, Funil } from '../../componentes/Icones';
import { MODALIDADES, NOME_EMPRESA, POR_PAGINA, TIPOS_CONTRATO } from '../../config';
import { ehNova, tempoRelativo } from '../../utils/formatar';

const FILTROS_VAZIOS = { q: '', areaId: '', cidade: '', modalidade: '', tipoContrato: '' };

const ORDENACOES = {
  recentes: (a, b) => new Date(b.publicadaEm) - new Date(a.publicadaEm),
  antigas: (a, b) => new Date(a.publicadaEm) - new Date(b.publicadaEm),
  titulo: (a, b) => (a.titulo ?? '').localeCompare(b.titulo ?? '', 'pt-BR'),
};

export default function ListaVagas() {
  const [filtros, setFiltros] = useState(FILTROS_VAZIOS);
  const [aplicados, setAplicados] = useState(FILTROS_VAZIOS);
  const [vagas, setVagas] = useState(null);
  const [areas, setAreas] = useState([]);
  const [erro, setErro] = useState('');
  const [ordem, setOrdem] = useState('recentes');
  const [pagina, setPagina] = useState(1);

  const carregar = useCallback(async (f) => {
    setErro('');
    setVagas(null);
    try {
      setVagas(await listarVagas(f));
    } catch (e) {
      setErro(e.message);
    }
  }, []);

  useEffect(() => {
    listarAreas().then(setAreas).catch(() => {});
  }, []);

  useEffect(() => {
    carregar(aplicados);
    setPagina(1);
  }, [aplicados, carregar]);

  const ordenadas = useMemo(() => [...(vagas ?? [])].sort(ORDENACOES[ordem]), [vagas, ordem]);
  const daPagina = ordenadas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);

  const alterar = (campo) => (e) => setFiltros({ ...filtros, [campo]: e.target.value });
  const aplicar = (e) => {
    e?.preventDefault();
    setAplicados(filtros);
  };
  const limpar = () => {
    setFiltros(FILTROS_VAZIOS);
    setAplicados(FILTROS_VAZIOS);
  };

  return (
    <>
      <div className="mb-6">
        <p className="sobretitulo">Carreiras {NOME_EMPRESA.split(' ')[0]}</p>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Vagas abertas na empresa</h1>
        <p className="mt-1 text-sm text-slate-500">Explore oportunidades alinhadas aos seus objetivos profissionais.</p>
      </div>

      <form className="cartao mb-5 flex items-center gap-3 p-2.5" onSubmit={aplicar}>
        <Busca tamanho={16} className="ml-2 shrink-0 text-slate-400" />
        <input
          className="min-w-0 flex-1 border-0 bg-transparent text-sm outline-none placeholder:text-slate-400"
          placeholder="Buscar por título ou palavra-chave"
          value={filtros.q}
          onChange={alterar('q')}
          aria-label="Buscar vagas"
        />
        <button className="btn-primario" type="submit">
          Buscar vagas
        </button>
      </form>

      <div className="grid items-start gap-5 lg:grid-cols-[230px_1fr]">
        <aside className="cartao flex flex-col gap-3.5 p-4">
          <div className="flex items-center justify-between">
            <strong className="text-sm">Filtros</strong>
            <button type="button" className="text-xs font-medium text-brand-600" onClick={limpar}>
              Limpar
            </button>
          </div>
          <label className="rotulo">
            Área
            <select className="campo" value={filtros.areaId} onChange={alterar('areaId')}>
              <option value="">Todas as áreas</option>
              {areas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nome}
                </option>
              ))}
            </select>
          </label>
          <label className="rotulo">
            Cidade
            <input className="campo" placeholder="Digite uma cidade" value={filtros.cidade} onChange={alterar('cidade')} />
          </label>
          <label className="rotulo">
            Modalidade
            <select className="campo" value={filtros.modalidade} onChange={alterar('modalidade')}>
              <option value="">Todas</option>
              {MODALIDADES.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </label>
          <label className="rotulo">
            Tipo de contrato
            <select className="campo" value={filtros.tipoContrato} onChange={alterar('tipoContrato')}>
              <option value="">Todos</option>
              {TIPOS_CONTRATO.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <button type="button" className="btn-claro border-brand-100 bg-brand-50 text-brand-600" onClick={aplicar}>
            <Funil tamanho={14} /> Aplicar filtros
          </button>
        </aside>

        <section>
          {erro && <ErroTela mensagem={erro} aoTentar={() => carregar(aplicados)} />}
          {!erro && vagas === null && <Carregando />}
          {vagas && (
            <>
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-800">
                  {vagas.length} {vagas.length === 1 ? 'vaga encontrada' : 'vagas encontradas'}
                </span>
                <select
                  className="campo w-auto"
                  value={ordem}
                  onChange={(e) => setOrdem(e.target.value)}
                  aria-label="Ordenar vagas"
                >
                  <option value="recentes">Mais recentes</option>
                  <option value="antigas">Mais antigas</option>
                  <option value="titulo">Título (A–Z)</option>
                </select>
              </div>
              {vagas.length === 0 && <Vazio texto="Nenhuma vaga encontrada com esses filtros." />}
              <div className="flex flex-col gap-3">
                {daPagina.map((v) => (
                  <article key={v.id} className="cartao flex flex-col gap-4 p-4 sm:flex-row">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-lg font-extrabold text-brand-600">
                      {NOME_EMPRESA[0]}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 font-semibold text-slate-900">
                        {v.titulo}
                        {ehNova(v.publicadaEm) && <Etiqueta cor="verde">Nova</Etiqueta>}
                      </div>
                      <p className="mb-1.5 text-xs text-slate-500">
                        {NOME_EMPRESA}
                        {v.cidade ? ` · ${v.cidade}` : ''}
                      </p>
                      {v.descricao && (
                        <p className="mb-2 line-clamp-2 text-sm text-slate-600">{v.descricao}</p>
                      )}
                      <div className="flex flex-wrap gap-1.5">
                        {v.modalidade && <Etiqueta>{v.modalidade}</Etiqueta>}
                        {v.tipoContrato && <Etiqueta cor="cinza">{v.tipoContrato}</Etiqueta>}
                        {v.area?.nome && <Etiqueta cor="verde">{v.area.nome}</Etiqueta>}
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                      <small className="text-[11px] text-slate-400">{tempoRelativo(v.publicadaEm)}</small>
                      <Link className="btn-primario btn-sm" to={`/vagas/${v.id}`}>
                        Ver detalhes
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
              <Paginacao pagina={pagina} total={vagas.length} porPagina={POR_PAGINA} aoMudar={setPagina} />
            </>
          )}
        </section>
      </div>
    </>
  );
}
