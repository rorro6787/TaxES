export type PageLanguage = 'es' | 'en';
export type BrowserKind = 'safari' | 'firefox' | 'edge' | 'chrome' | 'other';

export type TranslateStateStatus =
  | 'idle'
  | 'downloading'
  | 'translating'
  | 'translated_api'
  | 'translated_browser'
  | 'unsupported_api';

interface BrowserTranslatorDownloadEvent extends Event {
  loaded?: number;
  total?: number;
}

interface BrowserTranslatorMonitor extends EventTarget {
  addEventListener(
    type: 'downloadprogress',
    listener: (event: BrowserTranslatorDownloadEvent) => void
  ): void;
}

export interface BrowserTranslatorInstance {
  translate(input: string): Promise<string>;
  destroy?: () => void;
}

export type TranslatorAvailabilityState =
  | 'available'
  | 'downloadable'
  | 'downloading'
  | 'unavailable'
  | 'readily'
  | 'after-download'
  | 'no';

export interface BrowserTranslatorAPI {
  availability(options: {
    sourceLanguage: string;
    targetLanguage: string;
  }): Promise<TranslatorAvailabilityState>;
  create(options: {
    sourceLanguage: string;
    targetLanguage: string;
    monitor?: (monitor: BrowserTranslatorMonitor) => void;
  }): Promise<BrowserTranslatorInstance>;
}

const LANG_STORAGE_KEY = 'taxes_page_lang';
const MAX_CACHE_SIZE = 2500;
const TRANSLATABLE_ATTRS = ['title', 'placeholder', 'aria-label'] as const;
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'CODE', 'PRE', 'TEXTAREA']);

interface TrackedTextEntry {
  original: string;
  translated: string;
}

interface TrackedAttrEntry {
  original: string;
  translated: string;
}

/**
 * Protects React 19 DOM reconciliation against NotFoundError (removeChild / insertBefore)
 * when external browser page translators (Chrome/Safari/Firefox toolbar translate)
 * wrap or detach raw text nodes with <font> elements.
 */
export function installReactTranslateDomGuard(): void {
  if (typeof Node !== 'function' || !Node.prototype) return;
  const proto = Node.prototype as Node & { __taxesTranslateDomGuard?: boolean };
  if (proto.__taxesTranslateDomGuard) return;
  proto.__taxesTranslateDomGuard = true;

  const originalRemoveChild = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(child: T): T {
    if (child.parentNode !== this) {
      return child;
    }
    return originalRemoveChild.call(this, child) as T;
  };

  const originalInsertBefore = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(
    newNode: T,
    referenceNode: Node | null
  ): T {
    if (referenceNode && referenceNode.parentNode !== this) {
      return newNode;
    }
    return originalInsertBefore.call(this, newNode, referenceNode) as T;
  };
}

export function detectBrowserKind(
  userAgent: string = typeof navigator !== 'undefined' ? navigator.userAgent : ''
): BrowserKind {
  const ua = userAgent.toLowerCase();
  if (ua.includes('edg/') || ua.includes('edgios') || ua.includes('edga')) return 'edge';
  if (ua.includes('firefox') || ua.includes('fxios')) return 'firefox';
  if (ua.includes('chrome') || ua.includes('crios') || ua.includes('chromium')) return 'chrome';
  if (ua.includes('safari')) return 'safari';
  return 'other';
}

export function getBrowserNativeTranslateHint(browser: BrowserKind): {
  title: string;
  steps: string;
} {
  switch (browser) {
    case 'safari':
      return {
        title: 'Traductor nativo de Safari',
        steps:
          'Pulsa el icono de menú en la barra de direcciones (aA / página) y elige «Traducir al inglés».',
      };
    case 'firefox':
      return {
        title: 'Traductor nativo de Firefox',
        steps:
          'Pulsa el icono de traducción en la barra de direcciones (o clic derecho → «Traducir página al inglés»).',
      };
    case 'edge':
      return {
        title: 'Traductor nativo de Edge',
        steps:
          'Haz clic derecho en la página → «Traducir al inglés» o pulsa el icono de traducción en la barra de direcciones.',
      };
    case 'chrome':
      return {
        title: 'Traductor nativo de Chrome',
        steps:
          'Haz clic derecho en la página → «Traducir al inglés» o pulsa el icono de traducción en la barra de direcciones.',
      };
    default:
      return {
        title: 'Traductor nativo del navegador',
        steps:
          'Usa el icono de traducción en la barra de direcciones o haz clic derecho en la página → «Traducir al inglés».',
      };
  }
}

