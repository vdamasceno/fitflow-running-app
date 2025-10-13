// backend/middleware/authMiddleware.js
const jwt = require('jsonwebtoken');

function verifyToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Formato "Bearer TOKEN"

    if (token == null) {
        return res.sendStatus(401); // Não autorizado (sem token)
    }

    jwt.verify(token, 'SEU_SEGREDO_SUPER_SECRETO', (err, user) => {
        if (err) {
            return res.sendStatus(403); // Proibido (token inválido ou expirado)
        }
        req.user = user; // Salva as informações do usuário (id, role) na requisição
        next(); // Passa para a próxima função (a rota final)
    });
}

module.exports = verifyToken;