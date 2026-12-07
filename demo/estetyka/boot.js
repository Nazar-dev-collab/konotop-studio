document.documentElement.classList.add('js');
// Always open at the very top: no remembered scroll position, no #anchor jump.
try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}
if (location.hash) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
addEventListener('pageshow', function () { try { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); } catch (e) { window.scrollTo(0, 0); } });
// Show the photocopier intro once per visit; never leave the page waiting on it.
try { if (sessionStorage.getItem('est-seen')) document.documentElement.classList.add('seen', 'ready'); } catch (e) {}
setTimeout(function () { document.documentElement.classList.add('ready'); }, 2600);
