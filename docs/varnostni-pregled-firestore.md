# Varnostni pregled Firestore pravil

Aplikacija nima lastnega strežnika. Klient piše neposredno v Firestore, zato so
pravila v `firestore.rules` edina zaščita pred goljufanjem pri školjkah,
nakupih in napredku.

## Obseg

- Kolekcije `users/{uid}`, `users/{uid}/progress/{lessonId}` in
  `users/{uid}/attempts/{attemptId}`.
- Vsi zapisi v kodi: `auth/auth.ts`, `services/progress.ts`,
  `services/shop.ts`, `services/learning.ts` in `scripts/seed-emulators.mjs`.

Pred popravkom je pravilo za `users/{uid}` lastniku dovolilo poljuben zapis.
Napredek v `progress` je bil že dobro preverjen.

## Ugotovitve

| #   | Resnost  | Ugotovitev                                                                                      | Stanje                    |
| --- | -------- | ----------------------------------------------------------------------------------------------- | ------------------------- |
| 1   | Kritično | Uporabnik si lahko poljubno nastavi število školjk.                                             | Popravljeno               |
| 2   | Visoko   | V `ownedItems` lahko doda katerikoli izdelek brez plačila.                                      | Popravljeno               |
| 3   | Srednje  | Aktivna tema, okvir in oblačilo so lahko izdelki, ki jih uporabnik nima.                        | Popravljeno               |
| 4   | Srednje  | Napredek je mogoče zapisati za neobstoječe lekcije in tako zbrati zvezdice za odklep avatarjev. | Popravljeno               |
| 5   | Srednje  | Zaklenjeni avatarji se preverjajo samo v klientu.                                               | Delno, glej odprte težave |
| 6   | Srednje  | Rezultate iger sporoči klient, pravila preverijo samo njihovo skladnost.                        | Odprto                    |
| 7   | Nizko    | Uporabniški dokument sprejme poljubna dodatna polja in neomejeno dolge nize.                    | Popravljeno               |
| 8   | Nizko    | Zapisi v `attempts` niso preverjeni.                                                            | Popravljeno               |
| 9   | Nizko    | Uporabnik lahko izbriše svoj dokument in ga ustvari znova z izmišljenimi začetnimi vrednostmi.  | Popravljeno               |

## Popravki v pravilih

- `users/{uid}` sprejme samo znana polja. Imena so omejena na 40 znakov,
  avatar mora obstajati.
- Brez nakupa se školjke lahko le povečajo, in to največ za nagrado ene igre
  (15). Nakup doda en izdelek na konec `ownedItems` in odšteje točno njegovo
  ceno. Izdelka ni mogoče kupiti dvakrat ali odstraniti.
- Aktivni izdelki morajo biti brezplačni ali kupljeni.
- Nov dokument se začne z 0 školjkami in brez izdelkov. `createdAt` se ne
  spreminja, brisanje ni dovoljeno.
- `progress` in `attempts` sprejmeta samo obstoječe lekcije, `attempts` pa
  samo polji `lessonId` in `result`.
- Vnaprej sta dovoljeni polji `colorMode` in `hideMascot` iz STR-83 in STR-84.

Seznami lekcij, avatarjev in cen so v pravilih zapisani ročno. Ob dodajanju
lekcije ali izdelka jih je treba posodobiti skupaj s `src/data`.

## Odprte težave

Teh težav s pravili ni mogoče rešiti v celoti:

- **Rezultati iger:** pravila ne morejo preveriti, da je bila igra res
  odigrana. Uporabnik lahko zapiše popoln rezultat in dobi tri zvezdice.
- **Školjke:** povečanje je omejeno na 15 na zapis, ni pa vezano na
  odigrano igro. Z zapisi v zanki lahko uporabnik školjke še vedno nabira.
- **Avatarji:** za odklep je potrebna vsota zvezdic čez vse lekcije, ki je
  pravila ne morejo izračunati.

Priporočilo: nagrade in odklepanje prestaviti v Cloud Functions, ki rezultat
preverijo na strežniku. Za to je potreben plačljiv paket Blaze. Dodatno je
smiselno vklopiti App Check, ki omeji dostop na pravo aplikacijo.

## Preverjanje

Na emulatorju so bili zapisi preverjeni prek REST API-ja. Pred popravkom je
uspelo vseh 10 preizkušenih napadov. Po popravku je bilo preverjenih 22
zapisov: vseh 13 napadov je zavrnjenih, 9 zakonitih zapisov pa deluje. V brskalniku so bile preizkušene še
prave funkcije aplikacije: shranjevanje iger, nakup in uporaba izdelkov,
urejanje profila, registracija z uvodom ter zapis iz konzole brskalnika
(`updateDoc` s 99999 školjkami, zavrnjen s `permission-denied`).
