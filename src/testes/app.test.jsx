import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { AuthProvider } from '../auth/AuthContext';
import { AvisoProvider } from '../componentes/Aviso';
import { fazerToken, instalarApi, tokenCandidato, tokenEmpresa } from './ajudas';

const area = { id: 1, nome: 'Tecnologia' };
const nivel = { id: 2, nome: 'Júnior' };
const statusLista = [
  { id: 1, nome: 'Pendente' },
  { id: 2, nome: 'Ativa' },
  { id: 3, nome: 'Pausada' },
];
const hoje = new Date().toISOString();

const vagaAtiva = {
  id: 1,
  titulo: 'Desenvolvedor Back-end',
  descricao: 'Criar APIs robustas',
  cidade: 'Curitiba, PR',
  modalidade: 'Remoto',
  tipoContrato: 'PJ',
  salarioMin: '3000',
  salarioMax: '4500',
  publicadaEm: hoje,
  area,
  nivel,
  areaId: 1,
  nivelId: 2,
  status: { id: 2, nome: 'Ativa' },
  requisitos: [{ id: 10, descricao: 'Conhecer NestJS' }],
  habilidades: [],
};
const vagaPendente = { ...vagaAtiva, id: 5, titulo: 'Analista de Dados', status: { id: 1, nome: 'Pendente' }, requisitos: [] };

const apoio = {
  'GET /gateway/areas': [area],
  'GET /gateway/niveis': [nivel],
  'GET /gateway/status': statusLista,
};

function abrir(rota = '/') {
  return render(
    <MemoryRouter initialEntries={[rota]}>
      <AvisoProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </AvisoProvider>
    </MemoryRouter>,
  );
}

// guarda uma sessão pronta (como se já tivesse feito login)
function sessao(token, refresh = 'refresh-1') {
  localStorage.setItem('vagas.token', token);
  if (refresh) localStorage.setItem('vagas.refresh', refresh);
}

function preencherLogin(perfil, email = 'pessoa@email.com', senha = 'Senha1234') {
  fireEvent.click(screen.getByRole('link', { name: new RegExp(perfil === 'candidato' ? 'Sou Candidato' : 'Sou Empresa') }));
  fireEvent.change(screen.getByLabelText(/^E-mail/), { target: { value: email } });
  fireEvent.change(screen.getByLabelText(/^Senha/), { target: { value: senha } });
  fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));
}

