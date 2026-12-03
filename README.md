# A3 — BACKEND EM REST

Projeto acadêmico de desenvolvimento de uma API backend, utilizando Node.js, Express e PostgreSQL, com autenticação de usuários pelo Firebase Authentication. Uma API REST para gerenciamento de dados integrada a um banco de dados relacional.

O projeto utiliza Docker para execução do PostgreSQL e Firebase para autenticação dos usuários.

# Tecnologias utilizadas

- Node.js
- Express.js
- PostgreSQL 16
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

- [Node.js](https://nodejs.org/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [Git](https://git-scm.com/)
- Um projeto configurado no Firebase.

# 2. Clonar o repositório

git clone https://github.com/InfyUltra/backend-A3.git

# 3. Instalar as dependências

npm install


# 4. Configurar as variáveis de ambiente

Crie um ".env" na raiz do projeto, utilizando o ".env.example" como referência.

Variáveis relacionadas ao Firebase:

FIREBASE_API_KEY= Firebase Console -> Configurações do projeto -> Geral -> Seus apps.
FIREBASE_PROJECT_ID= Firebase Console -> Configurações do projeto -> Geral -> ID do projeto.
FIREBASE_CLIENT_EMAIL= Arquivo JSON da conta de serviço do Firebase (client_email).
FIREBASE_PRIVATE_KEY= Arquivo JSON da conta de serviço do Firebase (private_key).

Preencha os valores com as credenciais correspondentes ao projeto Firebase.

As outras variáveis necessárias devem seguir o exemplo do ".env.example".

POSTGRES_USER= Escolha um nome de usuário para o PostgreSQL.
POSTGRES_PASSWORD= Crie uma senha para o usuário do PostgreSQL.
POSTGRES_DB= Escolha o nome do banco de dados, por exemplo, faculdade.
DB_HOST= Utilize "localhost" na configuração atual.
DB_PORT= Utilize "5432", porta configurada no Docker Compose.

# 5. Iniciar o banco de dados

Inicie o Docker Desktop e logo após utilize:

docker compose up -d

Esse comando inicia os serviços do "docker-compose.yml".

# 6. Iniciar a API

npm.cmd start

Após a iniciar, a API estará disponível na porta configurada no projeto.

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