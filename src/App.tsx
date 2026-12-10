import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';

// Placeholder temporário da Home — a versão real (hero + carrossel + jogo do dia)
// será implementada na Fase 2 do plano.
const HomePlaceholder = () => (
  <section className="text-center py-24">
    <h1 className="text-4xl font-bold text-white mb-4">Games-Hub</h1>
    <p className="text-gray-400">
      Notícias, detonados, fórum, quiz e batalhas — em breve.
    </p>
  </section>
);

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black">
      <Navbar />
      <main className="container mx-auto px-4 pt-20">
        <Routes>
          <Route path="/" element={<HomePlaceholder />} />
          <Route path="*" element={<HomePlaceholder />} />
        </Routes>
      </main>

      <footer className="mt-20 py-8 border-t border-gray-800">
        <div className="container mx-auto px-4 text-center text-gray-500">
          <p>© 2026 Games-Hub. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
