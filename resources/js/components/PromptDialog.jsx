import { useState } from 'react';
import { useT } from '../lib/i18n';
import Button from './Button';
import Field from './Field';
import Modal from './Modal';
import TextInput from './TextInput';

/** Диалог с едно текстово поле (име на папка). */
export default function PromptDialog({ open, title, label, placeholder, initialValue = '', confirmText, error, processing, onSubmit, onClose }) {
    const t = useT();

    return (
        <Modal open={open} onClose={onClose} labelledBy="prompt-title">
            {/* Формата се монтира наново при всяко отваряне и така започва с началната стойност. */}
            <PromptForm
                {...{ title, label, placeholder, initialValue, confirmText: confirmText ?? t('Save'), error, processing, onSubmit, onClose }}
            />
        </Modal>
    );
}

function PromptForm({ title, label, placeholder, initialValue, confirmText, error, processing, onSubmit, onClose }) {
    const t = useT();
    const [value, setValue] = useState(initialValue);

    const submit = (e) => {
        e.preventDefault();
        if (value.trim()) onSubmit(value.trim());
    };

    return (
        <form onSubmit={submit} noValidate>
            <h2 id="prompt-title" className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                {title}
            </h2>

            <div className="mt-4">
                <Field label={label} htmlFor="prompt-input" error={error}>
                    <TextInput
                        id="prompt-input"
                        value={value}
                        placeholder={placeholder}
                        maxLength={100}
                        invalid={!!error}
                        onChange={(e) => setValue(e.target.value)}
                        autoFocus
                    />
                </Field>
            </div>

            <div className="mt-6 flex gap-3">
                <Button type="button" variant="secondary" onClick={onClose} className="py-2.5">
                    {t('Cancel')}
                </Button>
                <Button loading={processing} disabled={!value.trim()} className="py-2.5">
                    {confirmText}
                </Button>
            </div>
        </form>
    );
}
