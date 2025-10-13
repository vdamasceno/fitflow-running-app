// frontend/src/components/AcsmForm.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';

// Vamos definir as perguntas aqui para manter o código limpo
const questions = {
  sintomas: [
    { key: 'dorPeitoRepouso', text: 'Você já sentiu alguma dor no peito, ou na nuca, ou sentado assistindo TV?' },
    { key: 'dorPeitoEsforco', text: 'Você já sentiu alguma dor no peito ou na nuca realizando algum esforço físico?' },
    { key: 'tontura', text: 'Já sentiu alguma tontura ao mudar de posição (ex: ao se levantar)?' },
    { key: 'inchaçoTornozelo', text: 'Você tem observado algum inchaço nas pernas ou tornozelo?' },
    { key: 'batimentoCardiacoIrregulperdãar', text: 'Você sente ou sentiu mudanças no ritmo dos batimentos cardíacos em repouso (rápidos e/ou fortes)?' },
    { key: 'queimacaoPernas', text: 'Sensação de queimação nas pernas quando faz caminhadas rápidas?' },
  ],
  doencas: [
    { key: 'infarto', text: 'Você já teve algum Infarto agudo do miocárdio?' },
    { key: 'cirurgiaCardiaca', text: 'Você já fez alguma cirurgia cardíaca, cateterismo ou angioplastia?' },
    { key: 'marcapasso', text: 'Você faz uso de marcapasso ou tem distúrbios de ritmo cardíaco (Arritmia)?' },
    { key: 'doencaValvular', text: 'Você tem alguma doença cardíaca valvular?' },
    { key: 'insuficienciaCardiaca', text: 'Você tem insuficiência cardíaca?' },
    { key: 'transplanteCardiaco', text: 'Você já fez algum transplante cardíaco?' },
    { key: 'doencaCongenita', text: 'Você tem alguma doença cardíaca congênita?' },
    { key: 'diabetes', text: 'Você tem diabetes?' },
    { key: 'doencaRenal', text: 'Você tem alguma doença renal?' },
  ],
};

const initialState = {
  dorPeitoRepouso: false, dorPeitoEsforco: false, tontura: false, inchaçoTornozelo: false,
  batimentoCardiacoIrregular: false, queimacaoPernas: false, infarto: false, cirurgiaCardiaca: false,
  marcapasso: false, doencaValvular: false, insuficienciaCardiaca: false, transplanteCardiaco: false,
  doencaCongenita: false, diabetes: false, doencaRenal: false,
};

function AcsmForm() {
  const [formData, setFormData] = useState(initialState);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:3000/api/risco-acsm', {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        // Preenche o formulário com as respostas salvas
        setFormData(response.data);
      } catch (error) {
        if (error.response && error.response.status !== 404) {
          console.error('Erro ao buscar questionário ACSM:', error);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleChange = (key, value) => {
    setFormData(prevState => ({ ...prevState, [key]: value === 'true' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:3000/api/risco-acsm', formData, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      alert(response.data.message);
    } catch (error) {
      console.error('Erro ao salvar questionário ACSM:', error);
      alert('Houve um erro ao salvar o questionário.');
    }
  };

  if (loading) {
    return <p>Carregando questionário...</p>;
  }

  const renderQuestion = (question) => (
    <div key={question.key} style={{ marginBottom: '15px' }}>
      <p>{question.text}</p>
      <div>
        <label style={{ marginRight: '10px' }}>
          <input
            type="radio"
            name={question.key}
            value="true"
            checked={formData[question.key] === true}
            onChange={(e) => handleChange(e.target.name, e.target.value)}
          />
          Sim
        </label>
        <label>
          <input
            type="radio"
            name={question.key}
            value="false"
            checked={formData[question.key] === false}
            onChange={(e) => handleChange(e.target.name, e.target.value)}
          />
          Não
        </label>
      </div>
    </div>
  );

  return (
    <div style={{ marginTop: '40px', borderTop: '1px solid white', paddingTop: '20px', textAlign: 'left', maxWidth: '500px', margin: 'auto' }}>
      <h3>Questionário de Risco para a Prática de Atividades Físicas (ACSM)</h3>
      <p style={{fontSize: '0.9em', fontStyle: 'italic'}}>Marque SIM apenas se você apresenta ou apresentou algum destes sinais, sintomas ou doenças.</p>
      <form onSubmit={handleSubmit}>
        <h4>Sinais e Sintomas</h4>
        {questions.sintomas.map(renderQuestion)}
        <h4>Doenças Conhecidas</h4>
        {questions.doencas.map(renderQuestion)}
        <button type="submit" style={{marginTop: '20px'}}>Salvar Questionário</button>
      </form>
    </div>
  );
}

export default AcsmForm;