// Konu adımlarının görünüm üreticileri (Nedir?, Kavram, Saldırı/Önlem, Gerçek olay, Sen dene, Kart, Final anlatımı).
// Bölüm parçalarıyla birlikte yüklenir; açılış, bölüm başlığı, özet ve kapanış adımları ana parçadadır.
import concept from '../deck/step-types/concept.js';
import define from '../deck/step-types/define.js';
import sceneStep from '../deck/step-types/scene-step.js';
import incident from '../deck/step-types/incident.js';
import lab from '../deck/step-types/lab.js';
import donecard from '../deck/step-types/donecard.js';
import chain from '../deck/step-types/chain.js';

export default { define, concept, scene: sceneStep, incident, lab, donecard, chain };
