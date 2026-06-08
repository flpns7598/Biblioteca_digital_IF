# TODO — Biblioteca Digital IFTO

## Configuração e Base
- [x] Atualizar theme.config.js com cores IFTO (verde #009639)
- [x] Criar contextos AuthContext e LibraryContext
- [x] Criar dados mockados (mockData.ts) com 21 livros em 5 categorias
- [x] Configurar AsyncStorage para persistência local
- [x] Criar logo do app e atualizar app.config.ts
- [x] Corrigir hooks use-color-scheme.ts e use-color-scheme.web.ts para expor setColorScheme
- [x] Remover console.log ruidoso do theme-provider.tsx

## Autenticação
- [x] Tela de Login com validações (matrícula + senha)
- [x] Toggle mostrar/ocultar senha
- [x] Tela Esqueci a Senha
- [x] Tela Redefinir Senha
- [x] Redirecionamento automático por tipo de usuário
- [x] Proteção de rotas admin

## Área do Usuário
- [x] Dashboard com header IFTO, busca, categorias e lista de livros
- [x] Filtro por categoria (verde quando selecionado)
- [x] Busca em tempo real por título/autor
- [x] Tela Detalhes do Livro com todas as informações
- [x] Botão Favoritar com toast de feedback
- [x] Botão Visualizar PDF (abre em nova aba)
- [x] Modal de Reserva com formulário completo
- [x] Tela Minhas Reservas com 3 seções + auto-refresh 2s
- [x] Tela Notificações com 3 abas (Favoritos, Reservados, Notificações)
- [x] Tela Sugestões com algoritmo de recomendação
- [x] Tela Configurações com toggle dark/light e perfil

## Área Administrativa
- [x] Painel Admin com 5 cards de navegação
- [x] Header padronizado em todas as sub-páginas admin
- [x] Cadastrar Livro com formulário completo e campos condicionais
- [x] Gerenciar Livros com busca, filtros e editar/excluir
- [x] Editar Livro com formulário pré-preenchido
- [x] Cadastrar Usuário com validações completas
- [x] Gerenciar Usuários com busca, filtros e editar/excluir
- [x] Editar Usuário com formulário pré-preenchido
- [x] Gerenciar Empréstimos com tabs, auto-refresh 2s e modais de aprovação/devolução

## Sistema de Disponibilidade
- [x] Lógica de disponibilidade baseada em reservas aprovadas
- [x] Badge de disponibilidade na tela de detalhes
- [x] Desabilitar botão reservar quando indisponível

## Qualidade e Entrega
- [x] Fluxo completo de empréstimo implementado
- [x] Toggle dark/light mode funcional em todas as telas
- [x] Validações de login implementadas
- [x] Checkpoint final e entrega

## Notificações Push
- [x] Criar serviço NotificationService (permissões, canais Android, agendamento, cancelamento)
- [x] Criar contexto NotificationContext (histórico persistido no AsyncStorage)
- [x] Notificação imediata ao criar reserva (confirmação)
- [x] Notificação imediata ao ter reserva aprovada pelo admin
- [x] Notificação agendada 1 dia antes da data de devolução
- [x] Notificação agendada no dia da devolução
- [x] Cancelar notificações ao devolver/cancelar reserva
- [x] Atualizar tela de Notificações para exibir histórico real
- [x] Integrar listener de notificações no _layout.tsx (deep link)
- [x] Testes unitários para o serviço de notificações

## Leitor de PDF In-App
- [x] Instalar expo-file-system e configurar WebView para renderizar PDF
- [x] Criar componente PDFViewer com barra de controles (zoom, página, fechar)
- [x] Criar tela /book/pdf/[id] para exibir o leitor em tela cheia
- [x] Integrar botão "Ler PDF" na tela de detalhes do livro
- [x] Suporte a PDFs remotos (URL) e locais (download para cache)
- [x] Indicador de progresso de carregamento do PDF
- [x] Testes unitários para a lógica do leitor de PDF

## Cadastro de Livros — Editora e Foto da Capa
- [x] Adicionar campo Editora no formulário de Cadastrar Livro
- [x] Adicionar seletor de foto da capa (galeria + câmera) no Cadastrar Livro
- [x] Adicionar campo Editora no formulário de Editar Livro
- [x] Adicionar seletor de foto da capa (galeria + câmera) no Editar Livro
- [x] Exibir Editora na tela de Detalhes do Livro
- [x] Adicionar campo editora na interface Book do mockData

## Segurança — Alteração de Senha
- [x] Adicionar função changePassword no AuthContext com validação da senha atual
- [x] Criar seção "Segurança" na tela de Configurações com botão "Alterar Senha"
- [x] Criar modal de alteração de senha com 3 campos (atual, nova, confirmar)
- [x] Validações: senha atual correta, nova diferente da atual, requisitos de complexidade, confirmação idêntica
- [x] Toggle mostrar/ocultar senha em cada campo
- [x] Tela de sucesso animada após alteração

## Recuperação de Senha — Fluxo Completo
- [x] Tela 1 (forgot-password): campo de e-mail com validação e busca no AsyncStorage
- [x] Tela 2 (verify-code): 6 caixinhas de dígito com foco automático, backspace inteligente e reenvio com countdown
- [x] Tela 3 (reset-password): nova senha com barra de força, checklist de requisitos e confirmação
- [x] Sessão temporária (recovery_session) com expiração de 10 minutos
- [x] Verificação de sessão válida na tela de nova senha
- [x] Atualização da senha no AsyncStorage após redefinição
- [x] Rota verify-code registrada no layout do grupo auth

## Adaptação Web + Mobile (Responsivo)
- [x] Configurar breakpoints responsivos no tailwind.config.js (sm/md/lg)
- [x] Criar hook useResponsive para detectar tamanho de tela
- [x] Criar componente WebSidebar para navegação lateral na web
- [x] Adaptar _layout.tsx para usar sidebar na web e tab bar no mobile
- [x] Adaptar Dashboard para layout de 2 colunas na web
- [x] Adaptar tela de Detalhes do Livro para layout web
- [x] Adaptar telas de Reservas, Notificações, Sugestões e Configurações para web
- [x] Adaptar área administrativa para layout web com sidebar e grid
- [x] Corrigir PDFViewer para web (sem react-native-webview, usar iframe)
- [x] Corrigir ImagePicker para web (usar input file)
- [x] Guards de plataforma em todos os componentes nativos
- [x] Testar fluxo completo na web e no mobile

## Exportar Acervo
- [x] Criar função generateAcervoHTML que gera tabela HTML imprimível com todos os livros
- [x] Adicionar botão "Exportar Acervo" no painel admin (web: window.print, mobile: expo-sharing)
- [x] Estilizar a tabela HTML com cores IFTO, cabeçalho e rodapé com data de geração

## Feedback de Usuários
- [ ] Criar serviço FeedbackService com persistência no AsyncStorage
- [ ] Adicionar seção "Feedback" nas configurações do usuário (máx. 1000 caracteres, contador, categorias)
- [ ] Criar tela admin/feedbacks para listar, filtrar e marcar feedbacks como lidos
- [ ] Adicionar card "Feedbacks" no painel administrativo com badge de não lidos
