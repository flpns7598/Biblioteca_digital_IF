import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Dimensions,
  Alert,
} from 'react-native';
import { WebView, WebViewNavigation } from 'react-native-webview';
import * as FileSystem from 'expo-file-system/legacy';
import { useColors } from '@/hooks/use-colors';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// ─── Tipos ───────────────────────────────────────────────────────────────────
interface PDFViewerProps {
  /** URL remota do PDF ou URI local (file://) */
  uri: string;
  /** Título exibido na barra superior */
  title?: string;
  /** Callback chamado ao fechar o leitor */
  onClose?: () => void;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Retorna a URL do Google Docs Viewer para renderizar um PDF remoto.
 * Funciona em iOS e Android sem módulos nativos adicionais.
 */
function buildGoogleDocsUrl(pdfUrl: string): string {
  return `https://docs.google.com/gviewer?embedded=true&url=${encodeURIComponent(pdfUrl)}`;
}

/**
 * Gera um nome de arquivo de cache baseado na URL do PDF.
 */
function getCacheFileName(url: string): string {
  const hash = url.replace(/[^a-zA-Z0-9]/g, '_').slice(-60);
  return `pdf_cache_${hash}.pdf`;
}

// ─── Componente principal ─────────────────────────────────────────────────────
export function PDFViewer({ uri, title = 'Leitura', onClose }: PDFViewerProps) {
  const colors = useColors();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);
  const [localUri, setLocalUri] = useState<string | null>(null);
  const webViewRef = useRef<WebView>(null);

  // Na web, usa iframe; em nativo, usa WebView com Google Docs Viewer
  const isWeb = Platform.OS === 'web';

  // ─── Determinar URL de visualização ────────────────────────────────────────
  const getViewerUrl = useCallback((): string => {
    if (localUri) {
      // PDF já baixado localmente — usa Google Docs com data URI não é possível,
      // então servimos via base64 inline HTML
      return localUri;
    }
    if (isWeb) return uri;
    return buildGoogleDocsUrl(uri);
  }, [uri, localUri, isWeb]);

  // ─── Download para cache (opcional, melhora performance offline) ────────────
  const downloadToCache = useCallback(async () => {
    if (Platform.OS === 'web') return;
    try {
      setIsDownloading(true);
      setDownloadProgress(0);

      const fileName = getCacheFileName(uri);
      const destUri = (FileSystem.cacheDirectory ?? '') + fileName;

      // Verificar se já está em cache
      const info = await FileSystem.getInfoAsync(destUri);
      if (info.exists) {
        setLocalUri(destUri);
        setIsDownloading(false);
        return;
      }

      // Baixar com progresso
      const downloadResumable = FileSystem.createDownloadResumable(
        uri,
        destUri,
        {},
        (progress) => {
          const pct = progress.totalBytesExpectedToWrite > 0
            ? progress.totalBytesWritten / progress.totalBytesExpectedToWrite
            : 0;
          setDownloadProgress(pct);
        }
      );

      const result = await downloadResumable.downloadAsync();
      if (result?.uri) {
        setLocalUri(result.uri);
      }
    } catch (e) {
      // Silencioso: se o download falhar, continua com Google Docs Viewer
      console.warn('[PDFViewer] download cache error:', e);
    } finally {
      setIsDownloading(false);
    }
  }, [uri]);

  // ─── HTML para exibir PDF via base64 (fallback local) ──────────────────────
  // Para PDFs locais, usamos o Google Docs Viewer com a URL original
  // pois WebView não consegue renderizar file:// diretamente em todos os casos

  // ─── Handlers WebView ───────────────────────────────────────────────────────
  const handleLoadEnd = useCallback(() => setLoading(false), []);
  const handleLoadStart = useCallback(() => {
    setLoading(true);
    setError(null);
  }, []);
  const handleError = useCallback(() => {
    setLoading(false);
    setError('Não foi possível carregar o PDF. Verifique sua conexão com a internet.');
  }, []);

  const handleRetry = useCallback(() => {
    setError(null);
    setLoading(true);
    webViewRef.current?.reload();
  }, []);

