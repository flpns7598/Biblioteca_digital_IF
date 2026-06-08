import { describe, it, expect } from 'vitest';

// ─── Mock dos módulos nativos ───────────────────────────────────────────────
// Simula o módulo de dados sem importar React Native
const books = [
  { id: 'ti-1', title: 'Algoritmos: Teoria e Prática', author: 'Thomas H. Cormen', category: 'ti', type: 'PDF', isbn: '978-85-352-3699-6', year: 2012 },
  { id: 'ti-2', title: 'Redes de Computadores', author: 'Andrew S. Tanenbaum', category: 'ti', type: 'FÍSICO', isbn: '978-85-430-0158-5', year: 2011 },
  { id: 'adm-1', title: 'Introdução à Teoria Geral da Administração', author: 'Idalberto Chiavenato', category: 'admin', type: 'FÍSICO', isbn: '978-85-352-3667-5', year: 2014 },
  { id: 'mat-1', title: 'Cálculo: Volume 1', author: 'James Stewart', category: 'matematica', type: 'PDF', isbn: '978-85-221-0583-4', year: 2013 },
  { id: 'qui-1', title: 'Química Geral', author: 'John Kotz', category: 'quimica', type: 'PDF', isbn: '978-85-221-0678-7', year: 2015 },
  { id: 'ali-1', title: 'Princípios de Tecnologia de Alimentos', author: 'Nelma de Mello Silva Oliveira', category: 'alimentos', type: 'FÍSICO', isbn: '978-85-212-0987-3', year: 2015 },
];

const defaultUsers = [
  { id: 'admin-1', matricula: '123456', senha: '@Admin123', nome: 'Administrador IFTO', tipo: 'administrador', email: 'admin@ifto.edu.br' },
  { id: 'aluno-1', matricula: '20211060630288', senha: '@Felipe123', nome: 'Felipe Aluno', tipo: 'aluno', email: 'felipe@aluno.ifto.edu.br' },
];

// ─── Funções de validação (replicadas do login.tsx) ─────────────────────────
function validateMatricula(matricula: string): string | null {
  if (!/^\d+$/.test(matricula)) return 'A matrícula deve conter apenas números.';
  if (matricula.length === 6 || matricula.length === 14) return null;
  return 'A matrícula deve ter 6 dígitos (admin) ou 14 dígitos (aluno/funcionário).';
}

function validateSenha(senha: string): string | null {
  if (senha.length < 8 || senha.length > 20) return 'A senha deve ter entre 8 e 20 caracteres.';
  if (!/[A-Z]/.test(senha)) return 'A senha deve conter pelo menos uma letra maiúscula.';
  if (!/[a-z]/.test(senha)) return 'A senha deve conter pelo menos uma letra minúscula.';
  if (!/[0-9]/.test(senha)) return 'A senha deve conter pelo menos um número.';
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(senha)) return 'A senha deve conter pelo menos um símbolo especial.';
  return null;
}

function login(matricula: string, senha: string): { success: boolean; error?: string; tipo?: string } {
  const found = defaultUsers.find(u => u.matricula === matricula && u.senha === senha);
  if (!found) return { success: false, error: 'Matrícula ou senha incorretos.' };
  return { success: true, tipo: found.tipo };
}

function isBookAvailable(bookId: string, reservations: { bookId: string; status: string }[]): boolean {
  return !reservations.some(r => r.bookId === bookId && r.status === 'aprovado');
}

// ─── Testes ─────────────────────────────────────────────────────────────────

describe('Dados Mockados', () => {
  it('deve ter pelo menos 6 livros', () => {
    expect(books.length).toBeGreaterThanOrEqual(6);
  });

  it('deve ter livros de todas as 5 categorias', () => {
    const categories = new Set(books.map(b => b.category));
    expect(categories.has('ti')).toBe(true);
    expect(categories.has('admin')).toBe(true);
    expect(categories.has('matematica')).toBe(true);
    expect(categories.has('quimica')).toBe(true);
    expect(categories.has('alimentos')).toBe(true);
  });

  it('todos os livros devem ter id, título, autor e ISBN', () => {
    books.forEach(b => {
      expect(b.id).toBeTruthy();
      expect(b.title).toBeTruthy();
      expect(b.author).toBeTruthy();
      expect(b.isbn).toBeTruthy();
    });
  });

  it('deve ter 2 usuários padrão (admin e aluno)', () => {
    expect(defaultUsers.length).toBe(2);
    expect(defaultUsers.some(u => u.tipo === 'administrador')).toBe(true);
    expect(defaultUsers.some(u => u.tipo === 'aluno')).toBe(true);
  });
});

