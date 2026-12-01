# Front-end — Carreiras (Nexora Tecnologia)

Site de vagas de **uma empresa só**: o candidato vê as vagas e se candidata; a empresa publica e gerencia as vagas e acompanha os candidatos.

**Tecnologias:** React 18 · Vite · React Router · **Tailwind CSS** · Vitest + Testing Library

## Perfis (só dois)
| Perfil | Telas |
|---|---|
| **Candidato** | Vagas (busca, filtros, ordenação, paginação) · Detalhes da vaga + **Candidatar-se** · Minhas Candidaturas |
| **Empresa** | Minhas Vagas (listar, filtrar, pausar, encerrar, excluir) · **Criar / editar vaga** · **Ver candidatos** (gestão de candidatura) |

A primeira tela tem só **Sou Candidato** e **Sou Empresa**; cada uma leva ao seu login. O candidato pode criar a própria conta (**Cadastre-se**). A conta da empresa é criada pelo administrador do sistema (seed do serviço de login).

## Como o front conversa com o sistema
Tudo passa pelo **API Gateway** (porta 7531):

| Tela | Rota no gateway | Serviço |
|---|---|---|
| Login, cadastro, refresh, sair | `/auth/...` | Login |
| Vagas, áreas, níveis, status, requisitos | `/vagas`, `/areas`, `/niveis`, `/status`, `/requisitos` | Vagas |
| Candidatar, minhas candidaturas, candidatos, situação | `/candidaturas` | Candidaturas (Felipe) |
| Nome dos candidatos (só empresa) | `/usuarios` | Login |

- **JWT com refresh token:** quando o token vence (401), o front renova sozinho com o refresh token e repete a chamada. Se não conseguir, volta para a tela inicial.
- O endereço do gateway é calculado pelo caminho base: `/gateway` no desenvolvimento e `/vagas/gateway` em produção (`--base=/vagas/`). Não precisa configurar nada.

## Como rodar (desenvolvimento)
Pré-requisito: o **gateway** e os serviços no ar (o front chama `http://localhost:7531` por um proxy do Vite, sem CORS).
```bash
npm install
npm run dev          # http://localhost:5173
```
Para apontar para outro gateway: `VITE_PROXY_TARGET=http://IP:7531` no `.env` (veja `.env.example`).

## Build e deploy
O Jenkins faz `npm run build -- --base=/vagas/` e depois `docker build` (o `Dockerfile` serve a pasta `dist` no nginx em `/vagas/`).
```bash
npm run build -- --base=/vagas/
docker build -t vagas-react-frontend .
```

## Testes
```bash
npm test      # 39 testes: validações, cliente da API (refresh de token) e o fluxo de cada tela
```

## Diferenças em relação ao wireframe (por causa do backend)
- **Nível** (Júnior, Pleno...): o backend de vagas exige esse campo, então ele aparece na seção "Local e contratação".
- **Faixa salarial** é um campo de texto (`R$ 3.000 – R$ 4.500`); o front converte para `salarioMin` e `salarioMax`.
- **Requisitos:** um por linha; cada linha vira um registro de requisito da vaga.

## O que o backend de vagas precisa para o "Prazo de inscrição"
O backend atual não tem esse campo (o front já envia `prazoInscricao`; sem o campo, ele é ignorado). Para guardar:
1. `prisma/schema.prisma`, no model `Vaga`:
   ```prisma
   prazoInscricao DateTime? @map("vaga_prazo_inscricao") @db.Date
   ```
2. DTO de criação da vaga:
   ```ts
   @IsOptional()
   @IsDateString()
   prazoInscricao?: string;
   ```
3. `npx prisma migrate dev --name prazo_inscricao`

Com isso, a vaga mostra "Inscrições até dd/mm/aaaa" e o botão de candidatura vira "Inscrições encerradas" depois da data.

## Estrutura
```
src/
  api/          cliente.js (fetch, token, refresh) e servicos.js (uma função por rota)
  auth/         login, sessão e renovação do token
  componentes/  estrutura (cabeçalho, menu lateral), ícones, avisos e peças reutilizáveis
  paginas/      Entrada, Login, Cadastro, DetalheVaga, candidato/, empresa/
  utils/        token, validação de formulários, faixa salarial, formatações
  testes/       testes automatizados
```
