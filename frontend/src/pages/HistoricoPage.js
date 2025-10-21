// frontend/src/pages/HistoricoPage.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';

// --- IMPORTAÇÕES DO MUI ---
import {
    Box, Typography, List, ListItem, ListItemText,
    Divider, CircularProgress, Paper
} from '@mui/material';
// --------------------------

function HistoricoPage() {
    const [sessoes, setSessoes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchHistorico = async () => {
            try {
                const token = localStorage.getItem('token');
                // Reutilizamos a mesma rota da planilha!
                const response = await axios.get('http://localhost:3000/api/planilha/minha-planilha', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                // Filtramos para mostrar apenas os treinos que já aconteceram
                const treinosPassados = response.data.filter(sessao => new Date(sessao.dataTreino) <= new Date());
                setSessoes(treinosPassados.reverse()); // .reverse() para mostrar o mais recente primeiro
            } catch (err) {
                setError(err.response?.data?.message || 'Não foi possível carregar o histórico.');
                console.error("Erro ao buscar histórico:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchHistorico();
    }, []);

    if (loading) {
        return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
    }

    if (error) {
        return <Typography color="error" align="center">{error}</Typography>;
    }

    return (
        <Box sx={{ maxWidth: '800px', margin: 'auto' }}>
            <Typography variant="h4" component="h1" gutterBottom>
                Histórico de Treinos Realizados
            </Typography>
            {sessoes.length === 0 ? (
                <Typography>Você ainda não possui treinos passados no seu histórico.</Typography>
            ) : (
                <Paper> {/* O Paper cria o container branco com sombra */}
                    <List>
                        {sessoes.map((sessao, index) => (
                            <React.Fragment key={sessao.id}>
                                <ListItem alignItems="flex-start">
                                    <ListItemText
                                        primary={
                                            <Typography variant="h6">
                                                Treino de {new Date(sessao.dataTreino).toLocaleDateString('pt-BR')}
                                            </Typography>
                                        }
                                        secondary={
                                            <React.Fragment>
                                                <Typography component="span" variant="body2" color="text.primary">
                                                    <strong>Parte Principal:</strong> {sessao.partePrincipal.distancia || 'N/A'}, {sessao.partePrincipal.pace || 'N/A'}
                                                </Typography>
                                                <br />
                                                <Typography component="span" sx={{ display: 'inline' }}>
                                                    <strong>Feedback (Recuperação/Intensidade):</strong> {sessao.feedbackRecuperacao ?? 'N/A'} / {sessao.feedbackIntensidade ?? 'N/A'}
                                                </Typography>
                                            </React.Fragment>
                                        }
                                    />
                                </ListItem>
                                {index < sessoes.length - 1 && <Divider component="li" />}
                            </React.Fragment>
                        ))}
                    </List>
                </Paper>
            )}
        </Box>
    );
}

export default HistoricoPage;