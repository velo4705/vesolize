import { CheckCircle2, Play } from 'lucide-react';
import { lazy, useEffect, useRef, useState } from 'react';
import type { ComponentType, LazyExoticComponent } from 'react';
import { AppHeader } from './components/AppHeader';
import { EmbedHeader } from './components/EmbedHeader';
import { ControllerPane } from './components/ControllerPane';
import { GifExportDialog } from './components/GifExportDialog';
import { InfoDrawer } from './components/InfoDrawer';
import { MachinePane } from './components/MachinePane';
import { PlaybackDock } from './components/PlaybackDock';
import {
  cartridgeRegistry,
  DEFAULT_CARTRIDGE_ID,
  defaultSubCartridgeMetadata,
  examplesForMetadata,
  findCartridgeMetadata,
  findSubCartridgeMetadata,
  getCartridgeMetadata,
  resolveLegacyLocation,
  variantDisplayMetadata,
} from './cartridges/registry';
import { loadCartridge } from './cartridges/loaders';
import type { AnyLanguageCartridge, ExecutionStep } from './types/cartridge';
import { copyText } from './utils/clipboard';
import { parseShareHash, shareHash } from './utils/shareUrl';
import { isEmbedMode } from './utils/embed';
import {
  compileWithVariant,
  findSubCartridge,
} from './utils/cartridgeVariants';
import { ShortcutsPopover } from './components/ShortcutsPopover';
import { useTheme } from './hooks/useTheme';
import { useSoundEffects } from './hooks/useSoundEffects';
import { useAccessibility } from './hooks/useAccessibility';
import { useOfflineStatus } from './hooks/useOfflineStatus';
import {
  StaleTraceError,
  traceWorkerClient,
} from './workers/traceWorkerClient';

const LOADING_STEP: ExecutionStep<unknown> = {
  stepIndex: 0,
  activeSpan: null,
  narration: 'Loading cartridge engine…',
  output: '',
  machineState: null,
};

const lazyStageCache = new Map<
  string,
  LazyExoticComponent<ComponentType<{ state: unknown; output: string }>>
>();

function getLazyStage(id: string) {
  const existing = lazyStageCache.get(id);
  if (existing) return existing;
  const stage = lazy(async () => {
    const cartridge = await loadCartridge(id);
    return {
      default: cartridge.StageComponent as ComponentType<{
        state: unknown;
        output: string;
      }>,
    };
  });
  lazyStageCache.set(id, stage);
  return stage;
}

const SESSION_STORAGE_KEY = 'vesolize-session-v1';

type SavedSession = {
  cartridgeId: string;
  subId: string | null;
  code: string;
  stdin: string;
  maxSteps?: number;
};

function readSavedSession(): SavedSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedSession>;
    if (typeof parsed.cartridgeId !== 'string' || typeof parsed.code !== 'string') {
      return null;
    }
    return {
      cartridgeId: parsed.cartridgeId,
      subId: typeof parsed.subId === 'string' ? parsed.subId : null,
      code: parsed.code,
      stdin: typeof parsed.stdin === 'string' ? parsed.stdin : '',
      maxSteps:
        typeof parsed.maxSteps === 'number' && Number.isFinite(parsed.maxSteps)
          ? parsed.maxSteps
          : undefined,
    };
  } catch {
    return null;
  }
}

