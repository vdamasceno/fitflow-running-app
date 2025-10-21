// frontend/src/components/AnamneseDetalhes.js
import React from 'react';
import { Box, Typography, Divider } from '@mui/material';

// Funções auxiliares para formatação
const renderSimNao = (value) => {
    if (value === null || value === undefined) return 'Não preenchido';
    return value ? 'Sim' : 'Não';
};

const renderText = (value) => value || 'Não preenchido';

function AnamneseDetalhes({ anamnese }) {
    if (!anamnese) {
        return <Typography sx={{ mt: 2 }}>Nenhum dado de anamnese preenchido por este cliente.</Typography>;
    }

    return (
        <Box>
            {/* Seção Histórico Médico */}
            <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>Histórico Médico</Typography>
            <p><strong>Restrição médica:</strong> {renderSimNao(anamnese.restricaoMedica)}</p>
            <p><strong>Possui alergia:</strong> {renderSimNao(anamnese.possuiAlergia)}</p>
            <p><strong>Lesão ósteo-articular recente:</strong> {renderSimNao(anamnese.lesaoRecente)}</p>
            {anamnese.lesaoRecente && <p><strong>Qual lesão:</strong> {renderText(anamnese.qualLesao)}</p>}
            <p><strong>Uso contínuo de medicamento:</strong> {renderSimNao(anamnese.usoMedicamentoContinuo)}</p>
            {anamnese.usoMedicamentoContinuo && <p><strong>Quais medicamentos:</strong> {renderText(anamnese.quaisMedicamentos)}</p>}
            <p><strong>Fez alguma cirurgia:</strong> {renderSimNao(anamnese.fezCirurgia)}</p>
            {anamnese.fezCirurgia && <p><strong>Qual cirurgia:</strong> {renderText(anamnese.qualCirurgia)}</p>}

            <Divider sx={{ my: 2 }} />

            {/* Seção Hábitos */}
            <Typography variant="h6" gutterBottom>Hábitos e Estilo de Vida</Typography>
            <p><strong>Fuma:</strong> {renderSimNao(anamnese.fuma)}</p>
            {anamnese.fuma && <p><strong>Cigarros por dia:</strong> {renderText(anamnese.cigarrosPorDia)}</p>}
            <p><strong>Consome bebidas alcoólicas:</strong> {renderSimNao(anamnese.consomeBebidaAlcoolica)}</p>
            {anamnese.consomeBebidaAlcoolica && <p><strong>Frequência:</strong> {renderText(anamnese.frequenciaBebidaAlcoolica)}</p>}
            <p><strong>Refeições por dia:</strong> {renderText(anamnese.refeicoesPorDia)}</p>
            <p><strong>Acompanhamento nutricional:</strong> {renderSimNao(anamnese.acompanhamentoNutricional)}</p>
            
            <Divider sx={{ my: 2 }} />

            {/* Seção Metas */}
            <Typography variant="h6" gutterBottom>Metas</Typography>
            <p><strong>Meta Principal:</strong> {renderText(anamnese.metaPrincipal)}</p>
            {anamnese.metaPrincipal === 'distancia' && <p><strong>Distância Alvo:</strong> {renderText(anamnese.metaDistancia)}</p>}
            {anamnese.metaPrincipal === 'competicao' && (
                <>
                    <p><strong>Distância da Competição:</strong> {renderText(anamnese.metaCompeticaoDistancia)}</p>
                    <p><strong>Data da Competição:</strong> {anamnese.metaCompeticaoData ? new Date(anamnese.metaCompeticaoData).toLocaleDateString('pt-BR') : 'Não preenchido'}</p>
                </>
            )}
            {anamnese.metaPrincipal === 'pace' && (
                <>
                    <p><strong>Ritmo Alvo:</strong> {renderText(anamnese.metaPaceRitmo)}</p>
                    <p><strong>Distância do Pace:</strong> {renderText(anamnese.metaPaceDistancia)}</p>
                </>
            )}
        </Box>
    );
}

export default AnamneseDetalhes;