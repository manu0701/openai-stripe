'use client';

import { useServerInsertedHTML } from 'next/navigation';
import { generateCssString } from '../lib/themeUtils';
import { useState } from 'react';

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [css] = useState(() => generateCssString());

    useServerInsertedHTML(() => {
        return (
            <style
                dangerouslySetInnerHTML={{
                    __html: css,
                }}
            />
        );
    });

    return <>{children}</>;
}
