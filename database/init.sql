CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    firebase_uid VARCHAR(128) UNIQUE NOT NULL,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS clientes (
    id SERIAL PRIMARY KEY,
    nome_fantasia VARCHAR(150),
    razao_social VARCHAR(150),
    cpf_cnpj VARCHAR(18) UNIQUE NOT NULL,
    tipo_pessoa VARCHAR(10) NOT NULL
        CHECK (tipo_pessoa IN ('FISICA', 'JURIDICA')),
    email VARCHAR(150) NOT NULL
);


CREATE TABLE IF NOT EXISTS produtos (
    id SERIAL PRIMARY KEY,
    descricao TEXT NOT NULL,
    departamento VARCHAR(100) NOT NULL,
    codigo_barras VARCHAR(50) UNIQUE NOT NULL,
    preco NUMERIC(10,2) NOT NULL CHECK (preco >= 0)
);