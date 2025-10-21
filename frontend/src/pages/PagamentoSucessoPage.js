// frontend/src/pages/PagamentoSucessoPage.js
import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { Link } from 'react-router-dom';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';

function PagamentoSucessoPage() {
    // No futuro, podemos pegar o session_id da URL e verificar o status do pagamento no backend
    return (
        <Box sx={{ textAlign: 'center', mt: 4 }}>
            <CheckCircleOutlineIcon color="success" sx={{ fontSize: 80, mb: 2 }} />
            <Typography variant="h4" gutterBottom>Pagamento Concluído!</Typography>
            <Typography variant="body1" sx={{ mb: 3 }}>
                Seu pagamento foi processado com sucesso. Você já pode acessar sua planilha!
            </Typography>
            <Button component={Link} to="/planilha" variant="contained">
                Acessar Minha Planilha
            </Button>
        </Box>
    );
}
export default PagamentoSucessoPage;