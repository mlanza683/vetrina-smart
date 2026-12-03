import React from 'react';
import { createRoot } from 'react-dom/client';
import { Catalog, Editor, Presentation } from '../resources/js/app.jsx';
import { isLandingExample, LandingDemo } from '../resources/js/landing.jsx';
import workshopImage from '../public/demo/workshop-ceramica.jpg';

const storageKey = 'vetrina-smart:demo:v1';
const editorUrl = './?vista=editor';
const previewUrl = './?vista=anteprima';
const params = new URLSearchParams(location.search);
const slug = params.get('esempio');

function readSaved() {
    try {
        return JSON.parse(localStorage.getItem(storageKey)) ?? {};
    } catch {
        return {};
    }
}

function saveStore({ publish, store }) {
    const saved = readSaved();
    const next = { draft: store, published: publish ? store : saved.published };
    try {
        localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
        throw new Error('Salvataggio non riuscito. Controlla lo spazio disponibile nel browser o riduci il numero di immagini.');
    }
    return { liveUrl: next.published ? previewUrl : null };
}

function DemoHeader() {
    return <header className="top"><div className="shell flex flex-wrap items-center justify-between gap-4">
        <a className="brand" href="./"><span aria-hidden="true">✦</span> VetrinaSmart</a>
        <a className="text-button" href={editorUrl}>Vai all’editor</a>
    </div></header>;
}

function DemoApp() {
    if (isLandingExample(slug)) {
        return <LandingDemo slug={slug} backUrl="./#landing-demo" label="Demo interattiva · Vetrina Smart"
            imageUrl={slug === 'workshop-ceramica' ? workshopImage : undefined} />;
    }

    const view = params.get('vista');
    if (view === 'editor') {
        const saved = readSaved();
        return <>
            <DemoHeader />
            <main className="shell workspace editor-workspace">
                <div className="intro editor-intro">
                    <h1>La tua vetrina</h1>
                    <p>Personalizza l’aspetto, aggiungi le informazioni della tua attività e guarda l’anteprima mentre lavori.</p>
                    <p>Demo senza account. Le modifiche restano in questo browser.</p>
                </div>
                <Editor initial={{ store: saved.draft, liveUrl: saved.published ? previewUrl : null }}
                    saveStore={saveStore} browserDemo />
            </main>
        </>;
    }
    if (view === 'anteprima') {
        const { published } = readSaved();
        return <>
            <DemoHeader />
            {published
                ? <main className="public-page"><Catalog store={published} preview /></main>
                : <main className="shell workspace"><p>Salva prima un’anteprima nell’editor.</p></main>}
        </>;
    }
    return <Presentation browserDemo editorUrl={editorUrl} homeUrl="./"
        exampleUrl={example => './?esempio=' + example} workshopImage={workshopImage} />;
}

createRoot(document.getElementById('root')).render(<DemoApp />);
