import { beforeEach, describe, expect, it, vi } from 'vitest';
import { aoReceber401, definirRenovador, definirToken, requisicao } from '../api/cliente';
import { instalarApi } from './ajudas';

describe('cliente da API (gateway)', () => {
  beforeEach(() => {
    definirToken(null);
    definirRenovador(null);
    aoReceber401(() => {});
  });

  it('envia o token e os filtros preenchidos (ignora vazios)', async () => {
    const chamadas = instalarApi({ 'GET /gateway/vagas': [] });
    definirToken('meu-token');
    await requisicao('/vagas', { params: { q: 'dev', areaId: '', cidade: undefined } });
    expect(chamadas[0].busca).toBe('?q=dev');
    expect(chamadas[0].cabecalhos.Authorization).toBe('Bearer meu-token');
  });

  it('junta mensagens de validação do backend', async () => {
    globalThis.fetch = vi.fn(
      async () => new Response(JSON.stringify({ message: ['titulo vazio', 'areaId inválido'] }), { status: 400 }),
    );
    await expect(requisicao('/vagas', { metodo: 'POST', corpo: {} })).rejects.toThrow('titulo vazio; areaId inválido');
  });

  it('401: renova o token e repete a chamada uma vez', async () => {
    let tentativas = 0;
    const chamadas = instalarApi({
      'GET /gateway/vagas': (c) => (++tentativas === 1 ? { __status: 401, corpo: { message: 'expirou' } } : [{ id: 1 }]),
    });
    definirToken('velho');
    definirRenovador(async () => {
      definirToken('novo');
      return 'novo';
    });
    const dados = await requisicao('/vagas');
    expect(dados).toEqual([{ id: 1 }]);
    expect(chamadas[0].cabecalhos.Authorization).toBe('Bearer velho');
    expect(chamadas[1].cabecalhos.Authorization).toBe('Bearer novo');
  });

  it('várias chamadas com 401 ao mesmo tempo renovam UMA vez só', async () => {
    const renovador = vi.fn(async () => {
      definirToken('novo');
      return 'novo';
    });
    instalarApi({
      'GET /gateway/vagas': (c) => (c.cabecalhos.Authorization === 'Bearer novo' ? [] : { __status: 401, corpo: {} }),
    });
    definirToken('velho');
    definirRenovador(renovador);
    await Promise.all([requisicao('/vagas'), requisicao('/vagas'), requisicao('/vagas')]);
    expect(renovador).toHaveBeenCalledTimes(1);
  });

  it('401 sem conseguir renovar: avisa para sair', async () => {
    const aviso = vi.fn();
    aoReceber401(aviso);
    definirRenovador(async () => null);
    instalarApi({ 'GET /gateway/vagas': { __status: 401, corpo: { message: 'Token inválido' } } });
    await expect(requisicao('/vagas')).rejects.toThrow('Token inválido');
    expect(aviso).toHaveBeenCalled();
  });

  it('login (semToken) com senha errada não tenta renovar nada', async () => {
    const renovador = vi.fn();
    definirRenovador(renovador);
    instalarApi({ 'POST /gateway/auth/login': { __status: 401, corpo: { message: 'E-mail ou senha inválidos' } } });
    await expect(requisicao('/auth/login', { metodo: 'POST', corpo: {}, semToken: true })).rejects.toThrow(
      'E-mail ou senha inválidos',
    );
    expect(renovador).not.toHaveBeenCalled();
  });

  it('explica quando o gateway está fora do ar', async () => {
    globalThis.fetch = vi.fn(async () => {
      throw new TypeError('Failed to fetch');
    });
    await expect(requisicao('/vagas')).rejects.toThrow(/conectar ao servidor/);
  });
});
