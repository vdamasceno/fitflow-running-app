// frontend/src/pages/AtividadeFisicaPage.js
import React from 'react';
import { Link } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
import AtividadeFisicaForm from '../components/AtividadeFisicaForm';

function AtividadeFisicaPage() {
    return (
        <Box>
            <Typography variant="h4" component="h1" gutterBottom>
                Nível de Atividade Física Atual
            </Typography>
            <Link to="/cliente/dashboard" style={{ marginBottom: '20px', display: 'block' }}>
                ‹ Voltar para o Dashboard
            </Link>
            <AtividadeFisicaForm />
        </Box>
    );
}

export default AtividadeFisicaPage;