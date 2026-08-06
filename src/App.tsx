import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { FinanceProvider } from './state/FinanceContext';
import Stepper from './components/Stepper';
import Identificacao from './pages/Identificacao';
import RendaPage from './pages/Renda';
import DespesasPage from './pages/Despesas';
import DividasPage from './pages/Dividas';
import PatrimonioPage from './pages/Patrimonio';
import MetasPage from './pages/Metas';
import DiagnosticoPage from './pages/Diagnostico';
import RelatorioPage from './pages/Relatorio';

function App() {
  return (
    <FinanceProvider>
      <HashRouter>
        <div className="flex flex-col md:flex-row min-h-screen">
          <Stepper />
          <main className="flex-1 md:h-screen md:overflow-y-auto">
            <Routes>
              <Route path="/" element={<Navigate to="/identificacao" replace />} />
              <Route path="/identificacao" element={<Identificacao />} />
              <Route path="/renda" element={<RendaPage />} />
              <Route path="/despesas" element={<DespesasPage />} />
              <Route path="/dividas" element={<DividasPage />} />
              <Route path="/patrimonio" element={<PatrimonioPage />} />
              <Route path="/metas" element={<MetasPage />} />
              <Route path="/diagnostico" element={<DiagnosticoPage />} />
              <Route path="/relatorio" element={<RelatorioPage />} />
              <Route path="*" element={<Navigate to="/identificacao" replace />} />
            </Routes>
          </main>
        </div>
      </HashRouter>
    </FinanceProvider>
  );
}

export default App;
