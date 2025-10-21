// frontend/src/pages/ClienteDetalhesPage.js
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import HistoricoFeedback from '../components/HistoricoFeedback';
import AnamneseDetalhes from '../components/AnamneseDetalhes';
import { Box, Typography, Button, CircularProgress, Paper, Divider } from '@mui/material';

const CLASSIFICACAO_TEXTO = {
  1: 'Sedentário(a)', 2: 'Pouco Ativo(a)', 3: 'Ativo(a)',
  4: 'Muito Ativo(a)', 5: 'Extremamente Ativo(a)'
};

function ClienteDetalhesPage() {
  const { id } = useParams();
  const [perfil, setPerfil] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPerfil = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`http://localhost:3000/api/prescritor/cliente/${id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        setPerfil(response.data);
      } catch (err) {
        setError('Não foi possível carregar o perfil do cliente.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPerfil();
  }, [id]);

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
  if (error) return <Typography color="error" align="center">{error}</Typography>;
  if (!perfil) return <Typography align="center">Nenhum perfil encontrado.</Typography>;

  const renderSimNao = (value) => (value ? 'Sim' : 'Não');

  return (
    // --- COMEÇA COM <Box> ---
    <Box sx={{ maxWidth: '900px', margin: 'auto', p: 2 }}> 
      <Typography variant="h4" component="h1" gutterBottom>
        Perfil Completo: {perfil.nome}
      </Typography>
      
      <Box sx={{ my: 2 }}>
        <Button component={Link} to="/dashboard" variant="outlined" size="small" sx={{ mr: 2 }}>
          ‹ Voltar para a lista
        </Button>
        <Button component={Link} to={`/prescricao/${id}`} variant="contained" size="large">
          + Prescrever Novo Treino
        </Button>
      </Box>

      <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>Dados Pessoais</Typography>
        <Typography><strong>Email:</strong> {perfil.email}</Typography>
        <Typography><strong>WhatsApp:</strong> {perfil.whatsapp}</Typography>
        <Typography><strong>Experiência:</strong> {perfil.experiencia}</Typography>
        <Typography><strong>Sexo:</strong> {perfil.sexo}</Typography>
        <Typography><strong>Data de Nascimento:</strong> {new Date(perfil.dataNascimento).toLocaleDateString('pt-BR')}</Typography>
      </Paper>

      {perfil.Antropometrium && (
        <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>Dados Antropométricos</Typography>
          <Typography><strong>Peso:</strong> {perfil.Antropometrium.peso} kg</Typography>
          <Typography><strong>Altura:</strong> {perfil.Antropometrium.altura} m</Typography>
        </Paper>
      )}

      {perfil.Avaliacaos && perfil.Avaliacaos.length > 0 && (
         <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>Última Avaliação (Estimativa)</Typography>
          <Typography><strong>VO2máx Estimado:</strong> {perfil.Avaliacaos[0].vo2max.toFixed(2)} ml/kg/min</Typography>
          <Typography><strong>Data:</strong> {new Date(perfil.Avaliacaos[0].dataAvaliacao).toLocaleDateString('pt-BR')}</Typography>
        </Paper>
      )}

      {perfil.NivelAtividade && (
        <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>Nível de Atividade Física</Typography>
          <Typography><strong>Classificação:</strong> {CLASSIFICACAO_TEXTO[perfil.NivelAtividade.classificacaoAtividade]}</Typography>
          <Typography><strong>Pontuação Total:</strong> {perfil.NivelAtividade.totalGeralAtividade.toFixed(2)}</Typography>
        </Paper>
      )}
      
      {perfil.RiscoACSM && (
        <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>Questionário de Risco (ACSM)</Typography>
          <Typography><strong>Dor no peito em esforço:</strong> {renderSimNao(perfil.RiscoACSM.dorPeitoEsforco)}</Typography>
          <Typography><strong>Diabetes:</strong> {renderSimNao(perfil.RiscoACSM.diabetes)}</Typography>
        </Paper>
      )}
      
      <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
         <HistoricoFeedback clienteId={id} />
      </Paper>

      <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>Anamnese e Experiência</Typography>
          <AnamneseDetalhes anamnese={perfil.Anamnese} />
      </Paper>
    {/* --- TERMINA COM </Box> --- */}
    </Box> 
  );
}

// Não precisamos mais dos estilos CSS manuais
export default ClienteDetalhesPage;