// Single place for persistence. Replace with real API calls in a future phase.
export const KEYS={profile:'pt.profile',theme:'pt.theme',signedIn:'pt.signedIn',syllabus:'pt.syllabus',chat:'pt.chat',library:'pt.library',results:'pt.results',revision:'pt.revision'};
export const clearAll=()=>Object.values(KEYS).forEach(k=>{localStorage.removeItem(k);localStorage.removeItem(`${k}.corrupt`)});
