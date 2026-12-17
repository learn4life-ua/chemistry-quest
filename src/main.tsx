import React, {useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {EcoQuest} from './components/EcoQuest';
import {LAB_IMAGES} from './data/chemistryData';
import './index.css';

function Hub(){
 const [route,setRoute]=useState(window.location.hash);
 useEffect(()=>{const sync=()=>setRoute(window.location.hash);window.addEventListener('hashchange',sync);return()=>window.removeEventListener('hashchange',sync);},[]);
 const mission=route==='#code'||route==='#eco';
 return <div className="min-h-screen bg-slate-50 text-slate-900">
 <header className="bg-white border-b border-slate-200 no-print"><div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3"><a href="#" className="font-bold text-lg text-sky-900">Chemistry Quest</a><nav className="flex flex-wrap gap-4 text-sm font-medium"><a href="#">Усі квести</a><a href="https://learn4life-ua.github.io/chemistry-learning-hub/">Chemistry Learning Hub</a></nav></div></header>
 <div hidden={route!=='#code'}>{route==='#code'&&<App/>}</div>
 <div hidden={route!=='#eco'}><EcoQuest/></div>
 {!mission&&<main className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 space-y-8">
 <section className="grid lg:grid-cols-2 bg-white rounded-xl border border-slate-200 overflow-hidden"><div className="p-7 sm:p-10 space-y-5"><p className="text-sm font-semibold text-sky-800">Інтерактивний освітній простір</p><h1 className="font-serif text-4xl sm:text-5xl font-semibold">Хімія як пригода</h1><p className="text-slate-600 leading-relaxed">Досліджуй речовини, проводь експерименти, розкривай таємниці та знаходь рішення. Обери місію і застосуй хімічні знання на практиці.</p><a href="#missions" className="inline-block bg-sky-700 text-white rounded-lg px-5 py-3 font-semibold">Обрати квест</a></div><img src={LAB_IMAGES.heroLab} alt="Аналітична лабораторія" className="w-full h-full min-h-64 object-cover"/></section>
 <section id="missions" className="space-y-4"><h2 className="font-serif text-2xl font-semibold">Обери свою місію</h2><div className="grid md:grid-cols-2 gap-5">
 <article className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col"><img src={LAB_IMAGES.doorLock} alt="Двері лабораторії з кодовим замком" className="w-full h-48 object-cover"/><div className="p-6 space-y-3 flex-1"><p className="text-xs font-semibold text-sky-800">Місія 01 · Лабораторний квест</p><h3 className="text-2xl font-serif font-semibold">Код реактиву</h3><p className="text-slate-600">Пройди п’ять експериментальних станцій, збери цифри коду та розблокуй двері лабораторії.</p><p className="text-sm text-slate-500">5 станцій · 25-35 хв</p><a href="#code" className="inline-block bg-sky-700 text-white rounded-lg px-5 py-3 font-semibold">Відкрити квест</a></div></article>
 <article className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col"><div className="h-48 bg-sky-50 flex items-center justify-center"><svg viewBox="0 0 320 150" className="h-full w-full" aria-hidden="true">{[0,1,2,3].map(i=><g key={i} transform={'translate('+(65+i*60)+' 0)'}><path d="M-15 25 V110 Q-15 130 0 130 Q15 130 15 110 V25" fill="#fff" stroke="#64748b" strokeWidth="2"/><path d="M-13 75 H13 V110 Q13 128 0 128 Q-13 128 -13 110Z" fill="#bae6fd"/><path d="M-19 25 H19" stroke="#64748b" strokeWidth="3"/><text x="0" y="65" textAnchor="middle" fill="#334155" fontSize="12">{i+1}</text></g>)}</svg></div><div className="p-6 space-y-3 flex-1"><p className="text-xs font-semibold text-sky-800">Місія 02 · Хімічне розслідування</p><h3 className="text-2xl font-serif font-semibold">Екодетектив: Таємниця річкової води</h3><p className="text-slate-600">Досліди невідомі проби води, збери хімічні докази та обґрунтуй висновки.</p><p className="text-sm text-slate-500">4 проби · 5 видів досліджень</p><a href="#eco" className="inline-block bg-sky-700 text-white rounded-lg px-5 py-3 font-semibold">Розпочати розслідування</a></div></article>
 </div></section><section className="bg-white border rounded-xl p-6"><h2 className="font-serif text-2xl font-semibold mb-4">Від знань до практичних умінь</h2><div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sky-900 font-semibold">{['Експериментуй','Досліджуй','Аналізуй','Роби висновки'].map((x,i)=><div key={x}><span className="text-slate-400 mr-2">0{i+1}</span>{x}</div>)}</div></section>
 </main>}
 {route!=='#code'&&<footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-600 no-print">Chemistry Quest · Складова освітнього простору Chemistry Learning Hub</footer>}
 </div>;
}
createRoot(document.getElementById('root')!).render(<Hub/>);
