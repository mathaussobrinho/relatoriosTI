# Sistema de Relatórios de TI

Sistema completo para gerenciamento, visualização e geração de relatórios de TI em formato PDF. Permite importação de tickets via CSV, análise estatística, comparação de relatórios entre períodos e muito mais.

## 📋 Índice

- [Funcionalidades](#-funcionalidades)
- [Requisitos](#-requisitos)
- [Instalação](#-instalação)
- [Como Executar](#-como-executar)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [Uso do Sistema](#-uso-do-sistema)
- [Formato do CSV](#-formato-do-csv)
- [Configuração](#-configuração)
- [Login Padrão](#-login-padrão)

## ✨ Funcionalidades

- 📊 **Geração de Relatórios**: Criação de relatórios completos com dados de licenças, preventivas e tickets
- 📁 **Importação de CSV**: Importação de tickets diretamente do sistema Milvus via arquivo CSV
- 📈 **Gráficos e Estatísticas**: Visualização de dados através de gráficos interativos
- 📄 **Exportação PDF**: Geração de PDF profissional com todos os dados do relatório
- 🔍 **Filtros Avançados**: 
  - Ranking de quem mais abriu/fechou chamados
  - Estatísticas de SLA
  - Comparação entre múltiplos meses
- 👥 **Gerenciamento de Usuários**: Sistema de permissões e controle de acesso
- ✏️ **Edição de Relatórios**: Edição de relatórios não assinados
- ✅ **Assinatura Digital**: Sistema de aprovação de relatórios pelos usuários
- 🏢 **Multi-hotel**: Suporte para múltiplos hotéis com controle de acesso

## 🔧 Requisitos

### Backend
- [.NET 8.0 SDK](https://dotnet.microsoft.com/download/dotnet/8.0) ou superior
- SQLite (banco de dados embutido - não requer instalação adicional)

### Frontend
- [Node.js](https://nodejs.org/) 14.x ou superior
- [npm](https://www.npmjs.com/) ou [yarn](https://yarnpkg.com/)

## 🚀 Instalação

### 1. Clonar o Repositório

```bash
git clone <url-do-repositorio>
cd relatoriosTI
```

### 2. Configurar o Backend

1. Navegue até a pasta do backend:
```bash
cd backend/RelatoriosTI.API
```

2. As dependências do .NET são restauradas automaticamente ao executar. O banco SQLite será criado automaticamente na primeira execução.

### 3. Configurar o Frontend

1. Navegue até a pasta do frontend:
```bash
cd frontend
```

2. Instale as dependências:
```bash
npm install
```

## ▶️ Como Executar

### Executando o Backend (API)

1. Abra um terminal e navegue até a pasta do backend:
```bash
cd backend/RelatoriosTI.API
```

2. Execute o projeto:
```bash
dotnet run
```

3. A API estará disponível em:
   - **URL Base**: `http://localhost:5000`
   - **Swagger (Documentação)**: `http://localhost:5000/swagger`
   - **Health Check**: `http://localhost:5000/health`

> **Nota**: Na primeira execução, o banco de dados SQLite será criado automaticamente na pasta `backend/RelatoriosTI.API/RelatoriosTI.db` e as tabelas serão criadas através de migrations.

### Executando o Frontend

1. Abra um **novo terminal** e navegue até a pasta do frontend:
```bash
cd frontend
```

2. Execute o projeto:
```bash
npm start
```

3. O frontend estará disponível em:
   - **URL**: `http://localhost:3000`
   - A página abrirá automaticamente no navegador

> **Importante**: Mantenha ambos os terminais (backend e frontend) abertos durante o uso do sistema.

## 📁 Estrutura do Projeto

```
relatoriosTI/
├── backend/
│   └── RelatoriosTI.API/          # API ASP.NET Core
│       ├── Controllers/           # Controladores da API
│       ├── Data/                   # Contexto do Entity Framework
│       ├── Models/                 # Modelos de dados
│       ├── Services/               # Serviços (PDF, etc.)
│       ├── Migrations/             # Migrações do banco de dados
│       └── Program.cs              # Configuração principal
│
├── frontend/                      # Aplicação React
│   ├── src/
│   │   └── App.js                 # Componente principal
│   └── package.json               # Dependências do frontend
│
└── README.md                       # Este arquivo
```

## 💻 Uso do Sistema

### 1. Login

Ao acessar o sistema, faça login com as credenciais:
- **Email**: `mathaus@admin`
- **Senha**: `mathaus@123`

### 2. Criar um Relatório

1. Clique em **"Criar Novo Relatório"** no menu lateral
2. Preencha os campos:
   - Nome do Hotel
   - Quantidades de Licenças (Antivírus, Office 365)
   - Datas de Renovação
   - Status de Preventivas
   - Total de Máquinas e Preventivas Feitas
   - Melhorias Feitas
   - Melhorias para o Próximo Mês
   - Resumo do Mês

3. **Importar Tickets via CSV**:
   - Clique em "Importar Tickets (CSV do Milvus)"
   - Selecione o arquivo CSV (veja formato abaixo)
   - Os tickets serão processados automaticamente

4. Clique em **"Gerar Relatório"**

### 3. Visualizar Relatórios

1. Selecione um hotel no menu lateral
2. Clique em **"Visualizar"** em qualquer relatório da lista
3. Veja os gráficos, estatísticas e detalhes dos tickets
4. Use os filtros para análise avançada:
   - Ranking de Aberturas/Fechamentos
   - Estatísticas de SLA
   - Comparar múltiplos meses

### 4. Editar Relatório

1. Na lista de relatórios, clique em **"Editar"** (botão amarelo)
   - **Importante**: O botão só aparece se o relatório não foi assinado
2. Faça as alterações necessárias
3. Clique em **"Atualizar Relatório"**

### 5. Baixar PDF

1. Na lista de relatórios ou na visualização, clique em **"PDF"**
2. O PDF será gerado e baixado automaticamente
3. O PDF contém todas as informações do relatório formatadas

### 6. Assinar Relatório

1. Na visualização do relatório, role até a seção **"Aprovação do Relatório"**
2. Preencha seu nome
3. Marque a opção de aprovação
4. Clique em **"Assinar Relatório"**
5. Após assinado, o relatório não pode mais ser editado

### 7. Comparar Relatórios

1. Visualize um relatório
2. Na seção **"Comparar Relatórios (Múltiplos Meses)"**
3. Marque os relatórios que deseja comparar (mínimo 2)
4. Clique em **"Comparar"**
5. Veja a tabela comparativa com todas as estatísticas

### 8. Gerenciar Usuários (Apenas Administradores)

1. Clique no ícone de usuários no menu superior
2. Crie novos usuários ou gerencie existentes
3. Defina permissões e hotéis permitidos

## 📄 Formato do CSV

O sistema espera um arquivo CSV com as seguintes colunas (em ordem):

```
TICKET;CONTATO DO TICKET;DESCRIÇÃO DO TICKET;DATA DE CRIAÇÃO DO TICKET;
EMAIL SOLICITANTE;DATA DA SOLUÇÃO;STATUS DO TICKET;ASSUNTO;
RAZÃO SOCIAL DO CLIENTE;DESCRIÇÃO DA MESA DE TRABALHO;
DESCRIÇÃO DO SETOR;TEMPO GASTO SLA SOLUÇÃO;NOME DO OPERADOR;
SERVIÇO REALIZADO
```

### Exemplo de dados:

```csv
"227429";"Financeiro / Trul";"Descrição do problema...";"02/09/2025";
"financeiro@trulhoteis.com.br";"05/09/2025";"Finalizado";"Conferência VHF";
"TRUL HOTEIS";"Sistemas";"Assistente Financeiro";"24:32";"Felipe Fiuza";
"Serviço realizado descrito aqui..."
```

> **Nota**: O sistema remove automaticamente assinaturas legais de emails do campo "SERVIÇO REALIZADO".

## ⚙️ Configuração

### Backend

O arquivo `appsettings.json` contém as configurações principais:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Data Source=RelatoriosTI.db"
  }
}
```

**Configurações importantes**:
- O banco SQLite será criado automaticamente na pasta do projeto
- A porta padrão é `5000` (pode ser alterada via variável de ambiente `PORT`)
- CORS está configurado para aceitar requisições de `localhost:3000`, `localhost:5173` e `127.0.0.1:3000`

### Frontend

A URL da API pode ser configurada através de variável de ambiente:

Crie um arquivo `.env` na pasta `frontend/`:

```
REACT_APP_API_URL=http://localhost:5000
```

Se não configurado, o sistema usa `http://localhost:5000` por padrão.

## 🔑 Login Padrão

O sistema vem com um usuário administrador pré-configurado:

- **Email**: `mathaus@admin`
- **Senha**: `mathaus@123`
- **Tipo**: Administrador (acesso completo)

> **Importante**: Recomenda-se alterar a senha após o primeiro acesso em produção.

## 📦 Dependências Principais

### Backend
- **ASP.NET Core 8.0**: Framework web
- **Entity Framework Core**: ORM para banco de dados
- **SQLite**: Banco de dados (embutido)
- **QuestPDF**: Geração de PDFs
- **BCrypt.Net-Next**: Hash de senhas

### Frontend
- **React**: Biblioteca JavaScript
- **Recharts**: Gráficos e visualizações
- **PapaParse**: Parser de CSV
- **Lucide React**: Ícones
- **Tailwind CSS**: Estilização

## 🛠️ Desenvolvimento

### Executar Migrações (Backend)

Se precisar recriar o banco de dados:

```bash
cd backend/RelatoriosTI.API
dotnet ef database drop
dotnet ef database update
```

### Build para Produção (Frontend)

```bash
cd frontend
npm run build
```

Os arquivos compilados estarão na pasta `frontend/build/`.

## 📝 Notas Importantes

- ⚠️ **CORS**: Configurado apenas para desenvolvimento local. Em produção, ajuste as origens permitidas.
- 🔒 **Segurança**: Senhas são hasheadas com BCrypt antes de serem armazenadas.
- 📊 **Banco de Dados**: SQLite é usado para facilitar o desenvolvimento. Para produção, considere PostgreSQL ou SQL Server.
- 📄 **PDFs**: São gerados dinamicamente a cada requisição, garantindo dados atualizados.
- ✏️ **Edição**: Relatórios assinados não podem ser editados para manter a integridade dos dados.

## 🐛 Troubleshooting

### Backend não inicia
- Verifique se a porta 5000 está livre
- Certifique-se de ter o .NET 8.0 SDK instalado
- Verifique os logs no console

### Frontend não conecta ao backend
- Verifique se o backend está rodando em `http://localhost:5000`
- Confirme a configuração de CORS no backend
- Verifique a URL da API no frontend

### Erro ao importar CSV
- Verifique se o arquivo tem o formato correto
- Confirme que todas as colunas necessárias estão presentes
- Verifique o encoding do arquivo (deve ser UTF-8)

### Banco de dados não é criado
- Certifique-se de que tem permissões de escrita na pasta
- Execute as migrations manualmente: `dotnet ef database update`

## 📞 Suporte

Para dúvidas ou problemas, verifique:
1. Os logs do console (backend e frontend)
2. O Swagger em `http://localhost:5000/swagger` para testar a API
3. As mensagens de erro no navegador (F12 → Console)

## 📄 Licença

Este projeto é privado e destinado ao uso interno.

---

**Desenvolvido com ❤️ para gestão de relatórios de TI**
