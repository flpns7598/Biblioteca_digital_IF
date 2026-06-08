export interface Category {
  id: string;
  name: string;
  icon: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  /** Editora do livro */
  editora?: string;
  cover: string;
  type: 'PDF' | 'FÍSICO';
  location?: string;
  pdfUrl?: string;
  category: string;
  isbn: string;
  year: number;
  summary: string;
  dataCadastro: string;
}

export interface User {
  id: string;
  matricula: string;
  senha: string;
  nome: string;
  tipo: 'aluno' | 'servidor' | 'administrador';
  email: string;
  dataNascimento: string;
  dataCadastro: string;
}

export interface Reservation {
  id: string;
  bookId: string;
  userId: string;
  userName: string;
  userEmail: string;
  dataRetirada: string;
  periodo: 7 | 14;
  status: 'pendente' | 'aprovado' | 'devolvido' | 'rejeitado';
  dataReserva: string;
  dataEmprestimo?: string;
  dataDevolucao?: string;
  prazoSelecionado?: number;
}

export const categories: Category[] = [
  { id: 'ti', name: 'TI', icon: 'Monitor' },
  { id: 'admin', name: 'Administração', icon: 'Briefcase' },
  { id: 'alimentos', name: 'Alimentos', icon: 'UtensilsCrossed' },
  { id: 'matematica', name: 'Matemática', icon: 'Calculator' },
  { id: 'quimica', name: 'Química', icon: 'FlaskConical' },
];

