import React, { useState } from 'react';

const examples = {
    'workshop-ceramica': {
        category: 'Workshop di ceramica',
        name: 'Atelier Argilla',
        title: 'La tua prima ciotola, fatta a mano.',
        description: 'Un pomeriggio in atelier per imparare a modellare l’argilla e creare un pezzo da usare ogni giorno.',
        facts: [['Quando', '23 gennaio 2027 · 15:00'], ['Dove', 'Bologna · in atelier'], ['Quota', '65 € · materiali inclusi']],
        section: 'Cosa farai in atelier',
        highlights: ['Imparerai a modellare l’argilla a mano.', 'Darai forma e decoro alla tua prima ciotola.', 'La cottura è inclusa. Potrai ritirare il pezzo dopo il workshop.'],
        action: 'Richiedi un posto',
        image: '/demo/workshop-ceramica.jpg',
        imageAlt: 'Mani che modellano una ciotola d’argilla al tornio',
    },
    'personal-trainer': {
        category: 'Personal trainer',
        name: 'Forma Studio',
        title: 'Un allenamento costruito intorno a te.',
        description: 'Una consulenza introduttiva per capire da dove parti e scegliere un percorso compatibile con i tuoi obiettivi e i tuoi orari.',
        facts: [['Durata', '30 minuti'], ['Modalità', 'In studio a Milano o online'], ['Costo', 'Primo incontro gratuito']],
        section: 'Come si svolge',
        highlights: ['Parliamo degli obiettivi e delle tue abitudini.', 'Vediamo quanto tempo puoi dedicare all’allenamento.', 'Ti propongo i primi passi per cominciare.'],
        action: 'Richiedi una consulenza',
        icon: '↗',
    },
    'parrucchiere': {
        category: 'Parrucchiere',
        name: 'Linea Hair Studio',
        title: 'Trova il taglio che ti somiglia.',
        description: 'Un appuntamento per scegliere un taglio adatto al tuo stile e capire come gestirlo ogni giorno.',
        facts: [['Servizio', 'Consulenza, taglio e piega'], ['Dove', 'Torino · in salone'], ['Prezzo', 'Da 55 €']],
        section: 'Cosa include l’appuntamento',
        highlights: ['Una consulenza su forma, lunghezza e routine.', 'Taglio e piega con uno styling adatto a te.', 'Indicazioni per mantenere il risultato a casa.'],
        action: 'Richiedi un appuntamento',
        icon: '✳',
    },
};

export function ExampleLinks({ exampleUrl = slug => `/demo/${slug}` } = {}) {
    return <section id="landing-demo" className="shell landing-examples" aria-labelledby="landing-examples-title">
        <h2 id="landing-examples-title">Esplora le landing di esempio</h2>
        <div className="landing-example-grid">
            {Object.entries(examples).map(([slug, page]) =>
                <a className={`landing-example-link landing-${slug}`} key={slug} href={exampleUrl(slug)}>
                    <span className="example-category">{page.category}</span>
                    <strong>{page.name}</strong>
                    <span className="example-action">{page.action} <span aria-hidden="true">↗</span></span>
                </a>
            )}
        </div>
    </section>;
}

export function isLandingExample(slug) {
    return Object.hasOwn(examples, slug);
}

export function LandingDemo({ slug, backUrl = '/presentazione#landing-demo', imageUrl, label = 'Demo locale · VetrinaSmart' }) {
    const page = examples[slug];
    const [confirmed, setConfirmed] = useState(false);

    return <div className={`landing landing-${slug}`}>
        <header className="landing-header">
            <div className="shell flex flex-wrap items-center justify-between gap-3">
                <a href={backUrl}>← Tutti gli esempi</a>
                <span>{label}</span>
            </div>
        </header>
        <main className="shell">
            <section className="landing-hero">
                <div>
                    <p className="landing-kicker">{page.name} · {page.category}</p>
                    <h1>{page.title}</h1>
                    <p className="landing-description">{page.description}</p>
                    <a className="landing-action" href="#richiesta">{page.action} ↓</a>
                </div>
                {page.image ? <img className="landing-visual" src={imageUrl ?? page.image} alt={page.imageAlt} width="960" height="720" />
                    : <div className="landing-visual landing-visual-mark" aria-hidden="true"><span>{page.icon}</span></div>}
            </section>
            <dl className="landing-facts">
                {page.facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
            </dl>
            <div className="landing-bottom">
                <section>
                    <h2>{page.section}</h2>
                    <ul>{page.highlights.map((item) => <li key={item}>{item}</li>)}</ul>
                </section>
                <section id="richiesta" className="landing-request" aria-labelledby="landing-request-title">
                    <h2 id="landing-request-title">{page.action}</h2>
                    <p>Attività fittizia. Puoi provare il pulsante senza inserire dati.</p>
                    <button className="landing-action" type="button" onClick={() => setConfirmed(true)} disabled={confirmed}>
                        {confirmed ? 'Prova completata' : 'Simula la richiesta'}
                    </button>
                    <p role="status">{confirmed && 'Richiesta simulata in locale. Nessun messaggio inviato.'}</p>
                </section>
            </div>
        </main>
    </div>;
}
