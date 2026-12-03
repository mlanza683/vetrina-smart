import { ActivityContact, ActivityIntro, ActivitySections, ActivitySelector, activityFor, trainerDefaults } from './activity.jsx';
import { Appearance, ImagePicker, defaultPalette } from './customization.jsx';
import { PasswordForm } from './password.jsx';
import { ExampleLinks, LandingDemo } from './landing.jsx';
import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import QRCode from 'qrcode';
import '../css/app.css';

const demo = {
    name: 'Studio Camelia', slug: 'studio-camelia', tagline: 'Nail art, cura e piccoli rituali di bellezza.', whatsapp: '+39000000000', theme: 'rose',
    services: [
        { name: 'Manicure essenziale', category: 'Mani', minutes: 30, price: '25' },
        { name: 'Semipermanente', category: 'Mani', minutes: 60, price: '38' },
        { name: 'Pedicure estetico', category: 'Piedi', minutes: 45, price: '35' },
    ],
};
const blank = { name: '', slug: '', tagline: '', whatsapp: '', theme: 'rose', services: [] };
const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' });
const slugify = (name) => name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

async function request(path, method, data) {
    const response = await fetch(path, {
        method,
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': document.querySelector('meta[name=csrf-token]').content,
        },
        body: JSON.stringify(data),
    });
    if (response.status === 204) return;
    if (response.status === 419) throw new Error('Sessione scaduta. Ricarica la pagina e riprova.');
    const result = await response.json();
    if (!response.ok) throw new Error(Object.values(result.errors ?? {}).flat().join(' ') || result.message);
    return result;
}

export function Catalog({ store, preview = false, secondaryHeading = false }) {
    const NameHeading = secondaryHeading ? 'h2' : 'h1';
    const activity = activityFor(store);
    const trainer = store.template === 'trainer';
    const showList = !activity.bio || store.showPaths !== false;
    const groups = new Map();
    for (const service of store.services) {
        const category = service.category || (trainer ? '' : 'Servizi');
        if (!groups.has(category)) groups.set(category, []);
        groups.get(category).push(service);
    }

    return <article className={`catalog ${store.theme}`}>
        <div className={`cover ${store.cover ? 'cover-photo' : ''}`}>
            {store.cover && <img className="cover-background" src={store.cover} alt="" />}
            {store.logo ? <img className="cover-logo" src={store.logo} alt="" /> : <div className="ornament" aria-hidden="true">❋</div>}
            <NameHeading>{store.name || 'Nome attività'}</NameHeading>
            {store.tagline && <p>{store.tagline}</p>}
        </div>
        <div className="catalog-body">
            <ActivityIntro store={store} />
            {showList && (preview || groups.size > 0) && <section className="activity-list">
                <h2>{(activity.bio && store.pathsTitle) || activity.publicList}</h2>
                {groups.size === 0 && <p className="muted">Aggiungi contenuti per mostrarli qui.</p>}
                {[...groups].map(([category, services]) => <section key={category}>
                    {category && <h3>{category}</h3>}
                    <ul>
                        {services.map((service, index) => <li key={index}>
                            <span className="catalog-service">
                                {service.image && <img className="catalog-service-photo" src={service.image} alt={service.name ? `Foto: ${service.name}` : 'Foto del servizio'} width="80" height="66" loading="lazy" decoding="async" />}
                                <span><strong>{service.name || activity.nameField}</strong>
                                {service.description && <small>{service.description}</small>}
                                {service.minutes && <small>{service.minutes} min</small>}
                                </span>
                            </span>
                            {service.price != null && service.price !== '' && <strong>{euro.format(Number(String(service.price).replace(',', '.')))}</strong>}
                        </li>)}
                    </ul>
                </section>)}
            </section>}
            {(store.address || store.hours || store.website) && <section className="catalog-details">
                <h3>Informazioni</h3>
                <dl>
                    {store.address && <div><dt>Indirizzo</dt><dd>{store.address}</dd></div>}
                    {store.hours && <div><dt>Orari</dt><dd>{store.hours}</dd></div>}
                    {store.website && <div><dt>Sito web</dt><dd>{preview ? <span>{store.website}</span> : <a href={store.website} target="_blank" rel="noopener noreferrer">{store.website}</a>}</dd></div>}
                </dl>
            </section>}
            <ActivityContact store={store} preview={preview} />
        </div>
    </article>;
}

