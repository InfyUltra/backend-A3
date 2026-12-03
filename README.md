# A3 — BACKEND EM REST

Projeto acadêmico de desenvolvimento de uma API backend, utilizando Node.js, Express e PostgreSQL, com autenticação de usuários pelo Firebase Authentication. Uma API REST para gerenciamento de dados integrada a um banco de dados relacional.

O projeto utiliza Docker para execução do PostgreSQL e Firebase para autenticação dos usuários.

# Tecnologias utilizadas

- Node.js
- Express.js
- PostgreSQL
- Docker
- Firebase Authentication
- Firebase Admin SDK
- Postman
- Git e GitHub

# Funcionalidades implementadas

- API REST desenvolvida com Express.
- CRUD para clientes.
- CRUD para produtos.
- Integração com banco de dados PostgreSQL.
- Autenticação de usuários utilizando Firebase.
- Proteção de rotas por meio de middleware de autenticação.
- Validação de tokens de autenticação.
- Tratamento de requisições e respostas HTTP.

# Banco de dados

O projeto utiliza PostgreSQL, executado em um container Docker.

O banco de dados utilizado é "faculdade", com tabelas destinadas ao gerenciamento de:

- clientes — Armazenamento dos dados dos clientes.
- produtos — Cadastro e gerenciamento de produtos.
- usuarios — Dados dos usuários autenticados.

# Instalação e configuração

# 1. Pré-requisitos

É necessário ter instalado:

Node.js

Docker Desktop

Git

Um projeto configurado no Firebase.

# 2. Clonar o repositório

git clone https://github.com/InfyUltra/backend-A3.git

Entre na pasta do projeto:

cd backend-A3

# 3. Configurar as variáveis de ambiente

Crie um arquivo chamado .env na raiz do projeto, utilizando o .env.example como referência.

# 3.1 Variáveis relacionadas ao Firebase:

FIREBASE_API_KEY: Firebase Console → Configurações do projeto → Geral → Seus apps.

FIREBASE_PROJECT_ID: Firebase Console → Configurações do projeto → Geral → ID do projeto.

FIREBASE_CLIENT_EMAIL: Arquivo JSON da conta de serviço do Firebase (client_email).

FIREBASE_PRIVATE_KEY: Arquivo JSON da conta de serviço do Firebase (private_key).

Preencha os valores com as credenciais correspondentes ao projeto Firebase.

# 3.2 Variáveis relacionadas ao PostgreSQL:

POSTGRES_USER: Escolha um nome de usuário, por exemplo, postgres.

POSTGRES_PASSWORD: Crie uma senha para o usuário do PostgreSQL.

POSTGRES_DB: Escolha o nome do banco de dados, por exemplo, faculdade.

# 3.3 Variáveis de conexão com o banco:

DB_HOST: Utilize localhost na configuração atual.

DB_PORT: Utilize 5432, porta configurada no Docker Compose.

# 4. Iniciar o banco de dados

Inicie o Docker Desktop na pasta do projeto, execute:

docker compose up -d

Esse comando inicia o PostgreSQL utilizando as configurações do docker-compose.yml e as variáveis do .env.

# 5. Instalar as dependências

Execute:

npm install

Esse comando instala as dependências necessárias para executar a API.

# 6. Criar as tabelas do banco de dados

É necessário executar o arquivo database/init.sql para criar as tabelas do projeto.

Get-Content .\database\init.sql | docker compose exec -T postgres psql -U postgres -d faculdade

Substitua postgres e faculdade pelos valores configurados em POSTGRES_USER e POSTGRES_DB.

# 7. Iniciar a API

npm start

Após a iniciar, a API estará disponível em:

http://localhost:3000

Para testar a conexão utilize:

GET http://localhost:3000/teste-banco

# Autenticação

A autenticação é feita pelo Firebase Authentication.

O backend utiliza o Firebase Admin SDK para validar os tokens recebidos.

As rotas seguras exigem um token de autenticação, permitindo o acesso a usuários autenticados.

# Testes

Os endpoints da API são testados utilizando o Postman.

# Verificar se o backend está funcionando

GET http://localhost:3000/

Resposta esperada:
Backend funcionando!

# Teste de conexão com o banco:

GET http://localhost:3000/teste-banco

# Cadastrar usuário

POST http://localhost:3000/usuarios

Body -> raw -> JSON:

{
  "nome": "Henrique Melo",
  "email": "henrique@gmail.com",
  "username": "henriquemelo",
  "senha": "Senha123"
}

O cadastro cria automaticamente o usuário no Firebase Authentication.

# Fazer login e obter token

POST http://localhost:3000/login

Body -> raw -> JSON:

{
  "email": "henrique@gmail.com",
  "senha": "Senha123"
}

Copie o token, ele é usado para acessar rotas protegidas, tem validade de 1 hora.

# Consultar perfil do usuário

GET http://localhost:3000/perfil

Authorization -> Bearer Token -> Token

Cole o token obtido no login.

# Cadastrar cliente

POST http://localhost:3000/clientes

Authorization -> Bearer Token -> Token

Body -> raw -> JSON:

{
  "nome_fantasia": "Mercado Exemplo",
  "razao_social": "Empresa Exemplo",
  "cpf_cnpj": "12345678912345",
  "tipo_pessoa": "JURIDICA",
  "email": "contato@gmail.com"
}

tipo_pessoa: FISICA ou JURIDICA.

Campos obrigatórios: cpf_cnpj, tipo_pessoa e email.

# Listar clientes

GET http://localhost:3000/clientes

Authorization -> Bearer Token -> Token

# Consultar cliente por ID

GET http://localhost:3000/clientes/ID

Authorization -> Bearer Token -> Token

Substitua o ID pelo número do ID desejado.

# Atualizar cliente

PUT http://localhost:3000/clientes/ID

Authorization -> Bearer Token -> Token

Body -> raw -> JSON:

{
  "nome_fantasia": "Mercado Exemplo Atualizado",
  "razao_social": "Empresa Exemplo Atualizado",
  "cpf_cnpj": "12345678912345",
  "tipo_pessoa": "JURIDICA",
  "email": "novocontato@gmail.com"
}

Substitua o ID pelo número do ID desejado.

Todos os campos obrigatórios.

# Excluir cliente

DELETE http://localhost:3000/clientes/ID

Authorization -> Bearer Token -> Token

Substitua o ID pelo número do ID desejado.

# Cadastrar produto

POST http://localhost:3000/produtos

Authorization -> Bearer Token -> Token

Body -> raw -> JSON:

{
  "descricao": "Lava-Roupas",
  "departamento": "Limpeza",
  "codigo_barras": "7891234567890",
  "preco": 1499.90
}

Todos os campos são obrigatórios.

O preço não pode ser negativo.

O código de barras não pode estar cadastrado em outro produto.

# Listar produtos

GET http://localhost:3000/produtos

Authorization -> Bearer Token -> Token

# Consultar produto por ID

GET http://localhost:3000/produtos/ID

Authorization -> Bearer Token -> Token

Substitua o ID pelo número do ID desejado.

# Atualizar produto

PUT http://localhost:3000/produtos/ID

Authorization -> Bearer Token -> Token

Body -> raw -> JSON:

{
  "descricao": "Lava-Roupas Atualizado",
  "departamento": "Limpeza",
  "codigo_barras": "7891234567890",
  "preco": 1199.90
}

Substitua o ID pelo número do ID desejado.

Todos os campos devem ser enviados.

# Excluir produto

DELETE http://localhost:3000/produtos/1

Authorization -> Bearer Token -> Token

Substitua o ID pelo número do ID desejado.
