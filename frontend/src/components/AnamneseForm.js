// frontend/src/components/AnamneseForm.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
    Box, Button, TextField, Typography, FormControl, FormLabel, RadioGroup, 
    FormControlLabel, Radio, FormGroup, Checkbox, Slider, Alert, Select, MenuItem, InputLabel, CircularProgress
} from '@mui/material';

const initialState = {
    praticaAtividadeFisica: null, quaisAtividades: '', haQuantoTempo: '', experienciaAlongamento: 0,
    experienciaPedagogicos: 0, restricaoMedica: null, possuiAlergia: null, lesaoRecente: null, qualLesao: '',
    historicoDoencasCronicas: {}, usoMedicamentoContinuo: null, quaisMedicamentos: '', fezCirurgia: null,
    qualCirurgia: '', fuma: null, cigarrosPorDia: '', consomeBebidaAlcoolica: null, frequenciaBebidaAlcoolica: '',
    refeicoesPorDia: '', acompanhamentoNutricional: null, segueDietaEspecifica: null, tiposExerciciosGosta: '',
    rotinaSono: '', locaisTreinamento: {}, autorizaCep: null, cep: '',
    metaPrincipal: '', metaDistancia: '', metaCompeticaoData: '', metaCompeticaoDistancia: '', 
    metaPaceRitmo: '', metaPaceDistancia: ''
};

