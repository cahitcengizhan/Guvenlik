// 10.1 bölümünün parçası: konu içerikleri, sahneler, kavram animasyonları ve laboratuvarlar (V3_4 § 2.7).
import dos from '../content/topics/01-dos-ddos.js';
import syn from '../content/topics/02-syn-flood.js';
import spoof from '../content/topics/03-spoofing.js';
import synScene from '../scenes/syn.js';
import ampScene from '../scenes/amp.js';
import mailScene from '../scenes/mail.js';
import { handshake, resources, header } from '../scenes/concepts-101.js';
import synLab from '../labs/syn.js';
import ampLab from '../labs/amp.js';
import mailLab from '../labs/mail.js';

export default {
  topics: [dos, syn, spoof],
  scenes: { syn: synScene, amp: ampScene, mail: mailScene },
  concepts: { handshake, resources, header },
  labs: { syn: synLab, amp: ampLab, mail: mailLab },
};
