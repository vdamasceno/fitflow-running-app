// frontend/src/components/AntropometriaForm.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
    Box, Button, TextField, Typography, FormControl, FormLabel, FormGroup, FormControlLabel, Checkbox, CircularProgress 
} from '@mui/material';

const DIAS_SEMANA = { seg: 'Segunda', ter: 'Terça', qua: 'Quarta', qui: 'Quinta', sex: 'Sexta', sab: 'Sábado', dom: 'Domingo' };

const initialState = {
    peso: '', altura: '', percentualGordura: '', tempoDiarioDisponivel: ''
};
const initialDiasState = {
    seg: false, ter: false, qua: false, qui: false, sex: false, sab: false, dom: false
};

function AntropometriaForm() {
    const [formData, setFormData] = useState(initialState);
    const [diasSelecionados, setDiasSelecionados] = useState(initialDiasState);
    const [imc, setImc] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await axios.get('http://localhost:3000/api/antropometria', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const dados = response.data;
                setFormData({
                    peso: dados.peso || '',
                    altura: dados.altura || '',
                    percentualGordura: dados.percentualGordura || '',
                    tempoDiarioDisponivel: dados.tempoDiarioDisponivel || ''
                });
                if (dados.diasSemanaDisponiveis) {
                    const diasSalvos = dados.diasSemanaDisponiveis.split(',');
                    const novoEstadoDias = { ...initialDiasState };
                    diasSalvos.forEach(dia => {
                        if (novoEstadoDias.hasOwnProperty(dia.trim())) {
                            novoEstadoDias[dia.trim()] = true;
                        }
                    });
                    setDiasSelecionados(novoEstadoDias);
                }
            } catch (error) {
                if (error.response && error.response.status !== 404) {
                    console.error("Erro ao buscar dados antropométricos:", error);
                }
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    useEffect(() => {
        const pesoNum = parseFloat(formData.peso);
        const alturaNum = parseFloat(formData.altura);
        if (pesoNum > 0 && alturaNum > 0) {
            const imcCalculado = pesoNum / (alturaNum * alturaNum);
            setImc(imcCalculado.toFixed(2));
        } else {
            setImc(null);
        }
    }, [formData.peso, formData.altura]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevState => ({ ...prevState, [name]: value }));
    };

    const handleCheckboxChange = (e) => {
        const { name, checked } = e.target;
        setDiasSelecionados(prevState => ({ ...prevState, [name]: checked }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const diasString = Object.keys(diasSelecionados)
                .filter(dia => diasSelecionados[dia])
                .join(',');
            
            const dadosParaEnviar = { ...formData, diasSemanaDisponiveis: diasString };

            const token = localStorage.getItem('token');
            const response = await axios.post('http://localhost:3000/api/antropometria', dadosParaEnviar, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            alert(response.data.message);
        } catch (error) {
            console.error("Erro ao salvar dados:", error);
            alert("Houve um erro ao salvar os dados.");
        }
    };

    if (loading) {
        return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
    }

    return (
        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {/* Usando TextField para os inputs numéricos e de texto */}
            <TextField
                label="Peso (kg)" type="number" name="peso"
                value={formData.peso} onChange={handleChange} required
                inputProps={{ step: "0.1" }} // Define o incremento para casas decimais
                variant="outlined" fullWidth
            />
            <TextField
                label="Altura (metros, ex: 1.75)" type="number" name="altura"
                value={formData.altura} onChange={handleChange} required
                inputProps={{ step: "0.01" }}
                variant="outlined" fullWidth
            />
            
            {/* Exibe o IMC calculado */}
            {imc && (
                <Typography variant="body1" sx={{ mt: 1 }}>
                    <strong>Seu IMC:</strong> {imc} (Calculado automaticamente)
                </Typography>
            )}

            <TextField
                label="Percentual de Gordura (%)" type="number" name="percentualGordura"
                value={formData.percentualGordura} onChange={handleChange}
                inputProps={{ step: "0.1" }}
                variant="outlined" fullWidth
            />
            <TextField
                label="Tempo diário disponível para treino (min)" type="number" name="tempoDiarioDisponivel"
                value={formData.tempoDiarioDisponivel} onChange={handleChange}
                variant="outlined" fullWidth
            />

            {/* Usando FormControl, FormLabel e FormGroup para os Checkboxes */}
            <FormControl component="fieldset" variant="standard" sx={{ mt: 2 }}>
                <FormLabel component="legend">Dias da semana disponíveis:</FormLabel>
                <FormGroup row> {/* 'row' para alinhar horizontalmente */}
                    {Object.keys(DIAS_SEMANA).map(diaKey => (
                        <FormControlLabel
                            key={diaKey}
                            control={
                                <Checkbox
                                    checked={diasSelecionados[diaKey]}
                                    onChange={handleCheckboxChange}
                                    name={diaKey}
                                />
                            }
                            label={DIAS_SEMANA[diaKey]}
                        />
                    ))}
                </FormGroup>
            </FormControl>

            {/* Usando o Button do MUI */}
            <Button type="submit" variant="contained" size="large" sx={{ mt: 3 }}>
                Salvar Dados
            </Button>
        </Box>
    );
}

export default AntropometriaForm;