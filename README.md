# KeriManager 2.7 – Next.js / Git / Vercel / Neon

A hét modulból álló magyar nyelvű kereskedelmi vezetői alkalmazás, prémium erdőzöld, bézs és matt pezsgőarany arculattal. A felület HTML/CSS/JavaScript, a kiszolgálás és az API Next.js App Router. A Neon munkatér mentése verziószámmal védi a párhuzamos módosításokat.

## 2.7 frissítés – intelligens vezetői asszisztens

A Vezetői asszisztens a hét munkaterület és a KPI-célok alapján minden megnyitáskor szabályalapú prioritásokat állít elő. Kritikus jelzés: friss készlet- vagy polchiány, illetve friss adatok szerint beszállításig várható kifogyás. Fontos: egyéb készletkockázat, forgalmi eltérés, kampánykockázat, lejárt vagy magas prioritású feladat, esedékes intézkedés/cél, KPI-eltérés. Tervezett/adatellenőrzés: hiányos adatok, közelgő határidő, napi bejárás. A jelzések nem AI-hívások.

Minden jelzéshez indoklás, javasolt intézkedés, javasolt határidő és forrásmegnyitás tartozik. Az áttekintés jelölése a mai napra érvényes, nem szünteti meg a kockázatot. Az asszisztensből jóváhagyással létrehozott csapatfeladat a forrásjelzéshez kapcsolódik; ugyanarra a jelzésre nem hoz újabb nyitott kapcsolt feladatot. Ha a feladat elvégzett, de a forráskockázat fennáll, a jelzés megmarad. A más modulban manuálisan létrehozott feladatok nem kerülnek automatikusan összepárosításra. A napi prioritáslista szűrhető és CSV-be exportálható.

Frissítés: JSON mentés, ZIP kibontása a projekt gyökerébe, a .git és .env.local megőrzése. Nem szükséges SQL-migráció vagy új Vercel-környezeti változó.

```powershell
git add .
git commit -m "KeriManager 2.7 Vezetoi asszisztens"
git push
```

Próba: a készletfigyelőben rögzíts friss, beszállításig kifogyó terméket. Az asszisztensben ellenőrizd a kritikus jelzést, jelöld áttekintettnek, majd hozz létre egy kapcsolt intézkedési feladatot. Mentés és újratöltés után a kapcsolt feladatnak és áttekintésnek láthatónak kell maradnia. A feladat lezárása után a készletjelzés csak a forrásadat módosítása esetén szűnik meg.

## 2.6 frissítés – vezetői jelentésközpont

A Vezetői jelentések menüpont a jelenlegi munkatérből állítja össze a napi, az utolsó 7 napos heti, az aktuális hónap eddigi napjaira vonatkozó havi vagy egyéni jelentést (364/365 nap eltérésig, legfeljebb 366 nap). A hét munkaterület összefoglalója, KPI-célok, területi bontás, napi terv-tény diagram (31 napig), a közvetlenül előző azonos hosszúságú időszak összehasonlítása és az intézkedési javaslatok egy helyre kerülnek. A forgalmi összehasonlítás csak mindkét időszak minden napjára rögzített tényadat és pozitív előző forgalom mellett jelenik meg. Ez nem igazolja az összes terület teljes adatrögzítését.

A készlet és státuszok aktuális pillanatképek, nem történeti adatok; az átfedő kampányok teljes rögzített értékei szerepelnek. Nyomtatás / PDF a böngésző nyomtatási párbeszédében: válaszd a Mentés PDF-ként lehetőséget. A CSV a teljes jelentés adatait, KPI-kat, napi sorokat, területi bontást és javaslatokat tartalmazza. A rendszer a jelentést megnyitáskor számolja, nem ütemezetten küldi, nem archiválja külön.

Frissítés: készíts JSON mentést, bontsd ki a ZIP-et a projekt gyökerébe, őrizd meg a .git és .env.local állományokat. Nem szükséges SQL-migráció vagy új Vercel-környezeti változó.

```powershell
git add .
git commit -m "KeriManager 2.6 Vezetoi jelentesek"
git push
```

