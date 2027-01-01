// Bütün sahnelerin tam listesi (Node’daki testler için). Uygulama sahneleri bölüm parçalarından (parts/*.js)
// yükler; kayıt defteri scenes/index.js’tedir.
import syn from './syn.js';
import amp from './amp.js';
import mail from './mail.js';
import dns from './dns.js';
import arp from './arp.js';
import hash from './hash.js';
import replay from './replay.js';
import cookie from './cookie.js';
import patch from './patch.js';
import zdlab from './zdlab.js';
import pwlab from './pwlab.js';
import stack from './stack.js';
import chain from './chain.js';
import { handshake, resources, header } from './concepts-101.js';
import { resolve, arpask, hashbox, recorder } from './concepts-102.js';
import { token, zwindow, frame } from './concepts-103.js';

export const SCENES = { syn, amp, mail, dns, arp, hash, replay, cookie, patch, stack, chain, zdlab, pwlab };
export const CONCEPTS = { handshake, resources, header, resolve, arpask, hashbox, recorder, token, window: zwindow, frame };
