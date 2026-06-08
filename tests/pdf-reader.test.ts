/**
 * Testes unitários para a lógica do leitor de PDF in-app.
 * Valida: resolução de URL, cache, construção de viewer URL e integração com mockData.
 */
import { describe, it, expect } from 'vitest';
import { books } from '../data/mockData';

// ─── Helpers replicados do componente (para teste isolado) ────────────────────

function buildGoogleDocsUrl(pdfUrl: string): string {
  return `https://docs.google.com/gviewer?embedded=true&url=${encodeURIComponent(pdfUrl)}`;
}

function getCacheFileName(url: string): string {
  const hash = url.replace(/[^a-zA-Z0-9]/g, '_').slice(-60);
  return `pdf_cache_${hash}.pdf`;
}

function resolvePdfUrl(id: string | undefined, urlParam: string | undefined): string | null {
  if (urlParam) return decodeURIComponent(urlParam);
  if (id) {
    const book = books.find(b => b.id === id);
    return book?.pdfUrl ?? null;
  }
  return null;
}

function resolvePdfTitle(id: string | undefined, titleParam: string | undefined): string {
  if (titleParam) return decodeURIComponent(titleParam);
  if (id) {
    const book = books.find(b => b.id === id);
    return book?.title ?? 'Leitura';
  }
  return 'Leitura';
}

// ─── Testes ───────────────────────────────────────────────────────────────────

describe('buildGoogleDocsUrl', () => {
  it('deve construir URL do Google Docs Viewer corretamente', () => {
    const pdfUrl = 'https://example.com/sample.pdf';
    const result = buildGoogleDocsUrl(pdfUrl);
    expect(result).toBe(
      `https://docs.google.com/gviewer?embedded=true&url=${encodeURIComponent(pdfUrl)}`
    );
  });

  it('deve codificar corretamente URLs com caracteres especiais', () => {
    const pdfUrl = 'https://example.com/livro com espaços.pdf';
    const result = buildGoogleDocsUrl(pdfUrl);
    expect(result).toContain('docs.google.com/gviewer');
    expect(result).toContain('embedded=true');
    expect(result).not.toContain(' '); // espaços devem ser codificados
  });

  it('deve incluir o parâmetro embedded=true', () => {
    const result = buildGoogleDocsUrl('https://example.com/test.pdf');
    expect(result).toContain('embedded=true');
  });
});

describe('getCacheFileName', () => {
  it('deve gerar nome de arquivo de cache válido', () => {
    const url = 'https://example.com/sample.pdf';
    const fileName = getCacheFileName(url);
    expect(fileName).toMatch(/^pdf_cache_/);
    expect(fileName).toMatch(/\.pdf$/);
  });

  it('deve remover caracteres inválidos do nome do arquivo', () => {
    const url = 'https://example.com/livro:especial?query=1&outro=2.pdf';
    const fileName = getCacheFileName(url);
    expect(fileName).not.toMatch(/[:/&?=]/);
  });

  it('deve limitar o tamanho do hash a 60 caracteres', () => {
    const longUrl = 'https://example.com/' + 'a'.repeat(200) + '.pdf';
    const fileName = getCacheFileName(longUrl);
    // pdf_cache_ (10) + hash (60) + .pdf (4) = 74
    expect(fileName.length).toBeLessThanOrEqual(74);
  });

  it('deve gerar nomes diferentes para URLs diferentes', () => {
    const name1 = getCacheFileName('https://example.com/livro1.pdf');
    const name2 = getCacheFileName('https://example.com/livro2.pdf');
    expect(name1).not.toBe(name2);
  });
});

describe('resolvePdfUrl', () => {
  it('deve priorizar o parâmetro url sobre o id', () => {
    const encodedUrl = encodeURIComponent('https://example.com/direct.pdf');
    const result = resolvePdfUrl('ti-1', encodedUrl);
    expect(result).toBe('https://example.com/direct.pdf');
  });

  it('deve buscar pdfUrl pelo id quando url não é fornecida', () => {
    const pdfBook = books.find(b => b.type === 'PDF' && b.pdfUrl);
    expect(pdfBook).toBeDefined();
    const result = resolvePdfUrl(pdfBook!.id, undefined);
    expect(result).toBe(pdfBook!.pdfUrl);
  });

  it('deve retornar null para livro físico sem pdfUrl', () => {
    const physicalBook = books.find(b => b.type === 'FÍSICO');
    expect(physicalBook).toBeDefined();
    const result = resolvePdfUrl(physicalBook!.id, undefined);
    expect(result).toBeNull();
  });

  it('deve retornar null quando id não existe', () => {
    const result = resolvePdfUrl('id-inexistente', undefined);
    expect(result).toBeNull();
  });

  it('deve retornar null quando ambos os parâmetros são undefined', () => {
    const result = resolvePdfUrl(undefined, undefined);
    expect(result).toBeNull();
  });
});

describe('resolvePdfTitle', () => {
  it('deve priorizar o parâmetro title sobre o id', () => {
    const encodedTitle = encodeURIComponent('Título Customizado');
    const result = resolvePdfTitle('ti-1', encodedTitle);
    expect(result).toBe('Título Customizado');
  });

  it('deve buscar o título pelo id quando title não é fornecido', () => {
    const book = books.find(b => b.id === 'ti-1');
    expect(book).toBeDefined();
    const result = resolvePdfTitle('ti-1', undefined);
    expect(result).toBe(book!.title);
  });

  it('deve retornar "Leitura" como fallback quando id não existe', () => {
    const result = resolvePdfTitle('id-inexistente', undefined);
    expect(result).toBe('Leitura');
  });

  it('deve retornar "Leitura" quando ambos os parâmetros são undefined', () => {
    const result = resolvePdfTitle(undefined, undefined);
    expect(result).toBe('Leitura');
  });
});

describe('Livros PDF no mockData', () => {
  const pdfBooks = books.filter(b => b.type === 'PDF');

  it('deve haver pelo menos 5 livros do tipo PDF', () => {
    expect(pdfBooks.length).toBeGreaterThanOrEqual(5);
  });

  it('todos os livros PDF devem ter pdfUrl definida', () => {
    pdfBooks.forEach(book => {
      expect(book.pdfUrl).toBeDefined();
      expect(book.pdfUrl).not.toBe('');
    });
  });

  it('todas as pdfUrls devem começar com https://', () => {
    pdfBooks.forEach(book => {
      expect(book.pdfUrl).toMatch(/^https:\/\//);
    });
  });

  it('o Google Docs Viewer deve ser gerado corretamente para cada livro PDF', () => {
    pdfBooks.forEach(book => {
      const viewerUrl = buildGoogleDocsUrl(book.pdfUrl!);
      expect(viewerUrl).toContain('docs.google.com/gviewer');
      expect(viewerUrl).toContain('embedded=true');
    });
  });
});