export default function App() {
  const [initial] = useState(() => {
    const shared = parseShareHash(window.location.hash);
    if (shared) {
      const resolved = resolveLegacyLocation(shared.lang, shared.subId);
      const family = findCartridgeMetadata(resolved.familyId);
      if (family) {
        const sub = resolved.subId
          ? findSubCartridgeMetadata(family, resolved.subId)
          : defaultSubCartridgeMetadata(family);
        return {
          family,
          subId: sub?.id ?? null,
          code: shared.code,
          stdin: '',
          maxSteps: 5000,
        };
      }
    }

    const saved = readSavedSession();
    if (saved) {
      const family = findCartridgeMetadata(saved.cartridgeId);
      if (family) {
        const sub = saved.subId
          ? findSubCartridgeMetadata(family, saved.subId)
          : defaultSubCartridgeMetadata(family);
        return {
          family,
          subId: sub?.id ?? saved.subId ?? null,
          code: saved.code,
          stdin: saved.stdin,
          maxSteps: saved.maxSteps ?? 5000,
        };
      }
    }

    const family = getCartridgeMetadata(DEFAULT_CARTRIDGE_ID);
    const sub = defaultSubCartridgeMetadata(family);
    const example = sub?.examples[0] ?? family.examples[0];
    return {
      family,
      subId: sub?.id ?? null,
      code: example?.code ?? '',
      stdin: example?.input ?? '',
      maxSteps: 5000,
    };
  });

  const [cartridgeId, setCartridgeId] = useState(initial.family.id);
  const [subId, setSubId] = useState<string | null>(initial.subId);
  const metadata = getCartridgeMetadata(cartridgeId);
  const activeSubMeta = findSubCartridgeMetadata(metadata, subId);
  const effectiveMetadata = variantDisplayMetadata(metadata, activeSubMeta);
  const examples = examplesForMetadata(metadata, activeSubMeta);

  const [code, setCode] = useState(initial.code);
  const [stdin, setStdin] = useState(initial.stdin);
  const [loadedCartridge, setLoadedCartridge] = useState<AnyLanguageCartridge | null>(null);
  const [steps, setSteps] = useState<ExecutionStep<unknown>[]>([]);
  const [breakpoints, setBreakpoints] = useState<Set<number>>(() => new Set());
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(4);
  const [maxSteps, setMaxSteps] = useState(initial.maxSteps);

  useEffect(() => {
    try {
      const payload: SavedSession = {
        cartridgeId,
        subId,
        code,
        stdin,
        maxSteps,
      };
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Storage unavailable; keep running without persistence.
    }
  }, [cartridgeId, subId, code, stdin, maxSteps]);
  const [infoOpen, setInfoOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [gifOpen, setGifOpen] = useState(false);
  const [mobileView, setMobileView] = useState<'machine' | 'code' | 'split'>('machine');
  const [isEmbed] = useState(() => isEmbedMode());
  const [toast, setToast] = useState<string | null>(null);
  const { theme, toggleTheme } = useTheme();
  const { colorblind, reducedMotion, toggleColorblind, toggleReducedMotion } =
    useAccessibility();
  const offline = useOfflineStatus();
  const {
    soundEnabled,
    toggleSound,
    playStep,
    playStepBack,
    playStart,
    playPause,
    playReset,
    playHalt,
  } = useSoundEffects();
  const liveTypingRef = useRef(false);
  const codeRef = useRef(code);
  const stdinRef = useRef(stdin);
  const subIdRef = useRef(subId);
  const requestSeqRef = useRef(0);
  codeRef.current = code;
  stdinRef.current = stdin;
  subIdRef.current = subId;

  const activeExample = examples.find((example) => example.code === code) ?? null;
  const currentStep = steps[Math.min(currentIndex, steps.length - 1)] ?? LOADING_STEP;
  const previousOutput = currentIndex > 0 ? (steps[currentIndex - 1]?.output ?? '') : '';
  const finalStep = steps[steps.length - 1];
  const canExtend =
    steps.length > 0 &&
    currentIndex === steps.length - 1 &&
    maxSteps < 100000 &&
    Boolean(finalStep?.error?.includes('Stopped at') || finalStep?.narration.includes('Stopped at'));

  const extendRun = () => {
    const next = Math.min(100000, maxSteps + 5000);
    setMaxSteps(next);
    if (loadedCartridge) runTrace(loadedCartridge, subId, code, stdin, next);
  };
  const stageReady =
    loadedCartridge !== null && steps.length > 0 && currentStep.machineState !== null;
  const LazyStage = getLazyStage(cartridgeId);

  const applyTrace = (trace: ExecutionStep<unknown>[]) => {
    setSteps(trace);
    if (liveTypingRef.current) {
      let liveIndex = trace.length - 1;
      while (
        liveIndex > 0 &&
        trace[liveIndex].activeSpan === null &&
        !trace[liveIndex].error
      ) {
        liveIndex -= 1;
      }
      setCurrentIndex(liveIndex);
      liveTypingRef.current = false;
    }
  };

  const runTrace = (
    cartridge: AnyLanguageCartridge,
    nextSubId: string | null,
    nextCode: string,
    nextInput: string,
    cap = maxSteps,
  ) => {
    const requestSeq = ++requestSeqRef.current;
    const fallback = () => {
      if (requestSeq !== requestSeqRef.current) return;
      const trace = compileWithVariant(
        cartridge,
        findSubCartridge(cartridge, nextSubId),
        nextCode,
        nextInput,
        cap,
      );
      applyTrace(trace);
    };

    try {
      traceWorkerClient
        .compile({
          familyId: cartridge.id,
          subId: nextSubId,
          code: nextCode,
          input: nextInput,
          maxSteps: cap,
        })
        .then((trace) => {
          if (requestSeq !== requestSeqRef.current) return;
          applyTrace(trace);
        })
        .catch((error: unknown) => {
          if (error instanceof StaleTraceError) return;
          fallback();
        });
    } catch {
      fallback();
    }
  };

  useEffect(() => {
    let cancelled = false;
    requestSeqRef.current += 1;
    traceWorkerClient.cancel();
    setLoadedCartridge(null);
    setSteps([]);
    setCurrentIndex(0);

    loadCartridge(cartridgeId)
      .then((cartridge) => {
        if (cancelled) return;
        setLoadedCartridge(cartridge);
        runTrace(cartridge, subIdRef.current, codeRef.current, stdinRef.current, maxSteps);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        const message = navigator.onLine
          ? error instanceof Error
            ? error.message
            : 'The cartridge failed to load.'
          : 'Downloading machine assets. Reconnect briefly to finish offline install.';
        setSteps([
          {
            stepIndex: 0,
            activeSpan: null,
            narration: message,
            output: '',
            machineState: null,
            isHalted: true,
            error: message,
          },
        ]);
      });

    return () => {
      cancelled = true;
    };
  }, [cartridgeId]);

  useEffect(() => {
    if (!loadedCartridge) return;
    const timer = window.setTimeout(() => {
      runTrace(loadedCartridge, subId, code, stdin, maxSteps);
    }, 200);

    return () => window.clearTimeout(timer);
  }, [loadedCartridge, subId, code, stdin, maxSteps]);

  useEffect(() => {
    setCurrentIndex((index) => Math.min(index, Math.max(0, steps.length - 1)));
  }, [steps.length]);

  useEffect(() => {
    if (!isPlaying) return;
    if (currentIndex >= steps.length - 1) {
      setIsPlaying(false);
      playHalt();
      return;
    }

    const timer = window.setTimeout(() => {
      const nextIndex = Math.min(currentIndex + 1, steps.length - 1);
      const nextStep = steps[nextIndex];
      const span = nextStep?.activeSpan;
      if (span && breakpoints.size > 0) {
        const line = code.slice(0, span.from).split('\n').length;
        if (breakpoints.has(line)) {
          setCurrentIndex(nextIndex);
          setIsPlaying(false);
          playPause();
          return;
        }
      }
      setCurrentIndex(nextIndex);
    }, 1000 / speed);

    return () => window.clearTimeout(timer);
  }, [breakpoints, code, currentIndex, isPlaying, speed, steps]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleCodeChange = (nextCode: string) => {
    requestSeqRef.current += 1;
    traceWorkerClient.cancel();
    liveTypingRef.current = true;
    setCode(nextCode);
    setIsPlaying(false);
  };

  const handleStdinChange = (nextInput: string) => {
    requestSeqRef.current += 1;
    traceWorkerClient.cancel();
    liveTypingRef.current = true;
    setStdin(nextInput);
    setIsPlaying(false);
  };

  const handleLanguageChange = (id: string) => {
    const next = getCartridgeMetadata(id);
    const sub = defaultSubCartridgeMetadata(next);
    const example = sub?.examples[0] ?? next.examples[0];
    requestSeqRef.current += 1;
    traceWorkerClient.cancel();
    liveTypingRef.current = false;
    setBreakpoints(new Set());
    if (next.id !== cartridgeId) {
      setLoadedCartridge(null);
      setSteps([]);
    }
    setCartridgeId(next.id);
    setSubId(sub?.id ?? null);
    setCode(example?.code ?? '');
    setStdin(example?.input ?? '');
    setIsPlaying(false);
    setCurrentIndex(0);
  };

  const handleSubChange = (nextSubId: string) => {
    const sub = findSubCartridgeMetadata(metadata, nextSubId);
    if (!sub) return;
    const example = sub.examples[0];
    const nextCode = example?.code ?? '';
    const nextInput = example?.input ?? '';
    requestSeqRef.current += 1;
    traceWorkerClient.cancel();
    liveTypingRef.current = false;
    setBreakpoints(new Set());
    setSubId(sub.id);
    setCode(nextCode);
    setStdin(nextInput);
    setIsPlaying(false);
    setCurrentIndex(0);
    if (loadedCartridge) runTrace(loadedCartridge, sub.id, nextCode, nextInput, maxSteps);
  };

  const handleExampleChange = (id: string) => {
    const example = examples.find((item) => item.id === id);
    if (!example) return;
    requestSeqRef.current += 1;
    traceWorkerClient.cancel();
    liveTypingRef.current = false;
    setBreakpoints(new Set());
    setCode(example.code);
    setStdin(example.input ?? '');
    setIsPlaying(false);
    setCurrentIndex(0);
    if (loadedCartridge) {
      runTrace(loadedCartridge, subId, example.code, example.input ?? '', maxSteps);
    }
  };

  const handleTrySnippet = (snippet: string, tryInput?: string) => {
    requestSeqRef.current += 1;
    traceWorkerClient.cancel();
    liveTypingRef.current = false;
    setBreakpoints(new Set());
    setInfoOpen(false);
    setCode(snippet);
    const nextInput = tryInput ?? stdin;
    if (tryInput !== undefined) setStdin(tryInput);
    setIsPlaying(false);
    setCurrentIndex(0);
    if (loadedCartridge) runTrace(loadedCartridge, subId, snippet, nextInput, maxSteps);
  };

  const handleRandom = () => {
    if (cartridgeRegistry.length === 0) return;
    let family = cartridgeRegistry[Math.floor(Math.random() * cartridgeRegistry.length)];
    if (cartridgeRegistry.length > 1 && family.id === cartridgeId) {
      family = cartridgeRegistry[(cartridgeRegistry.indexOf(family) + 1) % cartridgeRegistry.length];
    }
    const sub =
      family.subCartridges && family.subCartridges.length > 0
        ? family.subCartridges[Math.floor(Math.random() * family.subCartridges.length)]
        : defaultSubCartridgeMetadata(family);
    const example = sub?.examples[0] ?? family.examples[0];
    const nextCode = example?.code ?? '';
    const nextInput = example?.input ?? '';

    requestSeqRef.current += 1;
    traceWorkerClient.cancel();
    liveTypingRef.current = false;
    setBreakpoints(new Set());
    if (family.id !== cartridgeId) {
      setLoadedCartridge(null);
      setSteps([]);
    }
    setCartridgeId(family.id);
    setSubId(sub?.id ?? null);
    setCode(nextCode);
    setStdin(nextInput);
    setIsPlaying(false);
    setCurrentIndex(0);
    if (loadedCartridge && family.id === cartridgeId) {
      runTrace(loadedCartridge, sub?.id ?? null, nextCode, nextInput, maxSteps);
    }
  };

  const handleExportTrace = () => {
    const escape = (text: string) =>
      text.replaceAll('|', '\\|').replaceAll('\n', '<br>').replaceAll('`', '\\`');
    const lines = [
      `# ${effectiveMetadata.name} trace`,
      '',
      `Algorithm: ${metadata.id}${activeSubMeta ? ` / ${activeSubMeta.id}` : ''}`,
      '',
      '```text',
      code,
      '```',
      '',
      '| Step | Token | Narration | Output |',
      '| --- | --- | --- | --- |',
    ];
    for (let index = 0; index < steps.length; index += 1) {
      const step = steps[index];
      const token = step.activeSpan
        ? code.slice(step.activeSpan.from, step.activeSpan.to) || 'machine tick'
        : 'machine tick';
      const out =
        step.output.length > 240 ? `…${step.output.slice(-240)}` : step.output;
      lines.push(
        `| ${index} | \`${escape(token)}\` | ${escape(step.narration)} | \`${escape(out)}\` |`,
      );
    }

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `vesolize-${metadata.id}${activeSubMeta ? `-${activeSubMeta.id}` : ''}-trace.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setToast('Trace exported as Markdown.');
  };

  const currentShareHash = shareHash({
    lang: metadata.id,
    subId: activeSubMeta?.id,
    code,
  });
  const shareUrlLength = currentShareHash.length;

  const handleExportJson = () => {
    const payload = {
      version: 1,
      familyId: metadata.id,
      subId: activeSubMeta?.id ?? null,
      code,
      stdin,
      maxSteps,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `vesolize-${metadata.id}${activeSubMeta ? `-${activeSubMeta.id}` : ''}.vesolize.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setToast('Downloaded .vesolize.json.');
  };

  const handleImportJson = (text: string) => {
    try {
      const data = JSON.parse(text) as Record<string, unknown>;
      const family = findCartridgeMetadata(String(data.familyId ?? ''));
      if (!family) throw new Error('Unknown family.');
      const sub = findSubCartridgeMetadata(family, String(data.subId ?? ''));
      const importedCode = typeof data.code === 'string' ? data.code : '';
      const importedInput = typeof data.stdin === 'string' ? data.stdin : '';
      const importedMax = Number(data.maxSteps);
      requestSeqRef.current += 1;
      traceWorkerClient.cancel();
      liveTypingRef.current = false;
      setBreakpoints(new Set());
      if (family.id !== cartridgeId) {
        setLoadedCartridge(null);
        setSteps([]);
      }
      setCartridgeId(family.id);
      setSubId(sub?.id ?? null);
      setCode(importedCode);
      setStdin(importedInput);
      if ([5000, 25000, 100000].includes(importedMax)) setMaxSteps(importedMax);
      setCurrentIndex(0);
      setIsPlaying(false);
      if (loadedCartridge && family.id === cartridgeId) {
        runTrace(loadedCartridge, sub?.id ?? null, importedCode, importedInput, maxSteps);
      }
      setToast('Imported .vesolize.json.');
    } catch {
      setToast('Could not import that .vesolize.json file.');
    }
  };

  const handleThemeChange = (next: 'light' | 'dark') => {
    if (next !== theme) toggleTheme();
  };

  const handleShare = async () => {
    const url = `${window.location.origin}${window.location.pathname}${currentShareHash}`;
    window.history.replaceState(null, '', currentShareHash);
    const copied = await copyText(url);
    setToast(copied ? 'Shareable link copied!' : 'Shareable link is ready in the address bar.');
  };

  const handleCopyEmbed = async () => {
    const source = `${window.location.origin}${window.location.pathname}?embed=1${currentShareHash}`;
    const snippet = `<iframe src="${source}" width="100%" height="520" style="border:1px solid #334155;border-radius:8px;" loading="lazy"></iframe>`;
    const copied = await copyText(snippet);
    setToast(copied ? 'Copied iframe code!' : 'Could not copy iframe code.');
  };

  const handleTogglePlay = () => {
    if (steps.length <= 1) return;
    if (isPlaying) {
      playPause();
      setIsPlaying(false);
      return;
    }

    playStart();
    if (currentIndex >= steps.length - 1) setCurrentIndex(0);
    setIsPlaying(true);
  };

  const handleStepBack = () => {
    playStepBack();
    setIsPlaying(false);
    setCurrentIndex((index) => Math.max(0, index - 1));
  };

  const handleStepForward = () => {
    if (steps.length === 0) return;
    const next = steps[Math.min(steps.length - 1, currentIndex + 1)];
    if (next?.isHalted || next?.error) playHalt();
    else playStep();
    setIsPlaying(false);
    setCurrentIndex((index) => Math.min(steps.length - 1, index + 1));
  };

  const handleReset = () => {
    playReset();
    setIsPlaying(false);
    setCurrentIndex(0);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (infoOpen || document.querySelector('[role="menu"], [role="dialog"]')) return;

      const target = event.target as HTMLElement | null;
      const inEditable = target?.closest(
        'input, textarea, select, [contenteditable="true"], .cm-editor, [role="slider"]',
      );
      if (inEditable) return;

      if (event.repeat && [' ', 't', 'T', '?', 'm', 'M', 'R'].includes(event.key)) return;

      if (event.shiftKey && event.key.toLowerCase() === 'r') {
        event.preventDefault();
        handleReset();
        return;
      }

      if (event.key === ' ') {
        if (target?.closest('button, a, [role="button"], [role="menuitem"]')) return;
        event.preventDefault();
        handleTogglePlay();
        return;
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handleStepBack();
        return;
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleStepForward();
        return;
      }

      if (event.key === 'Home') {
        event.preventDefault();
        handleReset();
        return;
      }

      if (event.key === '-' || event.key === '_') {
        event.preventDefault();
        setSpeed((current) => Math.max(0.5, current - 0.5));
        return;
      }

      if (event.key === '=' || event.key === '+') {
        event.preventDefault();
        setSpeed((current) => Math.min(20, current + 0.5));
        return;
      }

      if (event.key.toLowerCase() === 'm') {
        event.preventDefault();
        toggleSound();
        return;
      }

      if (event.key.toLowerCase() === 't') {
        event.preventDefault();
        toggleTheme();
        return;
      }

      if (event.key === '?') {
        event.preventDefault();
        setShortcutsOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, infoOpen, isPlaying, steps.length, theme]);

  return (
    <div className="deck-bg flex min-h-dvh flex-col p-0 text-ink sm:p-2 md:h-dvh md:overflow-hidden md:p-3">
      <a
        href="#workspace"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-[90] focus:border focus:border-signal focus:bg-panel focus:px-3 focus:py-2 focus:text-xs focus:text-ink"
      >
        Skip to workspace
      </a>
      <div className="flex flex-1 flex-col border-line bg-panel sm:border md:min-h-0 md:overflow-hidden">
        {isEmbed ? (
          <EmbedHeader
            cartridgeName={metadata.name}
            variantName={activeSubMeta?.name ?? null}
            exploreHref={`${window.location.origin}${window.location.pathname}${currentShareHash}`}
            onInfo={() => setInfoOpen(true)}
          />
        ) : (
          <AppHeader
            cartridge={metadata}
            cartridges={cartridgeRegistry}
            activeSub={activeSubMeta}
            examples={examples}
            activeExample={activeExample}
            theme={theme}
            soundEnabled={soundEnabled}
            colorblind={colorblind}
            reducedMotion={reducedMotion}
            onLanguageChange={handleLanguageChange}
            onRandom={handleRandom}
            onSubChange={handleSubChange}
            onExampleChange={handleExampleChange}
            onThemeChange={handleThemeChange}
            onToggleColorblind={toggleColorblind}
            onToggleReducedMotion={toggleReducedMotion}
            maxSteps={maxSteps}
            onMaxStepsChange={setMaxSteps}
            onToggleSound={toggleSound}
            onInfo={() => setInfoOpen(true)}
            onShare={handleShare}
            onExportTrace={handleExportTrace}
            onExportJson={handleExportJson}
            onImportJson={handleImportJson}
            onCopyEmbed={handleCopyEmbed}
            onExportGif={() => setGifOpen(true)}
            shareUrlLength={shareUrlLength}
            offlineOnline={offline.online}
            offlineReady={offline.ready}
            offlineSyncing={offline.syncing}
            onResyncOffline={offline.resync}
          />
        )}

        <div className="flex items-center gap-2 border-b border-line bg-panel px-3 py-1.5 md:hidden">
          <div
            role="group"
            aria-label="Mobile view"
            className="flex flex-1 border border-line bg-paper p-0.5"
          >
            {(['machine', 'code', 'split'] as const).map((view) => (
              <button
                key={view}
                type="button"
                onClick={() => setMobileView(view)}
                aria-pressed={mobileView === view}
                className={
                  mobileView === view
                    ? 'flex-1 bg-signal px-2 py-1 text-[12px] min-[1700px]:text-[14px] font-medium text-panel'
                    : 'flex-1 px-2 py-1 text-[12px] min-[1700px]:text-[14px] text-ink-soft'
                }
              >
                {view === 'machine' ? 'Machine' : view === 'code' ? 'Code' : 'Split'}
              </button>
            ))}
          </div>
          {mobileView === 'machine' && (
            <button
              type="button"
              onClick={() => setMobileView('code')}
              className="border border-ink bg-panel px-2 py-1 text-[12px] min-[1700px]:text-[14px] font-medium text-ink"
            >
              Edit Code
            </button>
          )}
        </div>

        <main id="workspace" aria-label="Playground workspace" className="flex min-h-0 flex-1 flex-col md:flex-row">
          <ControllerPane
            metadata={metadata}
            customEditor={loadedCartridge?.CustomEditorComponent}
            ready={loadedCartridge !== null}
            code={code}
            stdin={stdin}
            activeSpan={currentStep.activeSpan}
            isPlaying={isPlaying}
            mobileHidden={mobileView === 'machine'}
            breakpoints={breakpoints}
            onCodeChange={handleCodeChange}
            onStdinChange={handleStdinChange}
            onToggleBreakpoint={(line) =>
              setBreakpoints((current) => {
                const next = new Set(current);
                if (next.has(line)) next.delete(line);
                else next.add(line);
                return next;
              })
            }
          />
          <MachinePane
            metadata={metadata}
            displayName={effectiveMetadata.name}
            stageRenderer={(props) => <LazyStage {...props} />}
            stageReady={stageReady}
            step={currentStep}
            steps={steps}
            currentIndex={currentIndex}
            code={code}
            previousOutput={previousOutput}
            onSelectStep={(index) => {
              setIsPlaying(false);
              setCurrentIndex(index);
            }}
            mobileHidden={mobileView === 'code'}
            showTokenStrip={mobileView === 'machine'}
          />
        </main>

        {mobileView === 'code' && (
          <button
            type="button"
            onClick={() => {
              setMobileView('machine');
              if (!isPlaying && steps.length > 1) {
                if (currentIndex >= steps.length - 1) setCurrentIndex(0);
                setIsPlaying(true);
                playStart();
              }
            }}
            className="fixed bottom-44 right-4 z-40 flex items-center gap-1.5 border border-signal bg-signal px-3 py-2 text-[13px] min-[1700px]:text-[15px] font-medium text-panel shadow-[var(--shadow-popover)] md:hidden"
          >
            <Play className="h-3.5 w-3.5" /> Visualize
          </button>
        )}

        <PlaybackDock
          step={currentStep}
          previousStep={currentIndex > 0 ? steps[currentIndex - 1] : undefined}
          code={code}
          metadata={effectiveMetadata}
          currentIndex={currentIndex}
          totalSteps={steps.length || 1}
          isPlaying={isPlaying}
          speed={speed}
          onTogglePlay={handleTogglePlay}
          onStepBack={handleStepBack}
          onStepForward={handleStepForward}
          onReset={handleReset}
          onSpeedChange={setSpeed}
          canExtend={canExtend}
          onExtend={extendRun}
          onScrub={(index) => {
            setIsPlaying(false);
            setCurrentIndex(index);
          }}
        />
        <div className="h-44 shrink-0 md:hidden" aria-hidden="true" />
      </div>

      <InfoDrawer
        open={infoOpen}
        cartridge={effectiveMetadata}
        onClose={() => setInfoOpen(false)}
        onTrySnippet={handleTrySnippet}
      />

      <ShortcutsPopover open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />

      <GifExportDialog
        open={gifOpen}
        onClose={() => setGifOpen(false)}
        steps={steps}
        code={code}
        languageName={metadata.name}
        variantName={activeSubMeta?.name ?? null}
        theme={theme}
        speed={speed}
      />

      {toast && (
        <div
          role="status"
          className="animate-toast-in fixed right-4 top-20 z-[70] flex items-center gap-2 rounded-[3px] border border-line bg-panel px-3 py-2 text-xs text-ink shadow-[var(--shadow-popover)]"
        >
          <CheckCircle2 className="h-3.5 w-3.5 text-moss" />
          {toast}
        </div>
      )}
    </div>
  );
}
