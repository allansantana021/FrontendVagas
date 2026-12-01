// Configurações do front (variáveis VITE_* do arquivo .env)

// BASE_URL: "/" no desenvolvimento e "/vagas/" na produção (build com --base=/vagas/)
const BASE = import.meta.env.BASE_URL ?? '/';

// Tudo passa pelo API Gateway. Sem VITE_API_URL, o endereço é calculado pelo caminho base.
export const API_URL = (import.meta.env.VITE_API_URL ?? `${BASE}gateway`).replace(/\/$/, '');
export const BASE_ROTAS = BASE.replace(/\/$/, '') || undefined;

export const NOME_EMPRESA = import.meta.env.VITE_NOME_EMPRESA ?? 'Nexora Tecnologia';
export const EMPRESA_ID = Number(import.meta.env.VITE_EMPRESA_ID ?? 1);

export const MODALIDADES = ['Remoto', 'Híbrido', 'Presencial'];
export const TIPOS_CONTRATO = ['CLT', 'PJ', 'Estágio'];
export const POR_PAGINA = 5;
