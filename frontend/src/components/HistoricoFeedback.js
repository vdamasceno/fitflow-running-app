// frontend/src/components/HistoricoFeedback.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    Box, Typography, List, ListItem, ListItemText,
    Divider, CircularProgress, Paper
} from '@mui/material';

// O componente recebe o ID do cliente como uma "prop"
function HistoricoFeedback({ clienteId }) {
    const [sessoes, setSessoes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchHistorico = async () => {
            if (!clienteId) return; // Não faz nada se o ID não for fornecido

            try {
                const token = localStorage.getItem('token');
                const response = await axios.get(`http://localhost:3000/api/prescritor/cliente/${clienteId}/historico`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                setSessoes(response.data);
            } catch (err) {
                setError('Não foi possível carregar o histórico de feedback.');
                console.error("Erro ao buscar histórico:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchHistorico();
    }, [clienteId]); // Roda a busca sempre que o ID do cliente mudar

    if (loading) {
        return <CircularProgress sx={{ mt: 2 }} />;
    }

    if (error) {
        return <Typography color="error">{error}</Typography>;
    }

    return (
        <Box sx={{ mt: 4 }}>
            <Typography variant="h5" component="h3" gutterBottom>
                Histórico de Feedback dos Treinos
            </Typography>
            {sessoes.length === 0 ? (
                <Typography>Este cliente ainda não possui treinos com feedback no histórico.</Typography>
            ) : (
                <Paper>
                    <List>
                        {sessoes.map((sessao, index) => (
                            <React.Fragment key={sessao.id}>
                                <ListItem>
                                    <ListItemText
                                        primary={
                                            <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                                                Treino de: {new Date(sessao.dataTreino).toLocaleDateString('pt-BR')}
                                            </Typography>
                                        }
                                        secondary={
                                            <Box component="span" sx={{ display: 'block', mt: 1 }}>
                                                <Typography component="span" variant="body2">
                                                    <strong>Recuperação (0-5):</strong> {sessao.feedbackRecuperacao ?? 'Pendente'}
                                                </Typography>
                                                <br />
                                                <Typography component="span" variant="body2">
                                                    <strong>Intensidade (0-10):</strong> {sessao.feedbackIntensidade ?? 'Pendente'}
                                                </Typography>
                                            </Box>
                                        }
                                    />
                                </ListItem>
                                {index < sessoes.length - 1 && <Divider />}
                            </React.Fragment>
                        ))}
                    </List>
                </Paper>
            )}
        </Box>
    );
}

export default HistoricoFeedback;