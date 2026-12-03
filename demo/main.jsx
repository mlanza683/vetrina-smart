import React from 'react';
import { createRoot } from 'react-dom/client';
import { ExampleLinks, isLandingExample, LandingDemo } from '../resources/js/landing.jsx';
import workshopImage from '../public/demo/workshop-ceramica.jpg';
import '../resources/css/app.css';

const slug = new URLSearchParams(location.search).get('esempio');

function DemoHome() {
    return <>
        <header className="top">
            <div className="shell flex flex-wrap items-center justify-between gap-4">
                <a className="brand" href="./">Vetrina Smart</a>
                <a href="https://mlanza683.github.io/#progetti">Torna al portfolio</a>
            </div>
        </header>
        <main className="workspace">
            <div className="shell intro">
                <h1>Vetrina Smart</h1>
                <p>Esplora tre vetrine per attività immaginarie e prova una richiesta di contatto simulata.</p>
            </div>
            <ExampleLinks exampleUrl={example => './?esempio=' + example} />
        </main>
    </>;
}

createRoot(document.getElementById('root')).render(isLandingExample(slug)
    ? <LandingDemo slug={slug} backUrl="./#landing-demo" label="Demo interattiva · Vetrina Smart"
        imageUrl={slug === 'workshop-ceramica' ? workshopImage : undefined} />
    : <DemoHome />);
