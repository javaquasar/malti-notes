(() => {
    'use strict';
    const storage = window.MaltiStorage;
    const key = 'malti_topic_practice_v1';
    const state = () => storage.getJson(key, {}) || {};
    const saved = state().lawOpinion || {};
    const opinion = document.querySelector('#opinion');
    const save = () => storage.setJson(key, { ...state(), lawOpinion: saved });

    opinion.addEventListener('malti-bank-draft', ({ detail: { slug, value } }) => {
        saved.answers = { ...saved.answers, [slug]: value };
        if (saved.ratings) delete saved.ratings[slug];
        opinion.querySelectorAll('button[aria-pressed]').forEach(button => { button.ariaPressed = 'false'; });
        save();
    });
    opinion.addEventListener('malti-bank-rating', ({ detail: { slug, value } }) => {
        saved.ratings = { ...saved.ratings, [slug]: value };
        save();
    });
    document.addEventListener('malti-vocab-rendered', () => {
        document.querySelectorAll('[data-law-group] figure > strong').forEach(word => { word.lang = 'mt'; });
    });
    window.renderExampleBanksFromData({
        dataUrl: document.currentScript.dataset.examples,
        groupAttribute: 'data-example-group',
        sourcePage: 'il_ligi.html',
        reviewPrefix: 'il-ligi',
        pageToolbarSelector: '#station .toolbar-row',
        individualReviewGroups: ['station', 'report'],
        groupViews: {
            station: { presentation: 'reading' },
            report: { presentation: 'reading' },
            opinion: { presentation: 'selfAssessment', state: saved }
        }
    });
})();