function Field({ label, ...props }) {
    return <label className="field">{label}<input {...props} /></label>;
}

function Account({ onSuccess, accountRequest = request, browserDemo = false }) {
    const [register, setRegister] = useState(!['#accedi', '#recupera'].includes(location.hash));
    const [recover, setRecover] = useState(location.hash === '#recupera');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    useEffect(() => {
        const syncMode = () => {
            if (['#accedi', '#prova', '#recupera'].includes(location.hash)) {
                setRegister(location.hash === '#prova');
                setRecover(location.hash === '#recupera');
                setError('');
            }
        };
        window.addEventListener('hashchange', syncMode);
        return () => window.removeEventListener('hashchange', syncMode);
    }, []);

    async function submit(event) {
        event.preventDefault();
        setBusy(true);
        setError('');
        try {
            const fields = browserDemo ? undefined : Object.fromEntries(new FormData(event.currentTarget));
            await accountRequest(register ? '/account' : '/session', 'POST', fields);
            onSuccess();
        } catch (failure) {
            setError(failure.message);
        } finally {
            setBusy(false);
        }
    }

    if (recover) return <PasswordForm request={accountRequest} browserDemo={browserDemo} onBack={() => { location.hash = 'accedi'; setRecover(false); }} />;

    return <form className="account card grid gap-4" onSubmit={submit} key={String(register)}>
        <h2>{register ? 'Crea un account locale' : 'Accedi alla tua vetrina'}</h2>
        {register && <Field label="Il tuo nome" name="name" autoComplete="name" required maxLength={100} />}
        <Field label="Email" name="email" type="email" autoComplete="email" required />
        <Field label="Password" name="password" type="password" autoComplete={register ? 'new-password' : 'current-password'} required minLength={register ? 10 : undefined} maxLength={72} />
        {register && <p className="muted text-sm">Usa almeno 10 caratteri.</p>}
        {error && <p className="error" role="alert">{error}</p>}
        <button className="primary" disabled={busy}>{register ? 'Crea account' : 'Accedi'}</button>
        {!register && <a className="text-button" href="#recupera">Password dimenticata?</a>}
        <button type="button" className="text-button" onClick={() => { setError(''); setRegister(!register); }}>
            {register ? 'Hai già un account? Accedi' : 'Crea un account'}
        </button>
    </form>;
}

function Share({ url, browserDemo = false }) {
    const [qr, setQr] = useState('');
    const [status, setStatus] = useState('');
    useEffect(() => {
        let active = true;
        setQr('');
        setStatus('');
        QRCode.toDataURL(url, { width: 420 }).then((image) => {
            if (active) setQr(image);
        }).catch(() => {
            if (active) setStatus('Impossibile generare il QR.');
        });
        return () => { active = false; };
    }, [url]);

    return <section className="card share">
        <h2>Link e QR locali</h2>
        <p className="muted">{browserDemo ? 'Questa anteprima è salvata nel browser in cui l’hai creata.' : 'Il link funziona su questo computer mentre il prototipo è in esecuzione.'}</p>
        <input aria-label="Link vetrina" readOnly value={url} onFocus={(event) => event.target.select()} />
        <div className="flex flex-wrap gap-2">
            <a className="secondary" href={url} target="_blank" rel="noreferrer">Apri vetrina ↗</a>
            <button type="button" className="secondary" onClick={async () => {
                try { await navigator.clipboard.writeText(url); setStatus('Link copiato.'); }
                catch { setStatus('Seleziona il link per copiarlo.'); }
            }}>Copia link</button>
            {qr && <a className="secondary" download="vetrina-qr.png" href={qr}>Scarica QR</a>}
        </div>
        {qr && <img width="112" height="112" src={qr} alt="QR della vetrina locale" />}
        <p role="status">{status}</p>
    </section>;
}