export function getNativeTranslatorAPI(): BrowserTranslatorAPI | null {
  if (typeof globalThis === 'undefined') return null;
  const g = globalThis as unknown as { Translator?: BrowserTranslatorAPI };
  if (
    g.Translator &&
    typeof g.Translator.availability === 'function' &&
    typeof g.Translator.create === 'function'
  ) {
    return g.Translator;
  }
  return null;
}

/**
 * Determines whether a raw string contains translatable natural language
 * (skips pure numbers, formatted EUR amounts, percentages, shorthand presets like "25k" or "P50").
 */
export function shouldTranslateText(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  // Must contain at least one Unicode letter
  if (!/\p{L}/u.test(trimmed)) return false;
  // Skip shorthand values such as "25k", "80k €", "P50", "A1", "C2", "km"
  if (/^(?:\d+(?:[.,]\d+)?\s*[kKmM]\s*€?|P\d+|[A-E][12]?|km|EUR|€)$/i.test(trimmed)) {
    return false;
  }
  return true;
}

/**
 * Preserves exact leading and trailing whitespace around translated text
 * so inline JSX fragments (`{' '}Bruto:{' '}`) never lose spacing.
 */
export function preserveWhitespace(raw: string, translatedCore: string): string {
  const match = raw.match(/^(\s*)([\s\S]*?)(\s*)$/);
  if (!match) return translatedCore;
  return `${match[1]}${translatedCore}${match[3]}`;
}

function isNodeExcluded(node: Node): boolean {
  let el: Element | null =
    node.nodeType === Node.ELEMENT_NODE ? (node as Element) : node.parentElement;

  while (el) {
    if (SKIP_TAGS.has(el.tagName)) return true;
    if (el.getAttribute('translate') === 'no' || el.classList.contains('notranslate')) {
      return true;
    }
    el = el.parentElement;
  }
  return false;
}

export function isExternallyTranslatedByBrowser(): boolean {
  if (typeof document === 'undefined' || !document.documentElement) return false;
  const html = document.documentElement;
  if (html.classList.contains('translated-ltr') || html.classList.contains('translated-rtl')) {
    return true;
  }
  const attrLang = (html.getAttribute('lang') || '').toLowerCase();
  if (attrLang.startsWith('en') && html.dataset.taxesApiTranslated !== 'true') {
    return true;
  }
  return false;
}

export function loadSavedLanguage(): PageLanguage {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return 'es';
    return window.localStorage.getItem(LANG_STORAGE_KEY) === 'en' ? 'en' : 'es';
  } catch {
    return 'es';
  }
}

export function saveLanguagePreference(lang: PageLanguage): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    if (lang === 'es') {
      window.localStorage.removeItem(LANG_STORAGE_KEY);
    } else {
      window.localStorage.setItem(LANG_STORAGE_KEY, 'en');
    }
  } catch {
    // Ignore storage errors
  }
}

export interface TranslateToEnglishOptions {
  root?: HTMLElement | null;
  onStatusChange?: (status: TranslateStateStatus, downloadPct?: number) => void;
}

export class BrowserNativeTranslatorController {
  private translator: BrowserTranslatorInstance | null = null;
  private activeLang: PageLanguage = 'es';
  private sessionId = 0;

  private readonly cache = new Map<string, string>();
  private readonly inFlight = new Map<string, Promise<string>>();

  private readonly trackedTextNodes = new Set<Text>();
  private readonly textMeta = new WeakMap<Text, TrackedTextEntry>();

  private readonly trackedAttrElements = new Set<Element>();
  private readonly attrMeta = new WeakMap<Element, Map<string, TrackedAttrEntry>>();

  private originalDocumentTitle: string | null = null;
  private translatedDocumentTitle: string | null = null;

  private domObserver: MutationObserver | null = null;
  private pendingCharNodes = new Set<Text>();
  private pendingAddedRoots = new Set<Node>();
  private charFlushTimer: ReturnType<typeof setTimeout> | null = null;
  private addedFlushScheduled = false;

  get language(): PageLanguage {
    return this.activeLang;
  }

