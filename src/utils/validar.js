import { interpretarFaixa } from './salario';

export const emailValido = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email ?? '').trim());

export function validarSenha(senha) {
  if (!senha || senha.length < 8) return 'A senha deve ter pelo menos 8 caracteres';
  if (senha.length > 72) return 'A senha pode ter no máximo 72 caracteres';
  if (!/[A-Za-z]/.test(senha) || !/\d/.test(senha)) return 'A senha deve conter letras e números';
  return '';
}

// Cada validador devolve um objeto { campo: 'mensagem' } (vazio = tudo certo)
export function validarLogin({ email, senha }) {
  const erros = {};
  if (!emailValido(email)) erros.email = 'Informe um e-mail válido';
  if (!senha) erros.senha = 'Informe a senha';
  return erros;
}

export function validarCadastro({ nome, email, senha, confirmacao }) {
  const erros = {};
  if (!nome || nome.trim().length < 2) erros.nome = 'Informe o seu nome';
  if (!emailValido(email)) erros.email = 'Informe um e-mail válido';
  const erroSenha = validarSenha(senha);
  if (erroSenha) erros.senha = erroSenha;
  if (confirmacao !== senha) erros.confirmacao = 'As senhas não conferem';
  return erros;
}

export const linhasDeTexto = (texto) =>
  String(texto ?? '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

// Todos os campos do formulário de vaga são obrigatórios (como no wireframe)
export function validarVaga(f, hoje = new Date()) {
  const erros = {};
  if (!f.titulo || f.titulo.trim().length < 3) erros.titulo = 'Informe o título (mínimo 3 letras)';
  if (!f.areaId) erros.areaId = 'Escolha a área da vaga';
  if (!f.nivelId) erros.nivelId = 'Selecione o nível';
  if (!f.descricao || !f.descricao.trim()) erros.descricao = 'Descreva a vaga';
  if (linhasDeTexto(f.requisitos).length === 0) erros.requisitos = 'Informe ao menos um requisito (um por linha)';
  if (!f.cidade || !f.cidade.trim()) erros.cidade = 'Informe a cidade';
  if (!f.modalidade) erros.modalidade = 'Selecione a modalidade';
  if (!f.tipoContrato) erros.tipoContrato = 'Selecione o tipo de contrato';
  if (!f.faixaSalarial || !interpretarFaixa(f.faixaSalarial)) {
    erros.faixaSalarial = 'Informe a faixa, ex.: R$ 3.000 – R$ 4.500';
  }
  if (!f.prazoInscricao) {
    erros.prazoInscricao = 'Informe o prazo de inscrição';
  } else {
    const hojeTexto = hoje.toISOString().slice(0, 10);
    if (f.prazoInscricao < hojeTexto) erros.prazoInscricao = 'O prazo não pode estar no passado';
  }
  return erros;
}
