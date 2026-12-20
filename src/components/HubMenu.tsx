import {useEffect, useId, useRef, useState} from 'react';
import {createPortal} from 'react-dom';

const HUB = 'https://learn4life-ua.github.io/chemistry-learning-hub/';
const GROUPS = [
  ['Почніть тут', [
    ['Головна', './', '⌂', '#7653ff'],
    ['Карта тем і вмінь', 'topic-map/', '≡', '#7653ff'],
  ]],
  ['Практика й досліди', [
    ['Віртуальна лабораторія', 'virtual-lab/', '⚗', '#168d83'],
    ['Розчинність і йонні реакції', 'ionic-reactions/', '⇄', '#637f23'],
    ['Хімічні розрахунки', 'calculations/', 'Σ', '#3674cc'],
    ['Від формули до життя', 'formula-to-life/', '⚛', '#7653ff'],
  ]],
  ['Тренування та квести', [
    ['Тренажери', 'trainers/', '◆', '#a5398e'],
    ['Хімічні головоломки', 'puzzles/', '◇', '#168d83'],
    ['Хімічні квести', '#', '◎', '#7653ff'],
  ]],
  ['Довідка', [
    ['Періодична система', 'periodic-table/', '▦', '#3674cc'],
    ['Корисні ресурси', 'resources/', '▤', '#9a6422'],
  ]],
] as const;

/** Shared hub navigation, adapted for the separately hosted quest application. */
export function HubMenu({inQuest = false}: {inQuest?: boolean}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const id = useId();
  const [opened, setOpened] = useState(false);
  const close = () => dialogRef.current?.close();

  useEffect(() => {
    const handleRoute = () => dialogRef.current?.close();
    window.addEventListener('hashchange', handleRoute);
    return () => {
      window.removeEventListener('hashchange', handleRoute);
      document.documentElement.classList.remove('hub-menu-open');
    };
  }, []);

  function open() {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    document.documentElement.classList.add('hub-menu-open');
    setOpened(true);
  }

  return <>
    <button ref={triggerRef} className="hub-menu-trigger" type="button" aria-haspopup="dialog" aria-controls={id} aria-expanded={opened} onClick={open}>
      <span aria-hidden="true">☰</span><span>Меню</span>
    </button>
    {createPortal(
      <dialog ref={dialogRef} id={id} className="hub-menu-dialog no-print" aria-labelledby={id+'-title'}
        onClose={() => {setOpened(false); document.documentElement.classList.remove('hub-menu-open'); triggerRef.current?.focus();}}
        onClick={e => {
          if (e.target !== e.currentTarget) return;
          const r = e.currentTarget.getBoundingClientRect();
          if(e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
        }}>
        <div className="hub-menu-heading">
          <h2 id={id+'-title'}>Меню</h2>
          <button type="button" className="hub-menu-close" aria-label="Закрити меню" autoFocus onClick={close}>×</button>
        </div>
        {inQuest && <p className="hub-menu-note">Розділи хабу відкриваються в новій вкладці, щоб не переривати квест.</p>}
        <nav className="hub-menu-links" aria-label="Розділи Chemistry Learning Hub">
          {GROUPS.map(([heading, items], i) => (
            <section className="hub-menu-group" key={heading} aria-labelledby={id+'-group-'+i}>
              <h3 className="hub-menu-group-title" id={id+'-group-'+i}>{heading}</h3>
              {items.map(([label, path, icon, color]) => {
                const current = path==='#';
                return <a key={label} className="hub-menu-link" href={current ? '#' : new URL(path,HUB).href}
                  aria-current={current ? 'page' : undefined}
                  target={!current && inQuest ? '_blank' : undefined}
                  rel={!current && inQuest ? 'noopener' : undefined}
                  style={{'--menu-accent':color} as React.CSSProperties}
                  onClick={close}>
                  <span className="hub-menu-icon" aria-hidden="true">{icon}</span><span>{label}</span>
                </a>;
              })}
            </section>
          ))}
        </nav>
      </dialog>, document.body)}
  </>;
}
