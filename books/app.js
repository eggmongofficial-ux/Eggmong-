/* EGGMONG Book Shop (/books/) — category filter, URL hash views and the
   detail dialog. Static HTML cards carry all product information; this
   script only shows/hides cards and builds the detail panel.
   No storage, no network calls, no third-party code. */
(function () {
  'use strict';

  var BOOK_DATA = {"t01": {"id": "t01", "cat": "english", "title": "EGGMONG ABC Sing & Learn", "kicker": "English · Theme 01", "ages": "Ages 3–7", "pages": "80 pages", "desc": "The whole alphabet in one 80-page workbook — every letter in uppercase and lowercase, with song references on selected activities.", "chips": ["80 pages", "Ages 3–7", "Includes 10 MP3 songs"], "learn": ["52 letter pages — Aa to Zz, stroke order, tracing rows and a picture word for each letter", "10 original MP3 songs — hello, alphabet, letter chants, sound song, find-the-letter game, goodbye", "28 flashcards + 8 talk cards — cut-and-play sets and the first “Hello! What’s your name?” conversations", "Progress chart & certificate — sticker-style rewards for the wall, and a certificate for the last day"], "inside": [{"src": "../img/page-a.jpg", "alt": "Letter A tracing page"}, {"src": "../img/page-chart.jpg", "alt": "Alphabet progress chart page"}, {"src": "../img/page-contents.jpg", "alt": "Contents page"}, {"src": "../img/page-cover.jpg", "alt": "Title page"}], "notes": [], "stores": [{"store": "Etsy", "amount": "$7.99", "sub": "Printable PDF + 10 MP3 songs", "url": "https://www.etsy.com/listing/4642004546/eggmong-abc-sing-learn-80-page-alphabet"}, {"store": "Amazon", "amount": "$12.99", "sub": "80-page paperback, in stock", "url": "https://www.amazon.com/dp/B0HWNDBHZT"}], "priceKind": "live", "status": null, "statusLabel": null, "statusNote": null, "cover": {"type": "img", "src": "../img/cover.jpg", "fit": "contain", "cls": "cc-english"}}, "t02": {"id": "t02", "cat": "english", "title": "ABC Phonics", "kicker": "English · Theme 02", "ages": "Ages 4–7", "pages": "58 pages", "desc": "Letter sounds, word families & first words", "chips": ["58 pages", "Ages 4–7", "Black & white print interior"], "learn": ["One sound at a time — all 26 letter sounds, with the mouth shape that makes each one", "19 word families blended in order: c + a + t = cat, then read it, trace it, write it", "Six units, each ending with a read-and-match review, plus a certificate"], "inside": [{"src": "../img/books/inside-book2-1.jpg", "alt": "ABC Phonics — inside page 1"}, {"src": "../img/books/inside-book2-2.jpg", "alt": "ABC Phonics — inside page 2"}], "notes": [], "stores": [{"store": "Etsy", "amount": "$2.99", "sub": "Printable PDF · 58 pages", "url": "https://www.etsy.com/listing/4643397233/eggmong-abc-phonics-workbook-58-page"}], "priceKind": "live", "status": null, "statusLabel": null, "statusNote": null, "cover": {"type": "img", "src": "../img/books/cover-book2.jpg", "cls": "cc-english"}}, "t03": {"id": "t03", "cat": "english", "title": "Numbers & Counting", "kicker": "English · Theme 03", "ages": "Ages 3–7", "pages": "80 pages", "desc": "My First Numbers · 0 to 100, counting & first math", "chips": ["80 pages", "Ages 3–7"], "learn": ["0 to 10 one number at a time, then 11–20, then the tens up to one hundred", "Ten frames first, number second — with an answer key for every page", "Compare and first math, counting games, bingo and a certificate"], "inside": [{"src": "../img/books/inside-book3-1.jpg", "alt": "Numbers & Counting — inside page 1"}, {"src": "../img/books/inside-book3-2.jpg", "alt": "Numbers & Counting — inside page 2"}], "notes": [], "stores": [{"store": "Etsy", "amount": "$3.99", "sub": "Printable PDF · 80 pages", "url": "https://www.etsy.com/listing/4643398277/eggmong-numbers-counting-workbook-80"}], "priceKind": "live", "status": null, "statusLabel": null, "statusNote": null, "cover": {"type": "img", "src": "../img/books/cover-book3.jpg", "cls": "cc-english"}}, "t04": {"id": "t04", "cat": "english", "title": "Colors & Shapes", "kicker": "English · Theme 04", "ages": "Ages 3–7", "pages": "80 pages", "desc": "My First Colors & Shapes · mixing, sorting & patterns", "chips": ["80 pages", "Ages 3–7"], "learn": ["Six first colors, then mixing — red + yellow = orange, guessed before it is colored", "Circle, square, triangle, rectangle, star, heart, oval and hexagon: trace, sort, pattern", "Every page marked COLOR or B&W PRINT, so you print only the pages that need ink"], "inside": [{"src": "../img/books/inside-book4-1.jpg", "alt": "Colors & Shapes — inside page 1"}, {"src": "../img/books/inside-book4-2.jpg", "alt": "Colors & Shapes — inside page 2"}], "notes": [], "stores": [{"store": "Etsy", "amount": "$4.99", "sub": "Printable PDF · 80 pages", "url": "https://www.etsy.com/listing/4643390172/eggmong-colors-shapes-workbook-80-page"}], "priceKind": "live", "status": null, "statusLabel": null, "statusNote": null, "cover": {"type": "img", "src": "../img/books/cover-book4.jpg", "cls": "cc-english"}}, "t05": {"id": "t05", "cat": "english", "title": "Family & Friends", "kicker": "English · Theme 05", "ages": "Ages 3–7", "pages": "80 pages", "desc": "My First Family & Friends · family words, friends & kind words", "chips": ["80 pages", "Ages 3–7", "Black & white print interior"], "learn": ["Family words one at a time — mom, dad, baby, me, then grandma, grandpa, brother and sister — with say-it, trace-it pages", "Friends and playing — sharing, please and thank you, taking turns — plus rooms at home, morning and bedtime routines, and kind words", "80 pages in nine parts: a family tree, 10 songs to sing along (A1–A10), character games and bingo, an answer key and a certificate"], "inside": [{"src": "../img/books/inside-book5-1.jpg", "alt": "Family & Friends — inside page 1"}, {"src": "../img/books/inside-book5-2.jpg", "alt": "Family & Friends — inside page 2"}], "notes": [], "stores": [{"store": "Etsy", "amount": "$4.99", "sub": "Printable PDF · 80 pages", "url": "https://www.etsy.com/listing/4643391022/eggmong-family-friends-workbook-80-page"}], "priceKind": "live", "status": null, "statusLabel": null, "statusNote": null, "cover": {"type": "img", "src": "../img/books/cover-book5.jpg", "cls": "cc-english"}}, "t06": {"id": "t06", "cat": "english", "title": "Animals", "kicker": "English · Theme 06", "ages": "Ages 3–7", "pages": "80 pages", "desc": "My First Animals · pets, farm, wild animals & sounds", "chips": ["80 pages", "Ages 3–7", "Black & white print interior"], "learn": ["Pets and backyard animals — dog, cat, bird, rabbit, fish — then farm animals and their sounds: cow, pig, duck, horse, sheep", "Wild animals — lion, elephant, giraffe, monkey, bear — plus big and small, sea and sky, animal homes and action words", "80 pages in nine parts: 10 animal songs to sing along (A1–A10), character missions and games, an answer key and a certificate"], "inside": [{"src": "../img/books/inside-book6-1.jpg", "alt": "Animals — inside page 1"}, {"src": "../img/books/inside-book6-2.jpg", "alt": "Animals — inside page 2"}], "notes": [], "stores": [{"store": "Etsy", "amount": "$4.99", "sub": "Printable PDF · 80 pages", "url": "https://www.etsy.com/listing/4643401323/eggmong-animals-workbook-80-page"}], "priceKind": "live", "status": null, "statusLabel": null, "statusNote": null, "cover": {"type": "img", "src": "../img/books/cover-book6.jpg", "cls": "cc-english"}}, "t07": {"id": "t07", "cat": "english", "title": "Transportation & Travel", "kicker": "English · Theme 07", "ages": "Ages 3–7", "pages": "80 pages", "desc": "My First Transportation · on the road, on the tracks, in the air & on the water", "chips": ["80 pages", "Ages 3–7", "Black & white print interior"], "learn": ["On the road, on the tracks, in the air and on the water — car, bus, truck, taxi and bicycle, then train, plane, helicopter, boat and ferry", "Land, air or water — sort, cut and paste, vehicle sounds and word tracing, with a sentence for every vehicle", "80 pages in nine parts: 10 vehicle songs to sing along (A1–A10), a road hunt, sky count and trail game, an answer key and a certificate"], "inside": [{"src": "../img/books/inside-book7-1.jpg", "alt": "Transportation & Travel — inside page 1"}, {"src": "../img/books/inside-book7-2.jpg", "alt": "Transportation & Travel — inside page 2"}], "notes": [], "stores": [{"store": "Etsy", "amount": "$4.99", "sub": "Printable PDF · 80 pages", "url": "https://www.etsy.com/listing/4643401893/eggmong-transportation-travel-workbook"}], "priceKind": "live", "status": null, "statusLabel": null, "statusNote": null, "cover": {"type": "img", "src": "../img/books/cover-book7.jpg", "cls": "cc-english"}}, "t08": {"id": "t08", "cat": "english", "title": "Body & Movement", "kicker": "English · Theme 08", "ages": "Ages 3–7", "pages": "80 pages", "desc": "My First Body & Movement · body parts, action words & moving", "chips": ["80 pages", "Ages 3–7", "Black & white print interior"], "learn": ["My head and face, my arms and hands, my legs and feet — head, eyes, ears, nose, mouth, shoulders, fingers, knees and toes", "Move your body and action words — clap, wave, stomp, jump and run, then walk, bend, turn and touch, with tracing on every page", "80 pages in nine parts: 10 body songs to sing along (A1–A10), a body hunt, touch game and board game, an answer key and a certificate"], "inside": [{"src": "../img/books/inside-book8-1.jpg", "alt": "Body & Movement — inside page 1"}, {"src": "../img/books/inside-book8-2.jpg", "alt": "Body & Movement — inside page 2"}], "notes": [], "stores": [{"store": "Etsy", "amount": "$4.99", "sub": "Printable PDF · 80 pages", "url": "https://www.etsy.com/listing/4643393408/eggmong-body-movement-workbook-80-page"}], "priceKind": "live", "status": null, "statusLabel": null, "statusNote": null, "cover": {"type": "img", "src": "../img/books/cover-book8.jpg", "cls": "cc-english"}}, "t09": {"id": "t09", "cat": "english", "title": "Feelings & Emotions", "kicker": "English · Theme 09", "ages": "Ages 3–7", "pages": "80 pages", "desc": "My First Feelings & Emotions · feeling words, kind words & calming down", "chips": ["80 pages", "Ages 3–7", "Black & white print interior"], "learn": ["Fifteen feeling words to say, trace and find — happy, sad, angry, scared, calm, tired, excited, shy, sorry and more — one word at a time", "Happy or Sad?, Calm or Excited?, Kind or Not Kind? — matching, counting, drawing and cut-and-paste pages, plus calm-down tools like STOP, BREATHE and Ask for a Hug", "80 pages in nine parts: 10 feeling songs to sing along (A1–A10), character games and bingo, an answer key and a certificate"], "inside": [{"src": "../img/books/inside-book9-1.jpg", "alt": "Feelings & Emotions — inside page 1"}, {"src": "../img/books/inside-book9-2.jpg", "alt": "Feelings & Emotions — inside page 2"}], "notes": [], "stores": [], "priceKind": null, "status": "lock", "statusLabel": "Locked · Safety review", "statusNote": "Held for a safety review — no buy link is active yet.", "cover": {"type": "img", "src": "../img/books/cover-book9.jpg", "cls": "cc-english"}}, "t10": {"id": "t10", "cat": "english", "title": "Food & Daily Life", "kicker": "English · Theme 10", "ages": "Ages 3–7", "pages": "80 pages", "desc": "My First Food & Daily Life · food words, meals & routines", "chips": ["80 pages", "Ages 3–7", "Black & white print interior"], "learn": ["Seventeen food and table words to say, trace and find — apple, banana, bread, milk, rice, egg, water, soup and more — one word at a time", "Meals and routines — breakfast, lunch and dinner — healthy food choices, counting, drawing and cut-and-paste pages", "80 pages in nine parts: 10 food songs to sing along (A1–A10), character games and bingo, an answer key and a certificate"], "inside": [{"src": "../img/books/inside-book10-1.jpg", "alt": "Food & Daily Life — inside page 1"}, {"src": "../img/books/inside-book10-2.jpg", "alt": "Food & Daily Life — inside page 2"}], "notes": ["The price is shown on the Etsy listing. Any sales tax or VAT is calculated at checkout on Etsy."], "stores": [{"store": "Etsy", "amount": "", "sub": "Printable PDF · 80 pages", "url": "https://www.etsy.com/listing/4645601661/eggmong-food-and-daily-life-workbook-for"}], "priceKind": "etsy", "status": null, "statusLabel": null, "statusNote": null, "cover": {"type": "img", "src": "../img/books/cover-book10.jpg", "cls": "cc-english"}}, "t11": {"id": "t11", "cat": "english", "title": "Seasons, Weather & Nature", "kicker": "English · Theme 11", "ages": "Ages 3–7", "pages": "80 pages", "desc": "My First Seasons, Weather & Nature · seasons, weather, sky, plants & clothes", "chips": ["80 pages", "Ages 3–7", "Black & white print interior"], "learn": ["Eighteen season, weather, sky, nature and clothing words to say, trace and find — spring, summer, fall, winter, sunny, rainy, tree, flower, hat, coat and more", "The four seasons, weather words, the sky above us, plants and what we wear — with matching, counting, sentence tracing and a nature trail", "80 pages in nine parts: 10 season and weather songs to sing along (A1–A10), character games and bingo, an answer key and a certificate"], "inside": [{"src": "../img/books/inside-book11-1.jpg", "alt": "Seasons, Weather & Nature — inside page 1"}, {"src": "../img/books/inside-book11-2.jpg", "alt": "Seasons, Weather & Nature — inside page 2"}], "notes": ["The price is shown on the Etsy listing. Any sales tax or VAT is calculated at checkout on Etsy."], "stores": [{"store": "Etsy", "amount": "", "sub": "Printable PDF · 80 pages", "url": "https://www.etsy.com/listing/4645604121/eggmong-seasons-weather-and-nature"}], "priceKind": "etsy", "status": null, "statusLabel": null, "statusNote": null, "cover": {"type": "img", "src": "../img/books/cover-book11.jpg", "cls": "cc-english"}}, "t12": {"id": "t12", "cat": "english", "title": "Places & Community", "kicker": "English · Theme 12", "ages": "Ages 3–7", "pages": "80 pages", "desc": "My First Places & Community · places in town, helpers & helping each other", "chips": ["80 pages", "Ages 3–7", "Black & white print interior"], "learn": ["Eighteen place, helper and kindness words to say, trace and find — home, school, park, store, hospital, library, teacher, doctor and more", "Places around town, the helpers who work there, and how we help each other — with matching, counting, sentence tracing and a community trail", "80 pages in nine parts: 10 community songs to sing along (A1–A10), character games and bingo, an answer key and a certificate"], "inside": [{"src": "../img/books/inside-book12-1.jpg", "alt": "Places & Community — inside page 1"}, {"src": "../img/books/inside-book12-2.jpg", "alt": "Places & Community — inside page 2"}], "notes": ["The price is shown on the Etsy listing. Any sales tax or VAT is calculated at checkout on Etsy."], "stores": [{"store": "Etsy", "amount": "", "sub": "Printable PDF · 80 pages", "url": "https://www.etsy.com/listing/4645597952/eggmong-places-and-community-workbook"}], "priceKind": "etsy", "status": null, "statusLabel": null, "statusNote": null, "cover": {"type": "img", "src": "../img/books/cover-book12.jpg", "cls": "cc-english"}}, "t13": {"id": "t13", "cat": "english", "title": "My First ABC & Pencil Skills", "kicker": "English · Extra Book", "ages": "Ages 3–6", "pages": "108 pages", "desc": "Pre-writing shapes, letter tracing & early phonics", "chips": ["108 pages", "Ages 3–6", "Black & white print interior", "Extra Book of the 13-book series"], "learn": ["Pencil grip, straight lines, curves, zigzags, waves and loops — 36 pages of warm-up before one letter", "All 26 letters, two pages each, big and little, with stroke order and a picture word", "Capital stroke library, numbers 1–5, review games and a cut-out certificate"], "inside": [{"src": "../img/books/inside-book1-1.jpg", "alt": "My First ABC & Pencil Skills — inside page 1"}, {"src": "../img/books/inside-book1-2.jpg", "alt": "My First ABC & Pencil Skills — inside page 2"}], "notes": [], "stores": [], "priceKind": null, "status": "review", "statusLabel": "In Review · KDP", "statusNote": "The paperback is in review on Amazon KDP. No buy link is active on this page yet.", "cover": {"type": "img", "src": "../img/books/cover-book1.jpg", "cls": "cc-english"}}, "m01": {"id": "m01", "cat": "math", "title": "My First Math Adventure", "kicker": "Math · Book 01", "ages": "Ages 3–6", "pages": "88 pages", "desc": "Counting, number bonds, shapes & early logic", "chips": ["88 pages", "Ages 3–6", "US Letter (8.5×11 in)", "Answer key included"], "learn": ["Numbers 0–20 one number at a time — count, trace, write and circle", "Counting to 10, number matching, connect the dots, more or less and size comparison", "Shapes and patterns, then number bonds to 5 and 10 and picture addition & subtraction to 10", "Play Zone, progress chart, certificate and answer key (pages 86–88)"], "inside": [{"src": "../img/math/inside-book01.jpg", "alt": "My First Math Adventure — inside page"}], "notes": [], "stores": [{"store": "Etsy", "amount": "$5.99", "sub": "Printable PDF · 88 pages", "url": "https://www.etsy.com/listing/4645569669/preschool-math-workbook-pdf-counting-0"}], "priceKind": "live", "status": null, "statusLabel": null, "statusNote": null, "cover": {"type": "img", "src": "../img/math/cover-book01.jpg", "cls": "cc-math"}}, "m02": {"id": "m02", "cat": "math", "title": "Number Tracing 1–100", "kicker": "Math · Book 02", "ages": "Ages 4–7", "pages": "100 pages", "desc": "Guided strokes, tens & ones, skip counting, 100-chart", "chips": ["100 pages", "Ages 4–7", "US Letter (8.5×11 in)", "Answer key included"], "learn": ["Every number 1–100 with stroke order — start dots, arrows and numbered stroke badges", "Ten frames for 1–20, tens and ones with base-ten blocks, before & after, what comes next", "100-chart missing numbers and puzzles, skip counting by 10s, 5s and 2s", "Play Zone, progress chart, certificate and answer key (pages 97–100)"], "inside": [{"src": "../img/math/inside-book02.jpg", "alt": "Number Tracing 1–100 — inside page"}], "notes": [], "stores": [{"store": "Etsy", "amount": "$6.99", "sub": "Printable PDF · 100 pages", "url": "https://www.etsy.com/listing/4645572997/number-tracing-1-to-100-workbook-pdf-100"}], "priceKind": "live", "status": null, "statusLabel": null, "statusNote": null, "cover": {"type": "img", "src": "../img/math/cover-book02.jpg", "cls": "cc-math"}}, "m03": {"id": "m03", "cat": "math", "title": "Kindergarten Math STEP 2", "kicker": "Math · Book 03", "ages": "Ages 5–7", "pages": "80 pages", "desc": "Place value to 20+, add & subtract to 20, shapes, time, graphs", "chips": ["80 pages", "Ages 5–7", "US Letter (8.5×11 in)", "Answer key included"], "learn": ["Number sense and place value to 20+ — comparing numbers, ordering, skip counting by 2s, 5s and 10s", "Addition and subtraction to 20 — pictures, number lines, make 10, fact families, word problems", "2D and 3D shapes, symmetry and patterns; measurement, picture graphs and tally charts", "Telling time to the hour and half hour, Play Zone, certificate and answer key (pages 74–80)"], "inside": [{"src": "../img/math/inside-book03.jpg", "alt": "Kindergarten Math STEP 2 — inside page"}], "notes": [], "stores": [{"store": "Etsy", "amount": "$5.99", "sub": "Printable PDF · 80 pages", "url": "https://www.etsy.com/listing/4645567886/kindergarten-math-workbook-pdf-addition"}], "priceKind": "live", "status": null, "statusLabel": null, "statusNote": null, "cover": {"type": "img", "src": "../img/math/cover-book03.jpg", "cls": "cc-math"}}, "m04": {"id": "m04", "cat": "math", "title": "Addition & Subtraction", "kicker": "Math · Book 04", "ages": "Ages 5–7", "pages": "60 pages", "desc": "Ten-frames, number lines, fact families, make 10, word problems", "chips": ["60 pages", "Ages 5–7", "US Letter (8.5×11 in)", "Answer key included"], "learn": ["Addition to 10 — pictures, ten frames, number lines, make 10 and missing addends", "Subtraction within 10 — take away, ten frames, number lines and missing numbers", "Fact families, doubles and near doubles, add or subtract?", "Mixed practice and word problems to 20, Play Zone, certificate and answer key (pages 56–60)"], "inside": [{"src": "../img/math/inside-book04.jpg", "alt": "Addition & Subtraction — inside page"}], "notes": [], "stores": [{"store": "Etsy", "amount": "$4.99", "sub": "Printable PDF · 60 pages", "url": "https://www.etsy.com/listing/4645578533/addition-and-subtraction-to-20-workbook"}], "priceKind": "live", "status": null, "statusLabel": null, "statusNote": null, "cover": {"type": "img", "src": "../img/math/cover-book04.jpg", "cls": "cc-math"}}, "m05": {"id": "m05", "cat": "math", "title": "Money Math: EGGMONG Mart", "kicker": "Math · Book 05", "ages": "Ages 5–8", "pages": "60 pages", "desc": "US coins & bills, counting, mart shopping, making change", "chips": ["60 pages", "Ages 5–8", "US Letter (8.5×11 in)", "Answer key included"], "learn": ["Meet US coins and bills — penny, nickel, dime, quarter, $1, $5 and $10", "Counting coins, equal amounts and comparing amounts", "Shopping at EGGMONG Mart — read price tags, choose the coins, buy two items", "Making change from 10¢ to $1.00, word problems, Play Zone, certificate and answer key (pages 56–60)"], "inside": [{"src": "../img/math/inside-book05.jpg", "alt": "Money Math: EGGMONG Mart — inside page"}], "notes": [], "stores": [{"store": "Etsy", "amount": "$4.99", "sub": "Printable PDF · 60 pages", "url": "https://www.etsy.com/listing/4645573070/us-money-math-workbook-pdf-coin-counting"}], "priceKind": "live", "status": null, "statusLabel": null, "statusNote": null, "cover": {"type": "img", "src": "../img/math/cover-book05.jpg", "cls": "cc-math"}}, "m06": {"id": "m06", "cat": "math", "title": "Multiplication Adventures", "kicker": "Math · Book 06", "ages": "Ages 6–9", "pages": "80 pages", "desc": "Arrays, times tables 0–10, fact families, word problems, mystery grid", "chips": ["80 pages", "Ages 6–9", "US Letter (8.5×11 in)", "Answer key included"], "learn": ["Equal groups, repeated addition, arrays and number-line skip jumps", "Times tables 0–10 step by step, with a full multiplication chart and mixed practice", "Multiplication and division fact families, missing factors, compare products, word problems", "Color by product, multiplication maze, mystery grid, certificate and answer key (pages 74–80)"], "inside": [{"src": "../img/math/inside-book06.jpg", "alt": "Multiplication Adventures — inside page"}], "notes": [], "stores": [{"store": "Etsy", "amount": "$5.99", "sub": "Printable PDF · 80 pages", "url": "https://www.etsy.com/listing/4645574910/multiplication-workbook-pdf-times-tables"}], "priceKind": "live", "status": null, "statusLabel": null, "statusNote": null, "cover": {"type": "img", "src": "../img/math/cover-book06.jpg", "cls": "cc-math"}}, "m07": {"id": "m07", "cat": "math", "title": "EGGMONG Telling Time Adventures", "kicker": "Math · Book 07", "ages": "Ages 5–8", "pages": "60 pages", "desc": "Analog & digital clocks, quarter past & quarter to, 5-minute times, A.M./P.M., elapsed time.", "chips": ["60 pages", "Ages 5–8", "US Letter (8.5×11 in)", "Answer key included"], "learn": [], "inside": [], "notes": ["Cover is page 1 of the final 60-page PDF (Book 07 Final v2, December 20, 2026). Inside-page pictures are not added to this preview yet.", "US price from the shop team’s US-region Etsy screen check on December 22, 2026. Etsy blocked automated re-checks on December 23, so please confirm the amount on the listing."], "stores": [{"store": "Etsy", "amount": "$4.99", "sub": "Printable PDF · 60 pages", "url": "https://www.etsy.com/listing/4645599736/eggmong-telling-time-workbook-for-ages"}], "priceKind": "live", "status": null, "statusLabel": null, "statusNote": null, "cover": {"type": "img", "src": "../img/math/cover-book07.jpg", "cls": "cc-math"}}, "m08": {"id": "m08", "cat": "math", "title": "Everyday Math Word Problems", "kicker": "Math · Book 08", "ages": "Ages 6–9", "pages": "80 pages", "desc": "Everyday math word problems for ages 6–9 — a printable 80-page workbook.", "chips": ["80 pages", "Ages 6–9", "US Letter (8.5×11 in)", "Answer key included"], "learn": [], "inside": [], "notes": ["Cover is page 1 of the final 80-page PDF (Book 08 Final v2, December 20, 2026). Inside-page pictures are not added to this preview yet.", "US price from the shop team’s US-region Etsy screen check on December 22, 2026. Etsy blocked automated re-checks on December 23, so please confirm the amount on the listing."], "stores": [{"store": "Etsy", "amount": "$5.99", "sub": "Printable PDF · 80 pages", "url": "https://www.etsy.com/listing/4645601322/eggmong-everyday-math-word-problems-for"}], "priceKind": "live", "status": null, "statusLabel": null, "statusNote": null, "cover": {"type": "img", "src": "../img/math/cover-book08.jpg", "cls": "cc-math"}}, "a01": {"id": "a01", "cat": "ai", "title": "My First Steps with AI", "kicker": "Future Education · Ages 5–9", "ages": "Ages 5–9", "pages": "56 pages", "desc": "A screen-free 56-page workbook for ages 5–9 — what AI is (and isn’t), asking good questions, checking answers and staying safe. One small step at a time, with Eggmong and Rocco. A companion book, separate from the 13-book EGGMONG series.", "chips": ["56 pages", "Ages 5–9", "7 units", "Screen-free", "Companion book (not part of the 13-book series)"], "learn": ["Unit 1 · What is AI?", "Unit 2 · Good questions", "Unit 3 · Check it!", "Unit 4 · Real-world help", "Unit 5 · Idea first", "Unit 6 · Stay safe", "Unit 7 · My first project"], "inside": [], "notes": ["Listed on Etsy on December 21, 2026 as “My First Steps with AI Workbook for Kids Ages 5–9, 56 Printable Pages, Screen-Free Activities”.", "Cover is page 1 of the final 56-page edition (My First Steps with AI 56p v1, December 20, 2026). Inside-page pictures are not added to this preview yet.", "US price from the shop team’s US-region Etsy screen check on December 22, 2026. Etsy blocked automated re-checks on December 23, so please confirm the amount on the listing."], "stores": [{"store": "Etsy", "amount": "$5.99", "sub": "Printable PDF · 56 pages", "url": "https://www.etsy.com/listing/4645585316/my-first-steps-with-ai-workbook-for-kids"}], "priceKind": "live", "status": null, "statusLabel": null, "statusNote": null, "cover": {"type": "img", "src": "../img/ai/cover-ai01.jpg", "cls": "cc-ai"}}, "b01": {"id": "b01", "cat": "bundles", "title": "EGGMONG Ultimate Math Bundle (6 Books)", "kicker": "Bundle · Math", "ages": "Ages 3–9", "pages": "468 pages", "desc": "All six EGGMONG Math Adventure workbooks in one download — Book 01 through Book 06, from first numbers to multiplication. 468 pages in total, with the answer key included in every book.", "chips": ["468 pages total", "Ages 3–9", "US Letter (8.5×11 in)", "Answer key included"], "learn": ["Includes Books 01–06 only — Books 07 and 08 are sold separately", "Individual books total $34.94 — you save $9.95", "Color cover + black-and-white print interior for every book"], "inside": [{"src": "../img/math/cover-book01.jpg", "alt": "Included: Math Book 01 cover"}, {"src": "../img/math/cover-book02.jpg", "alt": "Included: Math Book 02 cover"}, {"src": "../img/math/cover-book03.jpg", "alt": "Included: Math Book 03 cover"}, {"src": "../img/math/cover-book04.jpg", "alt": "Included: Math Book 04 cover"}, {"src": "../img/math/cover-book05.jpg", "alt": "Included: Math Book 05 cover"}, {"src": "../img/math/cover-book06.jpg", "alt": "Included: Math Book 06 cover"}], "notes": ["This bundle includes Books 01–06 only (468 pages). Books 07 Telling Time and 08 Everyday Math Word Problems are sold separately."], "stores": [{"store": "Etsy", "amount": "$24.99", "sub": "Printable PDF bundle · Books 01–06 · 468 pages", "url": "https://www.etsy.com/listing/4645577664/printable-math-workbook-bundle-6-books"}], "priceKind": "live", "status": null, "statusLabel": null, "statusNote": null, "cover": {"type": "collage", "cls": "cc-math six", "imgs": [{"src": "../img/math/cover-book01.jpg", "alt": "Math Book 01 cover"}, {"src": "../img/math/cover-book02.jpg", "alt": "Math Book 02 cover"}, {"src": "../img/math/cover-book03.jpg", "alt": "Math Book 03 cover"}, {"src": "../img/math/cover-book04.jpg", "alt": "Math Book 04 cover"}, {"src": "../img/math/cover-book05.jpg", "alt": "Math Book 05 cover"}, {"src": "../img/math/cover-book06.jpg", "alt": "Math Book 06 cover"}]}}, "b02": {"id": "b02", "cat": "bundles", "title": "Starter 4-Book Bundle", "kicker": "Bundle · English Starter", "ages": "Ages 3–7", "pages": "326 pages", "desc": "My First ABC & Pencil Skills (the 108-page Extra book) plus Theme 2, Theme 3 and Theme 4 in one download — 326 pages, the complete set rather than samples, with the 20 songs that come with Themes 3 and 4.", "chips": ["326 pages", "4 complete PDFs", "20 original songs", "Ages 3–7", "US Letter · print at home"], "learn": [], "inside": [], "notes": ["Price planned at $12.99 — the 4 books are $16.96 separately (save $3.97). Not connected to a buy link yet.", "Etsy listing 4645603592 is titled “EGGMONG Preschool Workbook Bundle, 4 Printable Books with 326 Pages and 20 MP3 Songs” ($12.99 US). The page count and song count match this set (108+58+80+80 = 326; 10+10 songs from Themes 3 and 4), but the listing description does not name the four books, so the link is still waiting for owner confirmation."], "stores": [], "priceKind": null, "status": "soon", "statusLabel": "Coming Soon", "statusNote": "Coming soon — no buy link on this page yet. Planned at $12.99 (the 4 books are $16.96 separately). Etsy lists a matching 4-book, 326-page bundle at $12.99; the link stays off until the owner confirms it is this exact set.", "cover": {"type": "collage", "cls": "cc-bundle four", "imgs": [{"src": "../img/books/cover-book1.jpg", "alt": "Extra book — My First ABC & Pencil Skills cover"}, {"src": "../img/books/cover-book2.jpg", "alt": "Theme 2 — ABC Phonics cover"}, {"src": "../img/books/cover-book3.jpg", "alt": "Theme 3 — Numbers & Counting cover"}, {"src": "../img/books/cover-book4.jpg", "alt": "Theme 4 — Colors & Shapes cover"}]}}};

  var cards = Array.prototype.slice.call(document.querySelectorAll('.bcard'));
  var grid = document.getElementById('bgrid');
  var freeSec = document.getElementById('free');
  var countEl = document.getElementById('bcount');
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));

  var NAMES = {
    all: 'Showing all',
    english: 'English workbooks',
    math: 'Math workbooks',
    ai: 'Future Education',
    bundles: 'Bundles',
    free: 'Free Samples'
  };
  var HASHES = {
    '': 'all', '#all': 'all',
    '#english': 'english', '#books': 'english',
    '#math': 'math',
    '#ai': 'ai', '#future': 'ai', '#future-education': 'ai',
    '#bundles': 'bundles', '#bundle': 'bundles',
    '#free': 'free', '#sample': 'free', '#free-samples': 'free'
  };
  var TO_HASH = { all: '', english: '#english', math: '#math', ai: '#ai', bundles: '#bundles', free: '#free' };

  var current = 'all';

  function apply(filter, opts) {
    opts = opts || {};
    if (!NAMES[filter]) filter = 'all';
    current = filter;

    var shown = 0;
    cards.forEach(function (card) {
      var on = filter === 'all' ? true : (filter !== 'free' && card.getAttribute('data-cat') === filter);
      card.hidden = !on;
      if (on) shown++;
    });

    if (grid) grid.hidden = filter === 'free';
    if (freeSec) freeSec.hidden = !(filter === 'all' || filter === 'free');

    tabs.forEach(function (t) {
      var on = t.getAttribute('data-filter') === filter;
      t.classList.toggle('is-on', on);
      if (t.tagName === 'BUTTON') t.setAttribute('aria-pressed', on ? 'true' : 'false');
      else if (on) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
    });

    if (countEl) {
      if (filter === 'all') countEl.textContent = NAMES.all + ' ' + cards.length + ' titles';
      else if (filter === 'free') countEl.textContent = 'Free Samples · print at home';
      else countEl.textContent = NAMES[filter] + ' · ' + shown + (shown === 1 ? ' title' : ' titles');
    }

    if (filter === 'free' && freeSec && opts.scroll) {
      try { freeSec.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { freeSec.scrollIntoView(); }
    }
  }

  function filterFromHash() {
    var h = (window.location.hash || '').toLowerCase();
    return HASHES[h] || 'all';
  }

  function setHash(filter) {
    try {
      var base = window.location.pathname + window.location.search;
      window.history.replaceState(null, '', base + (TO_HASH[filter] || ''));
    } catch (e) { /* ignore */ }
  }

  tabs.forEach(function (t) {
    t.addEventListener('click', function (e) {
      var f = t.getAttribute('data-filter');
      if (!f) return;
      if (t.tagName === 'A') e.preventDefault();
      apply(f, { scroll: f === 'free' });
      setHash(f);
    });
  });

  window.addEventListener('hashchange', function () {
    var f = filterFromHash();
    apply(f, { scroll: f === 'free' });
  });

  /* ---------- detail dialog ---------- */
  var dlg = document.getElementById('bdialog');
  var content = document.getElementById('bdContent');
  var closeBtn = document.getElementById('bdClose');
  var lastHit = null;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function coverHTML(d) {
    var c = d.cover || {};
    if (c.type === 'img') {
      var fit = c.fit === 'contain' ? ' is-contain' : '';
      return '<div class="bd-cover ' + esc(c.cls || '') + '"><img class="' + fit.trim() + '" src="' + esc(c.src) + '" alt=""></div>';
    }
    if (c.type === 'collage') {
      var g = (c.cls || '').indexOf('four') >= 0 ? 'four' : 'six';
      var imgs = (c.imgs || []).map(function (i) {
        return '<img src="' + esc(i.src) + '" alt="' + esc(i.alt) + '" loading="lazy">';
      }).join('');
      return '<div class="bd-cover ' + esc(c.cls || '') + '"><div class="collage-grid ' + g + '">' + imgs + '</div></div>';
    }
    if (c.type === 'ph') {
      return '<div class="bd-cover bc-ph bd-ph ' + esc(c.cls || '') + '"><span class="ph-tag">' + esc(c.tag) + '</span>' +
        '<span class="ph-title">' + esc(c.phTitle) + '</span><span class="ph-note">Cover pending</span></div>';
    }
    return '<div class="bd-cover"></div>';
  }

  function buildDetail(d) {
    var h = '';
    h += '<div class="bd-top">';
    h += coverHTML(d);
    h += '<div class="bd-info">';
    h += '<p class="bd-kicker">' + esc(d.kicker) + '</p>';
    h += '<h2 class="bd-title" id="bdTitle">' + esc(d.title) + '</h2>';
    h += '<p class="bd-desc">' + esc(d.desc) + '</p>';
    if (d.chips && d.chips.length) {
      h += '<ul class="bd-chips">' + d.chips.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>';
    }
    h += '</div></div>';

    if (d.stores && d.stores.length) {
      h += '<div class="bd-buy">';
      d.stores.forEach(function (s) {
        var est = d.priceKind === 'est' ? ' <small>est.</small>' : '';
        h += '<div class="bd-buy-row">' +
          '<span class="bd-store">' + esc(s.store) + '</span>' +
          (s.amount ? '<b class="bd-amt">' + esc(s.amount) + est + '</b>' : '') +
          '<span class="bd-sub">' + esc(s.sub) + '</span>' +
          '<a class="bd-btn" href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">Buy on ' + esc(s.store) + ' <span aria-hidden="true">→</span></a>' +
          '</div>';
      });
      if (d.priceKind === 'est') {
        h += '<p class="bd-fine">Estimated US price — please confirm the exact amount on the Etsy listing. Etsy could not be checked automatically on December 23, 2026.</p>';
      } else if (d.priceKind === 'etsy') {
        h += '<p class="bd-fine">Price is shown on the Etsy listing. Sales tax or VAT, where applicable, is calculated at checkout on Etsy.</p>';
      } else {
        h += '<p class="bd-fine">US list price in USD. Sales tax or VAT, where applicable, is calculated at checkout on Etsy.</p>';
      }
      h += '</div>';
    } else {
      h += '<div class="bd-status"><span class="pill pill-' + esc(d.status || 'soon') + '">' + esc(d.statusLabel || 'Coming Soon') + '</span>' +
        '<p>' + esc(d.statusNote || '') + '</p></div>';
    }

    if (d.learn && d.learn.length) {
      h += '<div class="bd-sec"><h3>What’s inside</h3><ul class="bd-learn">' +
        d.learn.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></div>';
    }
    if (d.inside && d.inside.length) {
      h += '<div class="bd-sec"><h3>Look inside</h3><div class="bd-shots">' +
        d.inside.map(function (i) {
          return '<a href="' + esc(i.src) + '" target="_blank" rel="noopener" aria-label="Open a larger preview: ' + esc(i.alt) + '">' +
            '<img src="' + esc(i.src) + '" alt="' + esc(i.alt) + '" loading="lazy"></a>';
        }).join('') + '</div>' +
        '<p class="bd-fine">Tap a page to open the full-size picture in a new tab.</p></div>';
    }
    if (d.notes && d.notes.length) {
      h += d.notes.map(function (n) { return '<p class="bd-note">' + esc(n) + '</p>'; }).join('');
    }
    return h;
  }

  function openDetail(id, hit) {
    var d = BOOK_DATA[id];
    if (!d || !dlg || !content) return;
    lastHit = hit || null;
    content.innerHTML = buildDetail(d);
    content.scrollTop = 0;
    if (typeof dlg.showModal === 'function') {
      if (!dlg.open) dlg.showModal();
    } else {
      dlg.setAttribute('open', '');
    }
    if (closeBtn) closeBtn.focus();
  }

  function closeDetail() {
    if (!dlg) return;
    if (typeof dlg.close === 'function') {
      if (dlg.open) dlg.close();
    } else {
      dlg.removeAttribute('open');
    }
  }

  if (grid) {
    grid.addEventListener('click', function (e) {
      var hit = e.target.closest ? e.target.closest('.bc-hit') : null;
      if (!hit) return;
      var card = hit.closest('.bcard');
      if (!card) return;
      openDetail(card.getAttribute('data-id'), hit);
    });
  }
  if (closeBtn) closeBtn.addEventListener('click', closeDetail);
  if (dlg) {
    dlg.addEventListener('click', function (e) { if (e.target === dlg) closeDetail(); });
    dlg.addEventListener('close', function () { if (lastHit && lastHit.focus) lastHit.focus(); });
  }

  /* ---------- initial view from the URL hash ---------- */
  var initial = filterFromHash();
  apply(initial, { scroll: initial === 'free' });
  if (initial === 'free' && freeSec) {
    requestAnimationFrame(function () {
      try { freeSec.scrollIntoView({ block: 'start' }); } catch (e) {}
    });
  }
})();
