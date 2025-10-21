// frontend/src/pages/PrescricaoPage.js
import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
// --- IMPORTAÇÕES DO MUI ---
import { Box, Button, TextField, Typography, Paper } from '@mui/material';
// --------------------------


function PrescricaoPage() {
  const { clienteId } = useParams(); // Pega o ID do cliente da URL
  const navigate = useNavigate();

  // Estado para os campos abertos
  const [formData, setFormData] = useState({
    dataTreino: '',
    aquecimento: '',
    voltaCalma: ''
  });

  // Estado separado para os campos estruturados da parte principal
  const [partePrincipalData, setPartePrincipalData] = useState({
    distancia: '',
    tempo: '',
    pace: '',
    trimp: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({ ...prevState, [name]: value }));
  };

  const handlePartePrincipalChange = (e) => {
    const { name, value } = e.target;
    setPartePrincipalData(prevState => ({ ...prevState, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');

      const dadosParaEnviar = {
        clienteId: parseInt(clienteId, 10),
        dataTreino: formData.dataTreino,
        aquecimento: formData.aquecimento,
        partePrincipal: partePrincipalData, // Envia o objeto diretamente
        voltaCalma: formData.voltaCalma
      };

      const response = await axios.post('http://localhost:3000/api/sessoes-treino', dadosParaEnviar, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      alert(response.data.message);
      // Volta para a página de detalhes do cliente após o sucesso
      navigate(`/prescritor/cliente/${clienteId}`);

    } catch (error) {
      console.error("Erro ao prescrever treino:", error);
      alert(error.response?.data?.message || "Houve um erro ao salvar o treino.");
    }
  };

  return (
    <Box sx={{ maxWidth: '700px', margin: 'auto', p: 2 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Prescrever Treino para Cliente ID: {clienteId}
      </Typography>
      
      <Button component={Link} to={`/prescritor/cliente/${clienteId}`} variant="outlined" size="small" sx={{ mb: 3 }}>
        ‹ Voltar para o perfil
      </Button>

      {/* Usando Box como formulário e Paper para agrupar seções */}
      <Box component="form" onSubmit={handleSubmit}>
        <TextField
          label="Data do Treino" type="date" name="dataTreino"
          value={formData.dataTreino} onChange={handleChange} required
          InputLabelProps={{ shrink: true }} // Garante que o label não sobreponha a data
          fullWidth sx={{ mb: 3 }} // mb: margin bottom
        />

        <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>1. Aquecimento (Alongamento e Pedagógicos)</Typography>
          <TextField
            name="aquecimento" value={formData.aquecimento} onChange={handleChange}
            multiline // Permite múltiplas linhas
            rows={4} // Define a altura inicial
            variant="outlined" fullWidth
            placeholder="Descreva os exercícios de aquecimento..."
          />
        </Paper>

        <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>2. Parte Principal</Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 2 }}>
            <TextField label="Distância" name="distancia" value={partePrincipalData.distancia} onChange={handlePartePrincipalChange} variant="outlined" />
            <TextField label="Tempo" name="tempo" value={partePrincipalData.tempo} onChange={handlePartePrincipalChange} variant="outlined" />
            <TextField label="Pace" name="pace" value={partePrincipalData.pace} onChange={handlePartePrincipalChange} variant="outlined" />
            <TextField label="TRIMP" name="trimp" value={partePrincipalData.trimp} onChange={handlePartePrincipalChange} variant="outlined" />
          </Box>
        </Paper>

        <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>3. Volta à Calma</Typography>
          <TextField
            name="voltaCalma" value={formData.voltaCalma} onChange={handleChange}
            multiline rows={4} variant="outlined" fullWidth
            placeholder="Descreva os exercícios de volta à calma..."
          />
        </Paper>

        <Button type="submit" variant="contained" size="large" fullWidth>
          Salvar e Enviar Treino
        </Button>
      </Box>
    </Box>
  );
}

export default PrescricaoPage;