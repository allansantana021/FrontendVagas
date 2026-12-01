import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { atualizarSituacaoCandidatura, buscarVaga, listarCandidaturas, listarUsuarios } from '../../api/servicos';
import { useAviso } from '../../componentes/Aviso';
import { Carregando, ErroTela, Etiqueta, Selo, Vazio } from '../../componentes/Basicos';
import { Seta } from '../../componentes/Icones';
import { formatarData } from '../../utils/formatar';
import { rotuloSituacao, SITUACOES_CANDIDATURA } from '../../utils/situacao';

// "Gestão de Candidatura": quem se candidatou à vaga e em que situação está cada um
export default function Candidatos() {
  const { id } = useParams();
  const avisar = useAviso();
  const [vaga, setVaga] = useState(null);
  const [lista, setLista] = useState(null);
  const [nomes, setNomes] = useState({}); // usuarioId -> { nome, email }
  const [erro, setErro] = useState('');

  const carregar = useCallback(async () => {
    setErro('');
    try {
      const [v, c] = await Promise.all([buscarVaga(id), listarCandidaturas({ vagaId: id })]);
      setVaga(v);
      setLista(c);
    } catch (e) {
      setErro(e.message);
    }
  }, [id]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  // Os dados do candidato ficam no serviço de login; se não der para consultar, mostra só o código
  useEffect(() => {
    listarUsuarios()
      .then((todos) => setNomes(Object.fromEntries(todos.map((u) => [u.id, u]))))
      .catch(() => {});
  }, []);

  async function mudarSituacao(candidatura, situacao) {
    try {
      await atualizarSituacaoCandidatura(candidatura.id, situacao);
      avisar(`Candidatura marcada como "${rotuloSituacao(situacao)}".`);
      carregar();
    } catch (e) {
      avisar(e.message, 'erro');
    }
  }

  return (
    <>
      <Link to="/empresa/vagas" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium">
        <Seta tamanho={14} /> Voltar para as vagas
      </Link>
      <div className="mb-6">
        <p className="sobretitulo">Gestão de candidatura</p>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">{vaga?.titulo ?? 'Candidatos'}</h1>
        <p className="mt-1 text-sm text-slate-500">Veja quem se candidatou e atualize o andamento de cada processo.</p>
      </div>

      <div className="cartao p-2">
        {erro && <ErroTela mensagem={erro} aoTentar={carregar} />}
        {!erro && lista === null && <Carregando />}
        {lista && lista.length === 0 && <Vazio texto="Ninguém se candidatou a esta vaga ainda." />}
        {lista && lista.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-[11px] uppercase tracking-wide text-slate-500">
                  <th className="px-3 py-2">Candidato</th>
                  <th className="px-3 py-2">Data</th>
                  <th className="px-3 py-2">Situação</th>
                  <th className="px-3 py-2">Etapas</th>
                  <th className="px-3 py-2">Atualizar para</th>
                </tr>
              </thead>
              <tbody>
                {lista.map((c) => (
                  <tr key={c.id} className="border-t border-slate-100">
                    <td className="px-3 py-3">
                      <strong>{nomes[c.usuarioId]?.nome ?? `Candidato #${c.usuarioId}`}</strong>
                      {nomes[c.usuarioId]?.email && <p className="text-[11px] text-slate-500">{nomes[c.usuarioId].email}</p>}
                    </td>
                    <td className="px-3 py-3">{formatarData(c.data)}</td>
                    <td className="px-3 py-3">
                      <Selo texto={rotuloSituacao(c.situacao)} />
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-1">
                        {c.avaliacoes?.length ? (
                          c.avaliacoes.map((a) => (
                            <Etiqueta key={a.id} cor="cinza">
                              {a.etapaAvaliacao?.nome}: {rotuloSituacao(a.situacao)}
                            </Etiqueta>
                          ))
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <select
                        className="campo w-auto"
                        aria-label={`Atualizar candidatura ${c.id}`}
                        value=""
                        onChange={(e) => e.target.value && mudarSituacao(c, e.target.value)}
                      >
                        <option value="">Escolha…</option>
                        {SITUACOES_CANDIDATURA.filter((s) => s.valor !== c.situacao).map((s) => (
                          <option key={s.valor} value={s.valor}>
                            {s.rotulo}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
