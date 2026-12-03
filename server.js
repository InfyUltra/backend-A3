require('dotenv').config();

const express = require('express');
const pool = require('./db');
const { auth } = require('./config/firebase');
const verificarToken = require('./middlewares/autenticacao');

const app = express();

app.use(express.json());

app.get('/', (req, res) => {
    res.send('Backend funcionando!');
});

app.get('/teste-banco', async (req, res) => {
    try {
        const resultado = await pool.query('SELECT NOW()');

        res.json({
            mensagem: 'Conexão com PostgreSQL funcionando!',
            horario: resultado.rows[0].now
        });
    } catch (erro) {
        console.error(erro);
        res.status(500).json({
            erro: 'Falha na conexão com o banco de dados.'
        });
    }
});

const PORT = 3000;

app.get('/perfil', verificarToken, async (req, res) => {
    try {
        const resultado = await pool.query(
            `SELECT id, nome, email, username, criado_em
             FROM usuarios
             WHERE firebase_uid = $1`,
            [req.usuario.uid]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                erro: 'Usuário não encontrado.'
            });
        }

        res.json({
            mensagem: 'Acesso autorizado!',
            usuario: resultado.rows[0]
        });

    } catch (erro) {
        console.error(erro);

        res.status(500).json({
            erro: 'Erro ao buscar perfil.'
        });
    }
});

app.post('/login', async (req, res) => {
    try {
        const { email, senha } = req.body;

        if (
            typeof email !== 'string' ||
            typeof senha !== 'string' ||
            !email.trim() ||
            !senha
        ) {
            return res.status(400).json({
                erro: 'Email e senha são obrigatórios.'
            });
        }

        if (!process.env.FIREBASE_API_KEY) {
            return res.status(500).json({
                erro: 'API Key do Firebase não configurada.'
            });
        }

        // 1. Autenticar no Firebase
        const resposta = await fetch(
            `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${process.env.FIREBASE_API_KEY}`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: email.trim(),
                    password: senha,
                    returnSecureToken: true
                })
            }
        );

        const dados = await resposta.json();

        if (!resposta.ok) {
            return res.status(401).json({
                erro: 'Email ou senha incorretos.'
            });
        }

        // 2. Buscar os dados complementares no PostgreSQL
        const resultado = await pool.query(
            `SELECT id, firebase_uid, nome, email, username, criado_em
             FROM usuarios
             WHERE firebase_uid = $1`,
            [dados.localId]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                erro: 'Usuário não encontrado no banco de dados.'
            });
        }

        // 3. Retornar os dados e o token
        res.json({
            mensagem: 'Login realizado com sucesso!',
            token: dados.idToken,
            expiresIn: dados.expiresIn,
            usuario: resultado.rows[0]
        });

    } catch (erro) {
        console.error(erro);

        res.status(500).json({
            erro: 'Erro interno ao realizar login.'
        });
    }
});

app.post('/usuarios', async (req, res) => {
    const { nome, email, username, senha } = req.body;

    if (
        ![nome, email, username].every(
            campo => typeof campo === 'string' && campo.trim()
        ) ||
        typeof senha !== 'string' ||
        senha.length < 6
    ) {
        return res.status(400).json({
            erro: 'Informe nome, email, username e uma senha com pelo menos 6 caracteres.'
        });
    }

    let usuarioFirebase;

    try {
        // 1. Criar usuário no Firebase
        usuarioFirebase = await auth.createUser({
            email: email.trim(),
            password: senha,
            displayName: nome.trim()
        });

        // 2. Salvar dados complementares no PostgreSQL
        const resultado = await pool.query(
            `INSERT INTO usuarios
            (firebase_uid, nome, email, username)
            VALUES ($1, $2, $3, $4)
            RETURNING id, firebase_uid, nome, email, username, criado_em`,
            [
                usuarioFirebase.uid,
                nome.trim(),
                email.trim(),
                username.trim()
            ]
        );

        // 3. Retornar sucesso
        res.status(201).json({
            mensagem: 'Usuário cadastrado com sucesso!',
            usuario: resultado.rows[0]
        });

    } catch (erro) {
        console.error(erro);

        // Remover usuário do Firebase caso o cadastro no banco falhe
        if (usuarioFirebase) {
            try {
                await auth.deleteUser(usuarioFirebase.uid);
            } catch (erroExclusao) {
                console.error('Erro ao remover usuário do Firebase:', erroExclusao);
            }
        }

        if (
            erro.code === '23505' ||
            erro.code === 'auth/email-already-exists'
        ) {
            return res.status(409).json({
                erro: 'Email ou username já cadastrado.'
            });
        }

        res.status(500).json({
            erro: 'Erro ao cadastrar usuário.'
        });
    }
});