describe('entrada e login', () => {
  beforeEach(() => localStorage.clear());

  it('a primeira tela tem só duas opções: candidato e empresa', () => {
    instalarApi({});
    abrir();
    expect(screen.getByRole('heading', { name: 'Como você deseja acessar?' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Sou Candidato/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Sou Empresa/ })).toBeInTheDocument();
    expect(screen.queryByText(/Administrador/i)).not.toBeInTheDocument();
    expect(screen.getAllByRole('link')).toHaveLength(2);
  });

  it('login do candidato leva à lista de vagas e guarda os tokens', async () => {
    instalarApi({
      ...apoio,
      'POST /gateway/auth/login': { accessToken: tokenCandidato(), refreshToken: 'r-novo', usuario: {} },
      'GET /gateway/vagas': [vagaAtiva],
    });
    abrir();
    preencherLogin('candidato');
    expect(await screen.findByRole('heading', { name: 'Vagas abertas na empresa' })).toBeInTheDocument();
    expect(screen.getByText('Desenvolvedor Back-end')).toBeInTheDocument();
    expect(screen.getByText('1 vaga encontrada')).toBeInTheDocument();
    expect(localStorage.getItem('vagas.refresh')).toBe('r-novo');
  });

  it('o login valida os campos antes de chamar a API', async () => {
    const chamadas = instalarApi({});
    abrir();
    fireEvent.click(screen.getByRole('link', { name: /Sou Candidato/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByText('Informe um e-mail válido')).toBeInTheDocument();
    expect(screen.getByText('Informe a senha')).toBeInTheDocument();
    expect(chamadas).toHaveLength(0);
  });

  it('mostra a mensagem do servidor quando e-mail ou senha estão errados', async () => {
    instalarApi({ 'POST /gateway/auth/login': { __status: 401, corpo: { message: 'E-mail ou senha inválidos' } } });
    abrir();
    preencherLogin('candidato');
    expect(await screen.findByText('E-mail ou senha inválidos')).toBeInTheDocument();
  });

  it('conta de candidato não entra pelo acesso da empresa', async () => {
    instalarApi({
      ...apoio,
      'POST /gateway/auth/login': { accessToken: tokenCandidato(), refreshToken: 'r' },
      'POST /gateway/auth/logout': {},
    });
    abrir();
    preencherLogin('empresa');
    expect(await screen.findByText(/Esta conta é de candidato/)).toBeInTheDocument();
    expect(localStorage.getItem('vagas.token')).toBeNull();
  });

  it('cadastro de candidato: valida a senha e cria a conta', async () => {
    const chamadas = instalarApi({
      ...apoio,
      'POST /gateway/auth/cadastro': { accessToken: tokenCandidato(), refreshToken: 'r' },
      'GET /gateway/vagas': [],
    });
    abrir('/cadastro');
    fireEvent.change(screen.getByLabelText(/^Nome completo/), { target: { value: 'Marina Costa' } });
    fireEvent.change(screen.getByLabelText(/^E-mail/), { target: { value: 'marina@email.com' } });
    fireEvent.change(screen.getByLabelText(/^Senha/), { target: { value: 'fraca' } });
    fireEvent.change(screen.getByLabelText(/^Confirme a senha/), { target: { value: 'outra' } });
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }));
    expect(await screen.findByText(/pelo menos 8 caracteres/)).toBeInTheDocument();
    expect(screen.getByText('As senhas não conferem')).toBeInTheDocument();
    expect(chamadas).toHaveLength(0);

    fireEvent.change(screen.getByLabelText(/^Senha/), { target: { value: 'Senha1234' } });
    fireEvent.change(screen.getByLabelText(/^Confirme a senha/), { target: { value: 'Senha1234' } });
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }));
    expect(await screen.findByRole('heading', { name: 'Vagas abertas na empresa' })).toBeInTheDocument();
    expect(chamadas.find((c) => c.chave === 'POST /gateway/auth/cadastro').corpo).toEqual({
      nome: 'Marina Costa',
      email: 'marina@email.com',
      senha: 'Senha1234',
    });
  });
});

