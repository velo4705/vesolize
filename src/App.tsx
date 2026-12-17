import { CheckCircle2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { AppHeader } from './components/AppHeader';
import { ControllerPane } from './components/ControllerPane';
import { InfoDrawer } from './components/InfoDrawer';
import { MachinePane } from './components/MachinePane';
import { PlaybackDock } from './components/PlaybackDock';
import {
  cartridges,
  DEFAULT_CARTRIDGE_ID,
  findCartridge,
  getCartridge,
} from './cartridges';
import type { ExecutionStep } from './types/cartridge';
import { copyText } from './utils/clipboard';
import { parseShareHash, shareHash } from './utils/shareUrl';
import { useTheme } from './hooks/useTheme';
import { useSoundEffects } from './hooks/useSoundEffects';

export default function App() {
  const [initial] = useState(() => {
    const shared = parseShareHash(window.location.hash);
    if (shared) {
      const sharedCartridge = findCartridge(shared.lang);
      if (sharedCartridge) {
        return { cartridge: sharedCartridge, code: shared.code, stdin: '' };
      }
    }

    const cartridge = getCartridge(DEFAULT_CARTRIDGE_ID);
    const example = cartridge.examples[0];
    return { cartridge, code: example?.code ?? '', stdin: example?.input ?? '' };
  });

  const [cartridgeId, setCartridgeId] = useState(initial.cartridge.id);
  const cartridge = getCartridge(cartridgeId);
  const [code, setCode] = useState(initial.code);
  const [stdin, setStdin] = useState(initial.stdin);
  const [steps, setSteps] = useState<ExecutionStep<unknown>[]>(() =>
    initial.cartridge.compileTrace(initial.code, initial.stdin),
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(4);
  const [infoOpen, setInfoOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const { theme, toggleTheme } = useTheme();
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

  const activeExample = cartridge.examples.find((example) => example.code === code) ?? null;
  const currentStep = steps[Math.min(currentIndex, steps.length - 1)] ?? steps[0];
  const previousOutput = currentIndex > 0 ? (steps[currentIndex - 1]?.output ?? '') : '';

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const trace = cartridge.compileTrace(code, stdin);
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
    }, 200);

    return () => window.clearTimeout(timer);
  }, [cartridge, code, stdin]);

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
      setCurrentIndex((index) => Math.min(index + 1, steps.length - 1));
    }, 1000 / speed);

    return () => window.clearTimeout(timer);
  }, [currentIndex, isPlaying, speed, steps.length]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleCodeChange = (nextCode: string) => {
    liveTypingRef.current = true;
    setCode(nextCode);
    setIsPlaying(false);
  };

  const handleStdinChange = (nextInput: string) => {
    liveTypingRef.current = true;
    setStdin(nextInput);
    setIsPlaying(false);
  };

  const handleLanguageChange = (id: string) => {
    const next = getCartridge(id);
    const example = next.examples[0];
    const nextCode = example?.code ?? '';
    const nextInput = example?.input ?? '';

    liveTypingRef.current = false;
    setCartridgeId(next.id);
    setCode(nextCode);
    setStdin(nextInput);
    setSteps(next.compileTrace(nextCode, nextInput));
    setCurrentIndex(0);
    setIsPlaying(false);
  };

  const handleExampleChange = (id: string) => {
    const example = cartridge.examples.find((item) => item.id === id);
    if (!example) return;

    liveTypingRef.current = false;
    setCode(example.code);
    setStdin(example.input ?? '');
    setSteps(cartridge.compileTrace(example.code, example.input ?? ''));
    setCurrentIndex(0);
    setIsPlaying(false);
  };

  const handleTrySnippet = (snippet: string, tryInput?: string) => {
    liveTypingRef.current = false;
    setInfoOpen(false);
    setCode(snippet);
    if (tryInput !== undefined) setStdin(tryInput);
    setSteps(cartridge.compileTrace(snippet, tryInput ?? stdin));
    setCurrentIndex(0);
    setIsPlaying(false);
  };

  const handleShare = async () => {
    const hash = shareHash({ lang: cartridge.id, code });
    const url = `${window.location.origin}${window.location.pathname}${hash}`;
    window.history.replaceState(null, '', hash);
    const copied = await copyText(url);
    setToast(copied ? 'Shareable link copied!' : 'Shareable link is ready in the address bar.');
  };

  const handleTogglePlay = () => {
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

      if (event.repeat && [' ', 't', 'T', '?', 'm', 'M'].includes(event.key)) return;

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
        setInfoOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, infoOpen, isPlaying, steps.length, theme]);

  return (
    <div className="deck-bg flex min-h-dvh flex-col p-0 text-ink sm:p-2 lg:h-dvh lg:overflow-hidden lg:p-3">
      <div className="flex flex-1 flex-col border-line bg-panel sm:border lg:min-h-0 lg:overflow-hidden">
        <AppHeader
          cartridge={cartridge}
          cartridges={cartridges}
          activeExample={activeExample}
          theme={theme}
          soundEnabled={soundEnabled}
          onLanguageChange={handleLanguageChange}
          onExampleChange={handleExampleChange}
          onToggleTheme={toggleTheme}
          onToggleSound={toggleSound}
          onInfo={() => setInfoOpen(true)}
          onShare={handleShare}
        />

        <main className="flex min-h-0 flex-1 flex-col lg:flex-row">
          <ControllerPane
            cartridge={cartridge}
            code={code}
            stdin={stdin}
            activeSpan={currentStep.activeSpan}
            isPlaying={isPlaying}
            onCodeChange={handleCodeChange}
            onStdinChange={handleStdinChange}
          />
          <MachinePane
            cartridge={cartridge}
            step={currentStep}
            steps={steps}
            currentIndex={currentIndex}
            code={code}
            previousOutput={previousOutput}
            onSelectStep={(index) => {
              setIsPlaying(false);
              setCurrentIndex(index);
            }}
          />
        </main>

        <PlaybackDock
          step={currentStep}
          currentIndex={currentIndex}
          totalSteps={steps.length}
          isPlaying={isPlaying}
          speed={speed}
          onTogglePlay={handleTogglePlay}
          onStepBack={handleStepBack}
          onStepForward={handleStepForward}
          onReset={handleReset}
          onSpeedChange={setSpeed}
          onScrub={(index) => {
            setIsPlaying(false);
            setCurrentIndex(index);
          }}
        />
      </div>

      <InfoDrawer
        open={infoOpen}
        cartridge={cartridge}
        onClose={() => setInfoOpen(false)}
        onTrySnippet={handleTrySnippet}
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