app.post('/clientes', verificarToken, async (req, res) => {
    try {
        const {
            nome_fantasia,
            razao_social,
            cpf_cnpj,
            tipo_pessoa,
            email
        } = req.body;

        if (!cpf_cnpj || !tipo_pessoa || !email) {
            return res.status(400).json({
                erro: 'CPF/CNPJ, tipo de pessoa e email são obrigatórios.'
            });
        }

        if (!['FISICA', 'JURIDICA'].includes(tipo_pessoa)) {
            return res.status(400).json({
                erro: 'Tipo de pessoa deve ser FISICA ou JURIDICA.'
            });
        }

        const resultado = await pool.query(
            `INSERT INTO clientes
            (nome_fantasia, razao_social, cpf_cnpj, tipo_pessoa, email)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *`,
            [
                nome_fantasia,
                razao_social,
                cpf_cnpj,
                tipo_pessoa,
                email
            ]
        );

        res.status(201).json({
            mensagem: 'Cliente cadastrado com sucesso!',
            cliente: resultado.rows[0]
        });

    } catch (erro) {
        console.error(erro);

        res.status(500).json({
            erro: 'Erro ao cadastrar cliente.'
        });
    }
});

app.get('/clientes', verificarToken, async (req, res) => {
    try {
        const resultado = await pool.query(
            'SELECT * FROM clientes ORDER BY id ASC'
        );

        res.json(resultado.rows);

    } catch (erro) {
        console.error(erro);

        res.status(500).json({
            erro: 'Erro ao buscar clientes.'
        });
    }
});

app.get('/clientes/:id', verificarToken, async (req, res) => {
    try {
        const { id } = req.params;

        const resultado = await pool.query(
            'SELECT * FROM clientes WHERE id = $1',
            [id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                erro: 'Cliente não encontrado.'
            });
        }

        res.json(resultado.rows[0]);

    } catch (erro) {
        console.error(erro);

        res.status(500).json({
            erro: 'Erro ao buscar cliente.'
        });
    }
});

app.put('/clientes/:id', verificarToken, async (req, res) => {
    try {
        const { id } = req.params;

        const {
            nome_fantasia,
            razao_social,
            cpf_cnpj,
            tipo_pessoa,
            email
        } = req.body;

        const resultado = await pool.query(
            `UPDATE clientes
             SET nome_fantasia = $1,
                 razao_social = $2,
                 cpf_cnpj = $3,
                 tipo_pessoa = $4,
                 email = $5
             WHERE id = $6
             RETURNING *`,
            [
                nome_fantasia,
                razao_social,
                cpf_cnpj,
                tipo_pessoa,
                email,
                id
            ]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                erro: 'Cliente não encontrado.'
            });
        }

        res.json({
            mensagem: 'Cliente atualizado com sucesso!',
            cliente: resultado.rows[0]
        });

    } catch (erro) {
        console.error(erro);

        res.status(500).json({
            erro: 'Erro ao atualizar cliente.'
        });
    }
});

app.delete('/clientes/:id', verificarToken, async (req, res) => {
    try {
        const { id } = req.params;

        const resultado = await pool.query(
            'DELETE FROM clientes WHERE id = $1 RETURNING *',
            [id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                erro: 'Cliente não encontrado.'
            });
        }

        res.json({
            mensagem: 'Cliente excluído com sucesso!',
            cliente: resultado.rows[0]
        });

    } catch (erro) {
        console.error(erro);

        res.status(500).json({
            erro: 'Erro ao excluir cliente.'
        });
    }
});

