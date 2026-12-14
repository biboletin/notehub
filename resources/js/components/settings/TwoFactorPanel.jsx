import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { api } from '../../lib/http';
import { useT } from '../../lib/i18n';
import Button from '../Button';
import Field from '../Field';
import { usePasswordConfirm } from '../PasswordConfirm';
import TextInput from '../TextInput';

/** Двуфакторна автентикация (Fortify): включване с QR код, потвърждение с код, кодове за възстановяване. */
export default function TwoFactorPanel({ enabled, confirmed }) {
    const t = useT();
    const { ensure, dialog } = usePasswordConfirm();

    const [setup, setSetup] = useState(null); // { svg, secret } докато чака потвърждение
    const [codes, setCodes] = useState(null); // кодове за възстановяване, показват се веднъж
    const [code, setCode] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const [copied, setCopied] = useState('');

    const pending = enabled && !confirmed;

    // Незавършена настройка (напр. след презареждане): зареждаме отново QR кода.
    useEffect(() => {
        if (!pending || setup) return;

        (async () => {
            if (!(await ensure())) return;
            await loadSetup();
        })();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pending]);

    const loadSetup = async () => {
        const [qr, key] = await Promise.all([api('GET', '/user/two-factor-qr-code'), api('GET', '/user/two-factor-secret-key')]);

        if (qr.ok && key.ok) setSetup({ svg: qr.data.svg, secret: key.data.secretKey });
    };

    // router.delete(url, options) няма аргумент за данни, за разлика от post/put/patch.
    const mutate = (method, url, data, options = {}) =>
        new Promise((resolve) => {
            setBusy(true);

            const visit = {
                preserveScroll: true,
                onSuccess: () => resolve(true),
                onError: (errors) => {
                    setError(Object.values(errors)[0] ?? t('Error'));
                    resolve(false);
                },
                onFinish: () => setBusy(false),
                ...options,
            };

            if (method === 'delete') router.delete(url, visit);
            else router[method](url, data, visit);
        });

    const enable = async () => {
        setError('');

        if (!(await ensure())) return;
        if (await mutate('post', '/user/two-factor-authentication', {})) await loadSetup();
    };

    const confirm = async (e) => {
        e.preventDefault();
        setError('');

        const ok = await mutate(
            'post',
            '/user/confirmed-two-factor-authentication',
            { code: code.replace(/\s+/g, '') },
            { errorBag: 'confirmTwoFactorAuthentication' },
        );

        if (!ok) return;

        setCode('');
        setSetup(null);

        const recovery = await api('GET', '/user/two-factor-recovery-codes');
        if (recovery.ok) setCodes(recovery.data);
    };

    const disable = async () => {
        setError('');

        if (!(await ensure())) return;

        if (await mutate('delete', '/user/two-factor-authentication', {})) {
            setSetup(null);
            setCodes(null);
        }
    };

    const copy = async (text, key) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(key);
            setTimeout(() => setCopied(''), 1400);
        } catch (e) {
            /* clipboard може да е недостъпен */
        }
    };

    const downloadCodes = () => {
        const url = URL.createObjectURL(new Blob([codes.join('\n') + '\n'], { type: 'text/plain;charset=utf-8' }));
        const link = document.createElement('a');

        link.href = url;
        link.download = 'notehub-recovery-codes.txt';
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 100);
    };

    return (
        <div>
            {dialog}

            <div className="flex items-center justify-between gap-4">
                <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">{t('Two-factor authentication (2FA)')}</p>
                    <p className="mt-0.5 text-sm text-slate-500">
                        {confirmed
                            ? t('Enabled. A code from your app is required at sign in.')
                            : pending
                              ? t('Setup not finished.')
                              : t('Add an extra layer of protection with an authenticator app.')}
                    </p>
                </div>

                {confirmed || pending ? (
                    <Button type="button" variant="secondary" loading={busy} onClick={disable} className="w-auto px-4 py-2">
                        {pending ? t('Cancel') : t('Disable')}
                    </Button>
                ) : (
                    <Button type="button" loading={busy} onClick={enable} className="w-auto px-4 py-2">
                        {t('Enable')}
                    </Button>
                )}
            </div>

            {error && (
                <p role="alert" className="mt-3 text-xs font-medium text-red-600 dark:text-red-300">
                    {error}
                </p>
            )}

            {pending && setup && (
                <div className="mt-5 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">{t('1. Scan the QR code')}</p>
                    <p className="mt-0.5 text-sm text-slate-500">{t('Use an app like Google Authenticator, Authy or 1Password.')}</p>

                    <div className="mt-4 flex flex-wrap items-center gap-5">
                        {/* SVG, генериран от сървъра (Fortify) */}
                        <div className="h-44 w-44 shrink-0 overflow-hidden rounded-xl bg-white p-2 [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: setup.svg }} />
                        <div className="min-w-0 text-sm">
                            <p className="text-slate-500">{t("Can't scan? Enter the key manually:")}</p>
                            <code className="mt-1 block break-all rounded-lg bg-slate-100 px-2.5 py-1.5 font-mono text-xs dark:bg-slate-800">
                                {setup.secret}
                            </code>
                            <button
                                type="button"
                                onClick={() => copy(setup.secret, 'secret')}
                                className="mt-1.5 text-xs font-medium text-brand-600 hover:underline dark:text-brand-400"
                            >
                                {copied === 'secret' ? t('Copied') : t('Copy key')}
                            </button>
                        </div>
                    </div>

                    <form onSubmit={confirm} noValidate className="mt-5 max-w-xs">
                        <Field label={t('2. Enter the 6-digit code from the app')} htmlFor="tf-code">
                            <TextInput
                                id="tf-code"
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                maxLength={7}
                                placeholder="123 456"
                                value={code}
                                onChange={(e) => setCode(e.target.value)}
                                invalid={!!error}
                            />
                        </Field>
                        <Button loading={busy} disabled={code.replace(/\s+/g, '').length < 6} className="mt-3 py-2.5">
                            {t('Confirm and enable')}
                        </Button>
                    </form>
                </div>
            )}

            {codes && (
                <div role="region" aria-label={t('Recovery codes')} className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-700 dark:bg-amber-950">
                    <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">{t('2FA is enabled. Save your recovery codes')}</p>
                    <p className="mt-0.5 text-sm text-amber-800 dark:text-amber-300">
                        {t('If you lose your phone, each code works for one sign in. Store them somewhere safe.')}
                    </p>
                    <ul className="mt-3 grid grid-cols-2 gap-1.5 font-mono text-xs text-slate-800 dark:text-slate-200">
                        {codes.map((c) => (
                            <li key={c} className="rounded-md bg-white px-2 py-1 dark:bg-slate-900">
                                {c}
                            </li>
                        ))}
                    </ul>
                    <div className="mt-4 flex flex-wrap gap-2">
                        <Button type="button" variant="secondary" onClick={() => copy(codes.join('\n'), 'codes')} className="w-auto px-3 py-2 text-xs">
                            {copied === 'codes' ? t('Copied') : t('Copy')}
                        </Button>
                        <Button type="button" variant="secondary" onClick={downloadCodes} className="w-auto px-3 py-2 text-xs">
                            {t('Download (.txt)')}
                        </Button>
                        <Button type="button" onClick={() => setCodes(null)} className="w-auto px-3 py-2 text-xs">
                            {t('I saved them')}
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
