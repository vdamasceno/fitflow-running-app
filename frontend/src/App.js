// frontend/src/App.js
import React from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate } from 'react-router-dom';
import CadastroPage from './pages/CadastroPage';
import DashboardPrescritorPage from './pages/DashboardPrescritorPage';
import LoginPage from './pages/LoginPage';
import ClienteDashboardPage from './pages/ClienteDashboardPage'; // <-- IMPORTAR NOVA PÁGINA
import ProtectedRoute from './components/ProtectedRoute'; // <-- 1. IMPORTAR O PORTEIRO
import './App.css';

// Componente para o botão de Logout
function LogoutButton() {
    const navigate = useNavigate();
    const handleLogout = () => {
        localStorage.removeItem('token'); // Remove o token
        navigate('/login'); // Redireciona para o login
    };
    return <button onClick={handleLogout} style={{margin: '10px'}}>Sair</button>;
}


function App() {
  return (
    <BrowserRouter>
      <div className="App">
        <header className="App-header">
          <nav style={{ padding: '20px', borderBottom: '1px solid white', marginBottom: '20px' }}>
            <Link to="/login" style={{ margin: '10px' }}>Login</Link>
            <Link to="/cadastro" style={{ margin: '10px' }}>Cadastrar</Link>
            <Link to="/dashboard" style={{ margin: '10px' }}>Painel do Prescritor</Link>
            <Link to="/cliente/dashboard" style={{ margin: '10px' }}>Área do Cliente</Link> {/* <-- NOVO LINK */}
            <LogoutButton />
          </nav>

          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/cadastro" element={<CadastroPage />} />
            
            <Route 
              path="/dashboard" 
              element={<ProtectedRoute element={<DashboardPrescritorPage />} />} 
            />
            
            {/* --- NOVA ROTA PROTEGIDA PARA O CLIENTE --- */}
            <Route 
              path="/cliente/dashboard" 
              element={<ProtectedRoute element={<ClienteDashboardPage />} />} 
            />
            {/* ------------------------------------------- */}

            <Route path="/" element={<h2>Bem-vindo ao FitFlow! Selecione uma opção acima.</h2>} />
          </Routes>
        </header>
      </div>
    </BrowserRouter>
  );
}

export default App;