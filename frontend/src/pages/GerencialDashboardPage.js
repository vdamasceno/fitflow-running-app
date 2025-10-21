// frontend/src/pages/GerencialDashboardPage.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';

// --- IMPORTAÇÕES DO MUI PARA OS CARDS E LAYOUT ---
import { Box, Card, CardContent, Typography, Grid, CircularProgress } from '@mui/material';
// ------------------------------------------------

function GerencialDashboardPage() {
  const [estatisticas, setEstatisticas] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchEstatisticas = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:3000/api/gerencial/estatisticas', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        setEstatisticas(response.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Erro ao carregar estatísticas.');
        console.error("Erro ao buscar estatísticas:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchEstatisticas();
  }, []);

  if (loading) {
    // Usando um componente de carregamento do MUI
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
  }

  if (error) {
    return <Typography color="error" align="center">{error}</Typography>;
  }

  // Componente de Card reutilizável
  const StatCard = ({ title, value }) => (
    <Grid item xs={12} sm={6} md={4}> {/* O Grid controla o layout responsivo */}
      <Card sx={{ textAlign: 'center' }}>
        <CardContent>
          <Typography color="text.secondary" gutterBottom>
            {title}
          </Typography>
          <Typography variant="h4" component="div">
            {value}
          </Typography>
        </CardContent>
      </Card>
    </Grid>
  );

  return (
    <Box>
      <Typography variant="h4" gutterBottom component="h1">
        Dashboard Gerencial
      </Typography>
      <Grid container spacing={3}>
        <StatCard title="Total de Usuários" value={estatisticas?.totalUsuarios || 0} />
        <StatCard title="Total de Clientes" value={estatisticas?.usuariosPorRole?.cliente || 0} />
        <StatCard title="Total de Prescritores" value={estatisticas?.usuariosPorRole?.prescritor || 0} />
        <StatCard title="Total de Treinos Prescritos" value={estatisticas?.totalSessoes || 0} />
      </Grid>
    </Box>
  );
}

export default GerencialDashboardPage;