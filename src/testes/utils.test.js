import { describe, expect, it } from 'vitest';
import { ehNova, formatarSalario, tempoRelativo } from '../utils/formatar';
import { formatarFaixaCampo, interpretarFaixa } from '../utils/salario';
import { decodificarToken, ehEmpresa, extrairUsuario, normalizarPapel, tokenExpirado } from '../utils/token';
import { emailValido, linhasDeTexto, validarCadastro, validarLogin, validarSenha, validarVaga } from '../utils/validar';
import { fazerToken } from './ajudas';

describe('token', () => {
  it('lê o usuário a partir do JWT', () => {
    const u = extrairUsuario(fazerToken({ sub: 10, papel: 'empresa', nome: 'RH', email: 'rh@x.com' }));
    expect(u).toMatchObject({ id: 10, papel: 'empresa', nome: 'RH', email: 'rh@x.com' });
  });

  it('só existem dois perfis na interface: candidato e empresa', () => {
    expect(normalizarPapel('aluno')).toBe('aluno');
    expect(normalizarPapel('candidato')).toBe('aluno');
    expect(ehEmpresa('empresa')).toBe(true);
    expect(ehEmpresa('admin')).toBe(true);
    expect(ehEmpresa('aluno')).toBe(false);
  });

  it('entende o campo "tipo" do serviço de candidaturas (candidato/recrutador)', () => {
    expect(extrairUsuario(fazerToken({ sub: 3, tipo: 'candidato' })).papel).toBe('aluno');
    expect(ehEmpresa(extrairUsuario(fazerToken({ sub: 3, tipo: 'recrutador' })).papel)).toBe(true);
  });

  it('rejeita token malformado ou sem perfil válido', () => {
    expect(extrairUsuario(fazerToken({ sub: 1, papel: 'hacker' }))).toBeNull();
    expect(extrairUsuario('lixo')).toBeNull();
    expect(decodificarToken('a.b.c')).toBeNull();
  });

  it('detecta token expirado', () => {
    const ontem = Math.floor(Date.now() / 1000) - 86400;
    expect(tokenExpirado(extrairUsuario(fazerToken({ sub: 1, papel: 'aluno', exp: ontem })))).toBe(true);
    expect(tokenExpirado(extrairUsuario(fazerToken({ sub: 1, papel: 'aluno' })))).toBe(false);
  });
});

describe('faixa salarial', () => {
  it('interpreta o texto do campo único', () => {
    expect(interpretarFaixa('R$ 3.000 – R$ 4.500')).toEqual({ min: 3000, max: 4500 });
    expect(interpretarFaixa('3000 a 4500')).toEqual({ min: 3000, max: 4500 });
    expect(interpretarFaixa('R$ 2.500,50')).toEqual({ min: 2500.5 });
  });
  it('recusa texto sem número, com 3 números ou máximo menor que o mínimo', () => {
    expect(interpretarFaixa('a combinar')).toBeNull();
    expect(interpretarFaixa('1000 2000 3000')).toBeNull();
    expect(interpretarFaixa('R$ 5.000 – R$ 3.000')).toBeNull();
  });
  it('formata de volta para o campo de edição', () => {
    expect(formatarFaixaCampo('3000', '4500')).toBe('R$ 3.000 – R$ 4.500');
    expect(formatarFaixaCampo(null, null)).toBe('');
  });
});

describe('validação de formulários', () => {
  it('e-mail e senha', () => {
    expect(emailValido('a@b.com')).toBe(true);
    expect(emailValido('a@b')).toBe(false);
    expect(validarSenha('curta1')).toMatch(/8 caracteres/);
    expect(validarSenha('somenteletras')).toMatch(/letras e números/);
    expect(validarSenha('Senha1234')).toBe('');
  });
  it('login e cadastro', () => {
    expect(Object.keys(validarLogin({ email: '', senha: '' }))).toEqual(['email', 'senha']);
    expect(validarCadastro({ nome: 'Ana', email: 'a@b.com', senha: 'Senha1234', confirmacao: 'Senha1234' })).toEqual({});
    expect(validarCadastro({ nome: 'Ana', email: 'a@b.com', senha: 'Senha1234', confirmacao: 'x' }).confirmacao).toBeDefined();
  });
  it('vaga: todos os campos são obrigatórios', () => {
    expect(Object.keys(validarVaga({}))).toHaveLength(10);
    const ok = {
      titulo: 'Dev Back-end',
      areaId: '1',
      nivelId: '2',
      descricao: 'Criar APIs',
      requisitos: 'NestJS\nPrisma',
      cidade: 'Curitiba, PR',
      modalidade: 'Remoto',
      tipoContrato: 'PJ',
      faixaSalarial: 'R$ 3.000 – R$ 4.500',
      prazoInscricao: '2099-12-31',
    };
    expect(validarVaga(ok)).toEqual({});
    expect(validarVaga({ ...ok, prazoInscricao: '2020-01-01' }).prazoInscricao).toMatch(/passado/);
  });
  it('separa requisitos por linha', () => {
    expect(linhasDeTexto(' A \n\n B\n')).toEqual(['A', 'B']);
  });
});

describe('formatação', () => {
  it('faixa salarial, tempo relativo e vaga nova', () => {
    expect(formatarSalario('3000', '5000')).toContain('3.000');
    expect(formatarSalario(null, null)).toBe('A combinar');
    const agora = new Date('2026-11-24T12:00:00Z').getTime();
    expect(tempoRelativo('2026-11-22T12:00:00Z', agora)).toBe('Publicada há 2 dias');
    expect(ehNova('2026-11-22T12:00:00Z', agora)).toBe(true);
    expect(ehNova('2026-10-01T12:00:00Z', agora)).toBe(false);
  });
});
