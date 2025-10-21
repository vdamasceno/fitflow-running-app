// frontend/src/pages/LoginPage.js
import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

// --- NOVAS IMPORTAÇÕES DO MUI ---
import { Button, TextField, Typography, Container, Box, Alert } from '@mui/material';
// --------------------------------

function LoginPage() {
  const [formData, setFormData] = useState({ email: '', senha: '' });
  const [error, setError] = useState(''); // Novo estado para controlar erros de forma mais elegante
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({ ...prevState, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); // Limpa erros anteriores
    try {
      const response = await axios.post('http://localhost:3000/api/login', formData);
      const { token, role } = response.data;
      
      localStorage.setItem('token', token);
      
      if (role === 'prescritor') {
        navigate('/dashboard');
      } else {
        navigate('/cliente/dashboard');
      }
    } catch (err) {
      // Define a mensagem de erro para ser exibida no Alert do MUI
      setError(err.response?.data?.message || "Houve um erro ao tentar fazer login.");
      console.error("Erro no login:", err);
    }
  };

  return (
    // Container centraliza o conteúdo horizontalmente
    <Container component="main" maxWidth="xs">
      {/* Box é um container genérico para layout e estilo */}
      <Box
        sx={{
          marginTop: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        {/* Typography é usado para todos os textos, com controle de estilo */}
        <Typography component="h1" variant="h5">
          Login
        </Typography>
        
        {/* Usamos o componente Box como nosso formulário */}
        <Box component="form" onSubmit={handleSubmit} noValidate sx={{ mt: 1 }}>
          {/* TextField substitui o <input> e já vem com label, estilo e validações */}
          <TextField
            margin="normal"
            required
            fullWidth
            id="email"
            label="Endereço de Email"
            name="email"
            autoComplete="email"
            autoFocus
            value={formData.email}
            onChange={handleChange}
          />
          <TextField
            margin="normal"
            required
            fullWidth
            name="senha"
            label="Senha"
            type="password"
            id="password"
            autoComplete="current-password"
            value={formData.senha}
            onChange={handleChange}
          />
          
          {/* Mostra um alerta de erro se o estado 'error' não estiver vazio */}
          {error && <Alert severity="error" sx={{ width: '100%', mt: 1 }}>{error}</Alert>}

          {/* Button substitui o <button> com muito mais opções de estilo */}
          <Button
            type="submit"
            fullWidth
            variant="contained" // Este é o estilo de botão principal (preenchido)
            sx={{ mt: 3, mb: 2 }} // 'sx' é como passamos estilos customizados
          >
            Entrar
          </Button>
        </Box>
      </Box>
    </Container>
  );
}

export default LoginPage;