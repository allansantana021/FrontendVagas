import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { buscarVaga, cancelarCandidatura, listarCandidaturas } from '../../api/servicos';
import { useAuth } from '../../auth/AuthContext';
import { useAviso } from '../../componentes/Aviso';
import { Carregando, ErroTela, Etiqueta, Selo, Vazio } from '../../componentes/Basicos';
import { NOME_EMPRESA } from '../../config';
import { formatarData } from '../../utils/formatar';
import { rotuloSituacao } from '../../utils/situacao';

export default function MinhasCandidaturas() {
  const { usuario } = useAuth();
  const avisar = useAviso();
  const [lista, setLista] = useState(null);
  const [vagas, setVagas] = useState({}); // id da vaga -> vaga (ou null se não está mais disponível)
  const [erro, setErro] = useState('');

  const carregar = useCallback(async () => {
    setErro('');
    try {
      const candidaturas = await listarCandidaturas({ usuarioId: usuario.id });
      // As candidaturas só guardam o id da vaga: busca o título de cada uma
      const ids = [...new Set(candidaturas.map((c) => c.vagaId))];
      const resultados = await Promise.allSettled(ids.map((id) => buscarVaga(id)));
      setVagas(Object.fromEntries(ids.map((id, i) => [id, resultados[i].status === 'fulfilled' ? resultados[i].value : null])));
      setLista(candidaturas);
    } catch (e) {
      setErro(e.message);
    }
  }, [usuario.id]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  async function cancelar(c) {
    const titulo = vagas[c.vagaId]?.titulo ?? `vaga #${c.vagaId}`;
    if (!window.confirm(`Cancelar a candidatura para "${titulo}"?`)) return;
    try {
      await cancelarCandidatura(c.id);
      avisar('Candidatura cancelada.');
      carregar();
    } catch (e) {
      avisar(e.message, 'erro');
    }
  }

  return (
    <>
      <div className="mb-6">
        <p className="sobretitulo">Candidaturas</p>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Minhas candidaturas</h1>
        <p className="mt-1 text-sm text-slate-500">Acompanhe o andamento de cada processo seletivo.</p>
      </div>

      {erro && <ErroTela mensagem={erro} aoTentar={carregar} />}
      {!erro && lista === null && <Carregando />}
      {lista && lista.length === 0 && (
        <div className="cartao p-6 text-center">
          <Vazio texto="Você ainda não se candidatou a nenhuma vaga." />
          <Link className="btn-primario" to="/vagas">
            Ver vagas abertas
          </Link>
        </div>
      )}
      <div className="flex flex-col gap-3">
        {lista?.map((c) => {
          const vaga = vagas[c.vagaId];
          return (
            <article key={c.id} className="cartao flex flex-col gap-4 p-4 sm:flex-row">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-lg font-extrabold text-brand-600">
                {NOME_EMPRESA[0]}
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-slate-900">{vaga?.titulo ?? `Vaga #${c.vagaId} (indisponível)`}</div>
                <p className="mb-2 text-xs text-slate-500">
                  {NOME_EMPRESA}
                  {vaga?.cidade ? ` · ${vaga.cidade}` : ''} · Enviada em {formatarData(c.data)}
                </p>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Selo texto={rotuloSituacao(c.situacao)} />
                  {c.avaliacoes?.map((a) => (
                    <Etiqueta key={a.id} cor="cinza">
                      {a.etapaAvaliacao?.nome}: {rotuloSituacao(a.situacao)}
                    </Etiqueta>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2 sm:flex-col sm:items-end">
                {vaga && (
                  <Link className="btn-claro btn-sm" to={`/vagas/${c.vagaId}`}>
                    Ver vaga
                  </Link>
                )}
                <button className="btn-perigo btn-sm" onClick={() => cancelar(c)}>
                  Cancelar
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
