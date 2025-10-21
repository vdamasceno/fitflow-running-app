// frontend/src/pages/AntropometriaPage.js
import React from 'react';
import { Link } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
import AntropometriaForm from '../components/AntropometriaForm';

function AntropometriaPage() {
    return (
        <Box>
            <Typography variant="h4" component="h1" gutterBottom>
                Características Antropométricas e Estilo
            </Typography>
            <Link to="/cliente/dashboard" style={{ marginBottom: '20px', display: 'block' }}>
                ‹ Voltar para o Dashboard
            </Link>
            <AntropometriaForm />
        </Box>
    );
}

export default AntropometriaPage;