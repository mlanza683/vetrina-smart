import React, { useState } from 'react';

export function PasswordForm({ browserDemo = false, email, token, request, onBack }) {
    const reset = Boolean(token);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [done, setDone] = useState(false);

    async function submit(event) {
        event.preventDefault();
        const fields = Object.fromEntries(new FormData(event.currentTarget));
        setBusy(true);
        setError('');
        try {
            await request(reset ? '/reimposta-password' : '/recupera-password', 'POST', browserDemo ? undefined : reset ? { ...fields, token } : fields);
            setDone(true);
            if (reset) history.replaceState(null, '', '/presentazione#accedi');
        } catch (failure) {
            setError(failure.message);
        } finally {
            setBusy(false);
        }
    }

    return <form className="account card grid gap-4" onSubmit={submit}>
        <h2>{reset ? 'Scegli una nuova password' : 'Recupera la password'}</h2>
        {done ? <p role="status">{reset
            ? 'Password aggiornata. Ora puoi accedere con la nuova password.'
            : browserDemo ? 'Recupero simulato. Nessuna email inviata.' : 'Se l’indirizzo è associato a un account, riceverai un link per cambiare la password.'}</p> : <>
            <label className="field">Email<input name="email" type="email" autoComplete="email" defaultValue={email} required maxLength={254} /></label>
            {reset && <>
                <label className="field">Nuova password<input name="password" type="password" autoComplete="new-password" minLength={10} maxLength={72} required /></label>
                <label className="field">Conferma la password<input name="password_confirmation" type="password" autoComplete="new-password" minLength={10} maxLength={72} required /></label>
            </>}
            {error && <p className="error" role="alert">{error}</p>}
            <button className="primary" disabled={busy}>{reset ? 'Salva nuova password' : 'Invia link di recupero'}</button>
        </>}
        {onBack
            ? <button type="button" className="text-button" onClick={onBack}>Torna all’accesso</button>
            : <a className="text-button" href={done ? '/presentazione#accedi' : '/presentazione#recupera'}>{done ? 'Torna all’accesso' : 'Richiedi un nuovo link'}</a>}
    </form>;
}
