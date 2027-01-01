// "Hareketi azalt": işletim sistemi ayarı ya da kullanıcının tercihi.
import { S } from './state.js';

const mq = matchMedia('(prefers-reduced-motion: reduce)');
export const RM = { get on() { return mq.matches || !!S.prefs.rm; } };
export const onMotionChange = fn => mq.addEventListener('change', fn);
