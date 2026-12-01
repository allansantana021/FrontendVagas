import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { buscarVaga, candidatar, listarCandidaturas } from '../api/servicos';
import { useAuth } from '../auth/AuthContext';
import { useAviso } from '../componentes/Aviso';
import { Carregando, ErroTela, Etiqueta, Selo } from '../componentes/Basicos';
import { Seta } from '../componentes/Icones';
import { NOME_EMPRESA } from '../config';
import { formatarData, formatarSalario, tempoRelativo } from '../utils/formatar';
import { ehEmpresa } from '../utils/token';

// Detalhes da vaga: o candidato se candidata aqui; a empresa só confere.
export default function DetalheVaga() {
  const { id } = useParams();
  const { usuario } = useAuth();
  const avisar = useAviso();
  const daEmpresa = ehEmpresa(usuario.papel);
  const [vaga, setVaga] = useState(null);
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [jaCandidatou, setJaCandidatou] = useState(false);

  const carregar = useCallback(async () => {
    setErro('');
    try {
      setVaga(await buscarVaga(id));
      if (!daEmpresa) {
        const minhas = await listarCandidaturas({ usuarioId: usuario.id, vagaId: id });
        setJaCandidatou(minhas.length > 0);
      }
    } catch (e) {
      setErro(e.message);
    }
  }, [id, daEmpresa, usuario.id]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  async function aoCandidatar() {
    setEnviando(true);
    try {
      await candidatar(usuario.id, Number(id));
      setJaCandidatou(true);
      avisar('Candidatura enviada com sucesso!');
    } catch (e) {
      if (e.status === 409) setJaCandidatou(true); // já tinha se candidatado
      avisar(e.message, 'erro');
    } finally {
      setEnviando(false);
    }
  }

  const voltar = daEmpresa ? '/empresa/vagas' : '/vagas';
  if (erro) return <ErroTela mensagem={erro} aoTentar={carregar} />;
  if (!vaga) return <Carregando />;

  const prazo = vaga.prazoInscricao ? String(vaga.prazoInscricao).slice(0, 10) : '';
  const inscricoesEncerradas = Boolean(prazo) && prazo < new Date().toISOString().slice(0, 10);

  return (
    <>
      <Link to={voltar} className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium">
        <Seta tamanho={14} /> Voltar
      </Link>
      <div className="cartao p-6">
        <p className="sobretitulo">{NOME_EMPRESA}</p>
        <div className="flex flex-wrap items-center gap-3 text-2xl font-semibold text-slate-900">
          {vaga.titulo}
          {daEmpresa && vaga.status?.nome && <Selo texto={vaga.status.nome} />}
        </div>
        <p className="mt-1 text-sm text-slate-500">
          {[vaga.cidade, tempoRelativo(vaga.publicadaEm)].filter(Boolean).join(' · ')}
        </p>
        <div className="my-3 flex flex-wrap gap-1.5">
          {vaga.modalidade && <Etiqueta>{vaga.modalidade}</Etiqueta>}
          {vaga.tipoContrato && <Etiqueta cor="cinza">{vaga.tipoContrato}</Etiqueta>}
          {vaga.area?.nome && <Etiqueta cor="verde">{vaga.area.nome}</Etiqueta>}
          {vaga.nivel?.nome && <Etiqueta cor="cinza">{vaga.nivel.nome}</Etiqueta>}
        </div>
        <p className="text-sm">
          <strong>Salário:</strong> {formatarSalario(vaga.salarioMin, vaga.salarioMax)}
        </p>
        {prazo && (
          <p className="text-sm">
            <strong>Inscrições até:</strong> {formatarData(prazo)}
          </p>
        )}

        {vaga.descricao && (
          <section className="mt-6">
            <h2 className="mb-2 font-semibold">Sobre a vaga</h2>
            <p className="whitespace-pre-wrap text-sm text-slate-700">{vaga.descricao}</p>
          </section>
        )}
        {vaga.requisitos?.length > 0 && (
          <section className="mt-6">
            <h2 className="mb-2 font-semibold">Requisitos</h2>
            <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
              {vaga.requisitos.map((r) => (
                <li key={r.id}>{r.descricao}</li>
              ))}
            </ul>
          </section>
        )}
        {vaga.habilidades?.length > 0 && (
          <section className="mt-6">
            <h2 className="mb-2 font-semibold">Habilidades</h2>
            <div className="flex flex-wrap gap-1.5">
              {vaga.habilidades.map((h) => (
                <Etiqueta key={h.id}>{h.nome}</Etiqueta>
              ))}
            </div>
          </section>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          {!daEmpresa &&
            (jaCandidatou ? (
              <Link className="btn-claro" to="/candidaturas">
                ✓ Você já se candidatou — ver minhas candidaturas
              </Link>
            ) : inscricoesEncerradas ? (
              <button className="btn-primario" disabled>
                Inscrições encerradas
              </button>
            ) : (
              <button className="btn-primario" onClick={aoCandidatar} disabled={enviando}>
                {enviando ? 'Enviando...' : 'Candidatar-se a esta vaga'}
              </button>
            ))}
          {daEmpresa && (
            <>
              <Link className="btn-primario" to={`/empresa/vagas/${vaga.id}/candidatos`}>
                Ver candidatos
              </Link>
              <Link className="btn-claro" to={`/empresa/vagas/${vaga.id}/editar`}>
                Editar vaga
              </Link>
            </>
          )}
        </div>
      </div>
    </>
  );
}
