import { Navigate, Route, Routes } from 'react-router-dom';
import Estrutura from './componentes/Estrutura';
import DetalheVaga from './paginas/DetalheVaga';
import Cadastro from './paginas/Cadastro';
import Entrada from './paginas/Entrada';
import Login from './paginas/Login';
import ListaVagas from './paginas/candidato/ListaVagas';
import MinhasCandidaturas from './paginas/candidato/MinhasCandidaturas';
import Candidatos from './paginas/empresa/Candidatos';
import MinhasVagas from './paginas/empresa/MinhasVagas';
import NovaVaga from './paginas/empresa/NovaVaga';

export default function App() {
  return (
    <Routes>
      {/* Entrada: só duas opções, candidato ou empresa */}
      <Route path="/" element={<Entrada />} />
      <Route path="/entrar/:perfil" element={<Login />} />
      <Route path="/cadastro" element={<Cadastro />} />

      {/* Candidato */}
      <Route element={<Estrutura perfil="candidato" />}>
        <Route path="/vagas" element={<ListaVagas />} />
        <Route path="/vagas/:id" element={<DetalheVaga />} />
        <Route path="/candidaturas" element={<MinhasCandidaturas />} />
      </Route>

      {/* Empresa */}
      <Route element={<Estrutura perfil="empresa" />}>
        <Route path="/empresa/vagas" element={<MinhasVagas />} />
        <Route path="/empresa/vagas/nova" element={<NovaVaga />} />
        <Route path="/empresa/vagas/:id" element={<DetalheVaga />} />
        <Route path="/empresa/vagas/:id/editar" element={<NovaVaga />} />
        <Route path="/empresa/vagas/:id/candidatos" element={<Candidatos />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
