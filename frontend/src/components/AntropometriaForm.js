// frontend/src/components/AntropometriaForm.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const DIAS_SEMANA = { seg: 'Segunda', ter: 'Terça', qua: 'Quarta', qui: 'Quinta', sex: 'Sexta', sab: 'Sábado', dom: 'Domingo' };

function AntropometriaForm() {
  const [formData, setFormData] = useState({
    peso: '',
    altura: '',
    percentualGordura: '',
    tempoDiarioDisponivel: ''
  });

  const [diasSelecionados, setDiasSelecionados] = useState({
    seg: false, ter: false, qua: false, qui: false, sex: false, sab: false, dom: false
  });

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
        // Preenche os campos de texto (peso, altura, etc.)
        setFormData({
            peso: dados.peso || '',
            altura: dados.altura || '',
            percentualGordura: dados.percentualGordura || '',
            tempoDiarioDisponivel: dados.tempoDiarioDisponivel || ''
        });

        // Converte a string de dias em estado de checkbox
        if (dados.diasSemanaDisponiveis) {
          const diasSalvos = dados.diasSemanaDisponiveis.split(',');
          const novoEstadoDias = { seg: false, ter: false, qua: false, qui: false, sex: false, sab: false, dom: false };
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
    return <p>Carregando seus dados...</p>;
  }

  return (
    <div style={{textAlign: 'left', maxWidth: '500px', margin: 'auto'}}>
      <h3>Características Antropométricas e Estilo</h3>
      <form onSubmit={handleSubmit}>
        
        {/* --- CAMPOS RESTAURADOS --- */}
        <div>
          <label>Peso (kg):</label>
          <input type="number" step="0.1" name="peso" value={formData.peso} onChange={handleChange} required />
        </div>
        <div>
          <label>Altura (metros, ex: 1.75):</label>
          <input type="number" step="0.01" name="altura" value={formData.altura} onChange={handleChange} required />
        </div>
        {imc && (
          <p><strong>Seu IMC:</strong> {imc} (Este valor é calculado automaticamente)</p>
        )}
        <div>
          <label>Percentual de Gordura (%):</label>
          <input type="number" step="0.1" name="percentualGordura" value={formData.percentualGordura} onChange={handleChange} />
        </div>
        <div>
          <label>Tempo diário disponível para treino (min):</label>
          <input type="number" name="tempoDiarioDisponivel" value={formData.tempoDiarioDisponivel} onChange={handleChange} />
        </div>
        {/* --------------------------- */}
        
        <div>
          <label>Dias da semana disponíveis:</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {Object.keys(DIAS_SEMANA).map(diaKey => (
              <label key={diaKey}>
                <input
                  type="checkbox"
                  name={diaKey}
                  checked={diasSelecionados[diaKey]}
                  onChange={handleCheckboxChange}
                />
                {DIAS_SEMANA[diaKey]}
              </label>
            ))}
          </div>
        </div>
        
        <button type="submit" style={{marginTop: '20px'}}>Salvar Dados</button>
      </form>
    </div>
  );
}

export default AntropometriaForm;