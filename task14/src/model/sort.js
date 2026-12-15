export const SORTS = {
    dateNew: {
        id: 'dateNew',
        label: 'Сначала новые',
        compare: (a, b) => b.createdAt - a.createdAt,
    },
    dateOld: {
        id: 'dateOld',
        label: 'Сначала старые',
        compare: (a, b) => a.createdAt - b.createdAt,
    },
    alphaAsc: {
        id: 'alphaAsc',
        label: 'По алфавиту А→Я',
        compare: (a, b) => a.text.localeCompare(b.text, 'ru'),
    },
    alphaDesc: {
        id: 'alphaDesc',
        label: 'По алфавиту Я→А',
        compare: (a, b) => b.text.localeCompare(a.text, 'ru'),
    },
};
export function getSort(id) {
    return SORTS[id] ?? SORTS.dateNew;
}
export function applySort(todos, compare) {
    return [...todos].sort(compare);
}