Próba: válts napi / heti / havi nézetek között, ellenőrizd a forgalmi lefedettséget, válaszd a CSV-exportot, majd a nyomtatási PDF-nézetet. Ellenőrizd az exportált adatokat a forrásmodulokhoz képest.

## 2.5 frissítés – csapatáttekintés

A Csapatáttekintés a meglévő feladatok felelősei, a betanított munkatársak és mentorok szerint csoportosít. Azonos, kis-/nagybetűben és szóközben eltérő nevek összevonva jelennek meg; nem önálló személyzeti törzs. A határidőszaki teljesítési arány az adott határidőre eső feladatok aktuális állapotát mutatja. Határidőre teljesítést csak ismert lezárási dátumú feladatokból számol. A korábbi lezárt, dátum nélküli feladatoknál a dátum ismeretlen marad. Új lezárásnál a ténylegesen megadott dátum, ennek hiányában az alkalmazásban történő lezárás napja rögzül. A ráfordítás opcionális percbecslés, nem mért munkaidő. CSV-export és a betanítási programok közvetlen megnyitása is elérhető.

A 2.5 csomag a 2.4-es kampánynaptárt is tartalmazza; a 2.3-ról közvetlenül frissíthető. Mentés után bontsd ki a ZIP-et a projekt gyökerébe, őrizd meg a .git és .env.local állományokat. Nem szükséges SQL-migráció vagy új Vercel-környezeti változó.

```powershell
git add .
git commit -m "KeriManager 2.5 Csapatattekintes"
git push
```

Próba: hozz létre egy felelőssel ellátott, mai határidejű, 90 percre becsült feladatot. A Csapatáttekintésben válaszd ki a felelőst, ellenőrizd a nyitott feladatot és az 1,5 órás becslést, majd zárd le. Ellenőrizd a mai teljesítési dátumot és az újratöltés utáni állapotot. Az eredmény nem munkavállalói minősítés; a különböző feladatok terhelése és minősége nem azonos.

## 2.4 frissítés – kampánynaptár

A kampánynaptár havi nézetet, kampánytípus-szűrést, öt kézzel kipipálható végrehajtási ellenőrzőpontot, készlettermék-kapcsolatot, darabigény-számítást, átfedési figyelmeztetéseket és CSV-exportot tartalmaz. Egy kampányhoz egy készlettermék kapcsolható; a kézzel megadott darabterv elsőbbséget élvez. Ha nincs darabterv, a kapcsolt készlettermék átlagos napi fogyása × (1 + növekedés %) × kampánynapok ad becslést. Futó kampányban a hátralévő igény kiszámításához meg kell adni az eddig eladott darabszámot. A pillanatnyi készlethez viszonyított hiány nem jövőbeli előrejelzés és nem készletfoglalás. A normál fogyás, beérkezések, többi kampány tényleges készletfelhasználása nem számítódik be, az átfedő kampányok jelzést kapnak.

Frissítés meglévő projektben: JSON mentés, ZIP kibontása a projekt gyökerébe, felülírás, a .git és .env.local megőrzése. Új SQL vagy környezeti változó nem kell.

```powershell
git add .
git commit -m "KeriManager 2.4 Kampanynaptar"
git push
```

Próba: kapcsolj egy 35 db-os, mai dátumú készletterméket egy holnap kezdődő, 3 napos kampányhoz, napi 10 db-os rögzített átlag mellett, 50% növekedést megadva. A becsült teljes igény 45 db, a pillanatnyi készlethez képest 10 db hiány. Pipálj ki egy ellenőrzőpontot, töltsd újra az oldalt és ellenőrizd a felhőmentést.

## 2.3 frissítés – készletfigyelő

Új menüpont: Készletfigyelő, kereséssel, kockázati szűréssel, CSV-exporttal, vezetői asszisztens jelzésekkel és előre kitölthető csapatfeladatokkal. A meglévő termékek adatai változatlanok: a fogyás vizsgált napjai, a beszállítási idő, a biztonsági tartalék napjai, az extra készletfedezeti cél és a pillanatkép dátuma opcionális új mezők. A becslés a rögzítéskori teljes készletből számol (a polckészletet nem kell hozzáadni), a 2 napnál régebbi dátumnál nem készít rendelési mennyiségi javaslatot. A nyitott rendelések, készletmozgások, csomagméretek és szezonalitás nincsenek beépítve. Nem automatikus beszerzés.

