import React, { useState } from 'react';

const activities = {
    general: { name: 'Altra attività', list: 'Servizi e prezzi', publicList: 'Listino servizi', item: 'servizio', nameField: 'Nome servizio' },
    trainer: { name: 'Personal trainer', list: 'Percorsi', publicList: 'Percorsi di allenamento', item: 'percorso', nameField: 'Nome percorso', bio: 'Chi sono e chi seguo', action: 'Richiedi una consulenza' },
    salon: { name: 'Parrucchiere o salone beauty', list: 'Trattamenti e prezzi', publicList: 'Listino trattamenti', item: 'trattamento', nameField: 'Trattamento', bio: 'Specialità del salone', action: 'Richiedi un appuntamento' },
    workshop: { name: 'Workshop e corsi', list: 'Corsi e prezzi', publicList: 'Corsi e workshop', item: 'corso', nameField: 'Nome corso', bio: 'Cosa imparerai', action: 'Richiedi un posto' },
};

export function activityFor(store) {
    return activities[store.template || 'general'];
}

const trainerExample = {
    name: 'Forma Studio', slug: 'forma-studio',
    tagline: 'Percorsi di allenamento in studio e online.',
    bio: 'Sono una personal trainer e seguo chi vuole ricominciare ad allenarsi o trovare una routine adatta ai propri orari.',
    services: [
        { name: 'Coaching online', category: '', description: 'Un programma personalizzato e un confronto periodico sui progressi.', minutes: '', price: '' },
        { name: 'Allenamento individuale', category: '', description: 'Una sessione in studio dedicata alla tecnica e ai tuoi obiettivi.', minutes: '60', price: '45' },
    ],
};

export function trainerDefaults(store) {
    return {
        ...store,
        name: store.name || trainerExample.name,
        slug: store.slug || trainerExample.slug,
        tagline: store.tagline || trainerExample.tagline,
        bio: store.bio || trainerExample.bio,
        services: store.services.length ? store.services : trainerExample.services,
    };
}

export function ActivitySelector({ template, onChange, onExample, disabled }) {
    return <section className="card grid gap-3">
        <h2>Scegli il tipo di attività</h2>
        <label className="field">Attività
            <select disabled={disabled} value={template || 'general'} onChange={(event) => onChange(event.target.value)}>
                {Object.entries(activities).map(([id, activity]) => <option key={id} value={id}>{activity.name}</option>)}
            </select>
        </label>
        <p className="muted text-sm">La scelta cambia i campi e la struttura della vetrina.</p>
        {template === 'trainer' && <button className="text-button text-left" type="button" disabled={disabled} onClick={onExample}>Compila i campi vuoti con l’esempio Forma Studio</button>}
    </section>;
}

export function ActivitySections({ store, onChange, Field }) {
    const activity = activityFor(store);
    if (!activity.bio) return null;
    const change = (key) => (event) => onChange(key, event.target.value);
    return <section id="sezioni" className="card grid gap-4 editor-section">
        <h2>Sezioni della pagina</h2>
        <Field label="Titolo della presentazione" placeholder={activity.bio} value={store.bioTitle ?? ''} maxLength={70} onChange={change('bioTitle')} />
        <label className="field">{activity.bio}
            <textarea rows="4" value={store.bio ?? ''} maxLength={1200} onChange={change('bio')} />
        </label>
        {store.template === 'workshop' && <Field label="Data o periodo del workshop" value={store.eventSchedule ?? ''} maxLength={120} onChange={change('eventSchedule')} />}
        <Field label={`Titolo della sezione ${activity.list.toLowerCase()}`} placeholder={activity.publicList} value={store.pathsTitle ?? ''} maxLength={70} onChange={change('pathsTitle')} />
        <label className="activity-toggle"><input type="checkbox" checked={store.showPaths !== false} onChange={(event) => onChange('showPaths', event.target.checked)} /> Mostra la sezione {activity.list.toLowerCase()}</label>
        <label className="activity-toggle"><input type="checkbox" checked={store.showConsultation !== false} onChange={(event) => onChange('showConsultation', event.target.checked)} /> Mostra il pulsante di richiesta</label>
        {store.showConsultation !== false && <>
            <Field label="Testo del pulsante" placeholder={activity.action} value={store.consultationLabel ?? ''} maxLength={70} onChange={change('consultationLabel')} />
            <Field label="Link per la richiesta o il calendario" type="url" placeholder="https://…" value={store.consultationUrl ?? ''} maxLength={250} onChange={change('consultationUrl')} />
            <p className="muted text-sm">Se lasci vuoto il link, il pulsante usa il numero WhatsApp del profilo. Con entrambi vuoti, la richiesta è simulata in locale.</p>
        </>}
    </section>;
}

export function ActivityIntro({ store }) {
    const activity = activityFor(store);
    if (!activity.bio) return null;
    return <>
        {store.bio && <section className="activity-intro">
            <h2>{store.bioTitle || activity.bio}</h2><p>{store.bio}</p>
        </section>}
        {store.template === 'workshop' && store.eventSchedule && <p className="activity-date"><strong>Quando</strong> · {store.eventSchedule}</p>}
    </>;
}

export function ActivityContact({ store, preview }) {
    const [requested, setRequested] = useState(false);
    const activity = activityFor(store);
    const whatsapp = store.whatsapp ? `https://wa.me/${store.whatsapp.slice(1)}` : null;
    if (activity.action && store.showConsultation === false) return null;
    const label = activity.action ? (store.consultationLabel || activity.action) : 'Scrivici su WhatsApp';
    const target = activity.action ? (store.consultationUrl || whatsapp) : whatsapp;

    if (!activity.action && !target) return null;
    if (preview) return <span className="contact">{label}</span>;
    if (target) return <a className="contact" href={target} target="_blank" rel="noopener noreferrer">{label}</a>;

    return <div>
        <button className="contact" type="button" onClick={() => setRequested(true)} disabled={requested}>{label}</button>
        {requested && <p className="activity-confirmation" role="status">Richiesta simulata in locale. Nessun messaggio inviato.</p>}
    </div>;
}
