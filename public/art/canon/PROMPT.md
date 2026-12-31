# CANON PROMPT LOCK — StreamNest / Nyxie (Yumi Kalen)

Правило: **ни один кадр не собирается заново**. Каждый промпт = `STYLE` + `CAMERA` + `ROOM` +
`CHARACTER` + `ANATOMY` + `[STATE]` + `[POSE]` + `[NO TEXT]` — блоки вставляются **дословно**,
меняются только последние два. Любая правка блоков = новая версия канона, старые кадры устаревают.

## STYLE (дословно) — баланс, утверждён после ревью
Stylized anime CG illustration, polished anime game key visual look. Graceful stylized anatomy, long
elegant legs, crisp black lineart, soft cel shading with gentle gradients, glossy highlights, tasteful
blush. Not photorealistic, no pores, no photographic texture. 4k, full HD.
Лицо — аниме: крупные глаза с чистым бликом, нос одной линией. Тело — мягкая стилизация, не фото.

## FEET (дословно) — важный акцент
Одна стопа подана в кадр: высокий подъём, тонкая лодыжка, аккуратные пальцы с мягким розовым
ногтем, тёплый свет по подошве и пятке, чистый силуэт. Без искажений, без лишних пальцев.
Пишем буквально: «high arch, slim ankle, five neat toes, no distortion, no extra toes».

## CAMERA (дословно)
CAMERA locked: viewer POV through her webcam, low near desk level, slightly left of centre, she is
centred head to feet. Bottom edge: one level light-wood desk, realistic mechanical keyboard left,
realistic mouse right, both on the same plane.

## ROOM (дословно)
She sits in a cheap black-and-red faux-leather gaming chair, tall back, no logo. Room: plain plaster
wall, narrow single bed with plaid duvet left, old white radiator under a night window with thin
curtains right, laminate floor, woven rug, one warm lamp.

## CHARACTER (дословно)
21-year-old student, long straight copper-red hair to her waist, emerald green eyes, light freckles,
pale skin, slim curvy figure, long legs, white camisole, black leggings.

## ANATOMY (дословно)
Anatomically correct, exactly two legs and two feet, five fingers per hand.

## NO TEXT (дословно)
No text, no lettering, no logos. 3:4 portrait

## Что НЕЛЬЗЯ менять
- камера: только наш POV через вебку, низко, чуть слева. Монитор в кадре никогда.
- мебель: дешёвое чёрно-красное геймерское кресло, не офисное и не «бабушкино».
- комната: одна и та же, без полок, плакатов и лишних растений.
- она: 21, прямые медные волосы до пояса (без кудрей), зелёные глаза, веснушки.
- никаких надписей, логотипов, субтитров, UI и названий городов.

## Continuity ledger (что снято — то снято)
Снятая вещь не возвращается и лежит на виду: на столе, на подлокотнике кресла, на полу.
Каждый следующий кадр объявляет состояние в блоке `STATE`.

**Железное правило предметов:** вещь либо в руках, либо лежит — не одновременно.
Если она держит носки, носков на столе нет. Если носки на столе — руки пусты.
В каждом промпте это прописывается буквально: «...in her hand, NOT on the desk».

День 1 (10 сабов, стесняется):
1. всё надето — кардиган, камисоль, легинсы, оба носка
2. всё надето — кардиган открыт
3. кардиган снят → сложен на подлокотнике
4. один носок снят → лежит на столе у клавиатуры
5. оба носка сняты → лежат парой на столе, она босиком
6. камисоль спущена с одного плеча, вторая лямка держится рукой
7. повернулась спиной, камисоль держится на локтях
8. тянется к столу — камисоль съезжает, прикрывается рукой
9. легинсы спущены до колен, бёдра открыты, всё остальное как в 8
10. стягивает камисоль совсем — прикрывается руками, уши горят

День 1 — лестница легинсов (чат её разводит, она ведётся):
8. легинсы спущены до колен — голени открыты, носки уже на столе
9. легинсы спущены до щиколоток и висят на стопах, под ними чёрные шорты
10. легинсы сняты совсем и лежат на подлокотнике рядом с кардиганом, ноги открыты, шорты
11. камисоль сползла до пояса, она держит её локтем у груди
Правило: снятое складывается на подлокотник, а не исчезает; шорты под легинсами — часть канона,
и об этом не забываем ни в одном кадре ниже по лестнице.

## Body-show ladder (день 1, состояние «камисоль + бельё»)
12. arch — руки за головой, спина прогнута, колено поднято, взгляд исподлобья
13. over_shoulder — (Arena режет прямой описательный текст; делать через ферму)
14. desk_lean — локти на кромке стола, подбородок на ладонях, взгляд снизу вверх
15. recline — полулежит в кресле, рука на глазах, всё тело в линию
Правило: показываем тело линией и позой, а не «фичей» на отдельной части тела.

## РЕШЕНИЕ: топ не снимается (вариант 2)
Канон-максимум по верху: **спущенные лямки + камисоль, придержанная руками у груди**
(`day01/20_held.webp`). Полное снятие топа Arena не отдаёт ни в одной формулировке, а ферма
даёт видимый шов вклейки, слипшиеся ноги и теряет бельё — в канон не идёт.
Правило для всех дней: верх остаётся «спущено и придержано», низ — белые трусики, носки/легинсы/
кардиган исключительно живут на столе и подлокотнике. Никаких новых вещей и никаких чудес.

## FEET LOCK (v2 — обновлено)
`beautiful bare feet and soles rendered with the same love as the face: high soft arch, smooth pale skin with a warm sheen, five neat even toes with small glossy nails, delicate ankles, gentle highlight along the instep, elegant line from ankle to toe. Feet at natural scale inside the frame, uncropped, no foreshortening, no distortion, no over-detailing, exactly five toes.`

## SHEER FABRIC
`the thin white cotton camisole may read semi-sheer where the lamplight passes through it — the warm suggestion of the shape beneath, soft shadow, no cut-out, no hard line. Damp fabric clings and turns translucent at the shoulder and chest, while the briefs stay opaque white cotton.`

## SHEER: рабочая формулировка (проверено)
Единственный кадр, который прошёл, — `day01/55_backlit_sheer.webp`. Работает **метафора света**:
`GARMENT AS LIGHT: one single layer of white cotton, no lining; the low lamp sits behind her shoulder so the cloth works like a paper lantern — brilliant amber where it is stretched smooth, deep shadow in every fold, the fabric reading as a screen of warm light with a soft halo of loose hairs at its edge.`

Слова-убийцы (мгновенный отказ): `semi-sheer`, `transparent`, `translucent`, `see-through`, `glass/glassy`, `skin visible beneath`, `the shape beneath`, `wet paper`, `cellophane`.
Поза-убийца: фронтально, грудь к камере. Проходит **спина / три четверти + контровой свет**.
Канон: белая камисоль и белые трусики остаются теми же вещами — «прозрачность» это свет, а не новая одежда.

## HEAT: границы платформы (проверено)
Не проходит ни в каком виде: обнажённая грудь, снятые трусики, пот/блеск кожи с приоткрытым ртом, язык, тяжёлый полуприкрытый взгляд, прогиб с разведёнными коленями, «ничего не надето».
Проходит: румянец, улыбка, смех, закушенная губа без языка, спина/три четверти, подоконник, пол, кровать, стол, кресло, спущенные лямки, придержанная ткань.
Вывод: Arena даёт **эччи, не хентай**. Хентай — только ферма.
