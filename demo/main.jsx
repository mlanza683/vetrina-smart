import React from 'react';
import { createRoot } from 'react-dom/client';
import { Catalog, Presentation, Studio } from '../resources/js/app.jsx';
import { isLandingExample, LandingDemo } from '../resources/js/landing.jsx';
import workshopImage from '../public/demo/workshop-ceramica.jpg';

const storageKey = 'vetrina-smart:demo:v1';
const editorUrl = './?vista=editor';
const sessionKey = 'vetrina-smart:demo-session';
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

function isSignedIn() {
    try { return sessionStorage.getItem(sessionKey) === '1'; }
    catch { return false; }
}

function enterDemo() {
    try { sessionStorage.setItem(sessionKey, '1'); } catch { /* The editor remains accessible. */ }
    location.href = editorUrl;
}

function leaveDemo() {
    try { sessionStorage.removeItem(sessionKey); } catch { /* The demo can still return home. */ }
    location.href = './';
}

function DemoApp() {
    if (isLandingExample(slug)) {
        return <LandingDemo slug={slug} backUrl="./#landing-demo" label="Demo interattiva · Vetrina Smart"
            imageUrl={slug === 'workshop-ceramica' ? workshopImage : undefined} />;
    }

    const view = params.get('vista');
    if (view === 'editor') {
        const saved = readSaved();
        return <Studio initial={{
            mode: 'editor',
            store: saved.draft,
            liveUrl: saved.published ? new URL(previewUrl, location.href).href : null,
        }} browserDemo homeUrl={editorUrl} presentationUrl="./" logout={leaveDemo} saveStore={({ publish, store }) => {
            const result = saveStore({ publish, store });
            return { liveUrl: result.liveUrl ? new URL(result.liveUrl, location.href).href : null };
        }} />;
    }
    if (view === 'anteprima') {
        const { published } = readSaved();
        return published
            ? <main className="public-page"><Catalog store={published} preview /></main>
            : <main className="shell workspace"><p>Salva prima un’anteprima nell’editor.</p><a href={editorUrl}>Vai all’editor</a></main>;
    }
    return <Presentation browserDemo signedIn={isSignedIn()} editorUrl={editorUrl} homeUrl="./"
        accountRequest={async () => {}} onAccountSuccess={enterDemo}
        exampleUrl={example => './?esempio=' + example} workshopImage={workshopImage} />;
}

createRoot(document.getElementById('root')).render(<DemoApp />);
