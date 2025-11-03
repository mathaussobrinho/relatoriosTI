-- Criar o banco de dados
CREATE DATABASE RelatoriosTI;
GO

USE RelatoriosTI;
GO

-- Criar tabela de Usuários
CREATE TABLE Usuarios (
    Id INT PRIMARY KEY IDENTITY(1,1),
    Email NVARCHAR(200) NOT NULL UNIQUE,
    Senha NVARCHAR(200) NOT NULL,
    EhAdministrador BIT NOT NULL DEFAULT 0,
    HoteisPermitidos NVARCHAR(MAX),
    DataCriacao DATETIME2 NOT NULL DEFAULT GETDATE(),
    
    INDEX IX_Email (Email)
);
GO

-- Criar tabela de Relatórios
CREATE TABLE Relatorios (
    Id INT PRIMARY KEY IDENTITY(1,1),
    HotelNome NVARCHAR(200) NOT NULL,
    DataGeracao DATETIME2 NOT NULL DEFAULT GETDATE(),
    QtdLicencasAntivirus INT NOT NULL,
    QtdLicencasOffice365Standard INT NOT NULL,
    QtdLicencasOffice365Basic INT NOT NULL,
    StatusPreventivas NVARCHAR(100) NOT NULL,
    DataRenovacaoAntivirus DATE NOT NULL,
    DataRenovacaoOffice365 DATE NOT NULL,
    OutrosContratos NVARCHAR(MAX),
    Tickets NVARCHAR(MAX) NOT NULL,
    CaminhoArquivoPdf NVARCHAR(500),
    MelhoriasProximoMes NVARCHAR(MAX),
    CriadoPorUsuarioId INT,
    
    INDEX IX_HotelNome (HotelNome),
    INDEX IX_DataGeracao (DataGeracao DESC),
    FOREIGN KEY (CriadoPorUsuarioId) REFERENCES Usuarios(Id)
);
GO

-- Inserir usuário administrador padrão
INSERT INTO Usuarios (Email, Senha, EhAdministrador, HoteisPermitidos, DataCriacao)
VALUES ('mathaus@admin', 'mathaus@123', 1, '[]', GETDATE());
GO

-- Inserir dados de exemplo (opcional)
INSERT INTO Relatorios (
    HotelNome, 
    QtdLicencasAntivirus, 
    QtdLicencasOffice365Standard, 
    QtdLicencasOffice365Basic,
    StatusPreventivas,
    DataRenovacaoAntivirus,
    DataRenovacaoOffice365,
    OutrosContratos,
    Tickets,
    MelhoriasProximoMes,
    CriadoPorUsuarioId
) VALUES (
    'Hotel Exemplo',
    50,
    30,
    20,
    'Em dia',
    '2026-03-15',
    '2026-06-20',
    'Backup Cloud - 15/12/2025',
    '[
        {
            "numeroTicket": "TK001",
            "resolucao": "Instalação de impressora realizada",
            "dataAbertura": "2025-10-01T09:00:00",
            "dataFechamento": "2025-10-01T10:30:00",
            "solicitante": "TRUL HOTEIS",
            "localSolicitante": "TRUL HOTEIS",
            "tipoAtendimento": "Infraestrutura",
            "analista": "Help Desk",
            "descricaoCompleta": "Solicitação de instalação de nova impressora no setor administrativo",
            "statusTicket": "Finalizado"
        },
        {
            "numeroTicket": "TK002",
            "resolucao": "Configuração de email concluída",
            "dataAbertura": "2025-10-02T14:00:00",
            "dataFechamento": "2025-10-02T14:45:00",
            "solicitante": "TRUL HOTEIS",
            "localSolicitante": "TRUL HOTEIS",
            "tipoAtendimento": "Sistemas",
            "analista": "Felipe Fiuza",
            "descricaoCompleta": "Configuração de email corporativo para novo colaborador",
            "statusTicket": "Finalizado"
        }
    ]',
    'Implementar novo sistema de backup automático e realizar treinamento da equipe',
    1
);
GO

-- Queries úteis para consultas

-- Buscar todos os relatórios de um hotel específico
-- SELECT * FROM Relatorios WHERE HotelNome = 'Hotel Exemplo' ORDER BY DataGeracao DESC;

-- Buscar relatórios dos últimos 30 dias
-- SELECT * FROM Relatorios WHERE DataGeracao >= DATEADD(DAY, -30, GETDATE()) ORDER BY DataGeracao DESC;

-- Listar todos os hotéis únicos
-- SELECT DISTINCT HotelNome FROM Relatorios ORDER BY HotelNome;

-- Buscar relatórios com renovações próximas (próximos 60 dias)
-- SELECT HotelNome, DataRenovacaoAntivirus, DataRenovacaoOffice365 
-- FROM Relatorios 
-- WHERE DataRenovacaoAntivirus <= DATEADD(DAY, 60, GETDATE()) 
--    OR DataRenovacaoOffice365 <= DATEADD(DAY, 60, GETDATE())
-- ORDER BY DataGeracao DESC;

-- Listar todos os usuários
-- SELECT * FROM Usuarios;

-- Verificar relatórios criados por usuário
-- SELECT u.Email, COUNT(r.Id) as TotalRelatorios
-- FROM Usuarios u
-- LEFT JOIN Relatorios r ON u.Id = r.CriadoPorUsuarioId
-- GROUP BY u.Email;