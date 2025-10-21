// frontend/src/pages/ClienteDashboardPage.js
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Box, Typography, Grid, Card, CardActionArea, CardContent, CircularProgress } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';

// --- COMPONENTE StatusCard REFINADO ---
// Usando Typography com 'subtitle1' para um visual mais limpo e padronizado
function StatusCard({ title, link, completed }) {
    return (
        <Grid item xs={12} sm={6} md={4}>
            <Card sx={{ borderLeft: 5, borderColor: completed ? 'success.main' : 'warning.main' }}>
                <CardActionArea component={Link} to={link}>
                    <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Typography variant="subtitle1" component="div" sx={{ fontWeight: 500 }}>
                            {title}
                        </Typography>
                        {completed ? 
                            <CheckCircleIcon color="success" /> : 
                            <RadioButtonUncheckedIcon color="warning" />
                        }
                    </CardContent>
                </CardActionArea>
            </Card>
        </Grid>
    );
}
// ------------------------------------

function ClienteDashboardPage() {
    const [status, setStatus] = useState(null);
    const [loading, setLoading] = useState(true);

    // --- LÓGICA DE ATUALIZAÇÃO AUTOMÁTICA ---
    useEffect(() => {
        // Função que busca os dados
        const fetchStatus = async () => {
            console.log("Buscando status..."); // Log para vermos quando a função roda
            try {
                const token = localStorage.getItem('token');
                const response = await axios.get('http://localhost:3000/api/cliente/dashboard-status', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                setStatus(response.data);
            } catch (error) {
                console.error("Erro ao buscar status do dashboard:", error);
            } finally {
                setLoading(false);
            }
        };

        // Roda a função imediatamente ao carregar
        fetchStatus();

        // Adiciona um "ouvinte" que RODA A FUNÇÃO NOVAMENTE toda vez que a janela/aba ganha foco
        window.addEventListener('focus', fetchStatus);

        // Função de limpeza: remove o "ouvinte" quando o componente é desmontado para evitar vazamentos de memória
        return () => {
            window.removeEventListener('focus', fetchStatus);
        };
    }, []); // O array vazio [] garante que esta configuração aconteça apenas uma vez
    // -----------------------------------------

    if (loading) {
        return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
    }

    return (
        <Box>
            <Typography variant="h4" component="h1" gutterBottom>
                Área do Cliente
            </Typography>
            <Typography variant="body1" sx={{ mb: 4 }}>
                Bem-vindo! Complete seu perfil clicando nos itens abaixo.
            </Typography>
            <Grid container spacing={3}>
                <StatusCard title="Características Antropométricas" link="/cliente/antropometria" completed={status?.antropometria} />
                <StatusCard title="Questionário de Risco (ACSM)" link="/cliente/risco-acsm" completed={status?.riscoACSM} />
                <StatusCard title="Nível de Atividade Física" link="/cliente/nivel-atividade" completed={status?.nivelAtividade} />
                <StatusCard title="Estimativa de VO2máx" link="/cliente/vo2max" completed={status?.estimativa} />
                <StatusCard title="Avaliação de Pista" link="/cliente/testes-pista" completed={status?.testeDePista} />
                <StatusCard title="Anamnese e Experiência" link="/cliente/anamnese" completed={status?.anamnese} />
            </Grid>
        </Box>
    );
}

export default ClienteDashboardPage;