export function Editor({
    initial,
    saveStore = (data) => request('/storefront', 'PUT', data),
    browserDemo = false,
}) {
    const [store, setStore] = useState(initial.store ?? blank);
    const [liveUrl, setLiveUrl] = useState(initial.liveUrl);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const [processingImage, setProcessingImage] = useState(false);
    const [slugEdited, setSlugEdited] = useState(Boolean(initial.store));
    const activity = activityFor(store);
    const trainer = store.template === 'trainer';
    const showList = !activity.bio || store.showPaths !== false;
    const set = (key, value) => setStore((current) => ({ ...current, [key]: value }));

    async function save(event) {
        event.preventDefault();
        if (processingImage) return;
        const publish = event.nativeEvent.submitter?.value === 'publish';
        setError('');
        setMessage('');
        setBusy(true);
        const services = store.services.map((service) => ({ ...service, price: String(service.price ?? '').replace(',', '.') }));
        try {
            const result = await saveStore({ publish, store: { ...store, services } });
            setLiveUrl(result.liveUrl);
            setMessage(publish ? (browserDemo ? 'Anteprima salvata in questo browser.' : 'Vetrina attivata in locale.') : 'Bozza salvata.');
        } catch (failure) {
            setError(failure.message);
        } finally {
            setBusy(false);
        }
    }

    return <>
        <nav className="editor-nav" aria-label="Sezioni dell’area riservata">
            <a href="#profilo">Profilo</a><a href="#aspetto">Aspetto</a>{activity.bio && <a href="#sezioni">Sezioni</a>}{showList && <a href="#servizi">{activity.list}</a>}<a href="#abbonamento">Piano e pagamenti</a>
        </nav>
        <div className="layout editor-layout">
        <div className="grid gap-5">
            <form className="grid gap-5" onSubmit={save}>
                <ActivitySelector disabled={processingImage} template={store.template} onChange={(template) => setStore((current) => ({ ...current, template, theme: defaultPalette(template) }))} onExample={() => setStore(trainerDefaults)} />
                <section id="profilo" className="card grid gap-4 editor-section">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2>Profilo attività</h2>
                        {!initial.store && !activity.bio && <button className="text-button" type="button" disabled={processingImage} onClick={() => {
                            setStore({ ...demo, whatsapp: '' });
                            setSlugEdited(false);
                        }}>Carica esempio</button>}
                    </div>
                    <Field label="Nome attività" value={store.name} required maxLength={100} onChange={(event) => {
                        const name = event.target.value;
                        setStore({ ...store, name, slug: slugEdited ? store.slug : slugify(name).slice(0, 70).replace(/-$/, '') });
                    }} />
                    <Field label="Indirizzo della vetrina" value={store.slug} required maxLength={70} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" onChange={(event) => {
                        setSlugEdited(true);
                        set('slug', event.target.value);
                    }} />
                    <Field label="Descrizione breve" value={store.tagline ?? ''} maxLength={250} onChange={(event) => set('tagline', event.target.value)} />
                    <Field label="WhatsApp" type="tel" placeholder="+393331234567" value={store.whatsapp ?? ''} pattern="\+[1-9][0-9]{7,14}" onChange={(event) => set('whatsapp', event.target.value)} />
                    <Field label="Indirizzo dell’attività" value={store.address ?? ''} maxLength={180} onChange={(event) => set('address', event.target.value)} />
                    <Field label="Orari di apertura" placeholder="Lun–Ven, 9:00–18:00" value={store.hours ?? ''} maxLength={160} onChange={(event) => set('hours', event.target.value)} />
                    <Field label="Sito web" type="url" placeholder="https://…" value={store.website ?? ''} maxLength={250} onChange={(event) => set('website', event.target.value)} />
                </section>
                <Appearance disabled={processingImage} store={store} onChange={set} onProcessing={setProcessingImage} />
                <ActivitySections store={store} onChange={set} Field={Field} />
                {showList && <section id="servizi" className="card grid gap-4 editor-section">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2>{activity.list}</h2>
                        <button className="secondary" type="button" disabled={processingImage || store.services.length >= 50} onClick={() => set('services', [...store.services, { name: '', category: '', minutes: trainer ? '' : '30', price: '' }])}>+ Aggiungi {activity.item}</button>
                    </div>
                    {store.services.length === 0 && <p className="muted">Aggiungi il primo {activity.item}.</p>}
                    {store.services.map((service, index) => {
                        const updateValue = (key, value) => setStore((current) => ({
                            ...current,
                            services: current.services.map((row, position) => position === index ? { ...row, [key]: value } : row),
                        }));
                        const update = (key) => (event) => updateValue(key, event.target.value);
                        return <fieldset className="service" key={index}>
                            <legend>{activity.nameField} {index + 1}</legend>
                            <div className="grid grid-cols-2 gap-3">
                                <Field label={activity.nameField} required maxLength={100} value={service.name} onChange={update('name')} />
                                <Field label={trainer ? "Categoria (facoltativa)" : "Categoria"} required={!trainer} maxLength={60} value={service.category ?? ''} onChange={update('category')} />
                                <Field label={trainer ? "Durata (minuti, facoltativa)" : "Durata (minuti)"} type="number" min="1" max="720" required={!trainer} value={service.minutes ?? ''} onChange={update('minutes')} />
                                <Field label={trainer ? "Prezzo (€ facoltativo)" : "Prezzo (€)"} inputMode="decimal" pattern="[0-9]{1,5}([.,][0-9]{1,2})?" required={!trainer} value={service.price ?? ''} onChange={update('price')} />
                            </div>
                            {trainer && <label className="field mt-3">Descrizione del percorso
                                <textarea rows="3" maxLength={350} value={service.description ?? ''} onChange={update('description')} />
                            </label>}
                            <div className="mt-3"><ImagePicker
                                label={`Foto: ${service.name || `${activity.nameField} ${index + 1}`}`}
                                kind="service" value={service.image} disabled={processingImage}
                                onChange={(value) => updateValue('image', value)} onProcessing={setProcessingImage}
                            /></div>
                            <button type="button" className="text-button" disabled={processingImage} onClick={() => set('services', store.services.filter((_, position) => position !== index))}>Rimuovi {activity.item}</button>
                        </fieldset>;
                    })}
                </section>}
                <div className="flex flex-wrap gap-2">
                    <button className="secondary" disabled={busy || processingImage} value="draft">Salva bozza</button>
                    <button className="primary" disabled={busy || processingImage} value="publish">Attiva vetrina locale</button>
                </div>
                {message && <p role="status">{message}</p>}
                {error && <p className="error" role="alert">{error}</p>}
            </form>
            {liveUrl && <Share url={liveUrl} browserDemo={browserDemo} />}
            <section id="abbonamento" className="card editor-section billing-card">
                <h2>Piano e pagamenti</h2>
                <p><strong>Piano demo · gratuito</strong></p>
                <p>Il prototipo è in prova locale. L’attivazione della vetrina è gratuita.</p>
                <p>Quando sarà disponibile il piano Pro, da qui potrai scegliere l’abbonamento e aprire il pagamento. Oggi il checkout non è attivo.</p>
            </section>
        </div>
        <aside className="preview"><p className="preview-label">Anteprima mobile</p><Catalog store={store} preview /></aside>
        </div>
    </>;
}

