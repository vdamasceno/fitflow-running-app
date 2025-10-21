// backend/middleware/authMiddleware.js
const jwt = require('jsonwebtoken');

// Ferramenta 1: Guarda padrão (verifica se está logado)
function verifyToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token == null) {
        return res.sendStatus(401); // Não autorizado
    }

    jwt.verify(token, 'SEU_SEGREDO_SUPER_SECRETO', (err, user) => {
        if (err) {
            return res.sendStatus(403); // Token inválido
        }
        req.user = user;
        next();
    });
}

// Ferramenta 2: Guarda VIP (verifica se é 'gerencial')
function verifyAdmin(req, res, next) {
    // Primeiro, faz a mesma verificação do token
    verifyToken(req, res, () => {
        // Se o token for válido, adiciona a verificação de 'role'
        if (req.user.role === 'gerencial') {
            next(); // O usuário é um gerente, pode prosseguir!
        } else {
            // Se não for 'gerencial', nega o acesso
            res.status(403).json({ message: 'Acesso negado. Requer privilégios de administrador.' });
        }
    });
}

// Exporta as duas ferramentas como um objeto
module.exports = {
    verifyToken,
    verifyAdmin
};