// frontend/src/pages/PagamentoCanceladoPage.js
import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { Link } from 'react-router-dom';
import CancelIcon from '@mui/icons-material/Cancel';

function PagamentoCanceladoPage() {
    return (
        <Box sx={{ textAlign: 'center', mt: 4 }}>
            <CancelIcon color="error" sx={{ fontSize: 80, mb: 2 }} />
            <Typography variant="h4" gutterBottom>Pagamento Cancelado</Typography>
            <Typography variant="body1" sx={{ mb: 3 }}>
                O processo de pagamento foi cancelado ou falhou. Nenhuma cobrança foi realizada.
            </Typography>
            <Button component={Link} to="/cliente/dashboard" variant="outlined">
                Voltar para o Dashboard
            </Button>
        </Box>
    );
}
export default PagamentoCanceladoPage;