export function Presentation({
    signedIn,
    editorUrl = '/',
    homeUrl = '/presentazione',
    exampleUrl = slug => `/demo/${slug}`,
    workshopImage = '/demo/workshop-ceramica.jpg',
    browserDemo = false,
    accountRequest = request,
    onAccountSuccess = () => { location.href = editorUrl; },
}) {
    return <div className="presentation">
        <header className="presentation-header">
            <div className="shell flex items-center justify-between gap-4">
                <a className="brand" href={homeUrl}><span aria-hidden="true">✦</span> VetrinaSmart</a>
                <a className="presentation-nav" href={signedIn ? editorUrl : '#accedi'}>{signedIn ? 'Vai all’editor' : 'Accedi'}</a>
            </div>
        </header>
        <main>
            <section className="presentation-hero shell">
                <div className="presentation-copy">
                    <h1>Il tuo lavoro merita <em>una pagina.</em></h1>
                    <p>Un listino da mettere in bio, un workshop da far scoprire, un servizio da prenotare. Guarda come può apparire la tua attività online.</p>
                    <div className="presentation-actions">
                        <a className="presentation-primary" href={signedIn ? editorUrl : '#prova'}>{signedIn ? 'Vai all’editor' : 'Crea la tua vetrina'}</a>
                        <a className="presentation-secondary" href="#landing-demo">Esplora gli esempi ↓</a>
                    </div>
                </div>
                <a className="presentation-feature" href={exampleUrl('workshop-ceramica')}>
                    <img src={workshopImage} alt="Mani che modellano una ciotola al tornio" width="960" height="720" />
                    <div className="presentation-feature-caption">
                        <div><span>Workshop di ceramica</span><strong>Atelier Argilla</strong></div>
                        <span className="presentation-arrow" aria-hidden="true">↗</span>
                    </div>
                </a>
            </section>
            <ExampleLinks exampleUrl={exampleUrl} />
            <section className="presentation-guide shell" aria-label="Come funziona">
                <div><h2>Racconta cosa fai</h2><p>Aggiungi nome, descrizione e contatto.</p></div>
                <div><h2>Componi il listino</h2><p>Inserisci servizi, prezzi e durata. Controlla l’anteprima mentre scrivi.</p></div>
                <div><h2>Condividi la pagina</h2><p>Usa lo stesso link o QR anche quando aggiorni i contenuti.</p></div>
            </section>
            <section id="esempio" className="shell presentation-beauty">
                <div><h2>Un listino, sempre aggiornato</h2><p>Studio Camelia mostra come una vetrina può riunire trattamenti, prezzi e durata in un solo link.</p></div>
                <div className="presentation-example"><Catalog store={{ ...demo, whatsapp: '' }} preview secondaryHeading /></div>
            </section>
            {!signedIn && <section id="prova" className="presentation-account shell">
                <div id="accedi"><span id="recupera" /><h2>Prova il prototipo</h2><p>Puoi creare e visualizzare la tua pagina su questo computer.</p>
                    {browserDemo && <p>Demo nel browser. Usa dati fittizi: non vengono creati account reali.</p>}
                </div>
                <Account onSuccess={onAccountSuccess} accountRequest={accountRequest} browserDemo={browserDemo} />
            </section>}
        </main>
    </div>;
}