Frissítés meglévő projektben: JSON mentés, ZIP kibontása a projekt gyökerébe, felülírás, a .git és .env.local megőrzése. Új SQL vagy környezeti változó nem kell.

```powershell
git add .
git commit -m "KeriManager 2.3 Keszletfigyelo"
git push
```

Próba: egy termék teljes készlete 35 db, polcon 12 db, minimum 20 db, eladott mennyiség 70 db / 7 nap, beszállítás 4 nap, tartalék 2 nap, extra fedezet 7 nap, pillanatkép mai dátummal. Várható napi átlag 10 db, fedezet 3,5 nap, utánrendelési pont 60 db, számított rendelési javaslat 95 db. Ellenőrizd a frissítést és a mentést is.

## 2.2 frissítés – meglévő telepítés

A KPI irányítópult kilenc mutatót számol a hét meglévő modulból. Ma / 7 / 30 nap vagy egyéni időszak választható. A célértékek opcionálisak, az aktuális munkatérben mentődnek; nincs előre megadott vállalati célszám. A készlet aktuális pillanatkép, a feladatok és célok lezártsága aktuális státusz, a kampányok és betanítások átfedő programok összesített adatai. Ez nem történeti KPI-adattár.

Meglévő telepítésnél készíts JSON-mentést, csomagold ki a ZIP-et a projekt gyökerébe felülírással (a .git és .env.local fájlokat/mappákat hagyd meg), majd futtasd:

```powershell
git add .
git commit -m "KeriManager 2.2 KPI iranyitopult"
git push
```

Nincs új környezeti változó vagy SQL-migráció: az opcionális kpiTargets mező a meglévő JSON munkatérben tárolódik. A Vercel deploy után bezárás/frissítés javasolt minden nyitott régi KeriManager fülön. A 2.2-es felületen állíts be próba KPI célértéket, mentsd, frissítsd az oldalt, és ellenőrizd a visszatöltést. CSV és nyomtatás/PDF is elérhető.

## 1. GitHub

Csomagold ki a ZIP-et a saját projektmappádba, például `F:\kerimanager` alá úgy, hogy a package.json közvetlenül abban a mappában legyen. Hozz létre egy új, üres, lehetőleg privát GitHub repót `kerimanager` néven (README nélkül). PowerShell a projektmappában:

```powershell
git init
git add .
git commit -m "KeriManager 2.2 - Next.js Neon"
git branch -M main
git remote add origin https://github.com/GITHUB_FELHASZNALONEV/kerimanager.git
git push -u origin main
```

Helyettesítsd a GITHUB_FELHASZNALONEV részt a saját GitHub-felhasználóneveddel. A .gitignore kizárja a helyi titkokat, node_modules és .next mappákat. A csomag nem tartalmaz élő azonosítót, jelszót, adatbázis-URL-t vagy felhasználói rekordokat.

## 2. Neon adatbázis

A korábban létrehozott **KeriManager** Neon projekt (Frankfurt, adatbázis: kerimanager) használható. A Neon konzolban a Connection Details / Connect panelen válaszd ki a production branchet, a kerimanager adatbázist, a kerimanager_owner szerepet és a pooled connection stringet. Másold ki a teljes postgresql://... URL-t; ne küldd chatben vagy ne commitold.

A korábban beüzemelt adatbázison a tábla már létezik. Ha másik, üres adatbázist használsz, futtasd a Neon SQL Editorban a migrations/001_workspace.sql tartalmát.

A Vercel production, preview és helyi fejlesztői munkaterek külön adatbázissorokban tárolódnak, így a régi ChatGPT Site adatai és az új Vercel adatai nem írják felül egymást. A meglévő Site-ról az Adatmentés funkcióval exportálj JSON-t, majd az új alkalmazásban az Adatok visszaállítása funkcióval importáld; végül aktiváld a Felhőmentést. Ne importáld kétszer vagy írj felül meglévő adatokat mentés készítése nélkül.

