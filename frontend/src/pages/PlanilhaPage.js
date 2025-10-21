// frontend/src/pages/PlanilhaPage.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Calendar from 'react-calendar';
import {
    Box, Typography, CircularProgress, Dialog, DialogTitle,
    DialogContent, DialogActions, Button, Slider, useTheme
} from '@mui/material';
import 'react-calendar/dist/Calendar.css'; // Estilo base do calendário

// Importa Modal apenas para setAppElement (boa prática)
import Modal from 'react-modal';
Modal.setAppElement('#root');

// Função auxiliar para comparar datas corretamente, ignorando a hora
const isSameDay = (date1, date2) => {
    if (!date1 || !date2) return false;
    // Garante que estamos comparando objetos Date
    const d1 = date1 instanceof Date ? date1 : new Date(date1);
    const d2 = date2 instanceof Date ? date2 : new Date(date2);
    // Verifica se as datas são válidas antes de comparar
    if (isNaN(d1.getTime()) || isNaN(d2.getTime())) return false;
    return (
        d1.getFullYear() === d2.getFullYear() &&
        d1.getMonth() === d2.getMonth() &&
        d1.getDate() === d2.getDate()
    );
};

function PlanilhaPage() {
    const theme = useTheme(); // Hook para acessar o tema MUI
    const [sessoes, setSessoes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedSessao, setSelectedSessao] = useState(null);
    const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
    const [recuperacao, setRecuperacao] = useState(5);
    const [intensidade, setIntensidade] = useState(5);

    // useEffect para buscar a planilha quando o componente monta
    useEffect(() => {
        const fetchPlanilha = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await axios.get('http://localhost:3000/api/planilha/minha-planilha', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                setSessoes(response.data);
            } catch (error) {
                if (error.response && error.response.status !== 404) {
                    console.error("Erro ao buscar planilha:", error);
                } else {
                    console.log("Nenhuma planilha encontrada ou erro 404.");
                }
            } finally {
                setLoading(false);
            }
        };
        fetchPlanilha();
    }, []); // Array vazio significa que roda apenas uma vez, ao montar

    // Encontra a sessão para uma data específica
    const findSessaoForDate = (date) => {
        return sessoes.find(sessao => isSameDay(new Date(sessao.dataTreino), date));
    };

    // Lida com o clique em um dia no calendário
    const handleDayClick = (date) => {
        const sessaoDoDia = findSessaoForDate(date);
        if (sessaoDoDia) {
            setRecuperacao(sessaoDoDia.feedbackRecuperacao ?? 5);
            setIntensidade(sessaoDoDia.feedbackIntensidade ?? 5);
            setSelectedSessao(sessaoDoDia);
            setIsDetailDialogOpen(true);
        }
    };

    // Lida com o fechamento do modal e salvamento do feedback
    const handleCloseAndSaveFeedback = async () => {
        if (!selectedSessao) {
            setIsDetailDialogOpen(false);
            return;
        }
        try {
            const token = localStorage.getItem('token');
            const feedbackData = {
                recuperacao: parseInt(recuperacao, 10),
                intensidade: parseInt(intensidade, 10),
            };
            const response = await axios.put(
                `http://localhost:3000/api/sessoes-treino/${selectedSessao.id}/feedback`,
                feedbackData,
                { headers: { 'Authorization': `Bearer ${token}` } }
            );
            // Atualiza o estado local para refletir a mudança de cor da bolinha
            const updatedSessoes = sessoes.map(s =>
                s.id === selectedSessao.id ? response.data.sessao : s
            );
            setSessoes(updatedSessoes);
            alert('Seu feedback foi salvo com sucesso!');
        } catch (error) {
            console.error("Erro ao salvar feedback:", error);
            alert('Não foi possível salvar seu feedback.');
        } finally {
            setIsDetailDialogOpen(false);
            setSelectedSessao(null);
        }
    };

    // Define o conteúdo (bolinha) para cada dia no calendário
    const tileContent = ({ date, view }) => {
        if (view === 'month') {
            const sessaoDoDia = findSessaoForDate(date);
            if (sessaoDoDia) {
                const feedbackDado = sessaoDoDia.feedbackIntensidade !== null && sessaoDoDia.feedbackRecuperacao !== null;
                return <div className={feedbackDado ? "green-dot" : "red-dot"}></div>;
            }
        }
        return null;
    };

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;

    // Criação dos estilos inline usando o tema
    const calendarStyles = `
    .calendar-container {
      width: 100%;
      max-width: 600px;
      margin: auto;
      background-color: ${theme.palette.background.paper};
      border-radius: ${theme.shape.borderRadius}px;
      padding: ${theme.spacing(2)};
      box-shadow: ${theme.shadows[1]};
    }
    .react-calendar {
      border: none;
      font-family: ${theme.typography.fontFamily};
      width: 100%;
    }
    .react-calendar__navigation button {
      color: ${theme.palette.primary.main};
      min-width: 44px; background: none; font-size: 1rem; margin-top: 8px;
    }
    .react-calendar__navigation button:enabled:hover,
    .react-calendar__navigation button:enabled:focus {
      background-color: ${theme.palette.action.hover};
    }
    .react-calendar__navigation__label { font-weight: bold; }
    .react-calendar__month-view__weekdays__weekday abbr {
        text-decoration: none; font-weight: bold; color: ${theme.palette.text.secondary};
    }
    .react-calendar__tile {
      max-width: 100%; padding: 10px 6.6667px; background: none;
      text-align: center; line-height: 16px;
      border-radius: ${theme.shape.borderRadius}px;
    }
    .react-calendar__tile:enabled:hover,
    .react-calendar__tile:enabled:focus { background-color: ${theme.palette.action.hover}; }
    .react-calendar__tile--now { background: ${theme.palette.action.selected}; font-weight: bold; }
    .react-calendar__tile--now:enabled:hover, .react-calendar__tile--now:enabled:focus { background: ${theme.palette.action.selected}; }
    .react-calendar__tile--active { background: ${theme.palette.primary.main}; color: white; }
    .react-calendar__tile--active:enabled:hover, .react-calendar__tile--active:enabled:focus { background: ${theme.palette.primary.dark}; }
    .red-dot { height: 6px; width: 6px; background-color: ${theme.palette.error.main}; border-radius: 50%; margin: auto; margin-top: 2px; }
    .green-dot { height: 6px; width: 6px; background-color: ${theme.palette.success.main}; border-radius: 50%; margin: auto; margin-top: 2px; }
    .feedback-section { margin: 16px 0; }
    .workout-section { margin-top: 16px; }
  `;

    return (
        <Box sx={{ maxWidth: '800px', margin: 'auto', p: 2 }}>
            {/* Adiciona os estilos customizados à página */}
            <style>{calendarStyles}</style>

            <Typography variant="h4" component="h1" gutterBottom>
                Minha Planilha de Treinos
            </Typography>

            <Box className="calendar-container" sx={{ my: 3 }}>
                <Calendar onClickDay={handleDayClick} tileContent={tileContent} />
            </Box>

            {/* O DIALOG DO MUI */}
            <Dialog
                open={isDetailDialogOpen}
                onClose={handleCloseAndSaveFeedback}
                aria-labelledby="dialog-title"
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle id="dialog-title">
                    {selectedSessao ? `Treino de ${new Date(selectedSessao.dataTreino).toLocaleDateString('pt-BR')}` : 'Detalhes do Treino'}
                </DialogTitle>
                <DialogContent dividers>
                    {selectedSessao && (
                        <Box>
                            <Box className="feedback-section" sx={{ mb: 2 }}>
                                <Typography gutterBottom>
                                    Recuperação da última sessão (0-5): {recuperacao}
                                </Typography>
                                <Slider
                                    value={recuperacao}
                                    onChange={(e, newValue) => setRecuperacao(newValue)}
                                    step={1} marks min={0} max={5} valueLabelDisplay="auto"
                                />
                            </Box>

                            <Box className="workout-section" sx={{ mb: 2 }}>
                                <Typography variant="h6">Aquecimento</Typography>
                                <Typography variant="body2">{selectedSessao.aquecimento || 'Não especificado.'}</Typography>
                            </Box>
                            <Box className="workout-section" sx={{ mb: 2 }}>
                                <Typography variant="h6">Parte Principal</Typography>
                                <Typography variant="body2"><strong>Distância:</strong> {selectedSessao.partePrincipal?.distancia || 'N/A'}</Typography>
                                <Typography variant="body2"><strong>Tempo:</strong> {selectedSessao.partePrincipal?.tempo || 'N/A'}</Typography>
                                <Typography variant="body2"><strong>Pace:</strong> {selectedSessao.partePrincipal?.pace || 'N/A'}</Typography>
                                <Typography variant="body2"><strong>TRIMP:</strong> {selectedSessao.partePrincipal?.trimp || 'N/A'}</Typography>
                            </Box>
                            <Box className="workout-section" sx={{ mb: 2 }}>
                                <Typography variant="h6">Volta à Calma</Typography>
                                <Typography variant="body2">{selectedSessao.voltaCalma || 'Não especificado.'}</Typography>
                            </Box>

                            <Box className="feedback-section">
                                <Typography gutterBottom>
                                    Intensidade do treino (0-10): {intensidade}
                                </Typography>
                                <Slider
                                    value={intensidade}
                                    onChange={(e, newValue) => setIntensidade(newValue)}
                                    step={1} marks min={0} max={10} valueLabelDisplay="auto"
                                />
                            </Box>
                        </Box>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseAndSaveFeedback} variant="contained">
                        Salvar Feedback e Fechar
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

export default PlanilhaPage;