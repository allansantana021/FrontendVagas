import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  listarCandidaturas,
  listarStatus,
  listarVagas,
  minhasVagas,
  mudarStatusVaga,
  removerVaga,
} from '../../api/servicos';
import { useAuth } from '../../auth/AuthContext';
import { useAviso } from '../../componentes/Aviso';
import { Carregando, ErroTela, Paginacao, Selo, Vazio } from '../../componentes/Basicos';
import { Busca, Lapis, Lixeira, Maleta, Parar, Pausa, Play, Usuarios } from '../../componentes/Icones';
import { POR_PAGINA } from '../../config';
import { formatarData } from '../../utils/formatar';

export default function MinhasVagas() {
  const { usuario } = useAuth();
  const avisar = useAviso();
  const ehAdmin = usuario.papel === 'admin';

  const [vagas, setVagas] = useState(null);
  const [erro, setErro] = useState('');
  const [statusLista, setStatusLista] = useState([]);
  const [statusId, setStatusId] = useState('');
  const [busca, setBusca] = useState('');
  const [pagina, setPagina] = useState(1);
  const [contagens, setContagens] = useState({}); // vagaId -> nº de candidatos (microsserviço de candidaturas)

  const carregar = useCallback(async () => {
    setErro('');
    try {
      const filtros = { statusId, q: busca.trim() };
      // admin enxerga todas as vagas; a conta "empresa" só as próprias
      setVagas(await (ehAdmin ? listarVagas(filtros) : minhasVagas(filtros)));
    } catch (e) {
      setErro(e.message);
    }
  }, [ehAdmin, statusId, busca]);

  useEffect(() => {
    listarStatus().then(setStatusLista).catch(() => {});
  }, []);

  useEffect(() => {
    const espera = setTimeout(carregar, 250); // pequena espera enquanto digita
    setPagina(1);
    return () => clearTimeout(espera);
  }, [carregar]);

  const daPagina = useMemo(
    () => (vagas ?? []).slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA),
    [vagas, pagina],
  );

  // Conta os candidatos só das vagas que estão na tela
  useEffect(() => {
    const faltam = daPagina.filter((v) => contagens[v.id] === undefined);
    if (faltam.length === 0) return;
    let ativo = true;
    Promise.allSettled(faltam.map((v) => listarCandidaturas({ vagaId: v.id }))).then((resultados) => {
      if (!ativo) return;
      setContagens((atual) => ({
        ...atual,
        ...Object.fromEntries(
          faltam.map((v, i) => [v.id, resultados[i].status === 'fulfilled' ? resultados[i].value.length : null]),
        ),
      }));
    });
    return () => {
      ativo = false;
    };
  }, [daPagina]); // eslint-disable-line react-hooks/exhaustive-deps

  async function executar(vaga, acao, mensagem) {
    try {
      await mudarStatusVaga(vaga.id, acao);
      avisar(mensagem);
      carregar();
    } catch (e) {
      avisar(e.message, 'erro');
    }
  }

  async function excluir(vaga) {
    if (!window.confirm(`Excluir a vaga "${vaga.titulo}"? Os requisitos e habilidades dela também serão removidos.`)) return;
    try {
      await removerVaga(vaga.id);
      avisar('Vaga excluída.');
      carregar();
    } catch (e) {
      avisar(e.message, 'erro');
    }
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="sobretitulo">Minhas vagas</p>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Gerencie suas vagas</h1>
          <p className="mt-1 text-sm text-slate-500">Acompanhe, edite ou encerre suas oportunidades publicadas.</p>
        </div>
        <Link className="btn-primario" to="/empresa/vagas/nova">
          + Criar nova vaga
        </Link>
      </div>

      {!ehAdmin && (
        <p className="mb-4 rounded-lg bg-brand-50 px-3.5 py-3 text-sm text-slate-700">
          Com este acesso, as vagas criadas ficam <strong>Pendentes</strong> até serem publicadas por um administrador.
        </p>
      )}

      <div className="cartao">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
          <span className="text-sm font-medium text-slate-800">
            {vagas ? `${vagas.length} ${vagas.length === 1 ? 'vaga encontrada' : 'vagas encontradas'}` : ' '}
          </span>
          <div className="flex gap-2">
            <label className="relative">
              <Busca tamanho={14} className="pointer-events-none absolute left-2.5 top-2.5 text-slate-400" />
              <input
                className="campo w-52 pl-8"
                placeholder="Buscar vaga"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                aria-label="Buscar vaga"
              />
            </label>
            <select
              className="campo w-auto"
              value={statusId}
              onChange={(e) => setStatusId(e.target.value)}
              aria-label="Filtrar por status"
            >
              <option value="">Todos os status</option>
              {statusLista.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nome}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="p-2">
          {erro && <ErroTela mensagem={erro} aoTentar={carregar} />}
          {!erro && vagas === null && <Carregando />}
          {vagas && vagas.length === 0 && <Vazio texto="Nenhuma vaga encontrada." />}

          {daPagina.map((v) => {
            const status = v.status?.nome;
            const contagem = contagens[v.id];
            return (
              <div key={v.id} className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-3 last:border-0">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600">
                  <Maleta tamanho={16} />
                </span>
                <div className="min-w-[200px] flex-1">
                  <strong className="text-sm text-slate-900">{v.titulo}</strong>
                  <p className="text-[11px] text-brand-600">
                    {[v.cidade, v.modalidade, v.tipoContrato].filter(Boolean).join(' · ') || '—'}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Publicada em {formatarData(v.publicadaEm)}
                    {typeof contagem === 'number' && ` · ${contagem} ${contagem === 1 ? 'candidato' : 'candidatos'}`}
                  </p>
                </div>
                {status && <Selo texto={status} />}

                <div className="flex flex-wrap items-start gap-2">
                  <Link className="btn-claro btn-sm" to={`/empresa/vagas/${v.id}`}>
                    Ver detalhes
                  </Link>
                  <div className="flex flex-col items-center gap-1">
                    <Link
                      className="btn-claro btn-sm border-brand-100 bg-brand-50 text-brand-600"
                      to={`/empresa/vagas/${v.id}/candidatos`}
                    >
                      <Usuarios tamanho={14} /> Ver candidatos
                    </Link>
                    <span className="rounded bg-slate-100 px-1.5 text-[10px] text-slate-500">Gestão de Candidatura</span>
                  </div>

                  {ehAdmin && status === 'Pendente' && (
                    <>
                      <button className="btn-primario btn-sm" onClick={() => executar(v, 'aprovar', 'Vaga publicada.')}>
                        Publicar
                      </button>
                      <button className="btn-claro btn-sm" onClick={() => executar(v, 'rejeitar', 'Vaga recusada.')}>
                        Recusar
                      </button>
                    </>
                  )}

                  <Link className="btn-icone" to={`/empresa/vagas/${v.id}/editar`} aria-label="Editar vaga" title="Editar">
                    <Lapis tamanho={15} />
                  </Link>
                  {status === 'Ativa' && (
                    <button
                      className="btn-icone"
                      aria-label="Pausar vaga"
                      title="Pausar"
                      onClick={() => executar(v, 'pausar', 'Vaga pausada.')}
                    >
                      <Pausa tamanho={15} />
                    </button>
                  )}
                  {status === 'Pausada' && (
                    <button
                      className="btn-icone"
                      aria-label="Reativar vaga"
                      title="Reativar"
                      onClick={() => executar(v, 'reativar', 'Vaga reativada.')}
                    >
                      <Play tamanho={15} />
                    </button>
                  )}
                  {(status === 'Ativa' || status === 'Pausada') && (
                    <button
                      className="btn-icone"
                      aria-label="Encerrar vaga"
                      title="Encerrar"
                      onClick={() => executar(v, 'encerrar', 'Vaga encerrada.')}
                    >
                      <Parar tamanho={15} />
                    </button>
                  )}
                  <button
                    className="btn-icone btn-icone-perigo"
                    aria-label="Excluir vaga"
                    title="Excluir"
                    onClick={() => excluir(v)}
                  >
                    <Lixeira tamanho={15} />
                  </button>
                </div>
              </div>
            );
          })}
          {vagas && <Paginacao pagina={pagina} total={vagas.length} porPagina={POR_PAGINA} aoMudar={setPagina} />}
        </div>
      </div>
    </>
  );
}
