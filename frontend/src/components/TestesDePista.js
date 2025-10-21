// frontend/src/components/TestesDePista.js
import React, { useState } from 'react';
import axios from 'axios';
import { Box, Button, TextField, Typography, Tabs, Tab } from '@mui/material';

function TabPanel(props) {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

function TestesDePista() {
  const [tabIndex, setTabIndex] = useState(0);
  const [valor, setValor] = useState('');
  const [resultado, setResultado] = useState(null);
  const [loading, setLoading] = useState(false);

  const testes = [
    { nome: 'cooper', label: 'Teste de Cooper (12 min)', instrucao: 'Corra a maior distância possível em 12 minutos.', unidade: 'Metros' },
    { nome: '2400m', label: 'Teste de 2400m', instrucao: 'Corra 2400 metros no menor tempo possível.', unidade: 'Minutos e Segundos (ex: 12:30)' },
    { nome: '3200m', label: 'Teste de 3200m', instrucao: 'Corra 3200 metros no menor tempo possível.', unidade: 'Minutos e Segundos (ex: 16:45)' }
  ];

  const handleTabChange = (event, newValue) => {
    setTabIndex(newValue);
    setValor('');
    setResultado(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setResultado(null);
    const testeAtual = testes[tabIndex];

    let valorParaEnviar = valor;
    if (testeAtual.nome === '2400m' || testeAtual.nome === '3200m') {
      const partes = valor.split(':');
      if (partes.length === 2) {
        const minutos = parseInt(partes[0], 10);
        const segundos = parseInt(partes[1], 10);
        valorParaEnviar = (minutos * 60) + segundos;
      } else {
        alert("Formato de tempo inválido. Use MM:SS.");
        setLoading(false);
        return;
      }
    }

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:3000/api/avaliacoes/teste-de-pista',
        { tipo: testeAtual.nome, valor: valorParaEnviar },
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      setResultado(response.data.avaliacao);
    } catch (error) {
      console.error("Erro ao salvar resultado do teste:", error);
      alert(error.response?.data?.message || 'Não foi possível salvar o resultado.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={tabIndex} onChange={handleTabChange} aria-label="abas de testes de pista">
          {testes.map(teste => <Tab label={teste.label} key={teste.nome} />)}
        </Tabs>
      </Box>
      
      {testes.map((teste, index) => (
        <TabPanel value={tabIndex} index={index} key={teste.nome}>
          <Typography variant="body1">{teste.instrucao}</Typography>
          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
            <TextField
              label={`Resultado (${teste.unidade})`}
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              variant="outlined"
              required
              fullWidth
            />
            <Button type="submit" variant="contained" sx={{ mt: 2 }} disabled={loading}>
              {loading ? 'Calculando...' : 'Salvar e Calcular VO2máx'}
            </Button>
          </Box>
          {resultado && tabIndex === index && (
            <Box sx={{ mt: 3, p: 2, border: '1px solid', borderColor: 'success.main', borderRadius: 1 }}>
              <Typography variant="h6">Resultado:</Typography>
              <Typography variant="body1">
                <strong>VO2máx Calculado:</strong> {resultado.vo2max.toFixed(2)} ml/kg/min
              </Typography>
            </Box>
          )}
        </TabPanel>
      ))}
    </Box>
  );
}

export default TestesDePista;