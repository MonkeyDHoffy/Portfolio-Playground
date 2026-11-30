import { useEffect, useRef, useState } from 'react';
import { useLang } from '../../i18n/LanguageContext';

// Monitor neben der Bühne: Zu jeder Frage tippt die Figur einen Befehl, die Ausgabe zeigt die Antwort als Bild.
// Inhalte nur aus den Texten der Seite (about.a1–a5, Hero, Footer).

type Seg = [cls: '' | 'p' | 'k' | 's' | 'd', text: string];
type Lang = 'de' | 'en';

const typing = (on: boolean) => window.dispatchEvent(new CustomEvent('wackel:typing', { detail: on }));

function script(n: number, lang: Lang): Seg[] {
  const de = lang === 'de';
  const cmd = (c: string): Seg[] => [['p', '$ '], ['', `${c}\n`]];
  switch (n) {
    case 0:
      return [
        ...cmd('whoami'),
        ['s', 'Jannik Hoff\n'],
        ['d', de ? 'Software Developer · KI & Automatisierung\n' : 'Software Developer · AI & Automation\n'],
        ['d', 'Saarlouis\n'],
      ];
    case 1:
      return [
        ...cmd('jannik lernweg'),
        ['d', '▸ '], ['s', 'Developer Akademie\n'],
        ['d', de ? '    von Hand und von Grund auf\n' : '    by hand, from the ground up\n'],
        ['d', '▸ '], ['s', de ? 'Digitalagentur\n' : 'Digital agency\n'],
        ['d', de ? '    6 Monate · AI & Automation · eigene Projekte\n' : '    6 months · AI & automation · own projects\n'],
        ['d', '▸ '], ['k', de ? 'heute\n' : 'today\n'],
        ['d', de ? '    KI-Agenten · Automatisierungen · Web-Apps\n' : '    AI agents · automations · web apps\n'],
      ];
    case 2:
      return [
        ...cmd(de ? 'workflow run protokoll' : 'workflow run minutes'),
        ['d', de ? '[1/3] ' : '[1/3] '], ['', de ? 'Meeting-Transkript lesen        ' : 'read meeting transcript         '], ['s', 'ok\n'],
        ['d', '[2/3] '], ['', de ? 'Beschlüsse und Aufgaben finden   ' : 'extract decisions and tasks     '], ['s', 'ok\n'],
        ['d', '[3/3] '], ['', de ? 'Protokoll in Firmenvorlage       ' : 'fill company template           '], ['s', 'ok\n'],
        ['k', de ? '→ protokoll.docx fertig\n' : '→ minutes.docx ready\n'],
        ['d', de ? '# Einzelheiten bleiben intern\n' : '# details stay internal\n'],
      ];
    case 3:
      return [
        ...cmd('jannik stack --tree'),
        ['k', de ? 'KI\n' : 'AI\n'],
        ['d', '├─ '], ['', 'Claude Code · Codex\n'],
        ['d', '└─ '], ['', 'n8n · MCP\n'],
        ['k', 'Web\n'],
        ['d', '└─ '], ['', 'TypeScript · React · Next.js\n'],
        ['k', de ? 'Betrieb\n' : 'Ops\n'],
        ['d', '└─ '], ['', 'Docker · Linux · nginx\n'],
      ];
    case 4:
      return [
        ...cmd(de ? 'jannik suche' : 'jannik looking-for'),
        ['', '{\n  '], ['k', de ? '"rolle"' : '"role"'], ['', ': '], ['s', de ? '"Festanstellung"' : '"permanent position"'],
        ['', ',\n  '], ['k', de ? '"modell"' : '"mode"'], ['', ': '], ['s', '"remote | hybrid"'],
        ['', ',\n  '], ['k', '"region"'], ['', ': ['], ['s', '"Saarland"'], ['', ', '], ['s', de ? '"Luxemburg"' : '"Luxembourg"'],
        ['', '],\n  '], ['k', de ? '"verfügbar"' : '"available"'], ['', ': '], ['s', de ? '"ab sofort"' : '"now"'], ['', '\n}\n'],
      ];
    default:
      return [
        ...cmd('git log --oneline wackelkopf'),
        ['k', 'a1f3c09 '], ['', de ? 'Vortrag als Jump’n’Run statt Folien\n' : 'talk as a platformer instead of slides\n'],
        ['k', '7be21d4 '], ['', de ? 'Figur führt durchs Thema\n' : 'figure guides through the topic\n'],
        ['k', 'e04d8aa '], ['', de ? 'zieht auf hoffja.de um\n' : 'moves to hoffja.de\n'],
      ];
  }
}

export function WackelTerminal() {
  const { lang } = useLang() as { lang: Lang };
  const [lines, setLines] = useState<Seg[]>([]);
  const [busy, setBusy] = useState(false);
  const job = useRef(0);
  const [file, setFile] = useState('jannik.ts');

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const run = async (n: number) => {
      const id = ++job.current;
      const segs = script(n, lang);
      setFile(['jannik.ts', 'lernweg.ts', 'workflow.ts', 'stack.ts', 'suche.ts', 'wackelkopf.ts'][n] ?? 'jannik.ts');
      if (reduce) { setLines(segs); return; }
      setLines([]); setBusy(true); typing(true);
      const out: Seg[] = [];
      for (const [cls, text] of segs) {
        out.push([cls, '']);
        for (let i = 0; i < text.length; i++) {
          if (id !== job.current) return;
          out[out.length - 1] = [cls, text.slice(0, i + 1)];
          setLines([...out]);
          await wait(text[i] === '\n' ? 110 : cls === '' && out.length <= 2 ? 45 : 12);
        }
      }
      if (id !== job.current) return;
      setBusy(false); typing(false);
    };
    const onLand = () => { if (job.current === 0) run(0); };
    const onScene = (e: Event) => run((e as CustomEvent<number>).detail);
    window.addEventListener('wackel:land', onLand);
    window.addEventListener('wackel:scene', onScene);
    return () => {
      job.current++; typing(false);
      window.removeEventListener('wackel:land', onLand);
      window.removeEventListener('wackel:scene', onScene);
    };
  }, [lang]);

  return (
    <div className="wterm" aria-hidden>
      <div className="wterm-screen">
        <div className="wterm-tabs"><span className="is-act">{file}</span><span>projekte.ts</span></div>
        <pre className="wterm-out">
          {lines.map(([cls, text], i) => <span key={i} className={cls ? `t-${cls}` : undefined}>{text}</span>)}
          {!busy && lines.length > 0 && <span className="t-p">$ </span>}
          <span className="wterm-cur" />
        </pre>
      </div>
      <div className="wterm-stand" />
    </div>
  );
}
