// frontend/src/components/BotaoCheckoutStripe.js
import React, { useState } from 'react';
import axios from 'axios';
import { loadStripe } from '@stripe/stripe-js';
import { Button, CircularProgress } from '@mui/material';

// --- CONFIGURAÇÃO INICIAL DO STRIPE ---
// Cole sua Chave Publicável do Stripe aqui (a que começa com pk_test_...)
// Idealmente, isso viria de uma variável de ambiente, mas para o MVP está ok aqui.
const stripePromise = loadStripe('pk_test_51SKfCM8K44kJ5sZdGwJA1EJzy27TDL0QK5ZgJlSCgydvytfvVvyPFw5PoL1be6fjwG10h4gzoq4tpWd9avkWJo44005yegAwC5'); 
// ------------------------------------

function BotaoCheckoutStripe() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleClick = async () => {
        setLoading(true);
        setError('');
        try {
            // 1. Chamar nosso backend para criar a sessão de checkout
            const token = localStorage.getItem('token');
            const response = await axios.post('http://localhost:3000/api/pagamentos/criar-checkout', {}, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            const { url } = response.data; // O backend nos devolve a URL do Stripe

            // 2. Redirecionar para a página de pagamento do Stripe
            // window.location.href = url; // Redirecionamento direto
            
            // OU (forma mais integrada com Stripe.js, embora o redirecionamento direto funcione)
            const stripe = await stripePromise;
            if (stripe && response.data.sessionId) { // Se o backend retornar o ID da sessão
                 await stripe.redirectToCheckout({ sessionId: response.data.sessionId });
            } else if (url) {
                 window.location.href = url; // Fallback para redirecionamento direto
            } else {
                 throw new Error('Resposta inválida do servidor.');
            }


        } catch (err) {
            setError(err.response?.data?.message || 'Erro ao iniciar pagamento.');
            console.error(err);
            setLoading(false);
        }
        // Não definimos setLoading(false) aqui porque o usuário será redirecionado
    };

    return (
        <Box sx={{ mt: 3, textAlign: 'center' }}>
            <Button
                variant="contained"
                color="primary"
                onClick={handleClick}
                disabled={loading}
                size="large"
            >
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Realizar Pagamento'}
            </Button>
            {error && <Typography color="error" sx={{ mt: 1 }}>{error}</Typography>}
        </Box>
    );
}

export default BotaoCheckoutStripe;