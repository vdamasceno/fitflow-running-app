// frontend/src/pages/CadastroPage.js
import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

// --- IMPORTAÇÕES DO MUI ---
import { 
    Button, TextField, Typography, Container, Box, 
    Select, MenuItem, InputLabel, FormControl 
} from '@mui/material';
// --------------------------

function CadastroPage() {
  const [formData, setFormData] = useState({
    nome: '', email: '', whatsapp: '', experiencia: 'iniciante',
    senha: '', dataNascimento: '', sexo: ''
  });
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({ ...prevState, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:3000/api/usuarios/registrar', formData);
      alert('Cadastro realizado com sucesso! Por favor, faça o login.');
      navigate('/login'); // Redireciona para o login após o sucesso
    } catch (error) {
      console.error("Erro ao cadastrar usuário:", error);
      alert(error.response?.data?.message || "Houve um erro ao tentar cadastrar.");
    }
  };

  return (
    <Container component="main" maxWidth="xs">
      <Box sx={{ marginTop: 8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Typography component="h1" variant="h5">
          Cadastro de Usuário
        </Typography>
        
        <Box component="form" onSubmit={handleSubmit} noValidate sx={{ mt: 3 }}>
          <TextField
            margin="normal" required fullWidth id="nome"
            label="Nome Completo" name="nome" value={formData.nome}
            onChange={handleChange} autoFocus
          />
          <TextField
            margin="normal" required fullWidth id="email"
            label="Endereço de Email" name="email" value={formData.email}
            onChange={handleChange}
          />
          <TextField
            margin="normal" required fullWidth id="whatsapp"
            label="WhatsApp" name="whatsapp" value={formData.whatsapp}
            onChange={handleChange}
          />
          {/* Para o campo de data, usamos InputLabelProps para o label não sobrepor o placeholder */}
          <TextField
            margin="normal" fullWidth id="dataNascimento"
            label="Data de Nascimento" name="dataNascimento" type="date"
            value={formData.dataNascimento} onChange={handleChange}
            InputLabelProps={{ shrink: true }}
          />
          {/* O FormControl é necessário para agrupar o Label e o Select */}
          <FormControl fullWidth margin="normal">
            <InputLabel id="sexo-label">Sexo</InputLabel>
            <Select
              labelId="sexo-label" id="sexo" name="sexo"
              value={formData.sexo} label="Sexo" onChange={handleChange}
            >
              <MenuItem value="masculino">Masculino</MenuItem>
              <MenuItem value="feminino">Feminino</MenuItem>
            </Select>
          </FormControl>
          <FormControl fullWidth margin="normal">
            <InputLabel id="experiencia-label">Nível de Experiência</InputLabel>
            <Select
              labelId="experiencia-label" id="experiencia" name="experiencia"
              value={formData.experiencia} label="Nível de Experiência" onChange={handleChange}
            >
              <MenuItem value="iniciante">Iniciante</MenuItem>
              <MenuItem value="intermediario">Intermediário</MenuItem>
              <MenuItem value="avancado">Avançado</MenuItem>
              <MenuItem value="atleta">Atleta</MenuItem>
            </Select>
          </FormControl>
          <TextField
            margin="normal" required fullWidth name="senha"
            label="Senha" type="password" id="password"
            value={formData.senha} onChange={handleChange}
          />
          <Button
            type="submit" fullWidth variant="contained"
            sx={{ mt: 3, mb: 2 }}
          >
            Cadastrar
          </Button>
        </Box>
      </Box>
    </Container>
  );
}

export default CadastroPage;