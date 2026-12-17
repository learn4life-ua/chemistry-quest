import React, {useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {EcoDetectiveQuest as EcoQuest} from './components/EcoDetectiveQuest';
import {LAB_IMAGES} from './data/chemistryData';
import './index.css';

function Hub(){
 const [route,setRoute]=useState(window.location.hash);
 useEffect(()=>{const sync=()=>{const next=window.location.hash;setRoute(next);if(next!=='#missions')window.scrollTo(0,0);};window.addEventListener('hashchange',sync);return()=>window.removeEventListener('hashchange',sync);},[]);
 const mission=route==='#code'||route==='#eco';
 return <div className="quest-shell min-h-screen flex flex-col text-slate-900">
 {route!=='#code'&&<header className="quest-header sticky top-0 z-30 border-b no-print">
 <div className="quest-header-inner mx-auto w-full max-w-[1200px] px-3 sm:px-6 py-2 flex items-center justify-between">
  <a href="#" className="quest-brand min-w-0 no-underline"><span className="quest-brand-mark" aria-hidden="true">⚛</span><span className="quest-brand-copy"><strong>Chemistry Learning Hub</strong><small>{route==='#eco'?'Екодетектив · Віртуальна лабораторія':'Навчальні хімічні квести'}</small></span></a>
  <a href="#" aria-current={mission?undefined:'page'} className="min-h-11 shrink-0 inline-flex items-center rounded-lg border border-white/30 px-3 text-xs sm:text-sm font-semibold text-white hover:bg-white/15">Усі квести</a>
 </div></header>}
 <div hidden={route!=='#code'}>{route==='#code'&&<App/>}</div>
 <div hidden={route!=='#eco'} className="flex-1"><EcoQuest/></div>
 {!mission&&<main className="w-full flex-1 max-w-[1200px] mx-auto px-4 sm:px-6 py-8 space-y-8">
 <section className="grid lg:grid-cols-2 bg-white rounded-xl border border-slate-200 overflow-hidden"><div className="p-7 sm:p-10 space-y-5"><p className="text-sm font-semibold text-sky-800">Інтерактивний освітній простір</p><h1 className="font-serif text-4xl sm:text-5xl font-semibold">Хімія як пригода</h1><p className="text-slate-600 leading-relaxed">Досліджуй речовини, проводь експерименти, розкривай таємниці та знаходь рішення. Обери місію і застосуй хімічні знання на практиці.</p><a href="#missions" className="inline-block bg-sky-700 text-white rounded-lg px-5 py-3 font-semibold">Обрати квест</a></div><img src={LAB_IMAGES.heroLab} alt="Аналітична лабораторія" className="w-full h-full min-h-64 object-cover"/></section>
 <section id="missions" className="space-y-4"><h2 className="font-serif text-2xl font-semibold">Обери свою місію</h2><div className="grid md:grid-cols-2 gap-5">
 <a href="#code" aria-labelledby="code-title" className="group relative flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 no-underline shadow-sm transition hover:-translate-y-0.5 hover:border-sky-600 hover:shadow-lg focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-sky-700 motion-reduce:transform-none motion-reduce:transition-none"><img src={LAB_IMAGES.doorLock} alt="Двері лабораторії з кодовим замком" className="w-full h-48 object-cover"/><div className="p-6 space-y-3 flex-1"><p className="text-xs font-semibold text-sky-800">Місія 01 · Лабораторний квест</p><h3 id="code-title" className="text-2xl font-serif font-semibold">Код реактиву</h3><p className="text-slate-600">Пройди п’ять експериментальних станцій, збери цифри коду та розблокуй двері лабораторії.</p><p className="text-sm text-slate-500">5 станцій · 25-35 хв</p><span aria-hidden="true" className="inline-flex min-h-11 w-fit items-center rounded-lg bg-sky-700 px-5 py-2 text-white font-semibold group-hover:bg-sky-800">Відкрити квест <span className="ml-2">↗</span></span></div></a>
 <a href="#eco" aria-labelledby="eco-title" className="group relative flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 no-underline shadow-sm transition hover:-translate-y-0.5 hover:border-sky-600 hover:shadow-lg focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-sky-700 motion-reduce:transform-none motion-reduce:transition-none"><img src={`${import.meta.env.BASE_URL}src/assets/images/eco-card.webp`} alt="Чотири проби річкової води на лабораторному столі" className="w-full h-48 object-cover"/><div className="p-6 space-y-3 flex-1"><p className="text-xs font-semibold text-sky-800">Місія 02 · Хімічне розслідування</p><h3 id="eco-title" className="text-2xl font-serif font-semibold">Екодетектив: Таємниця річкової води</h3><p className="text-slate-600">Досліди невідомі проби води, збери хімічні докази та обґрунтуй висновки.</p><p className="text-sm text-slate-500">4 проби · 5 видів досліджень</p><span aria-hidden="true" className="inline-flex min-h-11 w-fit items-center rounded-lg bg-sky-700 px-5 py-2 text-white font-semibold group-hover:bg-sky-800">Розпочати розслідування <span className="ml-2">↗</span></span></div></a>
 </div></section><section className="bg-white border rounded-xl p-6"><h2 className="font-serif text-2xl font-semibold mb-4">Від знань до практичних умінь</h2><div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sky-900 font-semibold">{['Експериментуй','Досліджуй','Аналізуй','Роби висновки'].map((x,i)=><div key={x}><span className="text-slate-400 mr-2">0{i+1}</span>{x}</div>)}</div></section>
 </main>}
 {route!=='#code'&&<footer className="mt-12 border-t border-slate-200 bg-white no-print"><div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
 <span>Chemistry Learning Hub · {route==='#eco'?'Інтерактивний лабораторний квест':'Навчальні хімічні квести'}</span>
 <a href="https://learn4life-ua.github.io/chemistry-learning-hub/" className="quest-footer-link hover:underline">До головного хабу</a>
 <a href="https://learn4life-ua.github.io/chemistry-learning-hub/virtual-lab/" className="quest-footer-link hover:underline">← До віртуальної лабораторії</a>
 </div></footer>}
 </div>;
}
createRoot(document.getElementById('root')!).render(<Hub/>);
