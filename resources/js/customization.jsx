import React, { useState } from 'react';

const paletteNames = {
    rose: 'Rosa cipria', sage: 'Salvia', clay: 'Terracotta', ocean: 'Oceano',
    lilac: 'Lavanda', charcoal: 'Grafite', forest: 'Bosco', midnight: 'Mezzanotte',
    champagne: 'Champagne', honey: 'Miele', olive: 'Oliva',
};

const palettesByActivity = {
    general: ['rose', 'sage', 'clay', 'ocean', 'lilac', 'charcoal'],
    trainer: ['ocean', 'forest', 'midnight'],
    salon: ['rose', 'lilac', 'champagne'],
    workshop: ['clay', 'honey', 'olive'],
};

export function defaultPalette(template) {
    return palettesByActivity[template][0];
}

const supportedImages = ['image/jpeg', 'image/png', 'image/webp'];

const imageLimits = {
    logo: { side: 360, length: 460000 },
    cover: { side: 1280, length: 460000 },
    service: { side: 640, length: 110000 },
};

async function prepareImage(file, kind) {
    if (!supportedImages.includes(file.type) || file.size > 8 * 1024 * 1024) {
        throw new Error('Scegli un’immagine JPG, PNG o WebP fino a 8 MB.');
    }
    const { side, length } = imageLimits[kind];
    const bitmap = await createImageBitmap(file);
    try {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        for (const [dimension, quality] of [[side, .82], [Math.round(side * .75), .66]]) {
            const scale = Math.min(1, dimension / Math.max(bitmap.width, bitmap.height));
            canvas.width = Math.max(1, Math.round(bitmap.width * scale));
            canvas.height = Math.max(1, Math.round(bitmap.height * scale));
            context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
            const image = canvas.toDataURL('image/webp', quality);
            if (image.length <= length) return image;
        }
    } finally {
        bitmap.close();
    }
    throw new Error('L’immagine è troppo dettagliata. Prova con una versione più piccola.');
}

export function ImagePicker({ label, kind, value, disabled, onChange, onProcessing }) {
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function upload(event) {
        const input = event.currentTarget;
        const file = input.files[0];
        input.value = '';
        if (!file) return;
        setLoading(true);
        onProcessing(true);
        setError('');
        try {
            onChange(await prepareImage(file, kind));
        } catch (failure) {
            setError(failure instanceof DOMException ? 'Impossibile leggere l’immagine. Prova con un altro file.' : failure.message);
        } finally {
            setLoading(false);
            onProcessing(false);
        }
    }

    return <div className="upload-card">
        <label className="field">{label}
            <input type="file" accept={supportedImages.join(',')} disabled={disabled || loading} onChange={upload} />
        </label>
        {value && <div className="upload-selected">
            <img src={value} alt="" />
            <button className="text-button" type="button" disabled={disabled || loading} onClick={() => onChange(null)}>Rimuovi {kind === 'service' ? 'foto' : label.toLowerCase()}</button>
        </div>}
        {loading && <p role="status">Sto preparando l’immagine…</p>}
        {error && <p className="error" role="alert">{error}</p>}
    </div>;
}

export function Appearance({ store, onChange, onProcessing, disabled }) {
    const palettes = palettesByActivity[store.template || 'general'];
    const hasSavedPalette = !palettes.includes(store.theme);
    const options = hasSavedPalette ? [...palettes, store.theme] : palettes;

    return <section id="aspetto" className="card grid gap-4 editor-section">
        <h2>Aspetto della vetrina</h2>
        <fieldset><legend>Palette colori</legend><div className="palette-grid">
            {options.map((value) =>
                <label className={`palette-option ${value}`} key={value}>
                    <input type="radio" name="theme" checked={store.theme === value} onChange={() => onChange('theme', value)} />
                    <span className="palette-sample" aria-hidden="true"><i /><i /></span>
                    <span>{paletteNames[value]}{hasSavedPalette && value === store.theme ? ' (attuale)' : ''}</span>
                </label>
            )}
        </div></fieldset>
        <div className="upload-grid">
            {[['logo', 'Logo'], ['cover', 'Immagine di copertina']].map(([field, label]) =>
                <ImagePicker key={field} label={label} kind={field} value={store[field]} disabled={disabled} onChange={(value) => onChange(field, value)} onProcessing={onProcessing} />
            )}
        </div>
        <p className="muted text-sm">JPG, PNG o WebP fino a 8 MB per file. Le immagini vengono ottimizzate al caricamento.</p>
    </section>;
}
