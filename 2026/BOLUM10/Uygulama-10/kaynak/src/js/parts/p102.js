// 10.2 bölümünün parçası: konu içerikleri, sahneler, kavram animasyonları ve laboratuvarlar (V3_4 § 2.7).
import dns from '../content/topics/04-dns.js';
import arp from '../content/topics/05-arp.js';
import parola from '../content/topics/06-password.js';
import replay from '../content/topics/07-replay.js';
import dnsScene from '../scenes/dns.js';
import arpScene from '../scenes/arp.js';
import hashScene from '../scenes/hash.js';
import replayScene from '../scenes/replay.js';
import pwlabScene from '../scenes/pwlab.js';
import { resolve, arpask, hashbox, recorder } from '../scenes/concepts-102.js';
import dnsLab from '../labs/dns.js';
import arpLab from '../labs/arp.js';
import hashLab from '../labs/hash.js';
import replayLab from '../labs/replay.js';

export default {
  topics: [dns, arp, parola, replay],
  scenes: { dns: dnsScene, arp: arpScene, hash: hashScene, replay: replayScene, pwlab: pwlabScene },
  concepts: { resolve, arpask, hashbox, recorder },
  labs: { dns: dnsLab, arp: arpLab, hash: hashLab, replay: replayLab },
};
