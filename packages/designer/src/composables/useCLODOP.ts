import { readonly, ref } from 'vue';

declare global {
  interface Window {
    LODOP?: any;
    CLODOP?: any;
    getLodop?: () => any;
  }
}

const printers = ref<string[]>([]);
const isAvailable = ref(false);
const isLoading = ref(false);
const isLoadingScript = ref(false);
const loadError = ref<string | null>(null);

// CLODOP script URLs (local service first, then cloud fallback)
const CLODOP_URLS = [
  'http://192.168.1.233:8000/CLodopfuncs.js',
  'http://192.168.1.233:18000/CLodopfuncs.js',
  // 'http://localhost:8000/CLodopfuncs.js',
  // 'http://localhost:18000/CLodopfuncs.js',
  'https://www.lodop.net/CLodopfuncs.js'
];

let scriptLoaded = false;
let scriptLoadPromise: Promise<boolean> | null = null;

export function useCLODOP() {
  function checkAvailability(): boolean {
    // CLODOP may be available as LODOP, CLODOP, or via getLodop()
    if (window.getLodop) {
      try {
        const lodop = window.getLodop();
        if (lodop) {
          window.LODOP = lodop;
          isAvailable.value = true;
          return true;
        }
      } catch {
        // getLodop() may throw if CLODOP service not running
      }
    }
    if (window.CLODOP) {
      window.LODOP = window.CLODOP;
    }
    isAvailable.value = typeof window.LODOP !== 'undefined' && window.LODOP !== null;
    return isAvailable.value;
  }

  function loadScript(url: string): Promise<boolean> {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = url;
      script.charset = 'UTF-8';
      script.onload = () => {
        scriptLoaded = true;
        resolve(true);
      };
      script.onerror = () => {
        resolve(false);
      };
      // Timeout after 5 seconds
      const timer = setTimeout(() => {
        resolve(false);
      }, 5000);
      script.addEventListener('load', () => clearTimeout(timer));
      script.addEventListener('error', () => clearTimeout(timer));
      document.head.appendChild(script);
    });
  }

  async function initCLODOP(): Promise<boolean> {
    if (scriptLoaded || checkAvailability()) {
      return true;
    }

    if (scriptLoadPromise) {
      return scriptLoadPromise;
    }

    isLoadingScript.value = true;
    loadError.value = null;

    scriptLoadPromise = (async () => {
      // Try each URL in order
      for (const url of CLODOP_URLS) {
        const success = await loadScript(url);
        if (success && checkAvailability()) {
          isLoadingScript.value = false;
          return true;
        }
      }
      isLoadingScript.value = false;
      loadError.value = 'CLODOP 服务未检测到，请确认已安装 CLODOP 打印服务（www.lodop.net）';
      scriptLoadPromise = null;
      return false;
    })();

    return scriptLoadPromise;
  }

  async function loadPrinters(): Promise<string[]> {
    isLoading.value = true;
    try {
      // Try to load CLODOP if not already available
      if (!checkAvailability()) {
        await initCLODOP();
      }
      if (!checkAvailability()) {
        printers.value = [];
        return [];
      }
      const count = window.LODOP.GET_PRINTER_COUNT();
      const list: string[] = [];
      for (let i = 0; i < count; i++) {
        const name = window.LODOP.GET_PRINTER_NAME(i);
        if (name) {
          list.push(name);
        }
      }
      printers.value = list;
      return list;
    } catch (e) {
      console.error('Failed to load printers:', e);
      printers.value = [];
      return [];
    } finally {
      isLoading.value = false;
    }
  }

  function getLODOP() {
    if (!checkAvailability()) {
      return null;
    }
    return window.LODOP;
  }

  function getPaperNames(printerName: string): string[] {
    if (!checkAvailability() || !window.LODOP) {
      return [];
    }
    try {
      const listStr = window.LODOP.GET_PAGESIZES_LIST(printerName, '\n');
      if (!listStr) {
        return [];
      }
      return listStr.split('\n').filter((s: string) => s.trim());
    } catch {
      return [];
    }
  }

  return {
    printers: readonly(printers),
    isAvailable: readonly(isAvailable),
    isLoading: readonly(isLoading),
    isLoadingScript: readonly(isLoadingScript),
    loadError: readonly(loadError),
    checkAvailability,
    initCLODOP,
    loadPrinters,
    getLODOP,
    getPaperNames
  };
}