  // ─── Render: Web ────────────────────────────────────────────────────────────
  if (isWeb) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <PDFHeader title={title} onClose={onClose} colors={colors} />
        <iframe
          src={uri}
          style={{ flex: 1, border: 'none', width: '100%', height: '100%' }}
          title={title}
        />
      </View>
    );
  }

  // ─── Render: Nativo ─────────────────────────────────────────────────────────
  const viewerUrl = getViewerUrl();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Barra superior */}
      <PDFHeader title={title} onClose={onClose} colors={colors} />

      {/* Barra de download (quando baixando para cache) */}
      {isDownloading && (
        <View style={[styles.downloadBar, { backgroundColor: colors.surface }]}>
          <Text style={[styles.downloadText, { color: colors.muted }]}>
            Baixando para leitura offline... {Math.round(downloadProgress * 100)}%
          </Text>
          <View style={[styles.progressTrack, { backgroundColor: colors.border }]}>
            <View
              style={[
                styles.progressFill,
                { backgroundColor: colors.primary, width: `${downloadProgress * 100}%` as any },
              ]}
            />
          </View>
        </View>
      )}

      {/* WebView com Google Docs Viewer */}
      <View style={styles.webViewContainer}>
        <WebView
          ref={webViewRef}
          source={{ uri: viewerUrl }}
          style={styles.webView}
          onLoadStart={handleLoadStart}
          onLoadEnd={handleLoadEnd}
          onError={handleError}
          onHttpError={handleError}
          javaScriptEnabled
          domStorageEnabled
          startInLoadingState={false}
          scalesPageToFit
          allowsFullscreenVideo={false}
          mixedContentMode="always"
          originWhitelist={['*']}
          userAgent="Mozilla/5.0 (Linux; Android 12; Pixel 6) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/112.0.0.0 Mobile Safari/537.36"
        />

        {/* Overlay de carregamento */}
        {loading && !error && (
          <View style={[styles.loadingOverlay, { backgroundColor: colors.background }]}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.loadingText, { color: colors.muted }]}>
              Carregando PDF...
            </Text>
            <Text style={[styles.loadingSubtext, { color: colors.muted }]}>
              Isso pode levar alguns segundos
            </Text>
          </View>
        )}

        {/* Tela de erro */}
        {error && (
          <View style={[styles.errorOverlay, { backgroundColor: colors.background }]}>
            <Text style={styles.errorIcon}>📄</Text>
            <Text style={[styles.errorTitle, { color: colors.foreground }]}>
              Erro ao carregar PDF
            </Text>
            <Text style={[styles.errorMessage, { color: colors.muted }]}>
              {error}
            </Text>
            <TouchableOpacity
              style={[styles.retryButton, { backgroundColor: colors.primary }]}
              onPress={handleRetry}
            >
              <Text style={styles.retryButtonText}>Tentar novamente</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

// ─── Barra de cabeçalho ───────────────────────────────────────────────────────
interface PDFHeaderProps {
  title: string;
  onClose?: () => void;
  colors: ReturnType<typeof useColors>;
}

function PDFHeader({ title, onClose, colors }: PDFHeaderProps) {
  return (
    <View style={[styles.header, { backgroundColor: colors.primary, borderBottomColor: colors.border }]}>
      {onClose && (
        <TouchableOpacity
          style={styles.closeButton}
          onPress={onClose}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={styles.closeIcon}>✕</Text>
        </TouchableOpacity>
      )}
      <Text style={styles.headerTitle} numberOfLines={1}>
        {title}
      </Text>
      {/* Espaçador para centralizar o título */}
      {onClose && <View style={styles.headerSpacer} />}
    </View>
  );
}

// ─── Estilos ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    minHeight: 52,
  },
  closeButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  closeIcon: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  headerTitle: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    marginHorizontal: 8,
  },
  headerSpacer: {
    width: 32,
  },
  downloadBar: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 6,
  },
  downloadText: {
    fontSize: 12,
    textAlign: 'center',
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  webViewContainer: {
    flex: 1,
  },
  webView: {
    flex: 1,
    width: SCREEN_WIDTH,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 16,
    fontWeight: '500',
    marginTop: 8,
  },
  loadingSubtext: {
    fontSize: 13,
  },
  errorOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 12,
  },
  errorIcon: {
    fontSize: 56,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  errorMessage: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  retryButton: {
    marginTop: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});