describe('Validação de Matrícula', () => {
  it('deve aceitar matrícula admin com 6 dígitos', () => {
    expect(validateMatricula('123456')).toBeNull();
  });

  it('deve aceitar matrícula aluno com 14 dígitos', () => {
    expect(validateMatricula('20211060630288')).toBeNull();
  });

  it('deve rejeitar matrícula com letras', () => {
    expect(validateMatricula('abc123')).not.toBeNull();
  });

  it('deve rejeitar matrícula com comprimento inválido (7 dígitos)', () => {
    expect(validateMatricula('1234567')).not.toBeNull();
  });

  it('deve rejeitar matrícula vazia', () => {
    expect(validateMatricula('')).not.toBeNull();
  });
});

describe('Validação de Senha', () => {
  it('deve aceitar senha válida com todos os requisitos', () => {
    expect(validateSenha('@Admin123')).toBeNull();
    expect(validateSenha('@Felipe123')).toBeNull();
  });

  it('deve rejeitar senha curta (menos de 8 caracteres)', () => {
    expect(validateSenha('Ab1!')).not.toBeNull();
  });

  it('deve rejeitar senha sem letra maiúscula', () => {
    expect(validateSenha('@admin123')).not.toBeNull();
  });

  it('deve rejeitar senha sem letra minúscula', () => {
    expect(validateSenha('@ADMIN123')).not.toBeNull();
  });

  it('deve rejeitar senha sem número', () => {
    expect(validateSenha('@AdminABC')).not.toBeNull();
  });

  it('deve rejeitar senha sem símbolo especial', () => {
    expect(validateSenha('Admin1234')).not.toBeNull();
  });
});

describe('Autenticação', () => {
  it('deve autenticar administrador com credenciais corretas', () => {
    const result = login('123456', '@Admin123');
    expect(result.success).toBe(true);
    expect(result.tipo).toBe('administrador');
  });

  it('deve autenticar aluno com credenciais corretas', () => {
    const result = login('20211060630288', '@Felipe123');
    expect(result.success).toBe(true);
    expect(result.tipo).toBe('aluno');
  });

  it('deve rejeitar credenciais incorretas', () => {
    const result = login('123456', 'senhaErrada');
    expect(result.success).toBe(false);
    expect(result.error).toBeTruthy();
  });

  it('deve rejeitar matrícula inexistente', () => {
    const result = login('999999', '@Admin123');
    expect(result.success).toBe(false);
  });
});

describe('Sistema de Disponibilidade', () => {
  it('livro sem reservas deve estar disponível', () => {
    expect(isBookAvailable('ti-1', [])).toBe(true);
  });

  it('livro com reserva pendente deve estar disponível', () => {
    const reservations = [{ bookId: 'ti-1', status: 'pendente' }];
    expect(isBookAvailable('ti-1', reservations)).toBe(true);
  });

  it('livro com reserva aprovada deve estar indisponível', () => {
    const reservations = [{ bookId: 'ti-1', status: 'aprovado' }];
    expect(isBookAvailable('ti-1', reservations)).toBe(false);
  });

  it('livro com reserva devolvida deve estar disponível', () => {
    const reservations = [{ bookId: 'ti-1', status: 'devolvido' }];
    expect(isBookAvailable('ti-1', reservations)).toBe(true);
  });

  it('deve verificar disponibilidade por ID correto', () => {
    const reservations = [{ bookId: 'ti-1', status: 'aprovado' }];
    expect(isBookAvailable('ti-2', reservations)).toBe(true);
    expect(isBookAvailable('ti-1', reservations)).toBe(false);
  });
});

describe('Filtro de Livros', () => {
  it('deve filtrar por categoria', () => {
    const tiBooks = books.filter(b => b.category === 'ti');
    expect(tiBooks.length).toBeGreaterThanOrEqual(1);
    tiBooks.forEach(b => expect(b.category).toBe('ti'));
  });

  it('deve filtrar por título (case insensitive)', () => {
    const search = 'algoritmos';
    const result = books.filter(b => b.title.toLowerCase().includes(search.toLowerCase()));
    expect(result.length).toBeGreaterThanOrEqual(1);
    expect(result[0].id).toBe('ti-1');
  });

  it('deve filtrar por autor', () => {
    const search = 'Tanenbaum';
    const result = books.filter(b => b.author.toLowerCase().includes(search.toLowerCase()));
    expect(result.length).toBeGreaterThanOrEqual(1);
  });

  it('busca vazia deve retornar todos os livros', () => {
    const search: string = '';
    const allBooks: { id: string; title: string; author: string; category: string; type: string; isbn: string; year: number }[] = books;
    const result = allBooks.filter(b =>
      !search || b.title.toLowerCase().includes(search.toLowerCase()) || b.author.toLowerCase().includes(search.toLowerCase())
    );
    expect(result.length).toBe(books.length);
  });
});
