// frontend/src/pages/AnamnesePage.js
import React from 'react';
import { Link } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
import AnamneseForm from '../components/AnamneseForm';

function AnamnesePage() {
    return (
        <Box>
            <Typography variant="h4" component="h1" gutterBottom>
                Anamnese e Experiência
            </Typography>
            <Link to="/cliente/dashboard" style={{ marginBottom: '20px', display: 'block' }}>
                ‹ Voltar para o Dashboard
            </Link>
            <AnamneseForm />
        </Box>
    );
}

export default AnamnesePage;