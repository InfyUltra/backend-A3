const { auth } = require('../config/firebase');

async function verificarToken(req, res, next) {
    try {
        const authorization = req.headers.authorization;

        if (!authorization || !authorization.startsWith('Bearer ')) {
            return res.status(401).json({
                erro: 'Token de autenticação não fornecido.'
            });
        }

        const token = authorization.split(' ')[1];

        // Validar token com o Firebase
        const usuarioAutenticado = await auth.verifyIdToken(token);

        // Disponibilizar os dados do usuário para as próximas rotas
        req.usuario = usuarioAutenticado;

        next();

    } catch (erro) {
        console.error('Erro na autenticação:', erro.message);

        return res.status(401).json({
            erro: 'Token inválido ou expirado.'
        });
    }
}

module.exports = verificarToken;