  async checkNativeApiAvailability(): Promise<TranslatorAvailabilityState | 'unsupported'> {
    const api = getNativeTranslatorAPI();
    if (!api) return 'unsupported';
    try {
      return await api.availability({ sourceLanguage: 'es', targetLanguage: 'en' });
    } catch {
      return 'unavailable';
    }
  }

  private async translateCore(core: string): Promise<string> {
    const cached = this.cache.get(core);
    if (cached !== undefined) return cached;

    const existing = this.inFlight.get(core);
    if (existing) return existing;

    if (!this.translator) return core;

    const promise = this.translator
      .translate(core)
      .then((res) => {
        const clean = typeof res === 'string' && res.trim() ? res.trim() : core;
        if (this.cache.size >= MAX_CACHE_SIZE) {
          const oldestKey = this.cache.keys().next().value;
          if (oldestKey !== undefined) this.cache.delete(oldestKey);
        }
        this.cache.set(core, clean);
        return clean;
      })
      .catch(() => core)
      .finally(() => {
        this.inFlight.delete(core);
      });

    this.inFlight.set(core, promise);
    return promise;
  }

  private async translateTextNode(node: Text, session: number): Promise<void> {
    if (session !== this.sessionId || this.activeLang !== 'en') return;
    if (!node.isConnected || isNodeExcluded(node)) return;

    const currentRaw = node.nodeValue ?? '';
    const existing = this.textMeta.get(node);
    if (existing && currentRaw === existing.translated) return;
    if (!shouldTranslateText(currentRaw)) return;

    const core = currentRaw.trim();
    const translatedCore = await this.translateCore(core);

    if (session !== this.sessionId || this.activeLang !== 'en') return;
    if (!node.isConnected) return;
    // Guard against stale writes if React already updated this node while awaiting translation
    if (node.nodeValue !== currentRaw) return;

    const finalText = preserveWhitespace(currentRaw, translatedCore);
    this.textMeta.set(node, { original: currentRaw, translated: finalText });
    this.trackedTextNodes.add(node);
    if (node.nodeValue !== finalText) {
      node.nodeValue = finalText;
    }
  }

  private async translateElementAttributes(el: Element, session: number): Promise<void> {
    if (session !== this.sessionId || this.activeLang !== 'en') return;
    if (!el.isConnected || isNodeExcluded(el)) return;

    const attrsToCheck: string[] = [...TRANSLATABLE_ATTRS];
    if (el.tagName === 'OPTGROUP') {
      attrsToCheck.push('label');
    }

    for (const attr of attrsToCheck) {
      const currentVal = el.getAttribute(attr);
      if (!currentVal || !shouldTranslateText(currentVal)) continue;

      let map = this.attrMeta.get(el);
      const existing = map?.get(attr);
      if (existing && currentVal === existing.translated) continue;

      const translatedCore = await this.translateCore(currentVal.trim());
      if (session !== this.sessionId || this.activeLang !== 'en') return;
      if (!el.isConnected || el.getAttribute(attr) !== currentVal) continue;

      const finalVal = preserveWhitespace(currentVal, translatedCore);
      if (!map) {
        map = new Map();
        this.attrMeta.set(el, map);
      }
      map.set(attr, { original: currentVal, translated: finalVal });
      this.trackedAttrElements.add(el);
      if (el.getAttribute(attr) !== finalVal) {
        el.setAttribute(attr, finalVal);
      }
    }
  }

  private collectTargets(container: Node): { textNodes: Text[]; elements: Element[] } {
    const textNodes: Text[] = [];
    const elements: Element[] = [];

    if (container.nodeType === Node.TEXT_NODE) {
      const txt = container as Text;
      if (!isNodeExcluded(txt) && shouldTranslateText(txt.nodeValue ?? '')) {
        textNodes.push(txt);
      }
      return { textNodes, elements };
    }

    if (container.nodeType !== Node.ELEMENT_NODE) {
      return { textNodes, elements };
    }

    const rootEl = container as Element;
    if (isNodeExcluded(rootEl)) {
      return { textNodes, elements };
    }

    elements.push(rootEl);

    const textWalker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
    let currText = textWalker.nextNode();
    while (currText) {
      const txt = currText as Text;
      if (!isNodeExcluded(txt) && shouldTranslateText(txt.nodeValue ?? '')) {
        textNodes.push(txt);
      }
      currText = textWalker.nextNode();
    }

    const elWalker = document.createTreeWalker(rootEl, NodeFilter.SHOW_ELEMENT);
    let currEl = elWalker.nextNode();
    while (currEl) {
      const el = currEl as Element;
      if (!isNodeExcluded(el)) {
        if (
          el.hasAttribute('title') ||
          el.hasAttribute('placeholder') ||
          el.hasAttribute('aria-label') ||
          (el.tagName === 'OPTGROUP' && el.hasAttribute('label'))
        ) {
          elements.push(el);
        }
      }
      currEl = elWalker.nextNode();
    }

    return { textNodes, elements };
  }

