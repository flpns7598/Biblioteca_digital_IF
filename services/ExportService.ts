import { Platform } from 'react-native';
import { Book } from '@/data/mockData';

/**
 * Gera o HTML completo da tabela de acervo com estilo IFTO.
 * Este HTML é usado tanto para impressão/PDF na web quanto para
 * geração de PDF nativo via expo-print no mobile.
 */
export function generateAcervoHTML(books: Book[], filtro?: ExportFiltro): string {
  const now = new Date();
  const dataGeracao = now.toLocaleDateString('pt-BR', {
    day: '2-digit', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

  // Texto do período para exibir no cabeçalho
  const formatarData = (iso: string) => {
    const [y, m, d] = iso.split('-');
    return `${d}/${m}/${y}`;
  };
  const periodoTexto = filtro?.dataInicio || filtro?.dataFim
    ? `Período: ${filtro.dataInicio ? formatarData(filtro.dataInicio) : 'início'} até ${filtro.dataFim ? formatarData(filtro.dataFim) : 'hoje'}`
    : 'Período: Todo o acervo';

  const totalPDF = books.filter(b => b.type === 'PDF').length;
  const totalFisico = books.filter(b => b.type === 'FÍSICO').length;

  // Agrupar por categoria para o sumário
  const porCategoria: Record<string, number> = {};
  books.forEach(b => {
    porCategoria[b.category] = (porCategoria[b.category] || 0) + 1;
  });

  const categoriaLabels: Record<string, string> = {
    ti: 'Tecnologia da Informação',
    admin: 'Administração',
    alimentos: 'Alimentos',
    matematica: 'Matemática',
    quimica: 'Química',
  };

  const summaryRows = Object.entries(porCategoria)
    .map(([cat, count]) => `
      <tr>
        <td>${categoriaLabels[cat] || cat}</td>
        <td style="text-align:center">${count}</td>
      </tr>`)
    .join('');

  const bookRows = books
    .map((book, idx) => `
      <tr class="${idx % 2 === 0 ? 'even' : 'odd'}">
        <td style="text-align:center;color:#666">${idx + 1}</td>
        <td><strong>${book.title}</strong></td>
        <td>${book.author}</td>
        <td>${book.editora || '—'}</td>
        <td style="text-align:center">${book.year}</td>
        <td style="text-align:center">
          <span class="badge ${book.type === 'PDF' ? 'badge-pdf' : 'badge-fisico'}">
            ${book.type}
          </span>
        </td>
        <td style="text-align:center">${book.isbn}</td>
        <td>${categoriaLabels[book.category] || book.category}</td>
        <td style="font-size:11px;color:#555">${book.summary.substring(0, 80)}${book.summary.length > 80 ? '…' : ''}</td>
      </tr>`)
    .join('');

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Acervo da Biblioteca Digital — IFTO Paraíso do Tocantins</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: 'Segoe UI', Arial, sans-serif;
      font-size: 13px;
      color: #1a1a1a;
      background: #fff;
    }

    /* ── Cabeçalho ── */
    .header {
      background: #009639;
      color: white;
      padding: 24px 32px 18px;
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .header-logo {
      width: 56px; height: 56px;
      background: rgba(255,255,255,0.2);
      border-radius: 12px;
      display: flex; align-items: center; justify-content: center;
      font-size: 28px;
    }
    .header-title { font-size: 20px; font-weight: 800; margin-bottom: 3px; }
    .header-sub { font-size: 12px; opacity: 0.85; }
    .header-date { margin-left: auto; font-size: 11px; opacity: 0.8; text-align: right; }

    /* ── Sumário ── */
    .summary {
      display: flex;
      gap: 12px;
      padding: 16px 32px;
      background: #f5faf7;
      border-bottom: 1px solid #d4edda;
      flex-wrap: wrap;
    }
    .stat-card {
      background: white;
      border: 1px solid #d4edda;
      border-radius: 8px;
      padding: 10px 18px;
      min-width: 110px;
      text-align: center;
    }
    .stat-card .num { font-size: 24px; font-weight: 800; color: #009639; }
    .stat-card .lbl { font-size: 10px; color: #666; margin-top: 2px; }

    /* ── Tabela de categorias ── */
    .section { padding: 16px 32px; }
    .section-title {
      font-size: 14px; font-weight: 700; color: #009639;
      border-left: 4px solid #009639;
      padding-left: 10px; margin-bottom: 10px;
    }
    .cat-table { width: 260px; border-collapse: collapse; margin-bottom: 8px; }
    .cat-table th {
      background: #009639; color: white;
      padding: 6px 10px; font-size: 11px; text-align: left;
    }
    .cat-table td { padding: 5px 10px; border-bottom: 1px solid #e5e7eb; font-size: 11px; }
    .cat-table tr:last-child td { border-bottom: none; }

    /* ── Tabela principal ── */
    .main-table { width: 100%; border-collapse: collapse; font-size: 11px; }
    .main-table thead tr {
      background: #009639; color: white;
    }
    .main-table th {
      padding: 8px 8px; text-align: left; font-weight: 700; font-size: 10px;
      letter-spacing: 0.3px;
    }
    .main-table td { padding: 7px 8px; vertical-align: top; }
    .main-table tr.even td { background: #f9fafb; }
    .main-table tr.odd td { background: #ffffff; }
    .main-table tbody tr td { border-bottom: 1px solid #f0f0f0; }

    .badge {
      display: inline-block;
      padding: 2px 6px; border-radius: 3px;
      font-size: 9px; font-weight: 700;
    }
    .badge-pdf { background: #dbeafe; color: #1d4ed8; }
    .badge-fisico { background: #dcfce7; color: #15803d; }

    /* ── Rodapé ── */
    .footer {
      margin-top: 24px;
      padding: 14px 32px;
      background: #f5faf7;
      border-top: 2px solid #009639;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 10px;
      color: #666;
    }
    .footer strong { color: #009639; }

    /* ── PDF / Impressão ── */
    @page {
      size: A4 landscape;
      margin: 12mm 10mm;
    }
    @media print {
      body { font-size: 10px; }
      .header { padding: 12px 20px; }
      .section { padding: 10px 20px; }
      .footer { padding: 8px 20px; }
      .no-print { display: none !important; }
      .main-table { page-break-inside: auto; }
      .main-table tr { page-break-inside: avoid; }
    }
  </style>
</head>
<body>

  <!-- Cabeçalho -->
  <div class="header">
    <div class="header-logo">📚</div>
    <div>
      <div class="header-title">Biblioteca Digital IFTO</div>
      <div class="header-sub">Instituto Federal do Tocantins — Campus Paraíso do Tocantins</div>
      <div class="header-sub" style="margin-top:3px">Relatório do Acervo Bibliográfico</div>
      <div class="header-sub" style="margin-top:4px;font-weight:700;opacity:1;background:rgba(255,255,255,0.15);padding:3px 8px;border-radius:4px;display:inline-block">${periodoTexto}</div>
    </div>
    <div class="header-date">
      Gerado em<br/><strong style="font-size:12px">${dataGeracao}</strong>
    </div>
  </div>

  <!-- Estatísticas -->
  <div class="summary">
    <div class="stat-card">
      <div class="num">${books.length}</div>
      <div class="lbl">Total de Títulos</div>
    </div>
    <div class="stat-card">
      <div class="num" style="color:#1d4ed8">${totalPDF}</div>
      <div class="lbl">Livros PDF</div>
    </div>
    <div class="stat-card">
      <div class="num" style="color:#15803d">${totalFisico}</div>
      <div class="lbl">Livros Físicos</div>
    </div>
    <div class="stat-card">
      <div class="num" style="color:#8b5cf6">${Object.keys(porCategoria).length}</div>
      <div class="lbl">Categorias</div>
    </div>
  </div>

  <!-- Sumário por categoria -->
  <div class="section">
    <div class="section-title">Distribuição por Categoria</div>
    <table class="cat-table">
      <thead>
        <tr><th>Categoria</th><th>Qtd.</th></tr>
      </thead>
      <tbody>${summaryRows}</tbody>
    </table>
  </div>

  <!-- Tabela principal -->
  <div class="section">
    <div class="section-title">Acervo Completo (${books.length} títulos) &mdash; <span style="font-weight:400;font-size:12px;color:#444">${periodoTexto}</span></div>
    <table class="main-table">
      <thead>
        <tr>
          <th style="width:28px">#</th>
          <th style="width:22%">Título</th>
          <th style="width:16%">Autor</th>
          <th style="width:13%">Editora</th>
          <th style="width:44px">Ano</th>
          <th style="width:56px">Tipo</th>
          <th style="width:10%">ISBN</th>
          <th style="width:14%">Categoria</th>
          <th>Resumo</th>
        </tr>
      </thead>
      <tbody>${bookRows}</tbody>
    </table>
  </div>

  <!-- Rodapé -->
  <div class="footer">
    <span>
      <strong>Biblioteca Digital IFTO</strong> — Campus Paraíso do Tocantins
    </span>
    <span>
      Documento gerado automaticamente em ${dataGeracao}
    </span>
    <span>
      Total: <strong>${books.length} títulos</strong>
    </span>
  </div>

</body>
</html>`;
}

export interface ExportFiltro {
  dataInicio?: string; // ISO: 'YYYY-MM-DD'
  dataFim?: string;    // ISO: 'YYYY-MM-DD'
}

/**
 * Filtra livros pelo campo dataCadastro dentro do intervalo fornecido.
 */
export function filtrarLivrosPorPeriodo(books: Book[], filtro: ExportFiltro): Book[] {
  const { dataInicio, dataFim } = filtro;
  if (!dataInicio && !dataFim) return books;
  return books.filter(b => {
    const d = b.dataCadastro;
    if (dataInicio && d < dataInicio) return false;
    if (dataFim && d > dataFim) return false;
    return true;
  });
}

/**
 * Exporta o acervo como PDF.
 * - Web: abre diálogo de impressão do navegador (Salvar como PDF).
 * - Mobile: gera PDF nativo via expo-print e compartilha via expo-sharing.
 */
export async function exportAcervo(books: Book[], filtro?: ExportFiltro): Promise<void> {
  const livrosFiltrados = filtro ? filtrarLivrosPorPeriodo(books, filtro) : books;
  const html = generateAcervoHTML(livrosFiltrados, filtro);
  const fileName = `acervo-biblioteca-ifto-${new Date().toISOString().split('T')[0]}.pdf`;

  if (Platform.OS === 'web') {
    // Web: abre nova janela e aciona o diálogo de impressão/salvar PDF
    const win = window.open('', '_blank');
    if (win) {
      win.document.write(html);
      win.document.close();
      // Aguarda o carregamento do conteúdo antes de acionar a impressão
      win.onload = () => {
        win.focus();
        win.print();
      };
      // Fallback caso onload não dispare
      setTimeout(() => {
        try { win.print(); } catch (_) { /* já imprimiu */ }
      }, 800);
    } else {
      // Fallback: download do HTML como arquivo
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `acervo-biblioteca-ifto-${new Date().toISOString().split('T')[0]}.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    }
  } else {
    // Mobile: gerar PDF nativo com expo-print e compartilhar
    try {
      const Print = await import('expo-print');
      const Sharing = await import('expo-sharing');

      const { uri } = await Print.printToFileAsync({
        html,
        base64: false,
      });

      // Renomear o arquivo para um nome mais amigável
      const FileSystem = await import('expo-file-system/legacy');
      const destUri = `${FileSystem.documentDirectory}${fileName}`;
      await FileSystem.moveAsync({ from: uri, to: destUri });

      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(destUri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Exportar Acervo em PDF',
          UTI: 'com.adobe.pdf',
        });
      }
    } catch (err) {
      console.error('Erro ao exportar acervo como PDF:', err);
      throw err;
    }
  }
}
