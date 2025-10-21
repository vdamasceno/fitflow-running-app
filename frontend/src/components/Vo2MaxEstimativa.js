// frontend/src/components/Vo2MaxEstimativa.js
import React, { useState } from 'react';
import axios from 'axios';
import { Box, Button, Typography, CircularProgress, Alert } from '@mui/material';

function Vo2MaxEstimativa() {
  const [resultado, setResultado] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCalculate = async () => {
    setIsLoading(true);
    setError('');
    setResultado(null);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:3000/api/avaliacoes/estimar-vo2max', 
        {}, 
        {
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );
      setResultado(response.data.avaliacao);
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Ocorreu um erro desconhecido.';
      setError(errorMessage);
      console.error("Erro ao estimar VO2máx:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box>
      <Typography variant="body1" sx={{ fontStyle: 'italic', mb: 2 }}>
        Clique no botão abaixo para calcular seu VO2máx estimado com base nos dados fornecidos nos formulários anteriores.
      </Typography>
      
      <Button 
        variant="contained" 
        onClick={handleCalculate} 
        disabled={isLoading}
      >
        {isLoading ? <CircularProgress size={24} /> : 'Calcular meu VO2máx Estimado'}
      </Button>

      <Box sx={{ mt: 3 }}>
        {error && (
          <Alert severity="error">{error}</Alert>
        )}
        {resultado && (
          <Box sx={{ p: 2, border: '1px solid', borderColor: 'success.main', borderRadius: 1 }}>
            <Typography variant="h6">Resultado da Estimativa:</Typography>
            <Typography variant="h5" component="p" sx={{ fontWeight: 'bold' }}>
              {resultado.vo2max.toFixed(2)} ml/kg/min
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Avaliação realizada em: {new Date(resultado.dataAvaliacao).toLocaleDateString('pt-BR')}
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
}

export default Vo2MaxEstimativa;