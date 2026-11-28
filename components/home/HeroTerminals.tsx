import styles from "./HeroTerminals.module.css";

// Tło dla "To Expand.": siatka (LogGrid) i trzy okna terminali z prawdziwym outputem.
// Komponent jest montowany od nowa przy każdym najechaniu, więc animacja logów startuje od początku.

const LOG_LINES = [
  ["master-node-1", "[MASTER] Dispatched task to Worker ID: 10000"],
  ["worker-1", "[WORKER] New task was received"],
  ["master-node-1", "[MASTER] Worker: 10000 finished asigned task"],
] as const;

// 14 linii: trzy powyższe w kółko.
const LOGS = Array.from({ length: 14 }, (_, i) => LOG_LINES[i % LOG_LINES.length]);

const BANNER = String.raw` ██████╗██████╗  █████╗ ███████╗██╗   ██╗
██╔════╝██╔══██╗██╔══██╗╚══███╔╝╚██╗ ██╔╝
██║     ██████╔╝███████║  ███╔╝  ╚████╔╝
██║     ██╔══██╗██╔══██║ ███╔╝    ╚██╔╝
╚██████╗██║  ██║██║  ██║███████╗   ██║
 ╚═════╝╚═╝  ╚═╝╚═╝  ╚═╝╚══════╝   ╚═╝
██████╗ ██████╗ ██╗███╗   ██╗████████╗███████╗██████╗
██╔══██╗██╔══██╗██║████╗  ██║╚══██╔══╝██╔════╝██╔══██╗
██████╔╝██████╔╝██║██╔██╗ ██║   ██║   █████╗  ██████╔╝
██╔═══╝ ██╔══██╗██║██║╚██╗██║   ██║   ██╔══╝  ██╔══██╗
██║     ██║  ██║██║██║ ╚████║   ██║   ███████╗██║  ██║
╚═╝     ╚═╝  ╚═╝╚═╝╚═╝  ╚═══╝   ╚═╝   ╚══════╝╚═╝  ╚═╝`;

const COMMITS = [
  ["1045a88", "feat(master): merge telemetry stats per session"],
  ["dd00a00", "feat(worker): compute telemetry stats per chunk"],
  ["e75d441", "feat(common): add TelemetryStats to ChunkResult"],
  ["db7bfcd", "test(worker): add TelemetryParser tests"],
  ["9a4a965", "feat(worker): finish ParseScaledValue"],
] as const;

function PromptIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 7l5 5-5 5" />
      <path d="M12 17h7" />
    </svg>
  );
}

// Okno "Crazy Printer API": używane w hero (jako jedno z trzech okien) i w rozdziale To Expand.
export function CrazyPrinterTerminal({ className }: { className?: string }) {
  return (
    <div className={`${styles.term} ${className ?? ""}`}>
      <div className={styles.bar}><PromptIcon />Crazy Printer API</div>
      <div className={styles.box}>
        <pre className={styles.pre}>[ SYSTEM INITIATED: MASSIVE LOG GENERATION PROTOCOL ]</pre>
        <pre className={`${styles.pre} ${styles.banner}`}>{BANNER}</pre>
        <pre className={styles.pre}>&quot;Because generating 2 Terabytes of fake logs shouldn&apos;t be boring.&quot;</pre>
        <pre className={`${styles.pre} ${styles.specs}`}>
          <span className={styles.master}>&gt;</span> ENGINE : C++20 Asynchronous Multithreading Architecture{"\n"}
          <span className={styles.master}>&gt;</span> STATUS : Ready to crush I/O limits
        </pre>
      </div>
      <pre className={styles.pre}>
        <span className={styles.dim}>[2026-11-27 19:46:00.436]</span> <span className={styles.ok}>[info]</span> [thread 1] Waking up the printer...{"\n"}
        <span className={styles.dim}>[2026-11-27 19:46:00.456]</span> <span className={styles.ok}>[info]</span> [thread 1] Listening on port 8080
      </pre>
    </div>
  );
}

export function HeroTerminals() {
  return (
    <div className={styles.layer} aria-hidden="true">
      <div className={styles.grid} />

      <div className={`${styles.term} ${styles.t1}`}>
        <div className={styles.bar}><PromptIcon />LogGrid</div>
        <pre className={styles.pre}>
          {LOGS.map(([node, message], i) => (
            <span key={i} className={styles.line} style={{ animationDelay: `${0.2 + i * 0.25}s` }}>
              <span className={node === "worker-1" ? styles.worker : styles.master}>{node.padEnd(14)}</span>
              <span className={styles.dim}>| </span>
              {message}
              {i === LOGS.length - 1 && <span className={styles.cursor} />}
            </span>
          ))}
        </pre>
      </div>

      <CrazyPrinterTerminal className={styles.t2} />

      <div className={`${styles.term} ${styles.t3}`}>
        <div className={styles.bar}>git log --graph</div>
        <pre className={styles.pre}>
          {COMMITS.map(([hash, message]) => (
            <span key={hash} className={styles.row}>
              <span className={styles.ok}>|</span> * <span className={styles.hash}>{hash}</span> {message}
            </span>
          ))}
        </pre>
      </div>
    </div>
  );
}
