
export const themes = [
    { id: 'default', name: 'Default', gradient: `linear-gradient(to bottom, rgb(var(--bg-background)), rgb(var(--bg-surface)))` },
    { id: 'sunset', name: 'Sunset', gradient: 'linear-gradient(to bottom, #ff7e5f, #feb47b)' },
    { id: 'ocean', name: 'Ocean', gradient: 'linear-gradient(to bottom, #00c6ff, #0072ff)' },
    { id: 'aurora', name: 'Aurora', gradient: 'linear-gradient(to bottom, #7F00FF, #E100FF)' },
    { id: 'forest', name: 'Forest', gradient: 'linear-gradient(to bottom, #134E5E, #71B280)' },
    { id: 'blush', name: 'Blush', gradient: 'linear-gradient(to bottom, #B24592, #F15F79)' },
];

export const getThemeGradient = (themeId?: string): string => {
    const theme = themes.find(t => t.id === themeId);
    return theme ? theme.gradient : themes[0].gradient;
};
