// frontend/src/App.js
import React from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate } from 'react-router-dom';

// --- IMPORTAÇÕES DO MUI PARA O TEMA E COMPONENTES ---
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Button, AppBar, Toolbar, Typography, Box } from '@mui/material';
//import PagamentoSucessoPage from './pages/PagamentoSucessoPage';
//import PagamentoCanceladoPage from './pages/PagamentoCanceladoPage';
// ---------------------------------------------------

// Importação das nossas páginas
import CadastroPage from './pages/CadastroPage';
import DashboardPrescritorPage from './pages/DashboardPrescritorPage';
import LoginPage from './pages/LoginPage';
import ClienteDashboardPage from './pages/ClienteDashboardPage';
import PlanilhaPage from './pages/PlanilhaPage';
import PrescricaoPage from './pages/PrescricaoPage';
import ClienteDetalhesPage from './pages/ClienteDetalhesPage';
import GerencialDashboardPage from './pages/GerencialDashboardPage';
import HistoricoPage from './pages/HistoricoPage';
import AntropometriaPage from './pages/AntropometriaPage';
import AcsmPage from './pages/AcsmPage';
import AtividadeFisicaPage from './pages/AtividadeFisicaPage';
// --- 1. IMPORTAR AS PÁGINAS QUE FALTAVAM ---
import Vo2MaxEstimativaPage from './pages/Vo2MaxEstimativaPage';
import TestesDePistaPage from './pages/TestesDePistaPage';
import AnamnesePage from './pages/AnamnesePage'; // <-- Importar
// -------------------------------------------
import ProtectedRoute from './components/ProtectedRoute';
import './App.css'; 

// Criação do tema claro
const lightTheme = createTheme({
  palette: {
    mode: 'light',
  },
});

// Componente para o botão de Logout
function LogoutButton() {
    const navigate = useNavigate();
    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };
    return <Button color="inherit" onClick={handleLogout}>Sair</Button>;
}

function App() {
  return (
    <ThemeProvider theme={lightTheme}>
      <CssBaseline />
      <BrowserRouter>
        <div className="App">
          <AppBar position="static">
            <Toolbar>
              <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
                FitFlow Running
              </Typography>
              <Button color="inherit" component={Link} to="/login">Login</Button>
              <Button color="inherit" component={Link} to="/cadastro">Cadastrar</Button>
              <Button color="inherit" component={Link} to="/dashboard">Painel do Prescritor</Button>
              <Button color="inherit" component={Link} to="/cliente/dashboard">Área do Cliente</Button>
              <Button color="inherit" component={Link} to="/planilha">Minha Planilha</Button>
              <Button color="inherit" component={Link} to="/historico">Histórico</Button>
              <Button color="inherit" component={Link} to="/gerencial">Dashboard Gerencial</Button>
              <LogoutButton />
            </Toolbar>
          </AppBar>
          
          <Box component="main" sx={{ p: 3 }}>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/cadastro" element={<CadastroPage />} />
              <Route path="/dashboard" element={<ProtectedRoute element={<DashboardPrescritorPage />} />} />
              <Route path="/cliente/dashboard" element={<ProtectedRoute element={<ClienteDashboardPage />} />} />
              <Route path="/planilha" element={<ProtectedRoute element={<PlanilhaPage />} />} />
              <Route path="/historico" element={<ProtectedRoute element={<HistoricoPage />} />} />
              <Route path="/gerencial" element={<ProtectedRoute element={<GerencialDashboardPage />} />} />

              {/* Sub-páginas da Área do Cliente */}
              <Route path="/cliente/antropometria" element={<ProtectedRoute element={<AntropometriaPage />} />} />
              <Route path="/cliente/risco-acsm" element={<ProtectedRoute element={<AcsmPage />} />} />
              <Route path="/cliente/nivel-atividade" element={<ProtectedRoute element={<AtividadeFisicaPage />} />} />


              {/* --- 2. AQUI ESTÃO AS ROTAS QUE FALTAVAM --- */}
              <Route path="/cliente/vo2max" element={<ProtectedRoute element={<Vo2MaxEstimativaPage />} />} />
              <Route path="/cliente/testes-pista" element={<ProtectedRoute element={<TestesDePistaPage />} />} />
              <Route path="/cliente/anamnese" element={<ProtectedRoute element={<AnamnesePage />} />} />
              {/* ------------------------------------------- */}

              {/* Rotas de Ação do Prescritor */}
              <Route path="/prescricao/:clienteId" element={<ProtectedRoute element={<PrescricaoPage />} />} />
              <Route path="/prescritor/cliente/:id" element={<ProtectedRoute element={<ClienteDetalhesPage />} />} />
              
              {/* Rota Principal */}
              <Route path="/" element={<Typography variant="h4" component="h2">Bem-vindo ao FitFlow Running! Selecione uma opção no menu.</Typography>} />
            </Routes>
          </Box>
        </div>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;