  private async translateSubtree(container: Node, session: number): Promise<void> {
    const { textNodes, elements } = this.collectTargets(container);
    const CONCURRENCY = 8;

    const tasks: Array<() => Promise<void>> = [
      ...textNodes.map((n) => () => this.translateTextNode(n, session)),
      ...elements.map((el) => () => this.translateElementAttributes(el, session)),
    ];

    let idx = 0;
    const worker = async () => {
      while (idx < tasks.length) {
        if (session !== this.sessionId || this.activeLang !== 'en') return;
        const current = tasks[idx++];
        await current();
      }
    };

    const poolSize = Math.min(CONCURRENCY, tasks.length);
    if (poolSize > 0) {
      await Promise.all(Array.from({ length: poolSize }, () => worker()));
    }
  }

  private startObserver(root: HTMLElement, session: number): void {
    this.stopObserver();

    this.domObserver = new MutationObserver((mutations) => {
      if (session !== this.sessionId || this.activeLang !== 'en') return;

      for (const m of mutations) {
        if (m.type === 'characterData' && m.target.nodeType === Node.TEXT_NODE) {
          const txt = m.target as Text;
          const existing = this.textMeta.get(txt);
          const val = txt.nodeValue ?? '';
          if (existing && val === existing.translated) continue;
          if (!shouldTranslateText(val) || isNodeExcluded(txt)) continue;

          // Instant path if already in cache
          if (this.cache.has(val.trim())) {
            void this.translateTextNode(txt, session);
          } else {
            this.pendingCharNodes.add(txt);
          }
        } else if (m.type === 'attributes' && m.target.nodeType === Node.ELEMENT_NODE) {
          const el = m.target as Element;
          if (!isNodeExcluded(el)) {
            void this.translateElementAttributes(el, session);
          }
        } else if (m.type === 'childList') {
          m.addedNodes.forEach((added) => {
            if (added.nodeType === Node.ELEMENT_NODE || added.nodeType === Node.TEXT_NODE) {
              this.pendingAddedRoots.add(added);
            }
          });
        }
      }

      if (this.pendingAddedRoots.size > 0 && !this.addedFlushScheduled) {
        this.addedFlushScheduled = true;
        queueMicrotask(() => {
          this.addedFlushScheduled = false;
          if (session !== this.sessionId || this.activeLang !== 'en') {
            this.pendingAddedRoots.clear();
            return;
          }
          const roots = Array.from(this.pendingAddedRoots);
          this.pendingAddedRoots.clear();
          for (const node of roots) {
            if (node.isConnected) {
              void this.translateSubtree(node, session);
            }
          }
        });
      }

      if (this.pendingCharNodes.size > 0) {
        if (this.charFlushTimer) clearTimeout(this.charFlushTimer);
        this.charFlushTimer = setTimeout(() => {
          this.charFlushTimer = null;
          if (session !== this.sessionId || this.activeLang !== 'en') {
            this.pendingCharNodes.clear();
            return;
          }
          const nodes = Array.from(this.pendingCharNodes);
          this.pendingCharNodes.clear();
          for (const txt of nodes) {
            void this.translateTextNode(txt, session);
          }
        }, 70);
      }
    });

    this.domObserver.observe(root, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['title', 'placeholder', 'aria-label', 'label'],
    });
  }

  private stopObserver(): void {
    if (this.domObserver) {
      this.domObserver.disconnect();
      this.domObserver = null;
    }
    if (this.charFlushTimer) {
      clearTimeout(this.charFlushTimer);
      this.charFlushTimer = null;
    }
    this.pendingCharNodes.clear();
    this.pendingAddedRoots.clear();
    this.addedFlushScheduled = false;
  }

  async translateToEnglish(options: TranslateToEnglishOptions = {}): Promise<boolean> {
    const { root = document.getElementById('root') ?? document.body, onStatusChange } = options;
    const api = getNativeTranslatorAPI();
    if (!api) {
      onStatusChange?.('unsupported_api');
      return false;
    }

    const session = ++this.sessionId;

    try {
      const availability = await api.availability({
        sourceLanguage: 'es',
        targetLanguage: 'en',
      });

      if (session !== this.sessionId) return false;

      if (availability === 'unavailable' || availability === 'no') {
        onStatusChange?.('unsupported_api');
        return false;
      }

      if (!this.translator) {
        if (
          availability === 'downloadable' ||
          availability === 'downloading' ||
          availability === 'after-download'
        ) {
          onStatusChange?.('downloading', 0);
        } else {
          onStatusChange?.('translating');
        }

        this.translator = await api.create({
          sourceLanguage: 'es',
          targetLanguage: 'en',
          monitor(m) {
            m.addEventListener('downloadprogress', (e) => {
              const ratio =
                typeof e.loaded === 'number'
                  ? e.total && e.total > 0
                    ? e.loaded / e.total
                    : e.loaded
                  : 0;
              const pct = Math.max(0, Math.min(100, Math.round(ratio * 100)));
              onStatusChange?.('downloading', pct);
            });
          },
        });
      }

      if (session !== this.sessionId) return false;

      this.activeLang = 'en';
      onStatusChange?.('translating');

      // Mark html language cleanly
      if (document.documentElement) {
        document.documentElement.dataset.taxesApiTranslated = 'true';
        document.documentElement.lang = 'en';
      }

      // Translate document title
      if (document.title && shouldTranslateText(document.title)) {
        if (this.originalDocumentTitle === null) {
          this.originalDocumentTitle = document.title;
        }
        const translatedTitle = await this.translateCore(this.originalDocumentTitle.trim());
        if (session === this.sessionId && this.activeLang === 'en') {
          this.translatedDocumentTitle = translatedTitle;
          document.title = translatedTitle;
        }
      }

      if (root) {
        await this.translateSubtree(root, session);
        if (session === this.sessionId && this.activeLang === 'en') {
          this.startObserver(root, session);
        }
      }

      if (session !== this.sessionId) return false;
      saveLanguagePreference('en');
      onStatusChange?.('translated_api');
      return true;
    } catch {
      if (session === this.sessionId) {
        this.activeLang = 'es';
        onStatusChange?.('unsupported_api');
      }
      return false;
    }
  }

  restoreSpanish(): void {
    this.sessionId++;
    this.activeLang = 'es';
    this.stopObserver();

    for (const node of Array.from(this.trackedTextNodes)) {
      if (!node.isConnected) {
        this.trackedTextNodes.delete(node);
        continue;
      }
      const entry = this.textMeta.get(node);
      if (entry && node.nodeValue === entry.translated) {
        node.nodeValue = entry.original;
      }
      this.textMeta.delete(node);
      this.trackedTextNodes.delete(node);
    }

    for (const el of Array.from(this.trackedAttrElements)) {
      if (!el.isConnected) {
        this.trackedAttrElements.delete(el);
        continue;
      }
      const map = this.attrMeta.get(el);
      if (map) {
        for (const [attr, entry] of map.entries()) {
          if (el.getAttribute(attr) === entry.translated) {
            el.setAttribute(attr, entry.original);
          }
        }
        this.attrMeta.delete(el);
      }
      this.trackedAttrElements.delete(el);
    }

    if (
      this.originalDocumentTitle !== null &&
      (document.title === this.translatedDocumentTitle || !this.translatedDocumentTitle)
    ) {
      document.title = this.originalDocumentTitle;
    }
    this.originalDocumentTitle = null;
    this.translatedDocumentTitle = null;

    if (typeof document !== 'undefined' && document.documentElement) {
      delete document.documentElement.dataset.taxesApiTranslated;
      document.documentElement.lang = 'es';
    }

    saveLanguagePreference('es');
  }

  dispose(): void {
    this.stopObserver();
    this.translator?.destroy?.();
    this.translator = null;
  }
}

export const browserTranslator = new BrowserNativeTranslatorController();
