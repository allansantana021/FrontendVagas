// Situações devolvidas pelo microsserviço de candidaturas (nomes do enum do Prisma)
export const SITUACOES_CANDIDATURA = [
  { valor: 'Em_Analise', rotulo: 'Em análise' },
  { valor: 'Aprovado', rotulo: 'Aprovado' },
  { valor: 'Reprovado', rotulo: 'Reprovado' },
];

const ROTULOS = {
  Em_Analise: 'Em análise',
  'Em Analise': 'Em análise',
  Aprovado: 'Aprovado',
  Reprovado: 'Reprovado',
  Pendente: 'Pendente',
  Em_Andamento: 'Em andamento',
  'Em Andamento': 'Em andamento',
};

export const rotuloSituacao = (valor) => ROTULOS[valor] ?? String(valor ?? '');
