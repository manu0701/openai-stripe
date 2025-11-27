import themeConfig from '../theme.json';

type ThemeValue = string | number | boolean | null | { [key: string]: ThemeValue } | ThemeValue[];

export function getThemeVariables(): Record<string, string> {
    const variables: Record<string, string> = {};

    function flatten(obj: ThemeValue, prefix: string = '') {
        if (typeof obj === 'object' && obj !== null) {
            Object.entries(obj).forEach(([key, value]) => {
                // Skip description fields
                if (key === 'description') return;

                const newPrefix = prefix ? `${prefix}-${key}` : key;
                flatten(value, newPrefix);
            });
        } else {
            variables[`--${prefix}`] = String(obj);
        }
    }

    // Process Color Palette
    flatten(themeConfig.colorPalette, 'color');

    // Process Typography
    // Hierarchy
    Object.entries(themeConfig.typography.hierarchy).forEach(([key, value]) => {
        if (typeof value === 'object') {
            Object.entries(value).forEach(([prop, val]) => {
                if (prop === 'description') return;
                variables[`--text-${key}-${prop}`] = String(val);
            });
        }
    });

    // Font Families
    variables['--font-primary'] = themeConfig.typography.fontFamily.primary;

    // Process Layout
    flatten(themeConfig.layout.spacing, 'spacing');
    flatten(themeConfig.layout.structure, 'layout');
    flatten(themeConfig.layout.grid, 'grid');

    // Process Effects
    flatten(themeConfig.effects.shadows, 'shadow');
    flatten(themeConfig.effects.borderRadius, 'radius');
    flatten(themeConfig.effects.transitions, 'transition');

    return variables;
}

export function generateCssString(): string {
    const variables = getThemeVariables();
    return `:root {
${Object.entries(variables)
            .map(([key, value]) => `  ${key}: ${value};`)
            .join('\n')}
}`;
}
