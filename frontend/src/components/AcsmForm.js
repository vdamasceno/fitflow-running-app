// frontend/src/components/AcsmForm.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
    Box, Button, Typography, FormControl, FormLabel, RadioGroup, 
    FormControlLabel, Radio, Alert, CircularProgress 
} from '@mui/material';

// Definição das perguntas (mantém a mesma estrutura)
const questions = {
  sintomas: [
    { key: 'dorPeitoRepouso', text: 'Você já sentiu alguma dor no peito, ou na nuca, ou sentado assistindo TV?' },
    { key: 'dorPeitoEsforco', text: 'Você já sentiu alguma dor no peito ou na nuca realizando algum esforço físico?' },
    { key: 'tontura', text: 'Já sentiu alguma tontura ao mudar de posição (ex: ao se levantar)?' },
    { key: 'inchaçoTornozelo', text: 'Você tem observado algum inchaço nas pernas ou tornozelo?' },
    { key: 'batimentoCardiacoIrregular', text: 'Você sente ou sentiu mudanças no ritmo dos batimentos cardíacos em repouso (rápidos e/ou fortes)?' },
    { key: 'queimacaoPernas', text: 'Sensação de queimação nas pernas quando faz caminhadas rápidas?' },
  ],
  doencas: [
    { key: 'infarto', text: 'Você já teve algum Infarto agudo do miocárdio?' },
    { key: 'cirurgiaCardiaca', text: 'Você já fez alguma cirurgia cardíaca, cateterismo ou angioplastia?' },
    { key: 'marcapasso', text: 'Você faz uso de marcapasso ou tem distúrbios de ritmo cardíaco (Arritmia)?' },
    { key: 'doencaValvular', text: 'Você tem alguma doença cardíaca valvular?' },
    { key: 'insuficienciaCardiaca', text: 'Você tem insuficiência cardíaca?' },
    { key: 'transplanteCardiaco', text: 'Você já fez algum transplante cardíaco?' },
    { key: 'doencaCongenita', text: 'Você tem alguma doença cardíaca congênita?' },
    { key: 'diabetes', text: 'Você tem diabetes?' },
    { key: 'doencaRenal', text: 'Você tem alguma doença renal?' },
  ],
};

const initialState = Object.fromEntries(
    [...questions.sintomas, ...questions.doencas].map(q => [q.key, null]) // Inicia com null para estado não respondido
);


function AcsmForm() {
  const [formData, setFormData] = useState(initialState);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:3000/api/risco-acsm', {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        setFormData(prev => ({...prev, ...response.data})); // Mescla dados salvos com estado inicial
      } catch (err) {
        if (err.response && err.response.status !== 404) {
          setError('Erro ao carregar questionário ACSM.');
          console.error('Erro ao buscar questionário ACSM:', err);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleChange = (key, value) => {
    setFormData(prevState => ({ ...prevState, [key]: value === 'true' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); // Limpa erros antes de enviar
    // Verifica se todas as perguntas foram respondidas
    const allAnswered = Object.values(formData).every(value => value !== null);
    if (!allAnswered) {
        setError('Por favor, responda a todas as perguntas.');
        return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:3000/api/risco-acsm', formData, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      alert(response.data.message);
    } catch (err) {
      setError('Houve um erro ao salvar o questionário.');
      console.error('Erro ao salvar questionário ACSM:', err);
    }
  };

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
  }

  // Função para renderizar cada pergunta com RadioGroup do MUI
  const renderQuestion = (question) => (
    <FormControl component="fieldset" key={question.key} sx={{ mb: 2, display: 'block' }}>
      <FormLabel component="legend">{question.text}</FormLabel>
      <RadioGroup
        row
        name={question.key}
        value={formData[question.key] === null ? '' : String(formData[question.key])} // Controla o valor (precisa ser string)
        onChange={(e) => handleChange(e.target.name, e.target.value)}
      >
        <FormControlLabel value="true" control={<Radio />} label="Sim" />
        <FormControlLabel value="false" control={<Radio />} label="Não" />
      </RadioGroup>
    </FormControl>
  );

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      
      <Typography variant="h6" gutterBottom>Sinais e Sintomas</Typography>
      {questions.sintomas.map(renderQuestion)}
      
      <Typography variant="h6" gutterBottom sx={{ mt: 4 }}>Doenças Conhecidas</Typography>
      {questions.doencas.map(renderQuestion)}
      
      <Button type="submit" variant="contained" size="large" sx={{ mt: 3 }}>
        Salvar Questionário ACSM
      </Button>
    </Box>
  );
}

export default AcsmForm;