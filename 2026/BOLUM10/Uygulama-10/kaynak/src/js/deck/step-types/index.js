// Adım türü → görünüm üreticisi. Konu adımlarının türleri (define, concept, scene, incident, lab, donecard, chain) bölüm
// parçasıyla gelir (parts/types.js) ve deck/parts.js tarafından buraya eklenir (V3_4 § 2.7).
import intro from './intro.js';
import section from './section.js';
import recap from './recap.js';
import matrix from './matrix.js';
import activity from './activity.js';
import quizlink from './quizlink.js';
import summary from './summary.js';

export const TYPES = { intro, section, recap, matrix, activity, quizlink, summary };
