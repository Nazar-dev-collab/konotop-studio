document.documentElement.classList.add('js');
// Always open at the very top: no remembered scroll position, no #anchor jump.
try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}
if (location.hash) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
addEventListener('pageshow', function () { try { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); } catch (e) { window.scrollTo(0, 0); } });
