// frontend/src/components/AtividadeFisicaForm.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    Box, Button, TextField, Typography, CircularProgress, Alert
} from '@mui/material';

const CLASSIFICACAO_TEXTO = {
  1: 'Sedentário(a)', 2: 'Pouco Ativo(a)', 3: 'Ativo(a)',
  4: 'Muito Ativo(a)', 5: 'Extremamente Ativo(a)'
};

const initialState = {
  horasSentado: 0, diasAtivModerada: 0, horasAtivModerada: 0,
  minutosAtivModerada: 0, diasAtivVigorosa: 0, horasAtivVigorosa: 0,
  minutosAtivVigorosa: 0,
};

function AtividadeFisicaForm() {
  const [formData, setFormData] = useState(initialState);
  const [calculatedData, setCalculatedData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(''); // Estado para erros

  useEffect(() => {
    const fetchData = async () => {
      setError(''); // Limpa erros ao carregar
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:3000/api/nivel-atividade', {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        const dados = response.data;
        setFormData({
          horasSentado: dados.horasSentado ?? 0,
          diasAtivModerada: dados.diasAtivModerada ?? 0,
          horasAtivModerada: dados.horasAtivModerada ?? 0,
          minutosAtivModerada: dados.minutosAtivModerada ?? 0,
          diasAtivVigorosa: dados.diasAtivVigorosa ?? 0,
          horasAtivVigorosa: dados.horasAtivVigorosa ?? 0,
          minutosAtivVigorosa: dados.minutosAtivVigorosa ?? 0,
        });
        setCalculatedData({
            totalGeralAtividade: dados.totalGeralAtividade,
            classificacaoAtividade: dados.classificacaoAtividade
        });
      } catch (err) {
        if (err.response && err.response.status !== 404) {
          setError('Erro ao carregar dados de atividade.');
          console.error('Erro ao buscar dados de atividade:', err);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    // Garante que o valor seja numérico ou string vazia, trata NaN
    const numValue = parseInt(value, 10);
    setFormData(prevState => ({ ...prevState, [name]: isNaN(numValue) ? '' : numValue }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); // Limpa erros antes de enviar
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:3000/api/nivel-atividade', formData, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const dadosCalculados = response.data.dados;
      setCalculatedData({
        totalGeralAtividade: dadosCalculados.totalGeralAtividade,
        classificacaoAtividade: dadosCalculados.classificacaoAtividade
      });
      alert(response.data.message);
    } catch (err) {
      setError('Houve um erro ao salvar os dados.');
      console.error('Erro ao salvar dados de atividade:', err);
    }
  };

  if (loading) {
     return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
  }

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <TextField
          label="Horas sentado por dia" type="number" name="horasSentado"
          value={formData.horasSentado} onChange={handleChange} variant="outlined" fullWidth
      />
      
      <Typography variant="h6" sx={{ mt: 2 }}>Atividade Moderada (caminhada rápida, etc.)</Typography>
      <Box sx={{ display: 'flex', gap: 2 }}> {/* Usando Box para alinhar lado a lado */}
          <TextField label="Dias/semana" type="number" name="diasAtivModerada" value={formData.diasAtivModerada} onChange={handleChange} variant="outlined" />
          <TextField label="Horas/dia" type="number" name="horasAtivModerada" value={formData.horasAtivModerada} onChange={handleChange} variant="outlined" />
          <TextField label="Minutos/dia" type="number" name="minutosAtivModerada" value={formData.minutosAtivModerada} onChange={handleChange} variant="outlined" />
      </Box>

      <Typography variant="h6" sx={{ mt: 2 }}>Atividade Vigorosa (corrida, etc.)</Typography>
      <Box sx={{ display: 'flex', gap: 2 }}>
          <TextField label="Dias/semana" type="number" name="diasAtivVigorosa" value={formData.diasAtivVigorosa} onChange={handleChange} variant="outlined" />
          <TextField label="Horas/dia" type="number" name="horasAtivVigorosa" value={formData.horasAtivVigorosa} onChange={handleChange} variant="outlined" />
          <TextField label="Minutos/dia" type="number" name="minutosAtivVigorosa" value={formData.minutosAtivVigorosa} onChange={handleChange} variant="outlined" />
      </Box>
      
      <Button type="submit" variant="contained" size="large" sx={{ mt: 3 }}>
        Salvar e Calcular Nível de Atividade
      </Button>

      {/* Exibição dos resultados calculados */}
      {calculatedData && (
        <Box sx={{mt: 3, p: 2, border: '1px solid', borderColor: 'success.main', borderRadius: 1}}>
            <Typography variant="h6">Resultado da Avaliação:</Typography>
            <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                {CLASSIFICACAO_TEXTO[calculatedData.classificacaoAtividade] || 'N/A'}
            </Typography>
            <Typography variant="caption" color="text.secondary">
                (Pontuação Total: {calculatedData.totalGeralAtividade ? calculatedData.totalGeralAtividade.toFixed(2) : 'N/A'})
            </Typography>
        </Box>
      )}
    </Box>
  );
}

export default AtividadeFisicaForm;