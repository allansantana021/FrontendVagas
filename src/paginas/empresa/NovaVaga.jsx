import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  atualizarVaga,
  buscarVaga,
  criarRequisito,
  criarVaga,
  listarAreas,
  listarNiveis,
  mudarStatusVaga,
  removerRequisito,
} from '../../api/servicos';
import { useAuth } from '../../auth/AuthContext';
import { useAviso } from '../../componentes/Aviso';
import { Carregando, ErroTela, MensagemCampo } from '../../componentes/Basicos';
import { EMPRESA_ID, MODALIDADES, TIPOS_CONTRATO } from '../../config';
import { paraInputData } from '../../utils/formatar';
import { formatarFaixaCampo, interpretarFaixa } from '../../utils/salario';
import { linhasDeTexto, validarVaga } from '../../utils/validar';

const VAZIO = {
  titulo: '',
  areaId: '',
  nivelId: '',
  descricao: '',
  requisitos: '',
  cidade: '',
  modalidade: '',
  tipoContrato: '',
  faixaSalarial: '',
  prazoInscricao: '',
};

// Mesma tela para criar ("Criar nova vaga") e editar. Todos os campos são obrigatórios.
export default function NovaVaga() {
  const { id } = useParams();
  const editando = Boolean(id);
  const { usuario } = useAuth();
  const avisar = useAviso();
  const navegar = useNavigate();

  const [f, setF] = useState(VAZIO);
  const [requisitosAtuais, setRequisitosAtuais] = useState([]);
  const [areas, setAreas] = useState([]);
  const [niveis, setNiveis] = useState([]);
  const [erros, setErros] = useState({});
  const [carregando, setCarregando] = useState(editando);
  const [erroTela, setErroTela] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    listarAreas().then(setAreas).catch(() => {});
    listarNiveis().then(setNiveis).catch(() => {});
  }, []);

  useEffect(() => {
    if (!editando) return;
    buscarVaga(id)
      .then((v) => {
        setRequisitosAtuais(v.requisitos ?? []);
        setF({
          titulo: v.titulo ?? '',
          areaId: String(v.areaId ?? ''),
          nivelId: String(v.nivelId ?? ''),
          descricao: v.descricao ?? '',
          requisitos: (v.requisitos ?? []).map((r) => r.descricao).join('\n'),
          cidade: v.cidade ?? '',
          modalidade: v.modalidade ?? '',
          tipoContrato: v.tipoContrato ?? '',
          faixaSalarial: formatarFaixaCampo(v.salarioMin, v.salarioMax),
          prazoInscricao: paraInputData(v.prazoInscricao),
        });
      })
      .catch((e) => setErroTela(e.message))
      .finally(() => setCarregando(false));
  }, [editando, id]);

  const alterar = (campo) => (e) => setF({ ...f, [campo]: e.target.value });
  const classe = (campo) => `campo ${erros[campo] ? 'campo-erro' : ''}`;

  async function sincronizarRequisitos(vagaId) {
    const novas = linhasDeTexto(f.requisitos);
    const atuais = requisitosAtuais;
    const remover = atuais.filter((r) => !novas.includes(r.descricao));
    const adicionar = novas.filter((linha) => !atuais.some((r) => r.descricao === linha));
    await Promise.all(remover.map((r) => removerRequisito(r.id)));
    await Promise.all(adicionar.map((linha) => criarRequisito(vagaId, linha)));
  }

  async function enviar(evento) {
    evento.preventDefault();
    const encontrados = validarVaga(f);
    setErros(encontrados);
    if (Object.keys(encontrados).length > 0) {
      avisar('Corrija os campos destacados.', 'erro');
      return;
    }

    const faixa = interpretarFaixa(f.faixaSalarial);
    const dados = {
      titulo: f.titulo.trim(),
      descricao: f.descricao.trim(),
      cidade: f.cidade.trim(),
      modalidade: f.modalidade,
      tipoContrato: f.tipoContrato,
      areaId: Number(f.areaId),
      nivelId: Number(f.nivelId),
      salarioMin: faixa.min,
      salarioMax: faixa.max,
      prazoInscricao: f.prazoInscricao,
    };

    setEnviando(true);
    try {
      if (editando) {
        await atualizarVaga(id, dados);
        await sincronizarRequisitos(Number(id));
        avisar('Vaga atualizada.');
      } else {
        if (usuario.papel === 'admin') {
          // O admin informa a empresa dona (o backend exige empresaId e recrutadorId)
          dados.empresaId = EMPRESA_ID;
          dados.recrutadorId = usuario.id;
        }
        const criada = await criarVaga(dados);
        if (usuario.papel === 'admin') await mudarStatusVaga(criada.id, 'aprovar'); // Pendente -> Ativa
        await Promise.all(linhasDeTexto(f.requisitos).map((linha) => criarRequisito(criada.id, linha)));
        avisar(
          usuario.papel === 'admin'
            ? 'Vaga publicada com sucesso!'
            : 'Vaga criada! Ela ficará Pendente até ser publicada por um administrador.',
        );
      }
      navegar('/empresa/vagas');
    } catch (e) {
      avisar(e.message, 'erro');
    } finally {
      setEnviando(false);
    }
  }

  if (carregando) return <Carregando />;
  if (erroTela) return <ErroTela mensagem={erroTela} />;

  return (
    <>
      <div className="mb-6">
        <p className="sobretitulo">Gestão de vagas</p>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
          {editando ? 'Editar vaga' : 'Criar nova vaga'}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {editando ? 'Atualize os dados da oportunidade.' : 'Preencha os dados para publicar uma nova oportunidade.'}
        </p>
      </div>

      <form className="cartao overflow-hidden" onSubmit={enviar} noValidate>
        <section className="p-6">
          <h2 className="font-semibold text-slate-900">Informações da vaga</h2>
          <p className="mb-4 text-[11px] text-slate-400">Todos os campos são obrigatórios e serão exibidos aos candidatos.</p>
          <div className="grid gap-4 md:grid-cols-3">
            <label className="rotulo md:col-span-2">
              Título da vaga *
              <input
                className={classe('titulo')}
                placeholder="Ex.: Desenvolvedor(a) Front-end Júnior"
                value={f.titulo}
                onChange={alterar('titulo')}
                maxLength={100}
              />
              <MensagemCampo texto={erros.titulo} />
            </label>
            <label className="rotulo">
              Área *
              <select className={classe('areaId')} value={f.areaId} onChange={alterar('areaId')}>
                <option value="">Selecione uma área</option>
                {areas.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.nome}
                  </option>
                ))}
              </select>
              <MensagemCampo texto={erros.areaId} />
            </label>
            <label className="rotulo md:col-span-3">
              Descrição da vaga *
              <textarea
                className={`${classe('descricao')} min-h-24`}
                placeholder="Conte sobre a oportunidade e as responsabilidades..."
                value={f.descricao}
                onChange={alterar('descricao')}
              />
              <MensagemCampo texto={erros.descricao} />
            </label>
            <label className="rotulo md:col-span-3">
              Requisitos *
              <textarea
                className={`${classe('requisitos')} min-h-24`}
                placeholder="Liste as habilidades e experiências necessárias (um requisito por linha)..."
                value={f.requisitos}
                onChange={alterar('requisitos')}
              />
              <MensagemCampo texto={erros.requisitos} />
            </label>
          </div>
        </section>

        <section className="border-t border-slate-100 p-6">
          <h2 className="font-semibold text-slate-900">Local e contratação</h2>
          <p className="mb-4 text-[11px] text-slate-400">Defina o formato de trabalho e as condições.</p>
          <div className="grid gap-4 md:grid-cols-3">
            <label className="rotulo">
              Cidade *
              <input className={classe('cidade')} placeholder="Cidade, UF" value={f.cidade} onChange={alterar('cidade')} />
              <MensagemCampo texto={erros.cidade} />
            </label>
            <label className="rotulo">
              Modalidade *
              <select className={classe('modalidade')} value={f.modalidade} onChange={alterar('modalidade')}>
                <option value="">Selecione</option>
                {MODALIDADES.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
              <MensagemCampo texto={erros.modalidade} />
            </label>
            <label className="rotulo">
              Tipo de contrato *
              <select className={classe('tipoContrato')} value={f.tipoContrato} onChange={alterar('tipoContrato')}>
                <option value="">Selecione</option>
                {TIPOS_CONTRATO.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
              <MensagemCampo texto={erros.tipoContrato} />
            </label>
            <label className="rotulo">
              Nível *
              <select className={classe('nivelId')} value={f.nivelId} onChange={alterar('nivelId')}>
                <option value="">Selecione</option>
                {niveis.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.nome}
                  </option>
                ))}
              </select>
              <MensagemCampo texto={erros.nivelId} />
            </label>
            <label className="rotulo">
              Faixa salarial *
              <input
                className={classe('faixaSalarial')}
                placeholder="Ex.: R$ 3.000 – R$ 4.500"
                value={f.faixaSalarial}
                onChange={alterar('faixaSalarial')}
              />
              <MensagemCampo texto={erros.faixaSalarial} />
            </label>
            <label className="rotulo">
              Prazo de inscrição *
              <input
                className={classe('prazoInscricao')}
                type="date"
                value={f.prazoInscricao}
                onChange={alterar('prazoInscricao')}
              />
              <MensagemCampo texto={erros.prazoInscricao} />
            </label>
          </div>
        </section>

        <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50/60 px-6 py-4">
          <Link className="btn-claro" to="/empresa/vagas">
            Cancelar
          </Link>
          <button className="btn-primario" type="submit" disabled={enviando}>
            {enviando ? 'Salvando...' : editando ? 'Salvar alterações' : 'Publicar vaga'}
          </button>
        </div>
      </form>
    </>
  );
}