function AnamneseForm() {
    const [formData, setFormData] = useState(initialState);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [clima, setClima] = useState(null);
    const [climaLoading, setClimaLoading] = useState(false);
    // --------------------------------------------------

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await axios.get('http://localhost:3000/api/anamnese', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                // Garante que o estado inicial e os dados carregados sejam mesclados corretamente
                setFormData(prev => ({ ...prev, ...response.data }));
            } catch (err) {
                if (err.response && err.response.status !== 404) setError('Não foi possível carregar os dados da anamnese.');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleCheckboxChange = (groupName, itemName) => (event) => {
        setFormData(prev => ({
            ...prev,
            [groupName]: {
                ...prev[groupName],
                [itemName]: event.target.checked
            }
        }));
    };
    
    const handleRadioChange = (name, value) => {
        setFormData(prev => ({ ...prev, [name]: value === 'true' }));
    };

    const handleSliderChange = (name) => (event, value) => {
        setFormData(prev => ({...prev, [name]: value}));
    }

    // --- NOVA FUNÇÃO PARA BUSCAR O CLIMA ---
    const handleBuscaClima = async () => {
        if (!formData.cep || formData.cep.length < 8) {
            alert('Por favor, insira um CEP válido.');
            return;
        }
        setClimaLoading(true);
        setClima(null);
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`http://localhost:3000/api/clima/${formData.cep}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setClima(response.data);
        } catch (err) {
            alert(err.response?.data?.message || 'Não foi possível buscar os dados climáticos.');
            console.error(err);
        } finally {
            setClimaLoading(false);
        }
    };
    // ----------------------------------------


    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const response = await axios.post('http://localhost:3000/api/anamnese', formData, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            alert(response.data.message);
        } catch (err) {
            alert('Erro ao salvar anamnese.');
            console.error(err);
        }
    };
    
    
    if (loading) return <p>Carregando...</p>;

    return (
        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 4, mt: 2 }}>
            {error && <Alert severity="error">{error}</Alert>}

            {/* --- SEÇÃO ANAMNESE GERAL E EXPERIÊNCIA --- */}
            <FormControl component="fieldset" variant="standard">
                <FormLabel component="legend"><Typography variant="h6">Anamnese Geral e Experiência</Typography></FormLabel>
                <RadioGroup row name="praticaAtividadeFisica" value={String(formData.praticaAtividadeFisica)} onChange={(e) => handleRadioChange('praticaAtividadeFisica', e.target.value)} sx={{mt:2}} >
                    <FormLabel sx={{mr: 2, alignSelf: 'center'}}>Pratica atividade física?</FormLabel>
                    <FormControlLabel value="true" control={<Radio />} label="Sim" />
                    <FormControlLabel value="false" control={<Radio />} label="Não" />
                </RadioGroup>
                {formData.praticaAtividadeFisica && (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2, mb: 2 }}>
                        <TextField name="quaisAtividades" label="Se sim, qual(is)?" value={formData.quaisAtividades || ''} onChange={handleChange} variant="outlined" />
                        <TextField name="haQuantoTempo" label="Há quanto tempo?" value={formData.haQuantoTempo || ''} onChange={handleChange} variant="outlined" />
                    </Box>
                )}
                <Typography gutterBottom sx={{mt: 2}}>Nível de Experiência com Alongamento (0: Nenhuma, 5: Experiente)</Typography>
                <Slider name="experienciaAlongamento" value={formData.experienciaAlongamento || 0} onChange={handleSliderChange('experienciaAlongamento')} step={1} marks min={0} max={5} valueLabelDisplay="auto" />
                <Typography gutterBottom sx={{mt: 2}}>Nível de Experiência com Pedagógicos de Corrida</Typography>
                <Slider name="experienciaPedagogicos" value={formData.experienciaPedagogicos || 0} onChange={handleSliderChange('experienciaPedagogicos')} step={1} marks min={0} max={5} valueLabelDisplay="auto" />
            </FormControl>

            {/* --- SEÇÃO HISTÓRICO MÉDICO --- */}
            <FormControl component="fieldset" variant="standard">
                <FormLabel component="legend"><Typography variant="h6">Histórico Médico</Typography></FormLabel>
                <RadioGroup row value={String(formData.restricaoMedica)} onChange={(e) => handleRadioChange('restricaoMedica', e.target.value)} sx={{mt:2}}><FormLabel sx={{mr: 2, alignSelf: 'center'}}>Restrição médica?</FormLabel><FormControlLabel value="true" control={<Radio />} label="Sim" /><FormControlLabel value="false" control={<Radio />} label="Não" /></RadioGroup>
                <RadioGroup row value={String(formData.possuiAlergia)} onChange={(e) => handleRadioChange('possuiAlergia', e.target.value)}><FormLabel sx={{mr: 2, alignSelf: 'center'}}>Possui alergia?</FormLabel><FormControlLabel value="true" control={<Radio />} label="Sim" /><FormControlLabel value="false" control={<Radio />} label="Não" /></RadioGroup>
                <RadioGroup row value={String(formData.lesaoRecente)} onChange={(e) => handleRadioChange('lesaoRecente', e.target.value)}><FormLabel sx={{mr: 2, alignSelf: 'center'}}>Lesão ósteo-articular recente?</FormLabel><FormControlLabel value="true" control={<Radio />} label="Sim" /><FormControlLabel value="false" control={<Radio />} label="Não" /></RadioGroup>
                {formData.lesaoRecente && <TextField name="qualLesao" label="Se sim, qual?" value={formData.qualLesao || ''} onChange={handleChange} variant="outlined" sx={{mt:1, mb: 2}}/>}
                <FormLabel sx={{mt:2}}>Histórico de doenças crônicas?</FormLabel>
                <FormGroup row>
                    <FormControlLabel control={<Checkbox checked={!!formData.historicoDoencasCronicas?.hipertensao} onChange={handleCheckboxChange('historicoDoencasCronicas', 'hipertensao')} />} label="Hipertensão" />
                    <FormControlLabel control={<Checkbox checked={!!formData.historicoDoencasCronicas?.diabetes} onChange={handleCheckboxChange('historicoDoencasCronicas', 'diabetes')} />} label="Diabetes" />
                    <FormControlLabel control={<Checkbox checked={!!formData.historicoDoencasCronicas?.problemasCardiacos} onChange={handleCheckboxChange('historicoDoencasCronicas', 'problemasCardiacos')} />} label="Cardíacos" />
                    <FormControlLabel control={<Checkbox checked={!!formData.historicoDoencasCronicas?.outra} onChange={handleCheckboxChange('historicoDoencasCronicas', 'outra')} />} label="Outra" />
                </FormGroup>
                <RadioGroup row value={String(formData.usoMedicamentoContinuo)} onChange={(e) => handleRadioChange('usoMedicamentoContinuo', e.target.value)} sx={{mt:2}}><FormLabel sx={{mr: 2, alignSelf: 'center'}}>Uso contínuo de medicamento?</FormLabel><FormControlLabel value="true" control={<Radio />} label="Sim" /><FormControlLabel value="false" control={<Radio />} label="Não" /></RadioGroup>
                {formData.usoMedicamentoContinuo && <TextField name="quaisMedicamentos" label="Se sim, quais?" value={formData.quaisMedicamentos || ''} onChange={handleChange} variant="outlined" sx={{mt:1}}/>}
                <RadioGroup row value={String(formData.fezCirurgia)} onChange={(e) => handleRadioChange('fezCirurgia', e.target.value)} sx={{mt:2}}><FormLabel sx={{mr: 2, alignSelf: 'center'}}>Fez alguma cirurgia?</FormLabel><FormControlLabel value="true" control={<Radio />} label="Sim" /><FormControlLabel value="false" control={<Radio />} label="Não" /></RadioGroup>
                {formData.fezCirurgia && <TextField name="qualCirurgia" label="Se sim, qual?" value={formData.qualCirurgia || ''} onChange={handleChange} variant="outlined" sx={{mt:1}}/>}
            </FormControl>

            {/* --- SEÇÃO HÁBITOS E ESTILO DE VIDA --- */}
            <FormControl component="fieldset" variant="standard">
                <FormLabel component="legend"><Typography variant="h6">Hábitos e Estilo de Vida</Typography></FormLabel>
                <RadioGroup row value={String(formData.fuma)} onChange={(e) => handleRadioChange('fuma', e.target.value)} sx={{mt:2}}><FormLabel sx={{mr: 2, alignSelf: 'center'}}>Fuma?</FormLabel><FormControlLabel value="true" control={<Radio />} label="Sim" /><FormControlLabel value="false" control={<Radio />} label="Não" /></RadioGroup>
                {formData.fuma && <TextField name="cigarrosPorDia" label="Quantos cigarros por dia?" type="number" value={formData.cigarrosPorDia || ''} onChange={handleChange} variant="outlined" sx={{mt: 1, mb: 2}}/>}
                <RadioGroup row value={String(formData.consomeBebidaAlcoolica)} onChange={(e) => handleRadioChange('consomeBebidaAlcoolica', e.target.value)}><FormLabel sx={{mr: 2, alignSelf: 'center'}}>Consome bebidas alcoólicas?</FormLabel><FormControlLabel value="true" control={<Radio />} label="Sim" /><FormControlLabel value="false" control={<Radio />} label="Não" /></RadioGroup>
                {formData.consomeBebidaAlcoolica && <TextField name="frequenciaBebidaAlcoolica" label="Se sim, qual a frequência?" value={formData.frequenciaBebidaAlcoolica || ''} onChange={handleChange} variant="outlined" sx={{mt:1, mb: 2}}/>}
                <FormControl fullWidth sx={{mt: 2}}>
                    <InputLabel id="refeicoes-label">Quantas refeições faz por dia?</InputLabel>
                    <Select labelId="refeicoes-label" name="refeicoesPorDia" value={formData.refeicoesPorDia || ''} label="Quantas refeições faz por dia?" onChange={handleChange}>
                        <MenuItem value={2}>2</MenuItem><MenuItem value={3}>3</MenuItem><MenuItem value={4}>4</MenuItem><MenuItem value={5}>5</MenuItem><MenuItem value={6}>6</MenuItem><MenuItem value={'+6'}>+6</MenuItem>
                    </Select>
                </FormControl>
                <RadioGroup row value={String(formData.acompanhamentoNutricional)} onChange={(e) => handleRadioChange('acompanhamentoNutricional', e.target.value)} sx={{mt:2}}><FormLabel sx={{mr: 2, alignSelf: 'center'}}>Acompanhamento nutricional?</FormLabel><FormControlLabel value="true" control={<Radio />} label="Sim" /><FormControlLabel value="false" control={<Radio />} label="Não" /></RadioGroup>
            </FormControl>

            {/* --- SEÇÃO TREINAMENTO (AGORA COM O BOTÃO) --- */}
             <FormControl component="fieldset" variant="standard">
                <FormLabel component="legend"><Typography variant="h6">Sobre o Treinamento</Typography></FormLabel>
                <FormLabel sx={{mt:2}}>Locais que possui para treinamento:</FormLabel>
                <FormGroup row>
                    <FormControlLabel control={<Checkbox checked={!!formData.locaisTreinamento?.pista} onChange={handleCheckboxChange('locaisTreinamento', 'pista')} />} label="Pista" />
                    <FormControlLabel control={<Checkbox checked={!!formData.locaisTreinamento?.asfalto} onChange={handleCheckboxChange('locaisTreinamento', 'asfalto')} />} label="Rua Asfaltada" />
                    <FormControlLabel control={<Checkbox checked={!!formData.locaisTreinamento?.terra} onChange={handleCheckboxChange('locaisTreinamento', 'terra')} />} label="Estrada de Terra" />
                    <FormControlLabel control={<Checkbox checked={!!formData.locaisTreinamento?.parques} onChange={handleCheckboxChange('locaisTreinamento', 'parques')} />} label="Parques" />
                </FormGroup>
                <RadioGroup row value={String(formData.autorizaCep)} onChange={(e) => handleRadioChange('autorizaCep', e.target.value)} sx={{mt:2}}>
                    <FormLabel sx={{mr: 2, alignSelf: 'center'}}>Autoriza o uso do CEP para informações climáticas?</FormLabel>
                    <FormControlLabel value="true" control={<Radio />} label="Sim" />
                    <FormControlLabel value="false" control={<Radio />} label="Não" />
                </RadioGroup>
                
                {formData.autorizaCep && (
                    <Box sx={{mt:1, display: 'flex', alignItems: 'center', gap: 2}}>
                        <TextField name="cep" label="Informe seu CEP" value={formData.cep || ''} onChange={handleChange} variant="outlined" />
                        {/* --- AQUI ESTÁ O BOTÃO QUE FALTAVA --- */}
                        <Button variant="outlined" onClick={handleBuscaClima} disabled={climaLoading}>
                            {climaLoading ? <CircularProgress size={24} /> : 'Buscar Clima'}
                        </Button>
                    </Box>
                )}
                {clima && (
                    <Box sx={{mt: 2, p: 2, border: '1px solid', borderColor: 'grey.400', borderRadius: 1}}>
                        <Typography variant="subtitle1">Clima atual em <strong>{clima.cidade}</strong>:</Typography>
                        <Typography><strong>Temperatura:</strong> {clima.temperatura}°C (Sensação: {clima.sensacaoTermica}°C)</Typography>
                        <Typography><strong>Umidade:</strong> {clima.umidade}%</Typography>
                        <Typography><strong>Condição:</strong> {clima.descricao}</Typography>
                    </Box>
                )}
             </FormControl>

            {/* --- SEÇÃO METAS --- */}
            <FormControl component="fieldset" variant="standard">
                <FormLabel component="legend"><Typography variant="h6">Metas</Typography></FormLabel>
                <RadioGroup name="metaPrincipal" value={formData.metaPrincipal || ''} onChange={handleChange}>
                    <FormControlLabel value="distancia" control={<Radio />} label="Distância" /><FormControlLabel value="competicao" control={<Radio />} label="Competição" /><FormControlLabel value="pace" control={<Radio />} label="Pace (Ritmo)" />
                </RadioGroup>
                {formData.metaPrincipal === 'distancia' && <TextField name="metaDistancia" label="Qual a distância?" value={formData.metaDistancia || ''} onChange={handleChange} variant="outlined" sx={{mt: 2}}/>}
                {formData.metaPrincipal === 'competicao' && <Box sx={{display: 'flex', flexDirection: 'column', gap: 2, mt: 2}}><TextField name="metaCompeticaoDistancia" label="Qual a quilometragem?" value={formData.metaCompeticaoDistancia || ''} onChange={handleChange} /><TextField name="metaCompeticaoData" label="Data da competição" type="date" value={formData.metaCompeticaoData || ''} onChange={handleChange} InputLabelProps={{ shrink: true }} /></Box>}
                {formData.metaPrincipal === 'pace' && <Box sx={{display: 'flex', flexDirection: 'column', gap: 2, mt: 2}}><TextField name="metaPaceRitmo" label="Qual o ritmo?" value={formData.metaPaceRitmo || ''} onChange={handleChange} /><TextField name="metaPaceDistancia" label="Em qual quilometragem?" value={formData.metaPaceDistancia || ''} onChange={handleChange} /></Box>}
            </FormControl>

            <Button type="submit" variant="contained" size="large" sx={{mt: 2}}>Salvar Anamnese</Button>
        </Box>
    );
}

export default AnamneseForm;