export const books: Book[] = [
  // TI (5 livros)
  {
    id: 'ti-1',
    title: 'Algoritmos: Teoria e Prática',
    author: 'Thomas H. Cormen',
    cover: 'https://covers.openlibrary.org/b/id/8739161-L.jpg',
    type: 'PDF',
    pdfUrl: 'https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF1.pdf',
    category: 'ti',
    isbn: '978-85-352-3699-6',
    year: 2012,
    summary: 'Este livro apresenta um estudo abrangente sobre algoritmos. Cada capítulo apresenta um algoritmo, uma técnica de projeto, uma área de aplicação ou um tópico relacionado. Os algoritmos são descritos em pseudocódigo, sendo acessível a estudantes de todos os níveis.',
    dataCadastro: '2026-05-15',
  },
  {
    id: 'ti-2',
    title: 'Redes de Computadores',
    author: 'Andrew S. Tanenbaum',
    cover: 'https://covers.openlibrary.org/b/id/8739161-L.jpg',
    type: 'FÍSICO',
    location: 'Estante A, Prateleira 1',
    category: 'ti',
    isbn: '978-85-430-0158-5',
    year: 2011,
    summary: 'Aborda os fundamentos das redes de computadores, desde a camada física até a camada de aplicação. Inclui protocolos TCP/IP, segurança em redes, redes sem fio e a Internet. Uma referência essencial para estudantes e profissionais de TI.',
    dataCadastro: '2026-03-10',
  },
  {
    id: 'ti-3',
    title: 'Banco de Dados',
    author: 'Carlos Alberto Heuser',
    cover: 'https://covers.openlibrary.org/b/id/8739161-L.jpg',
    type: 'FÍSICO',
    location: 'Estante A, Prateleira 2',
    category: 'ti',
    isbn: '978-85-7780-382-8',
    year: 2009,
    summary: 'Introdução completa ao projeto e implementação de bancos de dados relacionais. Cobre modelagem entidade-relacionamento, normalização, SQL e transações. Ideal para quem está iniciando na área de banco de dados.',
    dataCadastro: '2026-05-20',
  },
  {
    id: 'ti-4',
    title: 'Engenharia de Software',
    author: 'Ian Sommerville',
    cover: 'https://covers.openlibrary.org/b/id/8739161-L.jpg',
    type: 'FÍSICO',
    location: 'Estante A, Prateleira 3',
    category: 'ti',
    isbn: '978-85-430-0257-5',
    year: 2018,
    summary: 'Cobre todos os aspectos do desenvolvimento de software profissional, incluindo processos de software, requisitos, design, implementação, testes e gerenciamento de projetos. Amplamente adotado em cursos de computação.',
    dataCadastro: '2026-02-15',
  },
  {
    id: 'ti-5',
    title: 'Sistemas Operacionais Modernos',
    author: 'Andrew S. Tanenbaum',
    cover: 'https://covers.openlibrary.org/b/id/8739161-L.jpg',
    type: 'PDF',
    pdfUrl: 'https://www.africau.edu/images/default/sample.pdf',
    category: 'ti',
    isbn: '978-85-430-0100-4',
    year: 2016,
    summary: 'Texto clássico sobre sistemas operacionais modernos. Aborda processos, threads, gerenciamento de memória, sistemas de arquivos, entrada/saída e segurança. Inclui estudos de caso do Linux, Windows e Android.',
    dataCadastro: '2026-05-10',
  },
  // Administração (3 livros)
  {
    id: 'adm-1',
    title: 'Introdução à Teoria Geral da Administração',
    author: 'Idalberto Chiavenato',
    cover: 'https://covers.openlibrary.org/b/id/8739161-L.jpg',
    type: 'FÍSICO',
    location: 'Estante B, Prateleira 1',
    category: 'admin',
    isbn: '978-85-352-3667-5',
    year: 2014,
    summary: 'A obra mais completa sobre teorias administrativas, abrangendo desde a Administração Científica de Taylor até as abordagens contemporâneas. Essencial para estudantes e profissionais de Administração.',
    dataCadastro: '2026-01-20',
  },
  {
    id: 'adm-2',
    title: 'Gestão de Pessoas',
    author: 'Idalberto Chiavenato',
    cover: 'https://covers.openlibrary.org/b/id/8739161-L.jpg',
    type: 'FÍSICO',
    location: 'Estante B, Prateleira 2',
    category: 'admin',
    isbn: '978-85-352-7894-1',
    year: 2020,
    summary: 'Aborda a gestão de recursos humanos nas organizações modernas, incluindo recrutamento, seleção, treinamento, avaliação de desempenho e remuneração. Foco na valorização do capital humano.',
    dataCadastro: '2026-05-05',
  },
  {
    id: 'adm-3',
    title: 'Marketing 4.0',
    author: 'Philip Kotler',
    cover: 'https://covers.openlibrary.org/b/id/8739161-L.jpg',
    type: 'FÍSICO',
    location: 'Estante B, Prateleira 3',
    category: 'admin',
    isbn: '978-85-431-0492-5',
    year: 2017,
    summary: 'Philip Kotler explora a transição do marketing tradicional para o digital, abordando como as empresas podem se adaptar à era da conectividade. Inclui estratégias para engajar clientes na era digital.',
    dataCadastro: '2026-05-25',
  },
  // Alimentos (4 livros)
  {
    id: 'ali-1',
    title: 'Princípios de Tecnologia de Alimentos',
    author: 'Nelma de Mello Silva Oliveira',
    cover: 'https://covers.openlibrary.org/b/id/8739161-L.jpg',
    type: 'FÍSICO',
    location: 'Estante C, Prateleira 1',
    category: 'alimentos',
    isbn: '978-85-212-0987-3',
    year: 2015,
    summary: 'Apresenta os fundamentos da tecnologia de alimentos, incluindo conservação, processamento e embalagem. Aborda métodos físicos, químicos e biológicos de preservação de alimentos.',
    dataCadastro: '2026-04-10',
  },
  {
    id: 'ali-2',
    title: 'Microbiologia de Alimentos',
    author: 'Mariza Landgraf',
    cover: 'https://covers.openlibrary.org/b/id/8739161-L.jpg',
    type: 'FÍSICO',
    location: 'Estante C, Prateleira 2',
    category: 'alimentos',
    isbn: '978-85-212-0456-4',
    year: 2018,
    summary: 'Estudo dos microrganismos relacionados aos alimentos, incluindo bactérias, fungos e vírus. Aborda contaminação, deterioração e doenças transmitidas por alimentos, além de métodos de controle.',
    dataCadastro: '2026-05-12',
  },
  {
    id: 'ali-3',
    title: 'Análise Sensorial de Alimentos',
    author: 'Helena Teixeira Godoy',
    cover: 'https://covers.openlibrary.org/b/id/8739161-L.jpg',
    type: 'PDF',
    pdfUrl: 'https://www.orimi.com/pdf-test.pdf',
    category: 'alimentos',
    isbn: '978-85-268-0789-2',
    year: 2016,
    summary: 'Métodos e técnicas para avaliação sensorial de alimentos. Inclui testes discriminativos, descritivos e afetivos, além de análise estatística dos resultados. Fundamental para controle de qualidade.',
    dataCadastro: '2026-05-08',
  },
  {
    id: 'ali-4',
    title: 'Nutrição e Dietética',
    author: 'Sonia Tucunduva Philippi',
    cover: 'https://covers.openlibrary.org/b/id/8739161-L.jpg',
    type: 'FÍSICO',
    location: 'Estante C, Prateleira 3',
    category: 'alimentos',
    isbn: '978-85-204-3456-7',
    year: 2019,
    summary: 'Abrange os princípios da nutrição humana e dietética, incluindo macronutrientes, micronutrientes, planejamento alimentar e nutrição clínica. Essencial para estudantes de nutrição e áreas afins.',
    dataCadastro: '2026-03-05',
  },
  // Matemática (5 livros)
  {
    id: 'mat-1',
    title: 'Cálculo: Volume 1',
    author: 'James Stewart',
    cover: 'https://covers.openlibrary.org/b/id/8739161-L.jpg',
    type: 'PDF',
    pdfUrl: 'https://www.clickdimensions.com/links/TestPDFfile.pdf',
    category: 'matematica',
    isbn: '978-85-221-0583-4',
    year: 2013,
    summary: 'O livro de cálculo mais adotado no mundo. Cobre limites, derivadas, integrais e suas aplicações. Apresenta conceitos de forma clara com inúmeros exemplos e exercícios resolvidos.',
    dataCadastro: '2026-02-28',
  },
  {
    id: 'mat-2',
    title: 'Álgebra Linear',
    author: 'Gilbert Strang',
    cover: 'https://covers.openlibrary.org/b/id/8739161-L.jpg',
    type: 'FÍSICO',
    location: 'Estante D, Prateleira 1',
    category: 'matematica',
    isbn: '978-85-221-0987-0',
    year: 2010,
    summary: 'Introdução à álgebra linear com foco em aplicações práticas. Cobre sistemas lineares, matrizes, determinantes, espaços vetoriais, transformações lineares e autovalores.',
    dataCadastro: '2026-05-18',
  },
  {
    id: 'mat-3',
    title: 'Matemática Discreta',
    author: 'Kenneth Rosen',
    cover: 'https://covers.openlibrary.org/b/id/8739161-L.jpg',
    type: 'FÍSICO',
    location: 'Estante D, Prateleira 2',
    category: 'matematica',
    isbn: '978-85-8260-123-4',
    year: 2009,
    summary: 'Fundamentos da matemática discreta para ciência da computação. Inclui lógica, conjuntos, relações, funções, teoria dos grafos, combinatória e teoria dos números.',
    dataCadastro: '2026-01-15',
  },
  {
    id: 'mat-4',
    title: 'Estatística Básica',
    author: 'Wilton Bussab',
    cover: 'https://covers.openlibrary.org/b/id/8739161-L.jpg',
    type: 'PDF',
    pdfUrl: 'https://www.africau.edu/images/default/sample.pdf',
    category: 'matematica',
    isbn: '978-85-472-0061-1',
    year: 2017,
    summary: 'Introdução à estatística descritiva e inferencial. Cobre medidas de tendência central, dispersão, probabilidade, distribuições, testes de hipóteses e regressão linear.',
    dataCadastro: '2026-05-22',
  },
  {
    id: 'mat-5',
    title: 'Geometria Analítica',
    author: 'Paulo Boulos',
    cover: 'https://covers.openlibrary.org/b/id/8739161-L.jpg',
    type: 'FÍSICO',
    location: 'Estante D, Prateleira 3',
    category: 'matematica',
    isbn: '978-85-221-0234-5',
    year: 2005,
    summary: 'Estudo da geometria por meio de coordenadas e equações. Aborda pontos, retas, planos, cônicas e quádricas. Inclui aplicações em física e engenharia.',
    dataCadastro: '2026-04-20',
  },
  // Química (4 livros)
  {
    id: 'qui-1',
    title: 'Química Geral',
    author: 'John Kotz',
    cover: 'https://covers.openlibrary.org/b/id/8739161-L.jpg',
    type: 'PDF',
    pdfUrl: 'https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF1.pdf',
    category: 'quimica',
    isbn: '978-85-221-0678-7',
    year: 2015,
    summary: 'Introdução abrangente à química geral, cobrindo estrutura atômica, ligações químicas, estequiometria, termodinâmica e eletroquímica. Amplamente utilizado em cursos de graduação.',
    dataCadastro: '2026-05-28',
  },
  {
    id: 'qui-2',
    title: 'Química Orgânica',
    author: 'John McMurry',
    cover: 'https://covers.openlibrary.org/b/id/8739161-L.jpg',
    type: 'FÍSICO',
    location: 'Estante E, Prateleira 1',
    category: 'quimica',
    isbn: '978-85-221-0345-8',
    year: 2016,
    summary: 'Texto completo de química orgânica com foco em mecanismos de reação. Cobre hidrocarbonetos, grupos funcionais, estereoquímica e síntese orgânica. Inclui aplicações biológicas e industriais.',
    dataCadastro: '2026-03-25',
  },
  {
    id: 'qui-3',
    title: 'Físico-Química: Fundamentos',
    author: 'Peter Atkins',
    cover: 'https://covers.openlibrary.org/b/id/8739161-L.jpg',
    type: 'FÍSICO',
    location: 'Estante E, Prateleira 2',
    category: 'quimica',
    isbn: '978-85-216-2456-9',
    year: 2018,
    summary: 'Introdução à físico-química abordando termodinâmica, cinética química, equilíbrio e eletroquímica. Apresenta os fundamentos matemáticos necessários de forma acessível.',
    dataCadastro: '2026-05-02',
  },
  {
    id: 'qui-4',
    title: 'Química Inorgânica',
    author: 'James Huheey',
    cover: 'https://covers.openlibrary.org/b/id/8739161-L.jpg',
    type: 'FÍSICO',
    location: 'Estante E, Prateleira 3',
    category: 'quimica',
    isbn: '978-85-216-1234-7',
    year: 2014,
    summary: 'Estudo aprofundado da química inorgânica, incluindo estrutura atômica, teoria dos grupos, compostos de coordenação e química de estado sólido. Referência para estudantes avançados.',
    dataCadastro: '2026-04-05',
  },
];

export const defaultUsers: User[] = [
  {
    id: 'admin-1',
    matricula: '123456',
    senha: '@Admin123',
    nome: 'Administrador IFTO',
    tipo: 'administrador',
    email: 'admin@ifto.edu.br',
    dataNascimento: '1980-01-01',
    dataCadastro: '2024-01-01',
  },
  {
    id: 'servidor-1',
    matricula: '20240001',
    senha: '@Servidor1',
    nome: 'Maria Servidora',
    tipo: 'servidor',
    email: 'maria@ifto.edu.br',
    dataNascimento: '1985-03-20',
    dataCadastro: '2024-01-10',
  },
  {
    id: 'aluno-1',
    matricula: '20211060630288',
    senha: '@Felipe123',
    nome: 'Felipe Aluno',
    tipo: 'aluno',
    email: 'felipe@aluno.ifto.edu.br',
    dataNascimento: '2000-05-15',
    dataCadastro: '2024-01-15',
  },
];
