// Chat flavor. tier gates roughly follow stage; every viewer is an adult.

export interface ChatUser {
  name: string;
  color: string;
  minStage: number;
}

export const CHAT_USERS: ChatUser[] = [
  { name: 'whale_kaido', color: '#ffd166', minStage: 1 },
  { name: 'nightlight', color: '#7dd3fc', minStage: 1 },
  { name: 'mod_suzu', color: '#86efac', minStage: 1 },
  { name: 'quietstorm', color: '#c4b5fd', minStage: 1 },
  { name: 'crunchyroll_andy', color: '#fca5a5', minStage: 1 },
  { name: 'eepy_owl', color: '#93c5fd', minStage: 1 },
  { name: 'sunkcost', color: '#fda4af', minStage: 1 },
  { name: 'gymrat_lou', color: '#fdba74', minStage: 1 },
  { name: 'catfeeder', color: '#a7f3d0', minStage: 1 },
  { name: 'warmup_kid', color: '#f0abfc', minStage: 1 },
  { name: 'lurker_prime', color: '#94a3b8', minStage: 2 },
  { name: 'nvguy', color: '#67e8f9', minStage: 2 },
  { name: 'hotel_kevin', color: '#fcd34d', minStage: 2 },
  { name: 'crop_top_cult', color: '#f9a8d4', minStage: 3 },
  { name: 'ash_in_the_jar', color: '#b0b7c3', minStage: 3 },
  { name: 'oiled_up_otter', color: '#5eead4', minStage: 3 },
  { name: 'vip_room_2', color: '#fde68a', minStage: 4 },
  { name: 'watching_quietly', color: '#cbd5e1', minStage: 4 },
];

export interface ChatLine {
  stage: 1 | 2 | 3 | 4 | 5;
  text: string;
  user?: string;
}

export const CHAT_LINES: ChatLine[] = [
  // stage 1
  { stage: 1, text: 'first!! the mic sounds good', user: 'nightlight' },
  { stage: 1, text: 'the cat ear headset is doing a lot of work and i respect it', user: 'catfeeder' },
  { stage: 1, text: 'mod here. be normal or be gone', user: 'mod_suzu' },
  { stage: 1, text: 'she looks nervous. it is kind of the best part', user: 'quietstorm' },
  { stage: 1, text: 'twelve of us and a dream', user: 'sunkcost' },
  { stage: 1, text: 'what is the light setup, asking for my own sad desk', user: 'nvguy' },
  { stage: 1, text: 'the pause before she talks. every time', user: 'watching_quietly' },
  { stage: 1, text: 'i have been here 40 minutes and i am not leaving', user: 'eepy_owl' },
  { stage: 1, text: 'clip it. clip it now', user: 'crunchyroll_andy' },
  { stage: 1, text: 'she said "oh god" and then nothing for six seconds', user: 'hotel_kevin' },
  { stage: 1, text: 'wholesome room. love you all. anyway', user: 'gymrat_lou' },
  { stage: 1, text: 'the blush is real. it is not a filter', user: 'lurker_prime' },
  // stage 2
  { stage: 2, text: 'the shoulder thing. the shoulder thing.', user: 'crop_top_cult' },
  { stage: 2, text: 'she knows exactly what she is doing now', user: 'whale_kaido' },
  { stage: 2, text: 'i would like to state for the record that i called it', user: 'sunkcost' },
  { stage: 2, text: 'the way she looks at the counter before she says yes', user: 'quietstorm' },
  { stage: 2, text: 'mods, is this legal in my country', user: 'hotel_kevin' },
  { stage: 2, text: 'she is selling the pause. that is the trick. the pause', user: 'oiled_up_otter' },
  { stage: 2, text: 'camera 2 is better and i will die on that hill', user: 'nvguy' },
  { stage: 2, text: 'i am supposed to be asleep', user: 'eepy_owl' },
  { stage: 2, text: 'the hair is down. we are FED', user: 'catfeeder' },
  { stage: 2, text: 'she laughed at her own joke and it worked', user: 'warmup_kid' },
  // stage 3
  { stage: 3, text: 'and the counter goes up and up and up', user: 'whale_kaido' },
  { stage: 3, text: 'room is at 4k. i remember when it was 12', user: 'lurker_prime' },
  { stage: 3, text: 'no hands over anything. she is not even hiding', user: 'crop_top_cult' },
  { stage: 3, text: 'the way it smells in that room. i can tell', user: 'oiled_up_otter' },
  { stage: 3, text: 'she has not blinked in nine seconds', user: 'watching_quietly' },
  { stage: 3, text: 'sound check. the mic is picking up her breathing', user: 'nvguy' },
  { stage: 3, text: 'this is the part where i lose my job tomorrow', user: 'gymrat_lou' },
  { stage: 3, text: 'she reads the names out and i forget my own', user: 'quietstorm' },
  { stage: 3, text: 'dare her to stand up. do it. do it', user: 'crunchyroll_andy' },
  { stage: 3, text: 'tip came through before she finished the sentence', user: 'ash_in_the_jar' },
  { stage: 3, text: 'mod note: keep requests to things she already offered', user: 'mod_suzu' },
  // stage 4
  { stage: 4, text: 'the egg is on the table. this is not a drill', user: 'whale_kaido' },
  { stage: 4, text: 'she sat back. she sat back. oh my god', user: 'vip_room_2' },
  { stage: 4, text: 'nobody type. just listen.', user: 'watching_quietly' },
  { stage: 4, text: 'two minutes and eleven seconds and not one cut', user: 'nightlight' },
  { stage: 4, text: 'she said my name. twice. i am done for the year', user: 'quietstorm' },
  { stage: 4, text: 'the wet sound on the condenser. engineering note', user: 'nvguy' },
  { stage: 4, text: 'i have never seen anyone that red', user: 'catfeeder' },
  { stage: 4, text: 'she is running the room now. watch her face', user: 'mod_suzu' },
  { stage: 4, text: 'tip sent. tip sent. tip sent.', user: 'crop_top_cult' },
  { stage: 4, text: 'she is not even pretending to be shy anymore', user: 'lurker_prime' },
  { stage: 4, text: 'the whole chat is shaking', user: 'hotel_kevin' },
  // stage 5
  { stage: 5, text: 'GOOD GIRLS BADDER TONIGHT — it is on the wall, she put it there herself', user: 'ash_in_the_jar' },
  { stage: 5, text: 'cam still on. cam still on. cam still on.', user: 'watching_quietly' },
  { stage: 5, text: 'she told chat what the goal was and then hit it in nine minutes', user: 'whale_kaido' },
  { stage: 5, text: 'the way she wipes her hand on the sheet and then waves', user: 'quietstorm' },
  { stage: 5, text: 'no one is asking for anything. she is just doing it', user: 'oiled_up_otter' },
  { stage: 5, text: 'best room on this platform and it is not close', user: 'vip_room_2' },
  { stage: 5, text: 'she said "again?" and the counter moved before she finished', user: 'sunkcost' },
  { stage: 5, text: 'marked safe from ever being normal about this stream', user: 'gymrat_lou' },
];

export const DONATION_FLARE = [
  'dropped a bag. no request attached. just respect.',
  'sent a tip with the message "keep the ring light on"',
  'sent a tip with the message "you did not have to go that hard"',
  'sent a tip and left the room immediately',
  'sent a tip with the message "for the cats"',
  'sent a tip with the message "billboard money"',
  'sent a tip with the message "edge discipline"',
  'sent a tip with the message "thank you, goodnight"',
];
