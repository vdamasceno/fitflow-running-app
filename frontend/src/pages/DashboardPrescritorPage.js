// frontend/src/pages/DashboardPrescritorPage.js
import React, { useState, useEffect } from 'react'; // <-- A LINHA CORRIGIDA
import axios from 'axios';

// --- IMPORTAÇÕES DO MUI ---
import { Box, Typography, Grid, Card, CardContent, CircularProgress } from '@mui/material';
// --------------------------

import UserList from '../UserList'; // Importa a lista de usuários que já temos

// Componente de Card reutilizável para exibir as estatísticas
function StatCard({ title, value }) {
    return (
        <Grid item xs={12} sm={6}>
            <Card>
                <CardContent sx={{ textAlign: 'center' }}>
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
}

function DashboardPrescritorPage() {
    const [estatisticas, setEstatisticas] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchEstatisticas = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await axios.get('http://localhost:3000/api/prescritor/estatisticas', {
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
        return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
    }

    if (error) {
        return <Typography color="error" align="center">{error}</Typography>;
    }

    return (
        <Box>
            <Typography variant="h4" component="h1" gutterBottom>
                Painel do Prescritor
            </Typography>

            {/* Seção de Cards de Estatísticas */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                <StatCard title="Total de Clientes" value={estatisticas?.totalClientes ?? 0} />
                <StatCard title="Total de Treinos Prescritos" value={estatisticas?.totalSessoes ?? 0} />
            </Grid>

            {/* A Lista de Usuários que já tínhamos, agora posicionada abaixo dos cards */}
            <UserList />
        </Box>
    );
}

export default DashboardPrescritorPage;