describe('candidato', () => {
  beforeEach(() => {
    localStorage.clear();
    sessao(tokenCandidato());
  });

  it('vê a vaga, abre os detalhes e se candidata (o gateway recebe o id do próprio usuário)', async () => {
    const chamadas = instalarApi({
      ...apoio,
      'GET /gateway/vagas': [vagaAtiva],
      'GET /gateway/vagas/1': vagaAtiva,
      'GET /gateway/candidaturas': [],
      'POST /gateway/candidaturas': { id: 3, usuarioId: 7, vagaId: 1, situacao: 'Em_Analise' },
    });
    abrir('/vagas');
    fireEvent.click(await screen.findByRole('link', { name: 'Ver detalhes' }));
    expect(await screen.findByText('Conhecer NestJS')).toBeInTheDocument();
    expect(screen.getByText(/A partir|R\$/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Candidatar-se a esta vaga' }));
    expect(await screen.findByText(/Você já se candidatou/)).toBeInTheDocument();
    const envio = chamadas.find((c) => c.chave === 'POST /gateway/candidaturas');
    expect(envio.corpo).toEqual({ usuarioId: 7, vagaId: 1 });
    // antes de mostrar o botão, confere se já existe candidatura dele nesta vaga
    const consulta = chamadas.find((c) => c.chave === 'GET /gateway/candidaturas');
    expect(consulta.busca).toContain('usuarioId=7');
    expect(consulta.busca).toContain('vagaId=1');
  });

  it('se já tinha se candidatado, não oferece candidatar de novo', async () => {
    instalarApi({
      ...apoio,
      'GET /gateway/vagas/1': vagaAtiva,
      'GET /gateway/candidaturas': [{ id: 3, usuarioId: 7, vagaId: 1 }],
    });
    abrir('/vagas/1');
    expect(await screen.findByText(/Você já se candidatou/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Candidatar-se a esta vaga' })).not.toBeInTheDocument();
  });

  it('filtra as vagas pela busca e mostra "nenhuma vaga" quando não acha', async () => {
    const chamadas = instalarApi({
      ...apoio,
      'GET /gateway/vagas': (c, url) => (url.searchParams.get('q') === 'xyz' ? [] : [vagaAtiva]),
    });
    abrir('/vagas');
    await screen.findByText('Desenvolvedor Back-end');
    fireEvent.change(screen.getByLabelText('Buscar vagas'), { target: { value: 'xyz' } });
    fireEvent.click(screen.getByRole('button', { name: 'Buscar vagas' }));
    expect(await screen.findByText('Nenhuma vaga encontrada com esses filtros.')).toBeInTheDocument();
    expect(chamadas.some((c) => c.busca.includes('q=xyz'))).toBe(true);
  });

  it('minhas candidaturas: mostra título, situação e etapas; permite cancelar', async () => {
    window.confirm = vi.fn(() => true);
    const chamadas = instalarApi({
      ...apoio,
      'GET /gateway/candidaturas': [
        {
          id: 3,
          usuarioId: 7,
          vagaId: 1,
          situacao: 'Em_Analise',
          data: hoje,
          avaliacoes: [{ id: 1, situacao: 'Pendente', etapaAvaliacao: { nome: 'Triagem' } }],
        },
      ],
      'GET /gateway/vagas/1': vagaAtiva,
      'DELETE /gateway/candidaturas/3': {},
    });
    abrir('/candidaturas');
    expect(await screen.findByText('Desenvolvedor Back-end')).toBeInTheDocument();
    expect(screen.getByText('Em análise')).toBeInTheDocument();
    expect(screen.getByText('Triagem: Pendente')).toBeInTheDocument();
    expect(chamadas[0].busca).toContain('usuarioId=7');

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    await waitFor(() => expect(chamadas.some((c) => c.chave === 'DELETE /gateway/candidaturas/3')).toBe(true));
  });

  it('não acessa as telas da empresa', async () => {
    instalarApi({ ...apoio, 'GET /gateway/vagas': [] });
    abrir('/empresa/vagas');
    expect(await screen.findByRole('heading', { name: 'Vagas abertas na empresa' })).toBeInTheDocument();
  });
});

describe('empresa', () => {
  beforeEach(() => {
    localStorage.clear();
    sessao(tokenEmpresa());
  });

  it('lista as vagas com status, contagem de candidatos e ações por status', async () => {
    const chamadas = instalarApi({
      ...apoio,
      'GET /gateway/vagas': [vagaAtiva, vagaPendente],
      'GET /gateway/candidaturas': (c, url) => (url.searchParams.get('vagaId') === '1' ? [{ id: 1 }, { id: 2 }] : []),
      'PATCH /gateway/vagas/1/pausar': {},
      'PATCH /gateway/vagas/5/aprovar': {},
    });
    abrir('/empresa/vagas');
    expect(await screen.findByRole('heading', { name: 'Gerencie suas vagas' })).toBeInTheDocument();
    expect(await screen.findByText(/2 candidatos/)).toBeInTheDocument();
    expect(screen.getByText('2 vagas encontradas')).toBeInTheDocument();
    expect(screen.getAllByText('Gestão de Candidatura')).toHaveLength(2);

    fireEvent.click(screen.getByRole('button', { name: 'Pausar vaga' }));
    await waitFor(() => expect(chamadas.some((c) => c.chave === 'PATCH /gateway/vagas/1/pausar')).toBe(true));

    fireEvent.click(screen.getByRole('button', { name: 'Publicar' }));
    await waitFor(() => expect(chamadas.some((c) => c.chave === 'PATCH /gateway/vagas/5/aprovar')).toBe(true));
  });

  it('conta "empresa" usa /vagas/minhas e não publica vagas pendentes', async () => {
    localStorage.clear();
    sessao(fazerToken({ sub: 10, papel: 'empresa', nome: 'RH', email: 'rh@x.com' }));
    const chamadas = instalarApi({
      ...apoio,
      'GET /gateway/vagas/minhas': [vagaPendente],
      'GET /gateway/candidaturas': [],
    });
    abrir('/empresa/vagas');
    expect(await screen.findByText('Analista de Dados')).toBeInTheDocument();
    expect(chamadas.some((c) => c.chave === 'GET /gateway/vagas/minhas')).toBe(true);
    expect(screen.queryByRole('button', { name: 'Publicar' })).not.toBeInTheDocument();
  });

  it('criar vaga: valida todos os campos obrigatórios antes de enviar', async () => {
    const chamadas = instalarApi({ ...apoio });
    abrir('/empresa/vagas/nova');
    fireEvent.click(await screen.findByRole('button', { name: 'Publicar vaga' }));
    expect(await screen.findByText(/Informe o título/)).toBeInTheDocument();
    expect(screen.getByText('Escolha a área da vaga')).toBeInTheDocument();
    expect(screen.getByText('Informe o prazo de inscrição')).toBeInTheDocument();
    expect(screen.getByText(/Informe a faixa/)).toBeInTheDocument();
    expect(chamadas.some((c) => c.chave === 'POST /gateway/vagas')).toBe(false);
  });

  it('criar vaga: monta o corpo certo, publica e cadastra os requisitos', async () => {
    const chamadas = instalarApi({
      ...apoio,
      'GET /gateway/vagas': [],
      'POST /gateway/vagas': { ...vagaAtiva, id: 8 },
      'PATCH /gateway/vagas/8/aprovar': {},
      'POST /gateway/requisitos': { id: 1 },
    });
    abrir('/empresa/vagas/nova');
    await screen.findByRole('option', { name: 'Tecnologia' });
    await screen.findByRole('option', { name: 'Júnior' });

    fireEvent.change(screen.getByLabelText(/Título da vaga/), { target: { value: 'Designer' } });
    fireEvent.change(screen.getByLabelText(/Área/), { target: { value: '1' } });
    fireEvent.change(screen.getByLabelText(/Descrição da vaga/), { target: { value: 'Criar interfaces' } });
    fireEvent.change(screen.getByLabelText(/Requisitos/), { target: { value: 'Figma\nTailwind' } });
    fireEvent.change(screen.getByLabelText(/Cidade/), { target: { value: 'Recife, PE' } });
    fireEvent.change(screen.getByLabelText(/Modalidade/), { target: { value: 'Híbrido' } });
    fireEvent.change(screen.getByLabelText(/Tipo de contrato/), { target: { value: 'CLT' } });
    fireEvent.change(screen.getByLabelText(/Nível/), { target: { value: '2' } });
    fireEvent.change(screen.getByLabelText(/Faixa salarial/), { target: { value: 'R$ 3.000 – R$ 4.500' } });
    fireEvent.change(screen.getByLabelText(/Prazo de inscrição/), { target: { value: '2099-12-31' } });
    fireEvent.click(screen.getByRole('button', { name: 'Publicar vaga' }));

    expect(await screen.findByRole('heading', { name: 'Gerencie suas vagas' })).toBeInTheDocument();
    const envio = chamadas.find((c) => c.chave === 'POST /gateway/vagas');
    expect(envio.corpo).toEqual({
      titulo: 'Designer',
      descricao: 'Criar interfaces',
      cidade: 'Recife, PE',
      modalidade: 'Híbrido',
      tipoContrato: 'CLT',
      areaId: 1,
      nivelId: 2,
      salarioMin: 3000,
      salarioMax: 4500,
      prazoInscricao: '2099-12-31',
      empresaId: 1,
      recrutadorId: 1,
    });
    expect(chamadas.some((c) => c.chave === 'PATCH /gateway/vagas/8/aprovar')).toBe(true);
    const requisitos = chamadas.filter((c) => c.chave === 'POST /gateway/requisitos').map((c) => c.corpo);
    expect(requisitos).toEqual([
      { vagaId: 8, descricao: 'Figma' },
      { vagaId: 8, descricao: 'Tailwind' },
    ]);
  });

  it('candidatos da vaga: mostra nomes e altera a situação', async () => {
    const chamadas = instalarApi({
      ...apoio,
      'GET /gateway/vagas/1': vagaAtiva,
      'GET /gateway/candidaturas': [
        { id: 3, usuarioId: 7, vagaId: 1, situacao: 'Em_Analise', data: hoje, avaliacoes: [] },
      ],
      'GET /gateway/usuarios': [{ id: 7, nome: 'Marina Costa', email: 'marina@email.com' }],
      'PATCH /gateway/candidaturas/3': {},
    });
    abrir('/empresa/vagas/1/candidatos');
    expect(await screen.findByText('Marina Costa')).toBeInTheDocument();
    expect(screen.getByText('marina@email.com')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Atualizar candidatura 3'), { target: { value: 'Aprovado' } });
    await waitFor(() => expect(chamadas.some((c) => c.chave === 'PATCH /gateway/candidaturas/3')).toBe(true));
    expect(chamadas.find((c) => c.chave === 'PATCH /gateway/candidaturas/3').corpo).toEqual({ situacao: 'Aprovado' });
    expect(chamadas.find((c) => c.chave === 'GET /gateway/candidaturas').busca).toContain('vagaId=1');
  });
});

describe('sessão', () => {
  beforeEach(() => localStorage.clear());

  it('token vencido: renova sozinho com o refresh token e segue na tela', async () => {
    sessao(tokenCandidato(), 'refresh-antigo');
    const novo = tokenCandidato({ nome: 'Marina Renovada' });
    let tentativas = 0;
    instalarApi({
      ...apoio,
      'GET /gateway/vagas': () => (++tentativas === 1 ? { __status: 401, corpo: { message: 'Token expirado' } } : [vagaAtiva]),
      'POST /gateway/auth/refresh': { accessToken: novo, refreshToken: 'refresh-novo' },
    });
    abrir('/vagas');
    expect(await screen.findByText('Desenvolvedor Back-end')).toBeInTheDocument();
    expect(localStorage.getItem('vagas.token')).toBe(novo);
    expect(localStorage.getItem('vagas.refresh')).toBe('refresh-novo');
  });

  it('sessão que não renova volta para a tela inicial', async () => {
    sessao(tokenCandidato(), 'refresh-morto');
    instalarApi({
      ...apoio,
      'GET /gateway/vagas': { __status: 401, corpo: { message: 'Token expirado' } },
      'POST /gateway/auth/refresh': { __status: 401, corpo: { message: 'Sessão expirada' } },
    });
    abrir('/vagas');
    expect(await screen.findByRole('heading', { name: 'Como você deseja acessar?' })).toBeInTheDocument();
    expect(localStorage.getItem('vagas.token')).toBeNull();
  });

  it('sair encerra a sessão e avisa o serviço de login', async () => {
    sessao(tokenCandidato(), 'meu-refresh');
    const chamadas = instalarApi({ ...apoio, 'GET /gateway/vagas': [], 'POST /gateway/auth/logout': {} });
    abrir('/vagas');
    await screen.findByRole('heading', { name: 'Vagas abertas na empresa' });
    fireEvent.click(screen.getByRole('button', { name: /Marina Costa/ }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Sair' }));
    expect(await screen.findByRole('heading', { name: 'Como você deseja acessar?' })).toBeInTheDocument();
    await waitFor(() => expect(chamadas.some((c) => c.chave === 'POST /gateway/auth/logout')).toBe(true));
    expect(chamadas.find((c) => c.chave === 'POST /gateway/auth/logout').corpo).toEqual({ refreshToken: 'meu-refresh' });
    expect(localStorage.getItem('vagas.token')).toBeNull();
  });
});
