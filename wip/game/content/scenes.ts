// Cutscenes / gallery entries. All characters are fictional adults (Nyxie is 23).
// Explicit adult content. Consent is explicit in every scene: she runs the room.
// Text is stored as paragraphs joined by "\n\n" so the UI can reveal them one at a time.

export interface SceneUnlock {
  lifetime?: number;
  dares?: number;
  heat?: number;
}

export interface Scene {
  id: string;
  title: string;
  sub: string;
  stage: 1 | 2 | 3 | 4 | 5;
  unlock: SceneUnlock;
  art: number;
  body: string;
}

export const SCENES: Scene[] = [
  {
    id: 'first_stream',
    title: 'Signal Test',
    sub: 'Apartment 4B — 23:40, first night live',
    stage: 1,
    unlock: {},
    art: 1,
    body: [
      'The ring light buzzes like a trapped fly. Yumi has moved it four times and it is still not right, and the preview window still shows a girl in an oversized hoodie who looks like she is about to be sick on her own keyboard.',
      'Nine viewers. Two of them are bots. One is her alt account from 2019 with a cat avatar and no posts, and she is not going to talk about that.',
      '"Okay." She says it to the mic, not to the room, and the level meter jumps. Her hands are cold. The room smells like the adhesive from the LED strips she installed badly this afternoon — hot plastic and dust — and underneath it, faintly, the vanilla candle she lit because someone on a forum said it made a bedroom look less like a bedroom.',
      '"Hi. I\'m Nyxie. This is supposed to be a gaming channel." She lifts the empty can on her desk, finds it empty, puts it down. "It took me three hours to get the camera working and the first thing I did was check whether the ceiling fan would fit in frame. It does."',
      'Somebody types *first!!*. Somebody types *the cat ear headset is doing a lot of work*. Her ears go hot, and she hides the heat behind the hoodie sleeve, and it does not work at all because the webcam is 1080p and the blush is on her whole face.',
      '"I made a list." She holds up a sticky note. "Five things. If I do five things I\'m allowed to stop." Her thumb presses the paper until it creases. "Thing one is: talk for a minute without reading chat. I\'m doing it. I\'m nailing it."',
      'The chat laughs at her — not cruel, just quick and warm and all at once, and something in her chest unclenches two notches. She pushes her hair back with the heel of her hand. The ponytail slides off her shoulder and the light catches all of it, silver-lavender, and the room notices, and she notices the room noticing.',
      '"Okay," she says again, and this time she is smiling. "Let\'s see how long that stays cute."',
    ].join('\n\n'),
  },
  {
    id: 'hoodie_off',
    title: 'One Shoulder',
    sub: 'Apartment 4B — night eleven, 800 in the room',
    stage: 2,
    unlock: { lifetime: 600, dares: 3 },
    art: 2,
    body: [
      'Eight hundred people. Yumi has stopped hearing it as a number and started hearing it as weather — the chat moving like rain on a window, fast and continuous, occasionally a name she knows.',
      'hood on the chair, someone types. hood off the shoulder, just one, slow.',
      'She reads it twice. Then she sets the can down, and the plastic thud of it is the loudest thing in the room because the chat has gone quiet to watch her decide.',
      '"Just one," she says, and hooks a finger into the collar. The hoodie drags across her collarbone, slow, and she lets it catch at the point where the black lace strap shows through, and she holds it there long enough that people start typing. "That\'s the one. One."',
      'The fabric drops her shoulder bare. There is a small flush blotching the skin there and she knows it is visible and does not cover it. Her pulse is loud in her ears. The vinyl of the chair squeaks when she shifts.',
      '"Happy?" She says it with her chin up, and the chat says yes in forty different languages and somebody throws three hundred at her and the alert sound — a cheap synth harp — makes her jump, which makes her laugh, which breaks the whole mood and somehow makes it better.',
      'She leans to read the next dare coming in. Her hair slides forward off her back and the cool of the room hits the bare shoulder and she feels every centimeter of it, the hair rising on her arms, and she grins at the lens with her teeth together like she has just gotten away with something.',
      '"Next one\'s bigger," she says, and the room roars.',
    ].join('\n\n'),
  },
  {
    id: 'lace_and_light',
    title: 'Lace and Ring Light',
    sub: 'Apartment 4B — night nineteen, 3.4K in the room',
    stage: 3,
    unlock: { lifetime: 6000, heat: 25 },
    art: 3,
    body: [
      'The stream has not been about games for a week. Yumi does not pretend otherwise anymore; she opens with the ring light and closes with it and in between the room pays her to stay exactly where it can see her.',
      'Tonight she has not even bothered with the hoodie. Black lace, thin as a held breath, the bralette and the little tied panties, and the sheer robe hanging open because it keeps sliding off her shoulders every time she breathes and she has stopped fixing it.',
      'The sheets are cool where she kneels on them, and the scent of her own skin warmed by the light — shea from the lotion, a hint of sweat at the small of her back — sits in the room with her and she knows exactly what the microphone is doing with it.',
      'whale_kaido: count down from five and take the top off at one.',
      'She reads it out in a voice that has gone lower than it used to be. "That\'s a lot of money for a countdown." Her finger traces the lace edge where it crosses her ribs. "Five." The chat stops moving. "Four." She bites down on nothing. "Three. Two." Her thumb finds the clasp behind her back and holds it. "One."',
      'The lace goes slack and she catches it against her chest — one arm across, deliberate, no hurry. Then she drops the arm, sits up straight, shoulders back, and lets the light do what it was bought to do. She looks down the lens, not at the chat, and her tongue touches her top lip, and she does not cover anything at all.',
      'Chat detonates. The tip notifications stack so fast the synth harp turns into one continuous bright ringing, and she laughs with her head tipped back, throat bare, fingertips pressed to her own sternum to feel how hard her heart is going.',
      '"Slow down," she says, and does not move a hand to hide herself, and the room does not slow down.',
    ].join('\n\n'),
  },
  {
    id: 'oil_read_slow',
    title: 'Oil, Read Slow',
    sub: 'Apartment 4B — night twenty-six, 9K in the room',
    stage: 3,
    unlock: { lifetime: 35000, dares: 8 },
    art: 3,
    body: [
      'The bottle is warm from sitting against the radiator and she pours too much into her palm and it runs between her fingers and drops onto the sheet, one dark coin at a time.',
      '"Read the names," the dare says. "Slow."',
      'She spreads it first across her own shoulders, then her collarbones, then palms flat down her chest, and the whole surface of her goes glossy under the ring light. The air in the room changes — oil and body heat and the candle that is mostly for show, and the wet sound of her own hand when she moves it.',
      '"Whale_kaido," she says, and the name comes out of her mouth like it is a bite of something. Down her ribs. "Nightlight." The palm circles her hip. "Mod_suzu — you get two, you\'ve earned it." She drags her thumb in a slow line through the shine and it leaves a wake.',
      'Her breathing is audible on the condenser. Every viewer in the room has headphones on and they can hear how much of this is real.',
      'By the time she gets to the eighth name her thighs are apart on the sheets and her head is tipped and she is reading them off with her eyes half closed and her hand going nowhere in particular, just a slow wet circle with no destination, and the whole room is holding still.',
      '"There are forty of you in the list," she says, hoarse. "I\'m not getting through forty."',
      'Somebody tips enough to make the harp squeal. She looks at the counter. Looks at the lens. Puts her oily hand flat on the bedsheet and says, "Fine. Forty it is."',
    ].join('\n\n'),
  },
  {
    id: 'the_drawer',
    title: 'The Drawer',
    sub: 'Apartment 4B — night thirty-three, 14K in the room',
    stage: 4,
    unlock: { lifetime: 120000, heat: 45 },
    art: 4,
    body: [
      'The drawer under the desk is two feet from the camera and everyone in the room has been looking at it for a month.',
      'She pulls it open without announcing it. Inside: a tangle of charging cables, a spare headset, three lip balms, and the little matte-black egg sitting in a soft cloth like a bad secret.',
      'She picks it up with two fingers and holds it to the lens. "This thing or nothing, tonight. I\'m putting that in writing so nobody can say I lied."',
      'The tip counter moves before she finishes the sentence.',
      '"Nobody tell my mother," she says, and settles back against the pillows with her knees apart and the sheet pooled at her hips.',
      'The first setting makes her mouth open and nothing come out. The second makes her laugh — one short, startled, shaking laugh — and then stop laughing. The room is a wall of text moving too fast to read and she is not reading it. She has one hand flat on the sheet and the other one working, and her jaw is tight and her eyes are closed and the beauty mark under the left one is the only still thing in the frame.',
      'Two minutes. Two minutes and eleven seconds and not one cut away, and the sound the condenser picks up is everything: the hum, the sheets, her breath coming out in three uneven pieces, the small wet click that makes the entire chat stop typing at once.',
      'She holds it until her thighs start to shake, then lets go with a noise that comes from low in her chest and slumps back, arm over her eyes, chest heaving in the light.',
      'Behind her hand she is grinning like a lunatic. She says, "Don\'t anyone say a word," and the chat says nothing for six whole seconds, which for that room is a standing ovation.',
    ].join('\n\n'),
  },
  {
    id: 'no_cut',
    title: 'Two Hundred a Minute',
    sub: 'Apartment 4B — night forty-one, 31K in the room',
    stage: 4,
    unlock: { lifetime: 400000, dares: 18 },
    art: 4,
    body: [
      'Fifty thousand on the counter and she has not finished the sentence she was on when it landed.',
      '"You have to understand," she says, hands still, "I\'m not shy anymore. I don\'t get to say that was the money. That was always going to happen tonight."',
      'The room is quiet the way rooms get quiet when everyone has stopped breathing on purpose.',
      'She props the phone on the pillow, tilts it, and gets the framing right first — she is professional about it now, that is the thing that undoes people, the two full minutes she spends on framing before anything happens. Hair out of her face. Cat ears still on. Knees drawn up, then not.',
      '"No toy," she says, reading back the dare with one eyebrow up. "Just me. Fine. Cheaper for you."',
      'Her own fingers are warmer than the room and she takes her time the way a person takes their time when eight thousand people are counting. Thumb slow over the swollen nerves. Two fingers curled inside and the wet sound of it arriving in the mic like weather. She watches herself in the preview window and does not look away, which is the thing that makes her blush hardest of all — not being seen, being seen seeing herself.',
      '"Say the name," she says, husky, and the chat says it, and then she says the name herself, twice, low and clear, and the counter goes up again.',
      'She goes still when she gets close. Holds there. Withdraws her hand in a slow wet slide to make it worse, and laughs at the collective noise of nine thousand people being denied.',
      '"I said I\'d finish," she says, hand back where it was. "I didn\'t say when."',
    ].join('\n\n'),
  },
  {
    id: 'edge',
    title: 'Edge Discipline',
    sub: 'Apartment 4B — night fifty-two, 60K in the room',
    stage: 5,
    unlock: { lifetime: 1200000, heat: 65 },
    art: 5,
    body: [
      'Three thousand says she will not finish. She has taken the bet twice, and lost the second time badly, and tonight she has decided it is a matter of professional pride.',
      'The oil now lives on the nightstand. The sheet is a wreck. Behind her on the wall, in her own handwriting on a cheap light-up board, the words she put there last week: GOOD GIRLS BADDER TONIGHT.',
      'She starts slow. It is not the show — the show is the control. Shoulders back, chin up, one hand flat on the mattress to brace, the other one moving in long patient strokes while she reads the dare out loud like a news anchor and then goes quiet in the middle of it.',
      'Four minutes. She is soaked enough that it is audible. Her jaw is tight, the muscle jumping, and she keeps stopping right at the edge, one breath short, hand hovering, and every stop costs the room more money.',
      '"You\'re all horrible," she says, trembling, thumb pressing white into her own thigh. "Keep paying."',
      'At some point she stops performing. That is the moment the chat screenshots, the moment clips of it go out of context everywhere by tomorrow: Nyxie with her head thrown back, cat ears crooked, not saying anything at all, taking it down to a slow rhythm and simply sitting there in it, ruined and warm and completely unashamed, with the ring light making a halo out of her mess of hair.',
      'She does not finish. She takes her hand away, drags in air, and grins at the camera with her pupils blown wide.',
      '"Clocked at four minutes forty," she says. "Pay. And someone tell whale_kaido I\'m coming for his crown."',
    ].join('\n\n'),
  },
  {
    id: 'afterglow',
    title: 'Cam Still On',
    sub: 'Apartment 4B — night sixty, 88K in the room',
    stage: 5,
    unlock: { lifetime: 3000000, dares: 30 },
    art: 5,
    body: [
      'The stream should have ended forty minutes ago. The tip goal cleared, the master list got read, the cats were shown, and the little "ENDING SOON" banner has been lying on the screen since half past two.',
      'Yumi is on her back in the pillows with the satin robe hanging open and her hair completely destroyed, and she has not ended the stream because she does not want to, and everyone can see that she does not want to.',
      '"Right," she says to the ceiling. "What are we doing."',
      'The chat is slow now — not the rain, the tide. Adult people, three in the morning, typing the way you type to someone you have been watching for months. Somebody asks if she is okay. She is. She says so. Somebody asks for nothing at all and sends a tip anyway with the words *thank you, goodnight*, and she reads it out and gets, briefly, embarrassingly quiet.',
      'Then she pushes herself up on one elbow, drags a hand through her hair, and looks directly into the lens with her eyes half-lidded and her mouth curving.',
      '"Again," she says.',
      'The counter moves before she finishes the word. She does not even look at it. She is already reaching for the little black egg on the nightstand, and the sheet is already sliding off her waist, and the last thing the room gets before she stops pretending to be cool about any of this is a laugh — bright, filthy, entirely her own.',
      'The ring light hums. The candle is wax to the glass. She turns the dial and does not look away.',
    ].join('\n\n'),
  },
];

export const SCENE_BY_ID: Record<string, Scene> = Object.fromEntries(SCENES.map((s) => [s.id, s]));
