# Design — Biblioteca Digital IFTO

## Visão Geral

Aplicativo mobile para gerenciamento da Biblioteca Digital do IFTO campus Paraíso do Tocantins. Orientação portrait (9:16), uso com uma mão, padrão iOS HIG.

---

## Paleta de Cores

| Token | Light | Dark | Uso |
|-------|-------|------|-----|
| `primary` | `#009639` | `#00b844` | Verde IFTO — botões, destaques, badges ativos |
| `background` | `#F5F5F5` | `#1a1a1a` | Fundo geral das telas |
| `surface` | `#FFFFFF` | `#2a2a2a` | Cards, modais, inputs |
| `foreground` | `#212121` | `#FFFFFF` | Texto principal |
| `muted` | `#687076` | `#9BA1A6` | Texto secundário |
| `border` | `#E5E7EB` | `#334155` | Bordas, divisores |
| `success` | `#22C55E` | `#4ADE80` | Disponível, aprovado |
| `warning` | `#F59E0B` | `#FBBF24` | Pendente, aguardando |
| `error` | `#EF4444` | `#F87171` | Indisponível, rejeitado, excluir |
| `info` | `#3B82F6` | `#60A5FA` | PDF, informativo, notificações |

---

## Lista de Telas

### Área Pública
1. **Login** — Tela inicial com matrícula + senha, toggle mostrar/ocultar, validações
2. **Esqueci a Senha** — Campo de matrícula para recuperação
3. **Redefinir Senha** — Nova senha com validações

### Área do Usuário
4. **Dashboard** — Header IFTO, busca, categorias com ícones, lista de livros
5. **Detalhes do Livro** — Capa, info completa, botões favoritar/PDF/reservar
6. **Minhas Reservas** — 3 seções: Ativos, Pendentes, Histórico
7. **Notificações** — 3 abas: Favoritos, Reservados, Notificações
8. **Sugestões** — Recomendações baseadas em favoritos e reservas
9. **Configurações** — Tema dark/light, perfil do usuário

### Área Administrativa
10. **Painel Admin** — 5 cards de navegação
11. **Cadastrar Livro** — Formulário completo com campos condicionais
12. **Gerenciar Livros** — Lista com busca, filtros, editar/excluir
13. **Editar Livro** — Formulário pré-preenchido
14. **Cadastrar Usuário** — Formulário com validações
15. **Gerenciar Usuários** — Lista com busca, filtros, editar/excluir
16. **Editar Usuário** — Formulário pré-preenchido
17. **Gerenciar Empréstimos** — Tabs de status, aprovar/rejeitar/devolver

---

## Conteúdo e Funcionalidade por Tela

### Login
- Input matrícula (numérico, 6 ou 14 dígitos)
- Input senha (8–20 chars, maiúscula, minúscula, número, símbolo)
- Botão olho para toggle senha
- Link "Esqueci minha senha"
- Botão "Entrar" verde
- Redirecionamento automático por tipo de usuário

### Dashboard
- Header: logo IFTO + "Paraíso do Tocantins / Biblioteca Digital" + ícones (reservas, notificações, configurações)
- Badge vermelho no sino de notificações
- Barra de busca com ícone lupa
- Carrossel horizontal de categorias (ícones 80×80px)
- FlatList de livros com card: capa, título, autor, badge tipo, localização, resumo 2 linhas

### Detalhes do Livro
- Imagem de capa grande
- Título, autor, ano, ISBN, categoria, tipo
- Badge disponibilidade (físico)
- Resumo completo
- Botões: Favoritar (coração), Visualizar PDF, Reservar
- Modal de reserva: nome, email, data retirada, período

### Minhas Reservas
- Seção "Empréstimos Ativos" (borda verde)
- Seção "Aguardando Aprovação" (borda amarela)
- Seção "Histórico" (borda azul/vermelha)
- Auto-refresh a cada 2 segundos
- Estado vazio com ícone e botão "Explorar Livros"

### Notificações
- 3 abas: Favoritos (coração), Reservados (bookmark), Notificações (sino)
- Favoritos: lista com botão X para remover
- Reservados: lista com status colorido e botão X
- Notificações: 4 notificações fixas com tipos coloridos

### Sugestões
- Header com ícone lâmpada
- Card informativo com contagem
- Lista de sugestões com box "💡 Sugestão: Você demonstrou interesse em [Categoria]"
- Estados: sem favoritos, sem sugestões novas

### Configurações
- Toggle dark/light mode
- Perfil somente leitura (nome, matrícula, email)
- Botão sair

### Painel Admin
- 5 cards coloridos com ícone e título
- Header com logo + botões Dashboard e Sair

### Gerenciar Empréstimos
- Banner azul informativo de auto-atualização
- Tabs: Todas, Pendentes, Emprestadas, Devolvidas
- Card com borda colorida, dados do usuário, botões de ação
- Modais de aprovação (7/14 dias) e devolução

---

## Fluxos Principais

### Fluxo de Empréstimo
1. Dashboard → toca em livro físico → Detalhes
2. Vê "Disponível" → toca "Reservar Livro"
3. Preenche modal → salva com status `pendente`
4. Admin vê em Gerenciar Empréstimos → aprova
5. Usuário vê em Minhas Reservas como "Empréstimo Ativo"
6. Admin registra devolução → livro disponível novamente

### Fluxo de Favoritos/Sugestões
1. Usuário favorita livro → salvo em AsyncStorage
2. Tela Sugestões analisa categorias dos favoritos
3. Sugere livros da mesma categoria não vistos

---

## Navegação

- **Stack raiz**: Login → (tabs usuário) ou (stack admin)
- **Tabs usuário**: Dashboard | Notificações | Minhas Reservas | Configurações
- **Stack admin**: Painel → sub-páginas (sem tabs)
- Proteção de rotas: admin redireciona não-admins para dashboard
