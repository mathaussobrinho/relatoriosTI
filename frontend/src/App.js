import React, { useState, useEffect, useRef } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { FileText, Upload, Download, Calendar, AlertCircle, CheckCircle, LogOut, Users, Trash2, Eye, X, Pencil } from 'lucide-react';
import Papa from 'papaparse';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

// URL da API - altere aqui se necessário
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const App = () => {
  const [usuarioLogado, setUsuarioLogado] = useState(null);
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erroLogin, setErroLogin] = useState('');
  
  const [hoteis, setHoteis] = useState([]);
  const [hotelSelecionado, setHotelSelecionado] = useState('');
  const [relatorios, setRelatorios] = useState([]);
  const [relatorioAtual, setRelatorioAtual] = useState(null);
  const [estatisticas, setEstatisticas] = useState(null);
  const [view, setView] = useState('criar');
  const [filtros, setFiltros] = useState({
    rankingAberturas: null,
    rankingFechamentos: null,
    slaStats: null,
    relatorioComparacao: null
  });
  const [relatoriosComparacaoSelecionados, setRelatoriosComparacaoSelecionados] = useState([]);
  
  const [usuarios, setUsuarios] = useState([]);
  const [mostrarGerenciarUsuarios, setMostrarGerenciarUsuarios] = useState(false);
  const [novoUsuario, setNovoUsuario] = useState({
    email: '',
    senha: '',
    ehAdministrador: false,
    hoteisPermitidos: []
  });

  const [ticketDetalhado, setTicketDetalhado] = useState(null);
  const [editandoMelhorias, setEditandoMelhorias] = useState(false);
  const [textoMelhorias, setTextoMelhorias] = useState('');
  const [editandoRelatorio, setEditandoRelatorio] = useState(false);
  const [relatorioIdEditando, setRelatorioIdEditando] = useState(null);

  const [formData, setFormData] = useState({
    hotelNome: '',
    qtdLicencasAntivirus: 0,
    qtdLicencasOffice365Standard: 0,
    qtdLicencasOffice365Basic: 0,
    statusPreventivas: 'Em dia',
    dataRenovacaoAntivirus: '',
    dataRenovacaoOffice365: '',
    outrosContratos: '',
    melhoriasProximoMes: '',
    melhoriasFeitas: '',
    resumoMes: '',
    qtdMaquinasTotal: 0,
    qtdMaquinasPreventivasFeitas: 0,
    motivoPreventivasIncompletas: ''
  });

  const [tickets, setTickets] = useState([]);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const usuarioSalvo = localStorage.getItem('usuarioLogado');
    if (usuarioSalvo) {
      setUsuarioLogado(JSON.parse(usuarioSalvo));
    }
  }, []);

  useEffect(() => {
    if (usuarioLogado) {
      carregarHoteis();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usuarioLogado]);

  useEffect(() => {
    if (hotelSelecionado) {
      carregarRelatoriosPorHotel(hotelSelecionado);
    }
  }, [hotelSelecionado]);

  const fazerLogin = async () => {
    try {
     const response = await fetch(`${API_URL}/api/auth/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, senha })
});
      if (response.ok) {
        const usuario = await response.json();
        setUsuarioLogado(usuario);
        localStorage.setItem('usuarioLogado', JSON.stringify(usuario));
        setErroLogin('');
        if (!usuario.ehAdministrador) {
          setView('lista');
        }
      } else {
        setErroLogin('Email ou senha incorretos');
      }
    } catch (error) {
      setErroLogin('Erro ao fazer login');
    }
  };

  const fazerLogout = () => {
    setUsuarioLogado(null);
    localStorage.removeItem('usuarioLogado');
    setEmail('');
    setSenha('');
  };

  const carregarHoteis = async () => {
    try {
      const response = await fetch(`${API_URL}/api/relatorio`);

      const data = await response.json();
      
      if (usuarioLogado?.ehAdministrador) {
        setHoteis(data);
      } else {
        const hoteisPermitidos = data.filter(h => 
          usuarioLogado?.hoteisPermitidos.includes(h)
        );
        setHoteis(hoteisPermitidos);
      }
    } catch (error) {
      console.error('Erro ao carregar hotéis:', error);
    }
  };

  const carregarRelatoriosPorHotel = async (hotel) => {
    try {
      const response = await fetch(`${API_URL}/api/relatorio/hotel/${hotel}`);
      const data = await response.json();
      setRelatorios(data);
    } catch (error) {
      console.error('Erro ao carregar relatórios:', error);
    }
  };

  const carregarRelatorio = async (id) => {
    try {
      const [relatorioRes, estatisticasRes] = await Promise.all([
        fetch(`${API_URL}/api/relatorio/${id}`),
        fetch(`${API_URL}/api/relatorio/${id}/estatisticas`),

      ]);
      
      const relatorio = await relatorioRes.json();
      const stats = await estatisticasRes.json();
      
      setRelatorioAtual(relatorio);
      setEstatisticas(stats);
      setTextoMelhorias(relatorio.melhoriasProximoMes || '');
      setView('visualizar');
    } catch (error) {
      console.error('Erro ao carregar relatório:', error);
    }
  };

  const deletarRelatorio = async (id) => {
    if (!window.confirm('Tem certeza que deseja excluir este relatório?')) return;

    try {
      const response = await fetch(`${API_URL}/api/relatorio/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        alert('Relatório excluído com sucesso!');
        carregarRelatoriosPorHotel(hotelSelecionado);
        setView('lista');
      }
    } catch (error) {
      console.error('Erro ao deletar relatório:', error);
      alert('Erro ao deletar relatório');
    }
  };

  const salvarMelhorias = async () => {
    try {
      const response = await fetch(`${API_URL}/api/relatorio/${relatorioAtual.id}/melhorias`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(textoMelhorias)
      });

      if (response.ok) {
        alert('Melhorias salvas com sucesso!');
        setEditandoMelhorias(false);
        carregarRelatorio(relatorioAtual.id);
      }
    } catch (error) {
      console.error('Erro ao salvar melhorias:', error);
      alert('Erro ao salvar melhorias');
    }
  };

  // Função para remover assinatura legal de emails
  const limparAssinaturaLegal = (texto) => {
    if (!texto || texto === 'Não possui') return texto;
    
    // Padrão específico da assinatura Visotech (inclui todas as linguagens)
    // Remove desde "LEGAL NOTICE" ou "AVISO LEGAL" até o fim
    const padraoAssinatura = /(?:LEGAL NOTICE|AVISO LEGAL)[\s\S]*?Visotech[\s\S]*?(?:conteúdo|content|contenido)[\s\S]*$/gi;
    
    let textoLimpo = texto;
    
    // Remove o padrão completo da assinatura
    textoLimpo = textoLimpo.replace(padraoAssinatura, '');
    
    // Também remove se encontrar apenas "AVISO LEGAL" ou "LEGAL NOTICE" seguido de qualquer coisa até o fim
    textoLimpo = textoLimpo.replace(/(?:AVISO LEGAL|LEGAL NOTICE)[\s\S]*$/gi, '');
    
    // Remove múltiplas linhas vazias e espaços no final
    textoLimpo = textoLimpo.trim().replace(/\n{3,}/g, '\n\n').replace(/\s+$/, '');
    
    return textoLimpo || 'Não possui';
  };

  const processarCsv = (file) => {
  Papa.parse(file, {
    header: true,
    complete: (results) => {
      const ticketsMapeados = results.data
        .filter(row => row.TICKET)
        .map(row => {
          // Processar DATA DE CRIAÇÃO DO TICKET
          const dataAberturaPartes = row["DATA DE CRIAÇÃO DO TICKET"]?.split('/');
          const dataAbertura = dataAberturaPartes 
            ? `${dataAberturaPartes[2]}-${dataAberturaPartes[1]}-${dataAberturaPartes[0]}T09:00:00`
            : new Date().toISOString();
          
          // Processar DATA DA SOLUÇÃO
          let dataFechamento;
          if (row["DATA DA SOLUÇÃO"] && row["DATA DA SOLUÇÃO"] !== "Não possui") {
            const dataSolucaoPartes = row["DATA DA SOLUÇÃO"].split('/');
            dataFechamento = `${dataSolucaoPartes[2]}-${dataSolucaoPartes[1]}-${dataSolucaoPartes[0]}T17:00:00`;
          } else {
            // Se não tem data de solução, usa mesma data de abertura às 17h
            dataFechamento = dataAbertura.replace('09:00:00', '17:00:00');
          }

          // Pegar primeiro email do solicitante (caso tenha múltiplos)
          const emailSolicitante = row["EMAIL SOLICITANTE"]?.split(',')[0] || 'Não informado';

          // Limpar assinatura legal do serviço realizado
          const servicoRealizado = limparAssinaturaLegal(row["SERVIÇO REALIZADO"] || 'Não possui');

          return {
            numeroTicket: row.TICKET?.toString() || 'N/A',
            resolucao: servicoRealizado,
            dataAbertura: dataAbertura,
            dataFechamento: dataFechamento,
            solicitante: row["CONTATO DO TICKET"] || 'Não informado',
            localSolicitante: row["RAZÃO SOCIAL DO CLIENTE"] || 'TRUL HOTEIS',
            tipoAtendimento: row["DESCRIÇÃO DA MESA DE TRABALHO"] || 'Sistemas',
            analista: row["NOME DO OPERADOR"] || row["CONTATO DO TICKET"] || 'Não atribuído',
            descricaoCompleta: row["DESCRIÇÃO DO TICKET"] || '',
            statusTicket: row["STATUS DO TICKET"] || 'Desconhecido',
            emailSolicitante: emailSolicitante,
            assunto: row["ASSUNTO"] || 'Sem assunto',
            setor: row["DESCRIÇÃO DO SETOR"] || 'Não possui',
            tempoSLA: row["TEMPO GASTO SLA SOLUÇÃO"] || 'Não possui',
            nomeOperador: row["NOME DO OPERADOR"] || 'Não informado'
          };
        });
      
      setTickets(ticketsMapeados);
      alert(`${ticketsMapeados.length} ticket(s) processado(s) com sucesso!`);
    },
    error: (error) => {
      console.error('Erro ao processar CSV:', error);
      alert('Erro ao processar arquivo CSV');
    }
  });
};

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      processarCsv(file);
    }
  };

  const carregarDadosParaEdicao = async (id) => {
    try {
      const [relatorioRes, estatisticasRes] = await Promise.all([
        fetch(`${API_URL}/api/relatorio/${id}`),
        fetch(`${API_URL}/api/relatorio/${id}/estatisticas`),
      ]);
      
      const relatorio = await relatorioRes.json();
      const stats = await estatisticasRes.json();
      
      // Preencher o formulário com os dados do relatório
      setFormData({
        hotelNome: relatorio.hotelNome,
        qtdLicencasAntivirus: relatorio.qtdLicencasAntivirus,
        qtdLicencasOffice365Standard: relatorio.qtdLicencasOffice365Standard,
        qtdLicencasOffice365Basic: relatorio.qtdLicencasOffice365Basic,
        statusPreventivas: relatorio.statusPreventivas,
        dataRenovacaoAntivirus: relatorio.dataRenovacaoAntivirus ? new Date(relatorio.dataRenovacaoAntivirus).toISOString().split('T')[0] : '',
        dataRenovacaoOffice365: relatorio.dataRenovacaoOffice365 ? new Date(relatorio.dataRenovacaoOffice365).toISOString().split('T')[0] : '',
        outrosContratos: relatorio.outrosContratos || '',
        melhoriasProximoMes: relatorio.melhoriasProximoMes || '',
        melhoriasFeitas: relatorio.melhoriasFeitas || '',
        resumoMes: relatorio.resumoMes || '',
        qtdMaquinasTotal: relatorio.qtdMaquinasTotal,
        qtdMaquinasPreventivasFeitas: relatorio.qtdMaquinasPreventivasFeitas,
        motivoPreventivasIncompletas: relatorio.motivoPreventivasIncompletas || ''
      });
      
      setTickets(relatorio.tickets || []);
      setEditandoRelatorio(true);
      setRelatorioIdEditando(id);
      setView('criar');
    } catch (error) {
      console.error('Erro ao carregar dados para edição:', error);
      alert('Erro ao carregar dados do relatório para edição');
    }
  };

  const gerarRelatorio = async () => {
    if (!formData.hotelNome || tickets.length === 0) {
      alert('Preencha o nome do hotel e adicione tickets!');
      return;
    }

    try {
      const url = editandoRelatorio 
        ? `${API_URL}/api/relatorio/${relatorioIdEditando}`
        : `${API_URL}/api/relatorio/gerar`;
      
      const method = editandoRelatorio ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          tickets: tickets,
          criadoPorUsuarioId: usuarioLogado.id
        })
      });

      if (response.ok) {
        const relatorio = await response.json();
        alert(editandoRelatorio ? 'Relatório atualizado com sucesso!' : 'Relatório gerado com sucesso!');
        carregarHoteis();
        setTickets([]);
        setEditandoRelatorio(false);
        setRelatorioIdEditando(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
        carregarRelatorio(relatorio.id);
      } else {
        const error = await response.json();
        alert(error.message || 'Erro ao salvar relatório');
      }
    } catch (error) {
      console.error('Erro ao gerar relatório:', error);
      alert('Erro ao gerar relatório');
    }
  };

  const baixarPdf = async (id) => {
    try {
      const response = await fetch(`${API_URL}/api/relatorio/${id}/pdf`);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `relatorio_${id}.pdf`;
      a.click();
    } catch (error) {
      console.error('Erro ao baixar PDF:', error);
      alert('Erro ao baixar PDF');
    }
  };

  const carregarUsuarios = async () => {
    try {
      const response = await fetch(`${API_URL}/api/auth/usuarios`);
      const data = await response.json();
      setUsuarios(data);
    } catch (error) {
      console.error('Erro ao carregar usuários:', error);
    }
  };

  const carregarFiltros = async () => {
    if (!relatorioAtual) return;
    
    try {
      const [aberturas, fechamentos, sla] = await Promise.all([
        fetch(`${API_URL}/api/relatorio/filtros/aberturas?relatorioId=${relatorioAtual.id}`).then(r => r.json()),
        fetch(`${API_URL}/api/relatorio/filtros/fechamentos?relatorioId=${relatorioAtual.id}`).then(r => r.json()),
        fetch(`${API_URL}/api/relatorio/filtros/sla?relatorioId=${relatorioAtual.id}`).then(r => r.json())
      ]);
      
      setFiltros({
        rankingAberturas: aberturas,
        rankingFechamentos: fechamentos,
        slaStats: sla,
        relatorioComparacao: null,
        relatoriosComparacaoMultiplos: null
      });
    } catch (error) {
      console.error('Erro ao carregar filtros:', error);
    }
  };

  const compararRelatorios = async (id1, id2) => {
    try {
      const response = await fetch(`${API_URL}/api/relatorio/comparar?relatorio1Id=${id1}&relatorio2Id=${id2}`);
      const data = await response.json();
      setFiltros(prev => ({ ...prev, relatorioComparacao: data }));
    } catch (error) {
      console.error('Erro ao comparar relatórios:', error);
    }
  };

  const compararMultiplosRelatorios = async (ids) => {
    if (ids.length < 2) {
      alert('Selecione pelo menos 2 relatórios para comparar');
      return;
    }
    try {
      const idsParam = ids.join(',');
      const response = await fetch(`${API_URL}/api/relatorio/comparar-multiplos?ids=${idsParam}`);
      const data = await response.json();
      setFiltros(prev => ({ ...prev, relatoriosComparacaoMultiplos: data }));
    } catch (error) {
      console.error('Erro ao comparar múltiplos relatórios:', error);
      alert('Erro ao comparar relatórios');
    }
  };

  const criarUsuario = async () => {
    try {
      const response = await fetch(`${API_URL}/api/auth/usuarios`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(novoUsuario)
      });

      if (response.ok) {
        alert('Usuário criado com sucesso!');
        carregarUsuarios();
        setNovoUsuario({
          email: '',
          senha: '',
          ehAdministrador: false,
          hoteisPermitidos: []
        });
      } else {
        const error = await response.json();
        alert(error.message || 'Erro ao criar usuário');
      }
    } catch (error) {
      console.error('Erro ao criar usuário:', error);
      alert('Erro ao criar usuário');
    }
  };

  const deletarUsuario = async (id) => {
    if (!window.confirm('Tem certeza que deseja excluir este usuário?')) return;

    try {
      const response = await fetch(`${API_URL}/api/auth/usuarios/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        alert('Usuário excluído com sucesso!');
        carregarUsuarios();
      }
    } catch (error) {
      console.error('Erro ao deletar usuário:', error);
      alert('Erro ao deletar usuário');
    }
  };

  if (!usuarioLogado) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center p-6 relative overflow-hidden">
        {/* Logo Visotech no topo esquerdo - aumentada 2.5x */}
        <div className="absolute top-6 left-6 z-10">
          <img 
            src="/Arte Sistema/logo1.png" 
            alt="Visotech tecnologia" 
            className="h-[240px] object-contain"
          />
        </div>

        {/* Container principal - card centralizado */}
        <div className="w-full flex items-center justify-center relative z-40">
          {/* Card de login centralizado */}
          <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md relative z-40">
          <div className="text-center mb-8">
            <img 
              src="/Arte Sistema/icon.png" 
              alt="Ícone Sistema" 
              className="mx-auto mb-4 h-16 w-16 object-contain"
            />
            <h1 className="text-3xl font-bold text-gray-800">Sistema de Relatórios</h1>
            <p className="text-gray-600 mt-2">Faça login para continuar</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && fazerLogin()}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="seu@email.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">Senha</label>
              <input
                type="password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && fazerLogin()}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="••••••••"
              />
            </div>

            {erroLogin && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                {erroLogin}
              </div>
            )}

            <button
              onClick={fazerLogin}
              className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
            >
              Entrar
            </button>
          </div>
          </div>
        </div>

        {/* Personagem Tony - lado direito, pés no chão, cabeça quase no topo */}
        <div className="hidden lg:flex absolute bottom-0 z-30" style={{ right: 'calc(2rem - 10cm)' }}>
          <img 
            src="/Arte Sistema/Tony.png" 
            alt="Tony" 
            className="w-auto object-contain"
            style={{ height: 'calc(100vh - 48px)', objectPosition: 'bottom' }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-blue-600 text-white p-6 shadow-lg">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <img 
              src="/Arte Sistema/logo1.png" 
              alt="Visotech tecnologia" 
              className="h-[120px] object-contain"
            />
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-3">
                Sistema de Relatórios de TI
              </h1>
              <p className="text-blue-100 mt-1">
                {usuarioLogado.ehAdministrador ? 'Administrador' : 'Usuário'} - {usuarioLogado.email}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex gap-3">
              {usuarioLogado.ehAdministrador && (
                <button
                  onClick={() => {
                    setMostrarGerenciarUsuarios(true);
                    carregarUsuarios();
                  }}
                  className="px-4 py-2 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition flex items-center gap-2"
                >
                  <Users size={20} />
                  Gerenciar Usuários
                </button>
              )}
              <button
                onClick={fazerLogout}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition flex items-center gap-2"
              >
                <LogOut size={20} />
                Sair
              </button>
            </div>
            {/* Setas decorativas */}
            <div className="flex items-center gap-3 ml-4">
              <img 
                src="/Arte Sistema/8.png" 
                alt="Seta decorativa" 
                className="h-16 w-16 object-contain opacity-80"
              />
              <img 
                src="/Arte Sistema/9.png" 
                alt="Seta decorativa" 
                className="h-16 w-16 object-contain opacity-80"
              />
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-6 pb-24">
        <div className="flex gap-6">
          <aside className="w-64 bg-white rounded-lg shadow-md p-6 flex-shrink-0">
            <nav className="space-y-3">
              {usuarioLogado.ehAdministrador && (
                <button
                  onClick={() => setView('criar')}
                  className={`w-full text-left px-4 py-3 rounded-lg transition ${
                    view === 'criar' ? 'bg-blue-500 text-white' : 'hover:bg-gray-100'
                  }`}
                >
                  Criar Relatório
                </button>
              )}
              
              <div className="pt-6 border-t border-gray-200">
                <h3 className="text-sm font-semibold text-gray-500 px-4 mb-4 uppercase tracking-wide">HOTÉIS</h3>
                <div className="space-y-2">
                  {hoteis.map((hotel, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setHotelSelecionado(hotel);
                        setView('lista');
                      }}
                      className={`w-full text-left px-4 py-3 rounded-lg transition hover:bg-gray-100 ${
                        hotelSelecionado === hotel ? 'bg-gray-100 font-medium' : ''
                      }`}
                    >
                      {hotel}
                    </button>
                  ))}
                </div>
              </div>
            </nav>
          </aside>

          <main className="flex-1 space-y-6">
            {view === 'criar' && (
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-800">
                  {editandoRelatorio ? 'Editar Relatório' : 'Criar Novo Relatório'}
                </h2>
                {editandoRelatorio && (
                  <p className="text-sm text-gray-600 mt-2">
                    Você está editando um relatório. Todas as alterações serão salvas ao clicar em "Atualizar Relatório".
                  </p>
                )}
              </div>
            )}

            {view === 'criar' && usuarioLogado.ehAdministrador && (
              <div className="bg-white rounded-lg shadow-md p-8 space-y-8">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">Nome do Hotel</label>
                    <input
                      type="text"
                      value={formData.hotelNome}
                      onChange={(e) => setFormData({...formData, hotelNome: e.target.value})}
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="Ex: Hotel Central"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Status Preventivas</label>
                    <select
                      value={formData.statusPreventivas}
                      onChange={(e) => setFormData({...formData, statusPreventivas: e.target.value})}
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option>Em dia</option>
                      <option>Atrasado</option>
                      <option>Não realizado</option>
                    </select>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-lg mb-3">Licenças</h3>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Antivírus</label>
                      <input
                        type="number"
                        value={formData.qtdLicencasAntivirus}
                        onChange={(e) => setFormData({...formData, qtdLicencasAntivirus: parseInt(e.target.value) || 0})}
                        className="w-full px-4 py-2 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Office 365 Standard</label>
                      <input
                        type="number"
                        value={formData.qtdLicencasOffice365Standard}
                        onChange={(e) => setFormData({...formData, qtdLicencasOffice365Standard: parseInt(e.target.value) || 0})}
                        className="w-full px-4 py-2 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Office 365 Basic</label>
                      <input
                        type="number"
                        value={formData.qtdLicencasOffice365Basic}
                        onChange={(e) => setFormData({...formData, qtdLicencasOffice365Basic: parseInt(e.target.value) || 0})}
                        className="w-full px-4 py-2 border rounded-lg"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-lg mb-3">Datas de Renovação</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Antivírus</label>
                      <input
                        type="date"
                        value={formData.dataRenovacaoAntivirus}
                        onChange={(e) => setFormData({...formData, dataRenovacaoAntivirus: e.target.value})}
                        className="w-full px-4 py-2 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Office 365</label>
                      <input
                        type="date"
                        value={formData.dataRenovacaoOffice365}
                        onChange={(e) => setFormData({...formData, dataRenovacaoOffice365: e.target.value})}
                        className="w-full px-4 py-2 border rounded-lg"
                      />
                    </div>
                  </div>
                  <div className="mt-4">
                    <label className="block text-sm font-medium mb-2">Outros Contratos</label>
                    <textarea
                      value={formData.outrosContratos}
                      onChange={(e) => setFormData({...formData, outrosContratos: e.target.value})}
                      className="w-full px-4 py-2 border rounded-lg"
                      rows={3}
                      placeholder="Ex: Backup Cloud - 15/03/2026"
                    />
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                    <Upload size={20} />
                    Importar Tickets (CSV do Milvus)
                  </h3>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv"
                    onChange={handleFileUpload}
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                  {tickets.length > 0 && (
                    <div className="mt-3 p-4 bg-green-100 border border-green-400 rounded-lg">
                      <p className="text-green-800 font-semibold">
                        ✓ {tickets.length} ticket(s) carregado(s) com sucesso!
                      </p>
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="font-semibold text-lg mb-3">Preventivas Detalhadas</h3>
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Total de Máquinas</label>
                      <input
                        type="number"
                        value={formData.qtdMaquinasTotal}
                        onChange={(e) => setFormData({...formData, qtdMaquinasTotal: parseInt(e.target.value) || 0})}
                        className="w-full px-4 py-2 border rounded-lg"
                        min="0"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Máquinas com Preventivas Feitas</label>
                      <input
                        type="number"
                        value={formData.qtdMaquinasPreventivasFeitas}
                        onChange={(e) => setFormData({...formData, qtdMaquinasPreventivasFeitas: parseInt(e.target.value) || 0})}
                        className="w-full px-4 py-2 border rounded-lg"
                        min="0"
                        max={formData.qtdMaquinasTotal}
                      />
                    </div>
                    <div className="flex items-end">
                      {formData.qtdMaquinasTotal > 0 && (
                        <div className="w-full p-3 bg-blue-50 rounded-lg">
                          <p className="text-sm text-gray-600">Percentual</p>
                          <p className="text-2xl font-bold text-blue-600">
                            {((formData.qtdMaquinasPreventivasFeitas / formData.qtdMaquinasTotal) * 100).toFixed(1)}%
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                  {formData.qtdMaquinasTotal > 0 && formData.qtdMaquinasPreventivasFeitas < formData.qtdMaquinasTotal && (
                    <div>
                      <label className="block text-sm font-medium mb-2">Motivo das Preventivas Incompletas</label>
                      <textarea
                        value={formData.motivoPreventivasIncompletas}
                        onChange={(e) => setFormData({...formData, motivoPreventivasIncompletas: e.target.value})}
                        className="w-full px-4 py-2 border rounded-lg"
                        rows={2}
                        placeholder="Descreva o motivo pelo qual não foram feitas preventivas em todas as máquinas..."
                      />
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="font-semibold text-lg mb-3">Melhorias para o Próximo Mês</h3>
                  <textarea
                    value={formData.melhoriasProximoMes}
                    onChange={(e) => setFormData({...formData, melhoriasProximoMes: e.target.value})}
                    className="w-full px-4 py-2 border rounded-lg"
                    rows={4}
                    placeholder="Descreva as melhorias planejadas..."
                  />
                </div>

                <div>
                  <h3 className="font-semibold text-lg mb-3">Melhorias Feitas</h3>
                  <textarea
                    value={formData.melhoriasFeitas}
                    onChange={(e) => setFormData({...formData, melhoriasFeitas: e.target.value})}
                    className="w-full px-4 py-2 border rounded-lg"
                    rows={4}
                    placeholder="Descreva as melhorias que foram implementadas..."
                  />
                </div>

                <div>
                  <h3 className="font-semibold text-lg mb-3">Resumo do Mês</h3>
                  <textarea
                    value={formData.resumoMes}
                    onChange={(e) => setFormData({...formData, resumoMes: e.target.value})}
                    className="w-full px-4 py-2 border rounded-lg"
                    rows={6}
                    placeholder="Faça um resumo de tudo que foi feito no mês..."
                  />
                </div>

                <button
                  onClick={gerarRelatorio}
                  className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition text-lg"
                >
                  {editandoRelatorio ? 'Atualizar Relatório' : 'Gerar Relatório'}
                </button>
              </div>
            )}

            {view === 'lista' && (
              <div className="bg-white rounded-lg shadow-md p-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-8">
                  Relatórios - {hotelSelecionado}
                </h2>
                <div className="space-y-6">
                  {relatorios.map((rel) => (
                    <div
                      key={rel.id}
                      className="flex items-center justify-between p-6 border rounded-lg hover:bg-gray-50 transition shadow-sm"
                    >
                      <div className="flex-1 pr-6">
                        <p className="font-semibold text-lg mb-2">{rel.hotelNome}</p>
                        <p className="text-sm text-gray-500">
                          {new Date(rel.dataGeracao).toLocaleDateString('pt-BR')} às {new Date(rel.dataGeracao).toLocaleTimeString('pt-BR')}
                        </p>
                      </div>
                      <div className="flex gap-3">
                        <button
                          onClick={() => carregarRelatorio(rel.id)}
                          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2"
                        >
                          <Eye size={16} />
                          Visualizar
                        </button>
                        {usuarioLogado.ehAdministrador && (
                          <button
                            onClick={() => carregarDadosParaEdicao(rel.id)}
                            disabled={rel.relatorioAprovado || rel.dataAssinatura}
                            className={`px-4 py-2 rounded-lg flex items-center gap-2 transition ${
                              rel.relatorioAprovado || rel.dataAssinatura
                                ? 'bg-gray-400 text-gray-700 cursor-not-allowed'
                                : 'bg-yellow-500 text-white hover:bg-yellow-600'
                            }`}
                          >
                            <Pencil size={16} />
                            Editar
                          </button>
                        )}
                        <button
                          onClick={() => baixarPdf(rel.id)}
                          className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 flex items-center gap-2"
                        >
                          <Download size={16} />
                          PDF
                        </button>
                        {usuarioLogado.ehAdministrador && (
                          <button
                            onClick={() => deletarRelatorio(rel.id)}
                            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 flex items-center gap-2"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {view === 'visualizar' && relatorioAtual && estatisticas && (
              <div className="space-y-8">
                <div className="bg-white rounded-lg shadow-md p-8">
                  <div className="flex justify-between items-start mb-8">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-800 mb-2">{relatorioAtual.hotelNome}</h2>
                      <p className="text-gray-500">
                        Gerado em {new Date(relatorioAtual.dataGeracao).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={() => setView('filtros')}
                        className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2"
                      >
                        <FileText size={20} />
                        Filtros Avançados
                      </button>
                      <button
                        onClick={() => baixarPdf(relatorioAtual.id)}
                        className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 flex items-center gap-2"
                      >
                        <Download size={20} />
                        Baixar PDF
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-6 mb-8">
                    <div className="bg-blue-50 p-6 rounded-lg">
                      <p className="text-sm text-gray-600 mb-2">Antivírus</p>
                      <p className="text-3xl font-bold text-blue-600">{relatorioAtual.qtdLicencasAntivirus}</p>
                    </div>
                    <div className="bg-green-50 p-6 rounded-lg">
                      <p className="text-sm text-gray-600 mb-2">Office 365 Standard</p>
                      <p className="text-3xl font-bold text-green-600">{relatorioAtual.qtdLicencasOffice365Standard}</p>
                    </div>
                    <div className="bg-purple-50 p-6 rounded-lg">
                      <p className="text-sm text-gray-600 mb-2">Office 365 Basic</p>
                      <p className="text-3xl font-bold text-purple-600">{relatorioAtual.qtdLicencasOffice365Basic}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6 mb-6">
                    <div className="border rounded-lg p-6">
                      <h3 className="font-semibold mb-3 flex items-center gap-2">
                        {relatorioAtual.statusPreventivas === 'Em dia' ? (
                          <CheckCircle className="text-green-500" size={20} />
                        ) : (
                          <AlertCircle className="text-red-500" size={20} />
                        )}
                        Preventivas
                      </h3>
                      <p className={`text-lg font-semibold ${
                        relatorioAtual.statusPreventivas === 'Em dia' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {relatorioAtual.statusPreventivas}
                      </p>
                    </div>

                    <div className="border rounded-lg p-4">
                      <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <Calendar size={20} />
                        Renovações
                      </h3>
                      <div className="space-y-1 text-sm">
                        <p>Antivírus: {new Date(relatorioAtual.dataRenovacaoAntivirus).toLocaleDateString('pt-BR')}</p>
                        <p>Office 365: {new Date(relatorioAtual.dataRenovacaoOffice365).toLocaleDateString('pt-BR')}</p>
                        {relatorioAtual.outrosContratos && (
                          <p className="text-gray-600">{relatorioAtual.outrosContratos}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Gráfico Pizza de Preventivas */}
                  {relatorioAtual.qtdMaquinasTotal > 0 && (
                    <div className="bg-blue-50 rounded-lg p-4">
                      <h3 className="font-semibold mb-3">Status das Preventivas</h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <p className="text-sm text-gray-600">Total de Máquinas: <span className="font-semibold">{relatorioAtual.qtdMaquinasTotal}</span></p>
                          <p className="text-sm text-gray-600">Preventivas Feitas: <span className="font-semibold text-green-600">{relatorioAtual.qtdMaquinasPreventivasFeitas}</span></p>
                          <p className="text-sm text-gray-600">Pendentes: <span className="font-semibold text-red-600">{relatorioAtual.qtdMaquinasTotal - relatorioAtual.qtdMaquinasPreventivasFeitas}</span></p>
                          <p className="text-lg font-bold text-blue-600">
                            {((relatorioAtual.qtdMaquinasPreventivasFeitas / relatorioAtual.qtdMaquinasTotal) * 100).toFixed(1)}% Concluído
                          </p>
                          {relatorioAtual.motivoPreventivasIncompletas && (
                            <p className="text-sm text-gray-600 mt-2">
                              <span className="font-semibold">Motivo:</span> {relatorioAtual.motivoPreventivasIncompletas}
                            </p>
                          )}
                        </div>
                        <div>
                          <ResponsiveContainer width="100%" height={200}>
                            <PieChart>
                              <Pie
                                data={[
                                  { name: 'Feitas', value: relatorioAtual.qtdMaquinasPreventivasFeitas },
                                  { name: 'Pendentes', value: relatorioAtual.qtdMaquinasTotal - relatorioAtual.qtdMaquinasPreventivasFeitas }
                                ]}
                                dataKey="value"
                                cx="50%"
                                cy="50%"
                                outerRadius={70}
                                label
                              >
                                <Cell fill="#10B981" />
                                <Cell fill="#EF4444" />
                              </Pie>
                              <Tooltip />
                              <Legend />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-xl font-bold mb-4">Resumo de Chamados</h3>
                  <div className="grid grid-cols-4 gap-4 mb-6">
                    <div className="bg-gray-50 p-4 rounded-lg text-center">
                      <p className="text-gray-600 text-sm">Total</p>
                      <p className="text-3xl font-bold text-gray-800">{estatisticas.totalChamados}</p>
                    </div>
                    <div className="bg-blue-50 p-4 rounded-lg text-center">
                      <p className="text-gray-600 text-sm">Estatísticas de SLA</p>
                      <p className="text-3xl font-bold text-blue-600">{estatisticas.tempoMedioSLA?.toFixed(2) || '0.00'}</p>
                      <p className="text-xs text-gray-500 mt-1">horas (média)</p>
                      <p className="text-sm text-gray-600 mt-2">Total com SLA: {estatisticas.totalComSLA || 0}</p>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg text-center">
                      <p className="text-gray-600 text-sm">Tipos de Atendimento</p>
                      <p className="text-3xl font-bold text-green-600">{estatisticas.chamadosPorTipo.length}</p>
                    </div>
                    <div className="bg-purple-50 p-4 rounded-lg text-center">
                      <p className="text-gray-600 text-sm">Solicitantes</p>
                      <p className="text-3xl font-bold text-purple-600">{estatisticas.chamadosPorSolicitante.length}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-xl font-bold mb-4">Chamados por Solicitante</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={estatisticas.chamadosPorSolicitante}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="solicitante" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="quantidade" fill="#3B82F6" name="Quantidade de Chamados" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-xl font-bold mb-4">Chamados por Analista</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={estatisticas.chamadosPorAnalista}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="analista" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="quantidade" fill="#10B981" name="Quantidade Atendida" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-xl font-bold mb-4">Chamados por Tipo de Atendimento</h3>
                  <div className="grid grid-cols-2 gap-6">
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={estatisticas.chamadosPorTipo}
                          dataKey="quantidade"
                          nameKey="tipo"
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          label
                        >
                          {estatisticas.chamadosPorTipo.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>

                    <div className="flex items-center">
                      <div className="space-y-3 w-full">
                        {estatisticas.chamadosPorTipo.map((item, idx) => (
                          <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center gap-3">
                              <div 
                                className="w-4 h-4 rounded"
                                style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                              />
                              <span className="font-medium">{item.tipo}</span>
                            </div>
                            <span className="text-lg font-bold">{item.quantidade}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-xl font-bold mb-4">Ranking de Chamados por Assunto</h3>
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart
                      layout="vertical"
                      data={estatisticas.chamadosPorAssunto || []}
                      margin={{ top: 20, right: 30, left: 150, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis 
                        dataKey="assunto" 
                        type="category" 
                        width={200} 
                        tick={{ fontSize: 10 }}
                        interval={0}
                      />
                      <Tooltip />
                      <Legend />
                      <Bar 
                        dataKey="quantidade" 
                        fill="#3B82F6" 
                        name="Quantidade de Chamados"
                        radius={[0, 4, 4, 0]}
                      >
                        {(estatisticas.chamadosPorAssunto || []).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-xl font-bold mb-4">Detalhes dos Tickets</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-2 text-left">Número</th>
                          <th className="px-4 py-2 text-left">Tipo</th>
                          <th className="px-4 py-2 text-left">Solicitante</th>
                          <th className="px-4 py-2 text-left">Analista</th>
                          <th className="px-4 py-2 text-left">Abertura</th>
                          <th className="px-4 py-2 text-left">Status</th>
                          <th className="px-4 py-2 text-left">Ações</th>
                        </tr>
                      </thead>
                      <tbody>
                        {relatorioAtual.tickets.map((ticket, idx) => {
                          const abertura = new Date(ticket.dataAbertura);
                          
                          return (
                            <tr key={idx} className="border-t hover:bg-gray-50">
                              <td className="px-4 py-3 font-mono text-sm">{ticket.numeroTicket}</td>
                              <td className="px-4 py-3">{ticket.tipoAtendimento}</td>
                              <td className="px-4 py-3 font-medium">{ticket.solicitante}</td>
                              <td className="px-4 py-3 text-blue-600">{ticket.analista}</td>
                              <td className="px-4 py-3 text-sm">{abertura.toLocaleDateString('pt-BR')}</td>
                              <td className="px-4 py-3">
                                <span className={`px-2 py-1 rounded text-xs ${
                                  ticket.statusTicket === 'Finalizado' 
                                    ? 'bg-green-100 text-green-800' 
                                    : 'bg-yellow-100 text-yellow-800'
                                }`}>
                                  {ticket.statusTicket}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <button
                                  onClick={() => setTicketDetalhado(ticket)}
                                  className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm"
                                >
                                  Ver Detalhes
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold">Melhorias para o Próximo Mês</h3>
                    {usuarioLogado.ehAdministrador && !editandoMelhorias && (
                      <button
                        onClick={() => setEditandoMelhorias(true)}
                        className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                      >
                        Editar
                      </button>
                    )}
                  </div>
                  
                  {editandoMelhorias ? (
                    <div className="space-y-3">
                      <textarea
                        value={textoMelhorias}
                        onChange={(e) => setTextoMelhorias(e.target.value)}
                        className="w-full px-4 py-2 border rounded-lg"
                        rows={6}
                        placeholder="Descreva as melhorias planejadas para o próximo mês..."
                      />
                      <div className="flex gap-3">
                        <button
                          onClick={salvarMelhorias}
                          className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
                        >
                          Salvar
                        </button>
                        <button
                          onClick={() => {
                            setEditandoMelhorias(false);
                            setTextoMelhorias(relatorioAtual.melhoriasProximoMes || '');
                          }}
                          className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 bg-gray-50 rounded-lg">
                      {textoMelhorias ? (
                        <p className="whitespace-pre-wrap">{textoMelhorias}</p>
                      ) : (
                        <p className="text-gray-500 italic">Nenhuma melhoria cadastrada</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Melhorias Feitas */}
                {relatorioAtual.melhoriasFeitas && (
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <h3 className="text-xl font-bold mb-4">Melhorias Feitas</h3>
                    <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                      <p className="whitespace-pre-wrap">{relatorioAtual.melhoriasFeitas}</p>
                    </div>
                  </div>
                )}

                {/* Resumo do Mês */}
                {relatorioAtual.resumoMes && (
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <h3 className="text-xl font-bold mb-4">Resumo do Mês</h3>
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <p className="whitespace-pre-wrap">{relatorioAtual.resumoMes}</p>
                    </div>
                  </div>
                )}

                {/* Assinatura/Aprovação */}
                {!usuarioLogado.ehAdministrador && (
                  <div className="bg-white rounded-lg shadow-md p-6 border-2 border-blue-200">
                    <h3 className="text-xl font-bold mb-4">Aprovação do Relatório</h3>
                    {relatorioAtual.relatorioAprovado ? (
                      <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                        <div className="flex items-center gap-3 mb-2">
                          <CheckCircle className="text-green-600" size={24} />
                          <div>
                            <p className="font-semibold text-green-800">Relatório Aprovado</p>
                            <p className="text-sm text-gray-600">
                              Por: {relatorioAtual.assinaturaUsuarioNome || usuarioLogado.email}
                            </p>
                            {relatorioAtual.dataAssinatura && (
                              <p className="text-sm text-gray-600">
                                Em: {new Date(relatorioAtual.dataAssinatura).toLocaleDateString('pt-BR')} às {new Date(relatorioAtual.dataAssinatura).toLocaleTimeString('pt-BR')}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <p className="text-gray-600">Por favor, revise o relatório e confirme sua aprovação abaixo.</p>
                        <button
                          onClick={async () => {
                            try {
                              const response = await fetch(`${API_URL}/api/relatorio/${relatorioAtual.id}/assinar`, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                  nomeUsuario: usuarioLogado.email,
                                  aprovado: true
                                })
                              });
                              if (response.ok) {
                                alert('Relatório aprovado com sucesso!');
                                carregarRelatorio(relatorioAtual.id);
                              }
                            } catch (error) {
                              console.error('Erro ao assinar relatório:', error);
                              alert('Erro ao aprovar relatório');
                            }
                          }}
                          className="w-full px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 font-semibold flex items-center justify-center gap-2"
                        >
                          <CheckCircle size={20} />
                          Aprovar Relatório
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {view === 'filtros' && relatorioAtual && (
              <div className="space-y-6">
                <div className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">Filtros Avançados</h2>
                    <button
                      onClick={() => {
                        setView('visualizar');
                        carregarFiltros();
                      }}
                      className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
                    >
                      Voltar
                    </button>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <h3 className="text-xl font-bold mb-4">Ranking de Aberturas</h3>
                      <button
                        onClick={carregarFiltros}
                        className="mb-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                      >
                        Carregar Ranking
                      </button>
                      {filtros.rankingAberturas && (
                        <div className="overflow-x-auto">
                          <table className="w-full">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="px-4 py-2 text-left">Solicitante</th>
                                <th className="px-4 py-2 text-left">Quantidade</th>
                                <th className="px-4 py-2 text-left">Percentual</th>
                              </tr>
                            </thead>
                            <tbody>
                              {filtros.rankingAberturas.map((item, idx) => (
                                <tr key={idx} className="border-t">
                                  <td className="px-4 py-3">{item.solicitante}</td>
                                  <td className="px-4 py-3">{item.quantidadeAbertas}</td>
                                  <td className="px-4 py-3">{item.percentual.toFixed(1)}%</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>

                    <div>
                      <h3 className="text-xl font-bold mb-4">Ranking de Fechamentos</h3>
                      {filtros.rankingFechamentos && (
                        <div className="overflow-x-auto">
                          <table className="w-full">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="px-4 py-2 text-left">Analista</th>
                                <th className="px-4 py-2 text-left">Quantidade</th>
                                <th className="px-4 py-2 text-left">Percentual</th>
                              </tr>
                            </thead>
                            <tbody>
                              {filtros.rankingFechamentos.map((item, idx) => (
                                <tr key={idx} className="border-t">
                                  <td className="px-4 py-3">{item.analista}</td>
                                  <td className="px-4 py-3">{item.quantidadeFechadas}</td>
                                  <td className="px-4 py-3">{item.percentual.toFixed(1)}%</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>

                    <div>
                      <h3 className="text-xl font-bold mb-4">Estatísticas de SLA</h3>
                      {filtros.slaStats && (
                        <div className="space-y-4">
                          <div className="bg-blue-50 p-4 rounded-lg">
                            <p className="text-sm text-gray-600">Tempo Médio SLA</p>
                            <p className="text-3xl font-bold text-blue-600">{filtros.slaStats.tempoMedioSLA.toFixed(2)} horas</p>
                            <p className="text-sm text-gray-600 mt-2">Total com SLA: {filtros.slaStats.totalComSLA}</p>
                          </div>
                          <div className="overflow-x-auto">
                            <table className="w-full">
                              <thead className="bg-gray-50">
                                <tr>
                                  <th className="px-4 py-2 text-left">Ticket</th>
                                  <th className="px-4 py-2 text-left">Analista</th>
                                  <th className="px-4 py-2 text-left">Tempo SLA</th>
                                  <th className="px-4 py-2 text-left">Solicitante</th>
                                </tr>
                              </thead>
                              <tbody>
                                {filtros.slaStats.detalhes.map((item, idx) => (
                                  <tr key={idx} className="border-t">
                                    <td className="px-4 py-3">{item.ticket}</td>
                                    <td className="px-4 py-3">{item.analista}</td>
                                    <td className="px-4 py-3">{item.tempoSLA}</td>
                                    <td className="px-4 py-3">{item.solicitante}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}
                    </div>

                    <div>
                      <h3 className="text-xl font-bold mb-4">Comparar Relatórios (Múltiplos Meses)</h3>
                      <div className="mb-4">
                        <label className="block text-sm font-medium mb-2">
                          Selecione os relatórios para comparar (mínimo 2):
                        </label>
                        <div className="max-h-64 overflow-y-auto border rounded-lg p-2 bg-white">
                          {relatorios.map(rel => (
                            <label key={rel.id} className="flex items-center p-2 hover:bg-gray-50 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={relatoriosComparacaoSelecionados.includes(rel.id.toString())}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setRelatoriosComparacaoSelecionados([...relatoriosComparacaoSelecionados, rel.id.toString()]);
                                  } else {
                                    setRelatoriosComparacaoSelecionados(relatoriosComparacaoSelecionados.filter(id => id !== rel.id.toString()));
                                  }
                                }}
                                className="mr-2"
                              />
                              <span className="text-sm">
                                {rel.hotelNome} - {new Date(rel.dataGeracao).toLocaleDateString('pt-BR')} 
                                ({rel.tickets?.length || 0} tickets)
                              </span>
                            </label>
                          ))}
                        </div>
                        {relatoriosComparacaoSelecionados.length > 0 && (
                          <p className="text-sm text-gray-600 mt-2">
                            {relatoriosComparacaoSelecionados.length} relatório(s) selecionado(s)
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => {
                          if (relatoriosComparacaoSelecionados.length >= 2) {
                            compararMultiplosRelatorios(relatoriosComparacaoSelecionados.map(id => parseInt(id)));
                          } else {
                            alert('Selecione pelo menos 2 relatórios para comparar');
                          }
                        }}
                        className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
                        disabled={relatoriosComparacaoSelecionados.length < 2}
                      >
                        Comparar {relatoriosComparacaoSelecionados.length} Relatório(s)
                      </button>
                      {filtros.relatoriosComparacaoMultiplos && (
                        <div className="mt-4 bg-gray-50 p-4 rounded-lg">
                          <h4 className="font-semibold mb-4">Resultado da Comparação</h4>
                          <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                              <thead>
                                <tr className="bg-gray-200">
                                  <th className="px-3 py-2 text-left">Relatório</th>
                                  <th className="px-3 py-2 text-right">Data</th>
                                  <th className="px-3 py-2 text-right">Total Tickets</th>
                                  <th className="px-3 py-2 text-right">Tempo Médio (h)</th>
                                  <th className="px-3 py-2 text-right">Tickets Finalizados</th>
                                  <th className="px-3 py-2 text-right">Tickets Pausados</th>
                                </tr>
                              </thead>
                              <tbody>
                                {filtros.relatoriosComparacaoMultiplos.relatorios.map((rel, index) => (
                                  <tr key={index} className="border-b">
                                    <td className="px-3 py-2 font-semibold">{rel.hotel}</td>
                                    <td className="px-3 py-2 text-right">{new Date(rel.data).toLocaleDateString('pt-BR')}</td>
                                    <td className="px-3 py-2 text-right">{rel.totalTickets}</td>
                                    <td className="px-3 py-2 text-right">{rel.tempoMedio.toFixed(2)}</td>
                                    <td className="px-3 py-2 text-right">{rel.ticketsFinalizados}</td>
                                    <td className="px-3 py-2 text-right">{rel.ticketsPausados}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                          <div className="mt-4 pt-4 border-t">
                            <p className="font-semibold mb-2">Estatísticas Gerais</p>
                            <div className="grid grid-cols-3 gap-4 text-sm">
                              <div>
                                <p className="text-gray-600">Total de Tickets (todos):</p>
                                <p className="font-semibold">{filtros.relatoriosComparacaoMultiplos.estatisticasGerais.totalTickets}</p>
                              </div>
                              <div>
                                <p className="text-gray-600">Média de Tickets por Relatório:</p>
                                <p className="font-semibold">{filtros.relatoriosComparacaoMultiplos.estatisticasGerais.mediaTickets.toFixed(1)}</p>
                              </div>
                              <div>
                                <p className="text-gray-600">Tempo Médio Geral:</p>
                                <p className="font-semibold">{filtros.relatoriosComparacaoMultiplos.estatisticasGerais.tempoMedioGeral.toFixed(2)}h</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      {ticketDetalhado && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-6 z-50">
          <div className="bg-white rounded-lg shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b p-6 flex justify-between items-center">
              <h3 className="text-2xl font-bold">Ticket #{ticketDetalhado.numeroTicket}</h3>
              <button
                onClick={() => setTicketDetalhado(null)}
                className="p-2 hover:bg-gray-100 rounded-full"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Tipo de Atendimento</p>
                  <p className="font-semibold">{ticketDetalhado.tipoAtendimento}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Status</p>
                  <span className={`inline-block px-3 py-1 rounded text-sm font-semibold ${
                    ticketDetalhado.statusTicket === 'Finalizado' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {ticketDetalhado.statusTicket}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Solicitante</p>
                  <p className="font-semibold">{ticketDetalhado.solicitante}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Local</p>
                  <p className="font-semibold">{ticketDetalhado.localSolicitante}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Analista Responsável</p>
                  <p className="font-semibold text-blue-600">{ticketDetalhado.analista}</p>

                  <div>
  <p className="text-sm text-gray-600">Email do Solicitante</p>
  <p className="font-semibold text-gray-700">{ticketDetalhado.emailSolicitante}</p>
</div>
<div>
  <p className="text-sm text-gray-600">Assunto</p>
  <p className="font-semibold">{ticketDetalhado.assunto}</p>
</div>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Data de Abertura</p>
                  <p className="font-semibold">
                    {new Date(ticketDetalhado.dataAbertura).toLocaleDateString('pt-BR')} às {new Date(ticketDetalhado.dataAbertura).toLocaleTimeString('pt-BR')}
                  </p>
                </div>
              </div>

              <div className="border-t pt-4">
                <p className="text-sm text-gray-600 mb-2">Descrição Completa do Problema</p>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="whitespace-pre-wrap">{ticketDetalhado.descricaoCompleta}</p>
                </div>
              </div>

              <div className="border-t pt-4">
                <p className="text-sm text-gray-600 mb-2">Serviço Realizado</p>
                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <p className="whitespace-pre-wrap">{ticketDetalhado.resolucao || 'Não possui'}</p>
                </div>
              </div>

              {ticketDetalhado.statusTicket === 'Finalizado' && (
                <div className="border-t pt-4">
                  <p className="text-sm text-gray-600 mb-2">Data de Fechamento</p>
                  <p className="font-semibold">
                    {new Date(ticketDetalhado.dataFechamento).toLocaleDateString('pt-BR')} às {new Date(ticketDetalhado.dataFechamento).toLocaleTimeString('pt-BR')}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {mostrarGerenciarUsuarios && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-6 z-50">
          <div className="bg-white rounded-lg shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b p-6 flex justify-between items-center">
              <h3 className="text-2xl font-bold">Gerenciar Usuários</h3>
              <button
                onClick={() => setMostrarGerenciarUsuarios(false)}
                className="p-2 hover:bg-gray-100 rounded-full"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="border rounded-lg p-4">
                <h4 className="font-semibold text-lg mb-4">Criar Novo Usuário</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Email</label>
                    <input
                      type="email"
                      value={novoUsuario.email}
                      onChange={(e) => setNovoUsuario({...novoUsuario, email: e.target.value})}
                      className="w-full px-4 py-2 border rounded-lg"
                      placeholder="usuario@email.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Senha</label>
                    <input
                      type="password"
                      value={novoUsuario.senha}
                      onChange={(e) => setNovoUsuario({...novoUsuario, senha: e.target.value})}
                      className="w-full px-4 py-2 border rounded-lg"
                      placeholder="••••••••"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={novoUsuario.ehAdministrador}
                        onChange={(e) => setNovoUsuario({...novoUsuario, ehAdministrador: e.target.checked})}
                        className="w-4 h-4"
                      />
                      <span className="font-medium">É Administrador</span>
                    </label>
                  </div>
                  {!novoUsuario.ehAdministrador && (
                    <div className="col-span-2">
                      <label className="block text-sm font-medium mb-2">Hotéis Permitidos</label>
                      <div className="grid grid-cols-3 gap-2">
                        {hoteis.map((hotel, idx) => (
                          <label key={idx} className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={novoUsuario.hoteisPermitidos.includes(hotel)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setNovoUsuario({
                                    ...novoUsuario,
                                    hoteisPermitidos: [...novoUsuario.hoteisPermitidos, hotel]
                                  });
                                } else {
                                  setNovoUsuario({
                                    ...novoUsuario,
                                    hoteisPermitidos: novoUsuario.hoteisPermitidos.filter(h => h !== hotel)
                                  });
                                }
                              }}
                              className="w-4 h-4"
                            />
                            <span className="text-sm">{hotel}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <button
                  onClick={criarUsuario}
                  className="mt-4 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                >
                  Criar Usuário
                </button>
              </div>

              <div>
                <h4 className="font-semibold text-lg mb-4">Usuários Cadastrados</h4>
                <div className="space-y-3">
                  {usuarios.map((usuario) => (
                    <div key={usuario.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-semibold">{usuario.email}</p>
                        <p className="text-sm text-gray-600">
                          {usuario.ehAdministrador ? 'Administrador' : `Usuário Normal - ${usuario.hoteisPermitidos.length} hotel(s)`}
                        </p>
                      </div>
                      {usuario.id !== 1 && (
                        <button
                          onClick={() => deletarUsuario(usuario.id)}
                          className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 flex items-center gap-2"
                        >
                          <Trash2 size={16} />
                          Excluir
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-blue-600 text-white py-6 shadow-lg mt-auto">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            {/* Logo Visotech à esquerda */}
            <div className="flex items-center">
              <img 
                src="/Arte Sistema/logo1.png" 
                alt="Visotech tecnologia" 
                className="h-[120px] object-contain"
              />
            </div>
            
            {/* Copyright no meio */}
            <div className="text-center text-blue-100 flex-1">
              © 2025 Visotech - Todos os Direitos Reservados.
            </div>
            
            {/* Site à direita */}
            <div className="text-center md:text-right">
              <a 
                href="https://www.visotech.solutions/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-100 hover:text-white transition underline"
              >
                https://www.visotech.solutions/
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;