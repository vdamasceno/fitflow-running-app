// frontend/src/components/AtividadeFisicaForm.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';

// Objeto auxiliar para traduzir a classificação numérica para texto
const CLASSIFICACAO_TEXTO = {
  1: 'Sedentário(a)',
  2: 'Pouco Ativo(a)',
  3: 'Ativo(a)',
  4: 'Muito Ativo(a)',
  5: 'Extremamente Ativo(a)'
};

const initialState = {
  horasSentado: 0, diasAtivModerada: 0, horasAtivModerada: 0,
  minutosAtivModerada: 0, diasAtivVigorosa: 0, horasAtivVigorosa: 0,
  minutosAtivVigorosa: 0,
};

function AtividadeFisicaForm() {
  const [formData, setFormData] = useState(initialState);
  // Estado para guardar e exibir os dados calculados pelo backend
  const [calculatedData, setCalculatedData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:3000/api/nivel-atividade', {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        const dados = response.data;
        // Preenche o formulário com os dados brutos
        setFormData({
          horasSentado: dados.horasSentado || 0,
          diasAtivModerada: dados.diasAtivModerada || 0,
          horasAtivModerada: dados.horasAtivModerada || 0,
          minutosAtivModerada: dados.minutosAtivModerada || 0,
          diasAtivVigorosa: dados.diasAtivVigorosa || 0,
          horasAtivVigorosa: dados.horasAtivVigorosa || 0,
          minutosAtivVigorosa: dados.minutosAtivVigorosa || 0,
        });
        // Guarda os dados calculados para exibição
        setCalculatedData({
            totalGeralAtividade: dados.totalGeralAtividade,
            classificacaoAtividade: dados.classificacaoAtividade
        });
      } catch (error) {
        if (error.response && error.response.status !== 404) {
          console.error('Erro ao buscar dados de atividade:', error);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    // Garante que o valor seja um número, tratando o campo vazio como 0
    setFormData(prevState => ({ ...prevState, [name]: value === '' ? '' : parseInt(value, 10) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:3000/api/nivel-atividade', formData, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const dadosCalculados = response.data.dados;
       // Atualiza a exibição com os novos dados calculados
      setCalculatedData({
        totalGeralAtividade: dadosCalculados.totalGeralAtividade,
        classificacaoAtividade: dadosCalculados.classificacaoAtividade
      });
      alert(response.data.message);
    } catch (error) {
      console.error('Erro ao salvar dados de atividade:', error);
      alert('Houve um erro ao salvar os dados.');
    }
  };

  if (loading) {
    return <p>Carregando dados de atividade física...</p>;
  }

  return (
    <div style={{ marginTop: '40px', borderTop: '1px solid white', paddingTop: '20px', textAlign: 'left', maxWidth: '500px', margin: 'auto' }}>
      <h3>Nível de Atividade Física Atual</h3>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Quantidade de horas que você passa sentado por dia:</label>
          <input type="number" name="horasSentado" value={formData.horasSentado} onChange={handleChange} />
        </div>
        
        <h4>Atividade Moderada (caminhada rápida, etc.)</h4>
        <div>
          <label>Dias por semana:</label>
          <input type="number" name="diasAtivModerada" value={formData.diasAtivModerada} onChange={handleChange} />
        </div>
        <div>
          <label>Horas por dia:</label>
          <input type="number" name="horasAtivModerada" value={formData.horasAtivModerada} onChange={handleChange} />
        </div>
        <div>
          <label>Minutos por dia:</label>
          <input type="number" name="minutosAtivModerada" value={formData.minutosAtivModerada} onChange={handleChange} />
        </div>

        <h4>Atividade Vigorosa (corrida, etc.)</h4>
        <div>
          <label>Dias por semana:</label>
          <input type="number" name="diasAtivVigorosa" value={formData.diasAtivVigorosa} onChange={handleChange} />
        </div>
        <div>
          <label>Horas por dia:</label>
          <input type="number" name="horasAtivVigorosa" value={formData.horasAtivVigorosa} onChange={handleChange} />
        </div>
        <div>
          <label>Minutos por dia:</label>
          <input type="number" name="minutosAtivVigorosa" value={formData.minutosAtivVigorosa} onChange={handleChange} />
        </div>
        
        <button type="submit" style={{marginTop: '20px'}}>Salvar e Calcular Nível de Atividade</button>
      </form>

      {/* Exibição dos resultados calculados */}
      {calculatedData && (
        <div style={{marginTop: '20px', padding: '10px', border: '1px solid green'}}>
            <h4>Resultado da Avaliação:</h4>
            <p>
                <strong>Sua Classificação:</strong> {CLASSIFICACAO_TEXTO[calculatedData.classificacaoAtividade] || 'N/A'}
            </p>
            <p style={{fontSize: '0.8em'}}>
                (Pontuação Total: {calculatedData.totalGeralAtividade ? calculatedData.totalGeralAtividade.toFixed(2) : 'N/A'})
            </p>
        </div>
      )}
    </div>
  );
}

export default AtividadeFisicaForm;