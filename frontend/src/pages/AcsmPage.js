// frontend/src/pages/AcsmPage.js
import React from 'react';
import { Link } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
import AcsmForm from '../components/AcsmForm';

function AcsmPage() {
    return (
        <Box>
            <Typography variant="h4" component="h1" gutterBottom>
                Questionário de Risco (ACSM)
            </Typography>
            <Link to="/cliente/dashboard" style={{ marginBottom: '20px', display: 'block' }}>
                ‹ Voltar para o Dashboard
            </Link>
            <AcsmForm />
        </Box>
    );
}

export default AcsmPage;