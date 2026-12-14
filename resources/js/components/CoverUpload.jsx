import { useRef, useState } from 'react';
import { useT } from '../lib/i18n';
import { uploadImage } from '../lib/upload';
import Icon from './Icon';
import Spinner from './Spinner';

/** Корица: клик или пускане на изображение; качва се на сървъра и се пази само адресът. */
export default function CoverUpload({ value, onChange, error }) {
    const t = useT();
    const input = useRef(null);
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState('');
    const [over, setOver] = useState(false);

    const upload = async (file) => {
        if (!file?.type.startsWith('image/')) return;

        setUploading(true);
        setUploadError('');

        try {
            onChange(await uploadImage(file));
        } catch (e) {
            setUploadError(e.message);
        } finally {
            setUploading(false);
        }
    };

    const actionClasses = 'rounded-lg bg-white/95 px-2.5 py-1.5 text-xs font-semibold shadow-sm hover:bg-white';

    return (
        <div className="mb-6">
            <div
                role="button"
                tabIndex={0}
                onClick={() => input.current?.click()}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), input.current?.click())}
                onDragOver={(e) => {
                    e.preventDefault();
                    setOver(true);
                }}
                onDragLeave={() => setOver(false)}
                onDrop={(e) => {
                    e.preventDefault();
                    setOver(false);
                    upload(e.dataTransfer.files[0]);
                }}
                className={`group relative flex min-h-[120px] cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed bg-white transition hover:border-brand-400 dark:bg-slate-900 ${
                    over ? 'border-brand-500 bg-brand-50 dark:bg-brand-950' : 'border-slate-300 dark:border-slate-700'
                }`}
            >
                {value ? (
                    <>
                        <img src={value} alt="" className="max-h-80 w-full object-cover" />
                        <div className="absolute right-3 top-3 flex gap-2">
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    input.current?.click();
                                }}
                                className={`${actionClasses} text-slate-700`}
                            >
                                {t('Change')}
                            </button>
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onChange('');
                                }}
                                className={`${actionClasses} text-red-600`}
                            >
                                {t('Remove')}
                            </button>
                        </div>
                    </>
                ) : (
                    <div className="flex flex-col items-center gap-1.5 py-10 text-slate-400">
                        {uploading ? <Spinner className="h-5 w-5" /> : <Icon name="plus" className="h-6 w-6" />}
                        <span className="text-sm font-medium">
                            {uploading ? t('Uploading...') : t('Cover (click or drop an image)')}
                        </span>
                    </div>
                )}

                {uploading && value && (
                    <div className="absolute inset-0 flex items-center justify-center bg-white/60 dark:bg-slate-900/60">
                        <Spinner className="h-6 w-6" />
                    </div>
                )}

                <input
                    ref={input}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                        upload(e.target.files[0]);
                        e.target.value = '';
                    }}
                />
            </div>

            {(uploadError || error) && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-300">
                    {uploadError || error}
                </p>
            )}
        </div>
    );
}