## 3. Vercel

1. Vercel Dashboard → Add New → Project → válaszd a saját `kerimanager` GitHub repót.
2. Framework Preset: Next.js, Root Directory: a repo gyökere. A Build Command a package.json szerinti npm run build; a Node.js legyen legalább 22-es.
3. Environment Variables – Production környezetre add hozzá a következő három változót. A Preview és Development értékeket külön állítsd be, lehetőleg külön hozzáférési kulcsokkal.

| Név | Érték |
|---|---|
| DATABASE_URL | A Neon teljes pooled connection stringje |
| ADMIN_ACCESS_KEY | Hosszú, véletlen belépőkulcs, legalább 32 karakter |
| AUTH_SECRET | Másik, független, legalább 32 karakteres véletlen aláírókulcs |

A két kulcs generálásához futtasd kétszer külön a saját gépeden:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
```

Az első eredményt jelszókezelőbe mentsd, ez lesz a bejelentkezési kulcsod. A második értéke az AUTH_SECRET; ne használd ugyanazt a két változónál. Mindhárom értéket titokként kezeld. A csomagban nincs alapértelmezett belépési kulcs.

4. Deploy. A deploy után nyisd meg a Vercel által adott URL-t; a belépőoldalra kerülsz.
5. Add meg a saját ADMIN_ACCESS_KEY értékedet. Az alkalmazás felső sávjában indítsd el a Felhőmentést.
6. Rögzíts egy próbarekordot, frissítsd az oldalt, jelentkezz ki, majd vissza; ellenőrizd a rekordot. Bejelentkezve az /api/health végpontnak {"ok":true} választ kell adnia.

## 4. Helyi fejlesztés a Vercel-projekt létrehozása után

```powershell
npm install
npx vercel link
npx vercel env pull .env.local
npm test
npm run dev
```

A `.env.local` nem kerül Gitbe. A helyi fejlesztés külön adatbázissorba ment. A npm install létrehozza a saját package-lock.json fájlt; ezt a következő commitban érdemes rögzíteni.

## 5. További fejlesztés és Git

```powershell
git add .
git commit -m "KeriManager frissites"
git push
```

A GitHubhoz kapcsolt Vercel-projekt automatikusan új production deployt indít a main ág pushakor. A funkciókhoz használd a public/app.js és public/style.css fájlt, az API-hoz az app/api/workspace/route.js fájlt. A felület HTML-je a lib/dashboard.js fájlban található.

## Biztonság és határok

- Ez egy egytulajdonosú, privát MVP, nem többfelhasználós jogosultsági rendszer.
- Hozzáférés csak hosszú, véletlen ADMIN_ACCESS_KEY kulccsal; aláírt, HttpOnly, SameSite=Strict, éles környezetben Secure, 12 órás munkamenet-cookie. A kliens nem kapja meg az adatbázis-URL-t.
- A helyi böngésző cache megmarad kijelentkezés után, ezért megosztott gépen ne dolgozz bizalmas adatokkal. Készíts rendszeres JSON-mentést.
- A felhőmentés csak jóváhagyás után indul. A saját mentési sor verziója megakadályozza a párhuzamos felülírást.
- A bemutatóadatok fiktívek. Nincs kapcsolat az Auchan belső rendszerével.
- Éles használat előtt érdemes Vercel Firewall rate-limitet (bejelentkezés) és többfelhasználós, auditált jogosultsági rendszert kialakítani.

## Ellenőrzés

A forrás szintaktikai ellenőrzése, az auth, adatvalidáció, KPI, készletfigyelő, kampány, csapat, jelentés és asszisztens egységtesztjei (33 teszt, köztük szimulált felületi teszt), valamint a Next.js production build sikeresen lefutott. A saját Vercel deploy és a tényleges Vercel-domainről történő bejelentkezés/adatmentés a fenti beállítások után tesztelendő.
