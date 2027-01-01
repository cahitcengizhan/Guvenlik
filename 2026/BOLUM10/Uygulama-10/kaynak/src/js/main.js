// Açılış: durumu yükle, ayarları uygula, sözlük ve desteyi başlat, kaldığı adıma git.
// Kod bölme (V3_4 § 2.7): ilk adım bir konunun adımıysa önce o bölümün parçası beklenir (bu sürede index.html'deki açılış
// iskeleti görünür). Tek dosya yedeğinde bölme yoktur; bütün parçalar baştan kaydedilir.
import { load } from './core/state.js';
import { initSettings } from './ui/settings.js';
import { initGlossary } from './ui/glossary-pop.js';
import { initChrome } from './deck/chrome.js';
import { initOverview } from './deck/overview.js';
import { initNotes } from './deck/notes.js';
import { initKeys } from './deck/keys.js';
import { start, firstIndex } from './deck/deck.js';
import { STEPS } from './deck/steps.js';
import { loadFor, loadAll } from './deck/parts.js';

load();
document.documentElement.lang = 'tr';
initSettings();
initGlossary();
initChrome();
initOverview();
initNotes();
initKeys();
const split = typeof __SPLIT__ === 'undefined' || __SPLIT__;
(split ? loadFor(STEPS[firstIndex()]) : loadAll()).catch(e => console.error(e)).then(start);