export function Studio({
    initial,
    homeUrl = '/',
    presentationUrl = '/presentazione',
    logout = async () => { await request('/session', 'DELETE'); location.reload(); },
    saveStore,
    browserDemo = false,
}) {
    const [error, setError] = useState('');
    if (initial.mode === 'password-reset') return <main className="shell workspace reset-page">
        <a className="brand" href="/presentazione">✦ VetrinaSmart</a>
        <PasswordForm email={initial.email} token={initial.token} request={request} />
    </main>;
    if (initial.mode === 'landing-demo') return <LandingDemo slug={initial.slug} />;
    if (initial.mode === 'presentation') return <Presentation signedIn={initial.signedIn} />;
    if (initial.mode === 'public') return <main className="public-page"><Catalog store={initial.store} /></main>;

    return <>
        <header className="top"><div className="shell flex items-center justify-between gap-4">
            <a className="brand" href={homeUrl}><span aria-hidden="true">✦</span> VetrinaSmart</a>
            <div className="flex items-center gap-4">
                <a className="text-button" href={presentationUrl}>Presentazione</a>
                <button className="text-button" onClick={async () => {
                    try { await logout(); }
                    catch (failure) { setError(failure.message); }
                }}>Esci</button>
            </div>
        </div></header>
        <main className="shell workspace editor-workspace">
            <div className="intro editor-intro">
                <h1>La tua vetrina</h1>
                <p>Personalizza l’aspetto, aggiungi le informazioni della tua attività e guarda l’anteprima mentre lavori.</p>
            </div>
            {error && <p className="error" role="alert">{error}</p>}
            <Editor initial={initial} saveStore={saveStore} browserDemo={browserDemo} />
        </main>
    </>;
}

if (window.studio) createRoot(document.getElementById('root')).render(<Studio initial={window.studio} />);