app.post('/produtos', verificarToken, async (req, res) => {
    try {
        const {
            descricao,
            departamento,
            codigo_barras,
            preco
        } = req.body;

        if (
            !descricao ||
            !departamento ||
            !codigo_barras ||
            preco === undefined ||
            preco === null
        ) {
            return res.status(400).json({
                erro: 'Todos os campos são obrigatórios.'
            });
        }

        if (Number(preco) < 0 || !Number.isFinite(Number(preco))) {
            return res.status(400).json({
                erro: 'O preço deve ser um número válido e não negativo.'
            });
        }

        const resultado = await pool.query(
            `INSERT INTO produtos
            (descricao, departamento, codigo_barras, preco)
            VALUES ($1, $2, $3, $4)
            RETURNING *`,
            [descricao, departamento, codigo_barras, preco]
        );

        res.status(201).json({
            mensagem: 'Produto cadastrado com sucesso!',
            produto: resultado.rows[0]
        });

    } catch (erro) {
        console.error(erro);

        if (erro.code === '23505') {
            return res.status(409).json({
                erro: 'Este código de barras já está cadastrado.'
            });
        }

        res.status(500).json({
            erro: 'Erro ao cadastrar produto.'
        });
    }
});

app.get('/produtos', verificarToken, async (req, res) => {
    try {
        const resultado = await pool.query(
            'SELECT * FROM produtos ORDER BY id ASC'
        );

        res.json(resultado.rows);

    } catch (erro) {
        console.error(erro);

        res.status(500).json({
            erro: 'Erro ao buscar produtos.'
        });
    }
});

app.get('/produtos/:id', verificarToken, async (req, res) => {
    try {
        const { id } = req.params;

        const resultado = await pool.query(
            'SELECT * FROM produtos WHERE id = $1',
            [id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                erro: 'Produto não encontrado.'
            });
        }

        res.json(resultado.rows[0]);

    } catch (erro) {
        console.error(erro);

        res.status(500).json({
            erro: 'Erro ao buscar produto.'
        });
    }
});

app.put('/produtos/:id', verificarToken, async (req, res) => {
    try {
        const { id } = req.params;

        const {
            descricao,
            departamento,
            codigo_barras,
            preco
        } = req.body;

        if (
            !descricao ||
            !departamento ||
            !codigo_barras ||
            preco === undefined ||
            preco === null
        ) {
            return res.status(400).json({
                erro: 'Todos os campos são obrigatórios.'
            });
        }

        if (Number(preco) < 0 || !Number.isFinite(Number(preco))) {
            return res.status(400).json({
                erro: 'O preço deve ser um número válido e não negativo.'
            });
        }

        const resultado = await pool.query(
            `UPDATE produtos
             SET descricao = $1,
                 departamento = $2,
                 codigo_barras = $3,
                 preco = $4
             WHERE id = $5
             RETURNING *`,
            [descricao, departamento, codigo_barras, preco, id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                erro: 'Produto não encontrado.'
            });
        }

        res.json({
            mensagem: 'Produto atualizado com sucesso!',
            produto: resultado.rows[0]
        });

    } catch (erro) {
        console.error(erro);

        if (erro.code === '23505') {
            return res.status(409).json({
                erro: 'Este código de barras já está cadastrado.'
            });
        }

        res.status(500).json({
            erro: 'Erro ao atualizar produto.'
        });
    }
});

app.delete('/produtos/:id', verificarToken, async (req, res) => {
    try {
        const { id } = req.params;

        const resultado = await pool.query(
            'DELETE FROM produtos WHERE id = $1 RETURNING *',
            [id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                erro: 'Produto não encontrado.'
            });
        }

        res.json({
            mensagem: 'Produto excluído com sucesso!',
            produto: resultado.rows[0]
        });

    } catch (erro) {
        console.error(erro);

        res.status(500).json({
            erro: 'Erro ao excluir produto.'
        });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});
