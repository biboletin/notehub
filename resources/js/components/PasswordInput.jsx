import { useState } from 'react';
import { useT } from '../lib/i18n';
import Icon from './Icon';
import TextInput from './TextInput';

export default function PasswordInput(props) {
    const t = useT();
    const [visible, setVisible] = useState(false);

    return (
        <TextInput
            icon="lock"
            type={visible ? 'text' : 'password'}
            trailing={
                <button
                    type="button"
                    onClick={() => setVisible((v) => !v)}
                    aria-label={visible ? t('Hide password') : t('Show password')}
                    aria-pressed={visible}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
                >
                    <Icon name={visible ? 'eyeOff' : 'eye'} />
                </button>
            }
            {...props}
        />
    );
}
