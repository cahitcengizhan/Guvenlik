// 10.3 bölümünün parçası: konu içerikleri, sahneler, kavram animasyonları ve laboratuvarlar (V3_4 § 2.7).
import hijack from '../content/topics/08-hijacking.js';
import zeroday from '../content/topics/09-zero-day.js';
import bellek from '../content/topics/10-memory.js';
import cookieScene from '../scenes/cookie.js';
import patchScene from '../scenes/patch.js';
import stackScene from '../scenes/stack.js';
import zdlabScene from '../scenes/zdlab.js';
import { token, zwindow, frame } from '../scenes/concepts-103.js';
import cookieLab from '../labs/cookie.js';
import patchLab from '../labs/patch.js';
import stackLab from '../labs/stack.js';

export default {
  topics: [hijack, zeroday, bellek],
  scenes: { cookie: cookieScene, patch: patchScene, stack: stackScene, zdlab: zdlabScene },
  concepts: { token, window: zwindow, frame },
  labs: { cookie: cookieLab, patch: patchLab, stack: stackLab },
};
