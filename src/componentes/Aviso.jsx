import { createContext, useCallback, useContext, useState } from 'react';

const AvisoContext = createContext(() => {});

// Mensagens rápidas no canto da tela (sucesso / erro)
export function AvisoProvider({ children }) {
  const [avisos, setAvisos] = useState([]);

  const mostrar = useCallback((texto, tipo = 'ok') => {
    const id = Math.random().toString(36).slice(2);
    setAvisos((atuais) => [...atuais, { id, texto, tipo }]);
    setTimeout(() => setAvisos((atuais) => atuais.filter((a) => a.id !== id)), 4500);
  }, []);

  return (
    <AvisoContext.Provider value={mostrar}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2" role="status" aria-live="polite">
        {avisos.map((a) => (
          <div
            key={a.id}
            className={`max-w-sm rounded-xl px-4 py-3 text-sm text-white shadow-lg ${
              a.tipo === 'erro' ? 'bg-red-600' : 'bg-emerald-700'
            }`}
          >
            {a.texto}
          </div>
        ))}
      </div>
    </AvisoContext.Provider>
  );
}

export const useAviso = () => useContext(AvisoContext);
