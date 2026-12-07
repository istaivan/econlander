# Coinage and paper

The money drifting behind the playfield is the era's own currency, not invented
symbols. This build carries **15 markets × 12–15
denominations**: a leeuwendaalder over Amsterdam, guineas and farthings over
London, Law's billets over Paris, Reichsbanknoten over Berlin, small-size US
notes and double eagles over New York, pengő over Budapest, yen over Tokyo,
pesos over Mexico City, roubles over Moscow, dollars over 2008 New York,
Continental currency over Boston, Treasury Notes and Morgan dollars over
Chicago, physical bitcoins over the Network, and Genoese scudi over Genoa.

Each plate is downloaded at 900 px, cut in Chrome canvas, converted to a
normalised grayscale with a feathered alpha edge, and embedded as a WebP data
URI in `live/js/data/coinplates.js`. The raw square photograph never reaches the
playfield:

- **Paper** is found by the edge density of its printed block. That rejects a
  beige album page, a handwritten caption and the second note of a two-sided
  scan; the note's own rectangle becomes the alpha field.
- **Metal** is separated from its mount by a border flood and the largest
  connected object, finished with a feathered ellipse. A grey presentation card
  or a felt mount cannot survive as a square.
- **Cut-out PNGs** keep their existing alpha channel.
- The audit refuses corners with alpha > 4, opaque coverage below 6%, or a
  near-black/near-white plate.

The generator accepts only `Public domain` or `CC0` from Commons. A title that
fails the gate is not replaced with an unlicensed scan: it becomes the engraved
fallback, drawn from the period's own devices and the denomination the market
actually counted in. That is the honest state of the record, and the docs below
show which is which.

Every market has at least twelve designs. `CurrencyField` and `CoinRain` shuffle
the era's catalog, take a fresh ten-to-fourteen design bag and draw it without
replacement, so a level never shows fewer than ten and a replay changes the bag
and order. An explicit obverse/reverse pair is normalised to one centred 112 px
disc; the renderer swaps only at the edge-on frame, so the coin turns as a single
disc rather than two pictures in a rectangle.

## Per-market counts

| Market | Designs | Photographic plates | Engraved |
|---|---:|---:|---:|
| amsterdam1602 | 14 | 12 | 2 |
| london1720 | 14 | 7 | 7 |
| paris1720 | 14 | 12 | 2 |
| vienna1873 | 14 | 10 | 4 |
| berlin1923 | 15 | 14 | 1 |
| newyork1929 | 15 | 14 | 1 |
| budapest1946 | 14 | 14 | 0 |
| tokyo1989 | 15 | 14 | 1 |
| mexico1994 | 15 | 9 | 6 |
| moscow1998 | 15 | 14 | 1 |
| newyork2008 | 15 | 14 | 1 |
| bitcoin2026 | 12 | 2 | 10 |
| genoa1622 | 12 | 4 | 8 |
| boston1775 | 14 | 14 | 0 |
| chicago1893 | 15 | 14 | 1 |

## Sourced plates

| Market | Medium | Denomination | Licence | Commons file | Credit |
|---|---|---|---|---|---|
| amsterdam1602 | coin | Leeuwendaalder, Zutphen 1691 | CC0 | [Zutphen, leeuwendaalder 1691.jpg](https://commons.wikimedia.org/wiki/File:Zutphen,_leeuwendaalder_1691.jpg) | Own work |
| amsterdam1602 | coin | Rijksdaalder, Gelderland 1699 | CC0 | [Gelderland, rijksdaalder 1699, Harderwijk.JPG](https://commons.wikimedia.org/wiki/File:Gelderland,_rijksdaalder_1699,_Harderwijk.JPG) | Own work |
| amsterdam1602 | coin | Stuiver, Arnhem 1598 | CC0 | [Arnhem, stuiver 1598.JPG](https://commons.wikimedia.org/wiki/File:Arnhem,_stuiver_1598.JPG) | Own work |
| amsterdam1602 | coin | Duit, Overijssel 1628 | CC0 | [Duit 1628 - Netherlands (Overijssel - Trasisvlania).jpg](https://commons.wikimedia.org/wiki/File:Duit_1628_-_Netherlands_(Overijssel_-_Trasisvlania).jpg) | Own work |
| amsterdam1602 | coin | Duit, Friesland 1686 | CC0 | [Duit 1686 - Netherlands (Friesland - Frisia).jpg](https://commons.wikimedia.org/wiki/File:Duit_1686_-_Netherlands_(Friesland_-_Frisia).jpg) | Own work |
| amsterdam1602 | coin | Duit, Utrecht 1723 | CC0 | [Duit 1723 - Netherlands (Stad Utrecht).jpg](https://commons.wikimedia.org/wiki/File:Duit_1723_-_Netherlands_(Stad_Utrecht).jpg) | Own work |
| amsterdam1602 | coin | Duit, Groningen 1771 | CC0 | [Duit 1771 - Netherlands (Groningen en Ommelanden).jpg](https://commons.wikimedia.org/wiki/File:Duit_1771_-_Netherlands_(Groningen_en_Ommelanden).jpg) | Own work |
| amsterdam1602 | coin | Duit, Zeeland 1779 | CC0 | [Duit 1779 - Netherlands (Zeeland).jpg](https://commons.wikimedia.org/wiki/File:Duit_1779_-_Netherlands_(Zeeland).jpg) | Own work |
| amsterdam1602 | coin | Hollandse duit 1753, obverse | Public domain | [Hollandse duit. 1753. front.jpg](https://commons.wikimedia.org/wiki/File:Hollandse_duit._1753._front.jpg) | Munthandel Verschoor |
| amsterdam1602 | coin | Hollandse duit 1753, reverse | Public domain | [Hollandse duit. 1753. back.jpg](https://commons.wikimedia.org/wiki/File:Hollandse_duit._1753._back.jpg) | Munthandel Verschoor |
| amsterdam1602 | coin | VOC half duit, Holland 1756 | Public domain | [VOC-coin halve duit, Holland 1756.jpg](https://commons.wikimedia.org/wiki/File:VOC-coin_halve_duit,_Holland_1756.jpg) | https://museumrotterdam.nl/collectie/item/8828-H |
| amsterdam1602 | coin | VOC half duit 1756, reverse | CC0 | [½ Duit - VOC, Holland Mint (1756) Reverse.jpg](https://commons.wikimedia.org/wiki/File:%C2%BD_Duit_-_VOC,_Holland_Mint_(1756)_Reverse.jpg) | Halve duit, munt van de VOC, geslagen in Holland ( Museum Rotterdam ). |
| london1720 | coin | Five guineas, George I, obverse | CC0 | [England, George I, 1714-1727 - Five Guineas (obverse) - 1969.206.a - Cleveland Museum of Art.jpg](https://commons.wikimedia.org/wiki/File:England,_George_I,_1714-1727_-_Five_Guineas_(obverse)_-_1969.206.a_-_Cleveland_Museum_of_Art.jpg) | https://clevelandart.org/art/1969.206.a |
| london1720 | coin | Crown, Anne 1703 | Public domain | [Crown, Anna, England, 1703 - Bode-Museum - DSC02769.JPG](https://commons.wikimedia.org/wiki/File:Crown,_Anna,_England,_1703_-_Bode-Museum_-_DSC02769.JPG) | Own work |
| london1720 | coin | Crown, Anne, reverse | Public domain | [Queen Anne crown coin.JPG](https://commons.wikimedia.org/wiki/File:Queen_Anne_crown_coin.JPG) | Own work |
| london1720 | coin | Farthing, Anne 1714 | Public domain | [Anne Farthing 1714.jpg](https://commons.wikimedia.org/wiki/File:Anne_Farthing_1714.jpg) | Own work |
| london1720 | coin | Farthing, George I 1719 | Public domain | [1719 George I farthing.jpg](https://commons.wikimedia.org/wiki/File:1719_George_I_farthing.jpg) | self-made (scanned from my personal collection) |
| london1720 | coin | Crown, George I 1716 | Public domain | [Crown, George I, Great Britain, 1716 - Bode-Museum - DSC02768.jpg](https://commons.wikimedia.org/wiki/File:Crown,_George_I,_Great_Britain,_1716_-_Bode-Museum_-_DSC02768.jpg) | Own work |
| london1720 | coin | Half-crown, Anne | Public domain | [Half-crown of Anne.jpg](https://commons.wikimedia.org/wiki/File:Half-crown_of_Anne.jpg) | Transferred from en.wikipedia to Commons by Mutter Erde using CommonsHelper . |
| paris1720 | note | Billet de 100 livres, Banque de Law 1720 | CC0 | [Billet de 100 livres tournois, Banque de Law, n° 31180, 1er janvier 1720, GB9.jpg](https://commons.wikimedia.org/wiki/File:Billet_de_100_livres_tournois,_Banque_de_Law,_n%C2%B0_31180,_1er_janvier_1720,_GB9.jpg) | https://www.parismuseescollections.paris.fr/fr/musee-carnavalet/oeuvres/billet-de-100-livres-tournois-banque-de-law-ndeg-31180-1er-janvier-1720#infos-principales |
| paris1720 | note | Billet de 50 livres, Banque de Law 1720 | CC0 | [Billet de 50 livres tournois, Banque de Law, n° 242869, 2eme septembre 1720, GB7.jpg](https://commons.wikimedia.org/wiki/File:Billet_de_50_livres_tournois,_Banque_de_Law,_n%C2%B0_242869,_2eme_septembre_1720,_GB7.jpg) | https://www.parismuseescollections.paris.fr/fr/musee-carnavalet/oeuvres/billet-de-50-livres-tournois-banque-de-law-ndeg-242869-2eme-septembre-1720#infos-principales |
| paris1720 | note | Billet de 1000 livres, Banque de Law 1720 | CC0 | [Billet de 1000 livres tournois, Banque de Law, n° 365382, 1er janvier 1720, GB13.jpg](https://commons.wikimedia.org/wiki/File:Billet_de_1000_livres_tournois,_Banque_de_Law,_n%C2%B0_365382,_1er_janvier_1720,_GB13.jpg) | https://www.parismuseescollections.paris.fr/fr/musee-carnavalet/oeuvres/billet-de-1000-livres-tournois-banque-de-law-ndeg-365382-1er-janvier-1720#infos-principales |
| paris1720 | note | Billet de 10 livres, Banque de Law 1720 | CC0 | [Billet de 10 livres tournois, Banque de Law, n° 2387569, 1er janvier 1720, GB4.jpg](https://commons.wikimedia.org/wiki/File:Billet_de_10_livres_tournois,_Banque_de_Law,_n%C2%B0_2387569,_1er_janvier_1720,_GB4.jpg) | https://www.parismuseescollections.paris.fr/fr/musee-carnavalet/oeuvres/billet-de-10-livres-tournois-banque-de-law-ndeg-2387569-1er-janvier-1720#infos-principales |
| paris1720 | note | Banque Royale 100 livres 1720 | Public domain | [FRA-A17b-La Banque Royale-100 livres Tournois (1720).jpg](https://commons.wikimedia.org/wiki/File:FRA-A17b-La_Banque_Royale-100_livres_Tournois_(1720).jpg) | Image by Godot13 |
| paris1720 | note | Banque Royale 10 livres 1720 | Public domain | [FRA-A20a-La Banque Royale-10 livres Tournois (1720).jpg](https://commons.wikimedia.org/wiki/File:FRA-A20a-La_Banque_Royale-10_livres_Tournois_(1720).jpg) | Image by Godot13 |
| paris1720 | coin | Louis d'or aux insignes 1705 | CC0 | [Louis d'or aux insignes de Louis XIV, 1704-1705, NM117.jpg](https://commons.wikimedia.org/wiki/File:Louis_d%27or_aux_insignes_de_Louis_XIV,_1704-1705,_NM117.jpg) | https://www.parismuseescollections.paris.fr/fr/musee-carnavalet/oeuvres/louis-d-or-aux-insignes-de-louis-xiv-1704-1705#infos-principales |
| paris1720 | coin | Louis d'or au soleil 1709 | CC0 | [Louis d'or au soleil de Louis XIV, 1709, NM119.jpg](https://commons.wikimedia.org/wiki/File:Louis_d%27or_au_soleil_de_Louis_XIV,_1709,_NM119.jpg) | https://www.parismuseescollections.paris.fr/fr/musee-carnavalet/oeuvres/louis-d-or-au-soleil-de-louis-xiv-1709#infos-principales |
| paris1720 | coin | Double louis d'or à l'écu 1690 | CC0 | [Double louis d'or à l'écu de Louis XIV, 1690, NM108.jpg](https://commons.wikimedia.org/wiki/File:Double_louis_d%27or_%C3%A0_l%27%C3%A9cu_de_Louis_XIV,_1690,_NM108.jpg) | https://www.parismuseescollections.paris.fr/fr/musee-carnavalet/oeuvres/double-louis-d-or-a-l-ecu-de-louis-xiv-1690#infos-principales |
| paris1720 | coin | Louis d'or à l'écu 1690 | CC0 | [Louis d'or à l'écu de Louis XIV, 1690, NM109.jpg](https://commons.wikimedia.org/wiki/File:Louis_d%27or_%C3%A0_l%27%C3%A9cu_de_Louis_XIV,_1690,_NM109.jpg) | https://www.parismuseescollections.paris.fr/fr/musee-carnavalet/oeuvres/louis-d-or-a-l-ecu-de-louis-xiv-1690#infos-principales |
| paris1720 | coin | Louis d'or juvénile 1662 | CC0 | [Louis d'or juvénile lauré de Louis XIV, 1662, NM105.jpg](https://commons.wikimedia.org/wiki/File:Louis_d%27or_juv%C3%A9nile_laur%C3%A9_de_Louis_XIV,_1662,_NM105.jpg) | https://www.parismuseescollections.paris.fr/fr/musee-carnavalet/oeuvres/louis-d-or-juvenile-laure-de-louis-xiv-1662#infos-principales |
| paris1720 | coin | Écu d'or, Paris 1653 | Public domain | [Monnaie - France, Louis XIV, écu d'or, Paris, 1653 - btv1b112986383 (1 of 2).jpg](https://commons.wikimedia.org/wiki/File:Monnaie_-_France,_Louis_XIV,_%C3%A9cu_d%27or,_Paris,_1653_-_btv1b112986383_(1_of_2).jpg) | Bibliothèque nationale de France |
| vienna1873 | note | 1 Gulden, Staats-Central-Casse 1866 | Public domain | [1 Gulden - K.K. Staats-Central-Casse (1866) Bisco5 01.jpg](https://commons.wikimedia.org/wiki/File:1_Gulden_-_K.K._Staats-Central-Casse_(1866)_Bisco5_01.jpg) | Austria 1 Gulden Currency Banknote 1866 XF. - bisco5 (30707). - 100% positive feedback. - $ 90.00 + $ 13.95 Shipping. - 15 bids | Ended. - About this item. - Item Number. - 3852644 |
| vienna1873 | note | 100 Gulden 1863 | Public domain | [GOW 100 Gulden 1863 obverse.JPG](https://commons.wikimedia.org/wiki/File:GOW_100_Gulden_1863_obverse.JPG) | http://www.geldschein.at/galeriebilder/PA90Vs.JPG |
| vienna1873 | note | 10 Gulden, Austrian Empire 1863 | Public domain | [10 Guilders - Austrian Empire (1863) Bobbsta2008.jpg](https://commons.wikimedia.org/wiki/File:10_Guilders_-_Austrian_Empire_(1863)_Bobbsta2008.jpg) | https://www.ebay.com/itm/255387569952?hash=item3b76490f20:g:XMMAAOSwu4RiC3jt&amp;amdata=enc%3AAQAIAAAA4P0REmoVqhR%2BUUBw4d%2FdANe%2F4xd73W7FWUTFWx6PXaCRBi2zwVzh22%2FUvfmQ7R2jjioeiP |
| vienna1873 | note | 10 Gulden, Austria 1863 | Public domain | [AUS-A89-Austria-10 Gulden (1863).jpg](https://commons.wikimedia.org/wiki/File:AUS-A89-Austria-10_Gulden_(1863).jpg) | Image by Godot13 |
| vienna1873 | coin | Vereinsthaler 1867, reverse | Public domain | [Vereinsmuenze 1 Thaler Franz Joseph 1867 A reverse.jpg](https://commons.wikimedia.org/wiki/File:Vereinsmuenze_1_Thaler_Franz_Joseph_1867_A_reverse.jpg) | photo of an obsolete coin |
| vienna1873 | coin | 10 Kreuzer, Vienna 1872 | CC0 | [10 Kreuzer, 1872, Wenen, Franz-Joseph I, Habsburgs Rijk. 1872 barcode 800000092138.jpg](https://commons.wikimedia.org/wiki/File:10_Kreuzer,_1872,_Wenen,_Franz-Joseph_I,_Habsburgs_Rijk._1872_barcode_800000092138.jpg) | https://lib.ugent.be/catalog/rug01:002284653/items/800000092138 |
| vienna1873 | coin | Vereinsthaler, Franz Joseph 1867 | Public domain | [Vereinsmuenze 1 Thaler Franz Joseph 1867 A obverse.jpg](https://commons.wikimedia.org/wiki/File:Vereinsmuenze_1_Thaler_Franz_Joseph_1867_A_obverse.jpg) | photo of an obsolete coin |
| vienna1873 | coin | Double Vereinsthaler 1867 | Public domain | [Vereinsmuenze 2 Thaler Franz Joseph 1867 A obverse.jpg](https://commons.wikimedia.org/wiki/File:Vereinsmuenze_2_Thaler_Franz_Joseph_1867_A_obverse.jpg) | photo of an obsolete coin |
| vienna1873 | coin | Double Vereinsthaler, Südbahn 1857 | Public domain | [Vereinsmuenze 2 Thaler Franz Joseph 1857 A Südbahn obverse.jpg](https://commons.wikimedia.org/wiki/File:Vereinsmuenze_2_Thaler_Franz_Joseph_1857_A_S%C3%BCdbahn_obverse.jpg) | photo of an obsolete coin |
| vienna1873 | coin | 5 Centesimi, Lombardy-Venetia 1852 | CC0 | [5 Centesimi, 1852, Milaan, Franz-Joseph I, Lombardije-Venetië 1852 barcode 800000092114.jpg](https://commons.wikimedia.org/wiki/File:5_Centesimi,_1852,_Milaan,_Franz-Joseph_I,_Lombardije-Veneti%C3%AB_1852_barcode_800000092114.jpg) | https://lib.ugent.be/catalog/rug01:002284629/items/800000092114 |
| berlin1923 | note | Reichsbanknote 100 Million Mark 1923 | Public domain | [GER-107-Reichsbanknote-100 Million Mark (1923).jpg](https://commons.wikimedia.org/wiki/File:GER-107-Reichsbanknote-100_Million_Mark_(1923).jpg) | Image by Godot13 |
| berlin1923 | note | Reichsbanknote 10 Million Mark 1923 | Public domain | [GER-96-Reichsbanknote-10 Million Mark (1923).jpg](https://commons.wikimedia.org/wiki/File:GER-96-Reichsbanknote-10_Million_Mark_(1923).jpg) | Image by Godot13 |
| berlin1923 | note | Reichsbanknote 50 Million Mark 1923 | Public domain | [GER-98a-Reichsbanknote-50 Million Mark (1923).jpg](https://commons.wikimedia.org/wiki/File:GER-98a-Reichsbanknote-50_Million_Mark_(1923).jpg) | Image by Godot13 |
| berlin1923 | note | Reichsbanknote 20 Million Mark 1923 | Public domain | [GER-97b-Reichsbanknote-20 Million Mark (1923).jpg](https://commons.wikimedia.org/wiki/File:GER-97b-Reichsbanknote-20_Million_Mark_(1923).jpg) | Image by Godot13 |
| berlin1923 | note | Reichsbanknote 2 Million Mark 1923 | Public domain | [GER-89-Reichsbanknote-2 Million Mark (1923).jpg](https://commons.wikimedia.org/wiki/File:GER-89-Reichsbanknote-2_Million_Mark_(1923).jpg) | Image by Godot13 |
| berlin1923 | note | Reichsbanknote 1 Million Mark 1923 | Public domain | [GER-93-Reichsbanknote-1 Million Mark (1923).jpg](https://commons.wikimedia.org/wiki/File:GER-93-Reichsbanknote-1_Million_Mark_(1923).jpg) | Image by Godot13 |
| berlin1923 | note | Reichsbanknote 20 000 Mark 1923 | Public domain | [GER-85-Reichsbanknote-20000 Mark (1923).jpg](https://commons.wikimedia.org/wiki/File:GER-85-Reichsbanknote-20000_Mark_(1923).jpg) | Image by Godot13 |
| berlin1923 | note | Reichsbanknote 5 Million Mark 1923 | Public domain | [GER-90-Reichsbanknote-5 Million Mark (1923).jpg](https://commons.wikimedia.org/wiki/File:GER-90-Reichsbanknote-5_Million_Mark_(1923).jpg) | Image by Godot13 |
| berlin1923 | note | Reichsbanknote 500 000 Mark 1923 | Public domain | [GER-88-Reichsbanknote-500000 Mark (1923).jpg](https://commons.wikimedia.org/wiki/File:GER-88-Reichsbanknote-500000_Mark_(1923).jpg) | Image by Godot13 |
| berlin1923 | note | Reichsbanknote 100 000 Mark 1923 | Public domain | [GER-83-Reichsbanknote-100000 Mark (1923).jpg](https://commons.wikimedia.org/wiki/File:GER-83-Reichsbanknote-100000_Mark_(1923).jpg) | Image by Godot13 |
| berlin1923 | note | Reichsbanknote 1 Billion Mark 1923 | Public domain | [GER-114-Reichsbanknote-1 Billion Mark (1923).jpg](https://commons.wikimedia.org/wiki/File:GER-114-Reichsbanknote-1_Billion_Mark_(1923).jpg) | Image by Godot13 |
| berlin1923 | note | Reichsbanknote 10 Billion Mark 1923 | Public domain | [GER-116-Reichsbanknote-10 Billion Mark (1923).jpg](https://commons.wikimedia.org/wiki/File:GER-116-Reichsbanknote-10_Billion_Mark_(1923).jpg) | Image by Godot13 |
| berlin1923 | note | Reichsbanknote 500 Billion Mark 1923 | Public domain | [GER-127a-Reichsbanknote-500 Billion Mark (1923).jpg](https://commons.wikimedia.org/wiki/File:GER-127a-Reichsbanknote-500_Billion_Mark_(1923).jpg) | Image by Godot13 |
| berlin1923 | note | Reichsbanknote 1 Trillion Mark 1923 | Public domain | [GER-134-Reichsbanknote-1 Trillion Mark (1923).jpg](https://commons.wikimedia.org/wiki/File:GER-134-Reichsbanknote-1_Trillion_Mark_(1923).jpg) | Image by Godot13 |
| newyork1929 | note | US $20 Federal Reserve Note 1928 | Public domain | [US-$20-FRN-1928-Fr-2050-G.jpg](https://commons.wikimedia.org/wiki/File:US-$20-FRN-1928-Fr-2050-G.jpg) | Image by Godot13 |
| newyork1929 | note | US $10 Gold Certificate 1928 | Public domain | [US-$10-GC-1928-Fr-2400.jpg](https://commons.wikimedia.org/wiki/File:US-$10-GC-1928-Fr-2400.jpg) | Image by Godot13 |
| newyork1929 | note | US $5 Legal Tender 1928 | Public domain | [US-$5-LT-1928-Fr.1525.jpg](https://commons.wikimedia.org/wiki/File:US-$5-LT-1928-Fr.1525.jpg) | Image by Godot13 as part of a digitization project at the Smithsonian. |
| newyork1929 | note | US $1 Silver Certificate 1928 | Public domain | [US-$1-SC-1928-Fr.1600.jpg](https://commons.wikimedia.org/wiki/File:US-$1-SC-1928-Fr.1600.jpg) | Image by Godot13 |
| newyork1929 | note | US $2 Legal Tender 1928 | Public domain | [US-$2-LT-1928-Fr.1501.jpg](https://commons.wikimedia.org/wiki/File:US-$2-LT-1928-Fr.1501.jpg) | Image by Godot13 |
| newyork1929 | note | US $100 Gold Certificate 1928 | Public domain | [US-$100-GC-1928-Fr-2405.jpg](https://commons.wikimedia.org/wiki/File:US-$100-GC-1928-Fr-2405.jpg) | Image by Godot13 |
| newyork1929 | note | US $1 000 Federal Reserve Note 1928 | Public domain | [US-$1000-FRN-1928-Fr-2210g.jpg](https://commons.wikimedia.org/wiki/File:US-$1000-FRN-1928-Fr-2210g.jpg) | Image by Godot13 |
| newyork1929 | note | US $500 Federal Reserve Note 1928 | Public domain | [US-$500-FRN-1928-Fr-2200g.jpg](https://commons.wikimedia.org/wiki/File:US-$500-FRN-1928-Fr-2200g.jpg) | Image by Godot13 |
| newyork1929 | coin | Double eagle $20, 1927, obverse | Public domain | [Monnaie - Etats-Unis, 20 dollars, 1927 - btv1b11336520f (1 of 2).jpg](https://commons.wikimedia.org/wiki/File:Monnaie_-_Etats-Unis,_20_dollars,_1927_-_btv1b11336520f_(1_of_2).jpg) | Bibliothèque nationale de France |
| newyork1929 | coin | Double eagle $20, 1927, reverse | Public domain | [Monnaie - Etats-Unis, 20 dollars, 1927 - btv1b11336520f (2 of 2).jpg](https://commons.wikimedia.org/wiki/File:Monnaie_-_Etats-Unis,_20_dollars,_1927_-_btv1b11336520f_(2_of_2).jpg) | Bibliothèque nationale de France |
| newyork1929 | coin | Buffalo nickel 1913, obverse | Public domain | [Buffalo Nickel 1913 Type 1 Obverse.png](https://commons.wikimedia.org/wiki/File:Buffalo_Nickel_1913_Type_1_Obverse.png) | Actual coin |
| newyork1929 | coin | Buffalo nickel 1913, reverse | Public domain | [Buffalo Nickel 1913 Type 1 Reverse.png](https://commons.wikimedia.org/wiki/File:Buffalo_Nickel_1913_Type_1_Reverse.png) | Actual coin |
| newyork1929 | coin | Indian Head nickel, obverse | Public domain | [Indian Head Buffalo Obverse.jpg](https://commons.wikimedia.org/wiki/File:Indian_Head_Buffalo_Obverse.jpg) | 1935_Indian_Head_Buffalo_Nickel.jpg |
| newyork1929 | coin | Indian Head nickel, reverse | Public domain | [Indian Head Buffalo Reverse.jpg](https://commons.wikimedia.org/wiki/File:Indian_Head_Buffalo_Reverse.jpg) | 1935_Indian_Head_Buffalo_Nickel.jpg |
| budapest1946 | note | 100 million B-pengő 1946 | Public domain | [HUP 100MB 1946 obverse.jpg](https://commons.wikimedia.org/wiki/File:HUP_100MB_1946_obverse.jpg) | Originally from hu.wikipedia ; description page is/was here .Original uploader was User:Timur lenk at hu.wikipedia |
| budapest1946 | note | 1 000 million B-pengő 1946, reverse | Public domain | [HUP 1000MB 1946 reverse.jpg](https://commons.wikimedia.org/wiki/File:HUP_1000MB_1946_reverse.jpg) | Own work : scan of an obsolete banknote Timur lenk 2006 |
| budapest1946 | note | 100 000 B-pengő 1946 | Public domain | [HUP 100000B 1946 obverse.jpg](https://commons.wikimedia.org/wiki/File:HUP_100000B_1946_obverse.jpg) | Originally from hu.wikipedia ; description page is/was here .Original uploader was User:Timur lenk at hu.wikipedia |
| budapest1946 | note | 100 000 milpengő 1946 | Public domain | [HUP 100000mil 1946 obverse.jpg](https://commons.wikimedia.org/wiki/File:HUP_100000mil_1946_obverse.jpg) | Originally from hu.wikipedia ; description page is/was here .Original uploader was User:Timur lenk at hu.wikipedia |
| budapest1946 | note | 10 000 B-pengő 1946, reverse | Public domain | [HUP 10000B 1946 reverse.jpg](https://commons.wikimedia.org/wiki/File:HUP_10000B_1946_reverse.jpg) | Originally from hu.wikipedia ; description page is/was here . Original uploader was User:Timur lenk at hu.wikipedia |
| budapest1946 | note | 10 000 milpengő 1946, reverse | Public domain | [HUP 10000mil 1946 reverse.jpg](https://commons.wikimedia.org/wiki/File:HUP_10000mil_1946_reverse.jpg) | Originally from hu.wikipedia ; description page is/was here . Original uploader was User:Timur lenk at hu.wikipedia |
| budapest1946 | note | 1 000 milpengő 1946 | Public domain | [HUP 1000M 1946 obverse.jpg](https://commons.wikimedia.org/wiki/File:HUP_1000M_1946_obverse.jpg) | Originally from hu.wikipedia ; description page is/was here .Original uploader was User:Timur lenk at hu.wikipedia |
| budapest1946 | note | 1 000 million milpengő 1946 | Public domain | [HUP 1000Mmil 1946 obverse.jpg](https://commons.wikimedia.org/wiki/File:HUP_1000Mmil_1946_obverse.jpg) | Originally from hu.wikipedia ; description page is/was here .Original uploader was User:Timur lenk at hu.wikipedia |
| budapest1946 | note | 100 million milpengő 1946 | Public domain | [HUP 100Mmil 1946 obverse.jpg](https://commons.wikimedia.org/wiki/File:HUP_100Mmil_1946_obverse.jpg) | Originally from hu.wikipedia ; description page is/was here .Original uploader was User:Timur lenk at hu.wikipedia |
| budapest1946 | note | 10 million B-pengő 1946 | Public domain | [HUP 10MB 1946 obverse.jpg](https://commons.wikimedia.org/wiki/File:HUP_10MB_1946_obverse.jpg) | Originally from hu.wikipedia ; description page is/was here .Original uploader was User:Timur lenk at hu.wikipedia |
| budapest1946 | note | 10 million milpengő 1946 | Public domain | [HUP 10Mmil 1946 obverse.jpg](https://commons.wikimedia.org/wiki/File:HUP_10Mmil_1946_obverse.jpg) | Originally from hu.wikipedia ; description page is/was here .Original uploader was User:Timur lenk at hu.wikipedia |
| budapest1946 | note | 1 million B-pengő 1946 | Public domain | [HUP 1MB 1946 obverse.jpg](https://commons.wikimedia.org/wiki/File:HUP_1MB_1946_obverse.jpg) | Originally from hu.wikipedia ; description page is/was here .Original uploader was User:Timur lenk at hu.wikipedia |
| budapest1946 | note | 1 million milpengő 1946 | Public domain | [HUP 1Mmil 1946 obverse.jpg](https://commons.wikimedia.org/wiki/File:HUP_1Mmil_1946_obverse.jpg) | Originally from hu.wikipedia ; description page is/was here .Original uploader was User:Timur lenk at hu.wikipedia |
| budapest1946 | note | 10 million pengő 1945 | Public domain | [HUP 10M 1945 obverse.jpg](https://commons.wikimedia.org/wiki/File:HUP_10M_1945_obverse.jpg) | Originally from hu.wikipedia ; description page is/was here .Original uploader was User:Timur lenk at hu.wikipedia |
| tokyo1989 | note | 1 000 yen, Series D, front | Public domain | [Series D 1K Yen Bank of Japan note - front.jpg](https://commons.wikimedia.org/wiki/File:Series_D_1K_Yen_Bank_of_Japan_note_-_front.jpg) | Own work |
| tokyo1989 | note | 1 000 yen, Series D, back | Public domain | [Series D 1K Yen Bank of Japan note - back.jpg](https://commons.wikimedia.org/wiki/File:Series_D_1K_Yen_Bank_of_Japan_note_-_back.jpg) | Own work |
| tokyo1989 | note | 5 000 yen, Series D, front | Public domain | [Series D 5K Yen bank of japan note - front.jpg](https://commons.wikimedia.org/wiki/File:Series_D_5K_Yen_bank_of_japan_note_-_front.jpg) | Own work |
| tokyo1989 | note | 5 000 yen, Series D, back | Public domain | [Series D 5K Yen bank of japan note - back.jpg](https://commons.wikimedia.org/wiki/File:Series_D_5K_Yen_bank_of_japan_note_-_back.jpg) | Own work |
| tokyo1989 | note | 10 000 yen, Series D, front | Public domain | [Series D 10K Yen Bank of Japan note - front.jpg](https://commons.wikimedia.org/wiki/File:Series_D_10K_Yen_Bank_of_Japan_note_-_front.jpg) | Own work |
| tokyo1989 | note | 10 000 yen, Series D, back | Public domain | [Series D 10K Yen Bank of Japan note - back.jpg](https://commons.wikimedia.org/wiki/File:Series_D_10K_Yen_Bank_of_Japan_note_-_back.jpg) | Own work |
| tokyo1989 | coin | 500 yen, obverse | Public domain | [500 Yen Vorderseite.jpg](https://commons.wikimedia.org/wiki/File:500_Yen_Vorderseite.jpg) | This image has been extracted from another file |
| tokyo1989 | coin | 500 yen, reverse | Public domain | [500 Yen Rückseite.jpg](https://commons.wikimedia.org/wiki/File:500_Yen_R%C3%BCckseite.jpg) | This image has been extracted from another file |
| tokyo1989 | coin | 100 yen, obverse | Public domain | [100 Yen Vorderseite.jpg](https://commons.wikimedia.org/wiki/File:100_Yen_Vorderseite.jpg) | File:100yen-S42.jpg |
| tokyo1989 | coin | 100 yen, reverse | Public domain | [100 Yen Rückseite.jpg](https://commons.wikimedia.org/wiki/File:100_Yen_R%C3%BCckseite.jpg) | File:100yen-S42.jpg |
| tokyo1989 | coin | 10 yen, obverse | Public domain | [10 Yen Vorderseite.jpg](https://commons.wikimedia.org/wiki/File:10_Yen_Vorderseite.jpg) | File:10yen-S34.jpg |
| tokyo1989 | coin | 10 yen, reverse | Public domain | [10 Yen Rückseite.jpg](https://commons.wikimedia.org/wiki/File:10_Yen_R%C3%BCckseite.jpg) | File:10yen-S34.jpg |
| tokyo1989 | coin | 1 yen, reverse | Public domain | [1 Yen Rückseite.jpg](https://commons.wikimedia.org/wiki/File:1_Yen_R%C3%BCckseite.jpg) | File:1yen_showa64.jpg |
| tokyo1989 | coin | 1 yen, current obverse | CC0 | [令和5年製1円硬貨.jpg](https://commons.wikimedia.org/wiki/File:%E4%BB%A4%E5%92%8C5%E5%B9%B4%E8%A3%BD1%E5%86%86%E7%A1%AC%E8%B2%A8.jpg) | Own work |
| mexico1994 | note | 10 pesos, Mexico | Public domain | [MEXICO 10 PESOS BANKNOTE.jpg](https://commons.wikimedia.org/wiki/File:MEXICO_10_PESOS_BANKNOTE.jpg) | http://coinsbanknotesworld.blogspot.com/2013/07/Mexico-banknotes-10-Pesos-note-1915-Money-Mexican-Revolution.html |
| mexico1994 | note | 1 peso, Banco Oriental de México 1914 | Public domain | [1 Peso - Banco Oriental de Mexico, Puebla, Mexico (10.04.1914 N.N. CCCXIII) Anything Anywhere.png](https://commons.wikimedia.org/wiki/File:1_Peso_-_Banco_Oriental_de_Mexico,_Puebla,_Mexico_(10.04.1914_N.N._CCCXIII)_Anything_Anywhere.png) | MEXICO - I had written in a World Coin News article that Mexico has been one of the great coin issuing countries of the world. It has been no slouch in paper money either. Starting |
| mexico1994 | note | 5 pesos, Banco de Chihuahua 1913 | Public domain | [5 Pesos - Banco del Estado de Chihuahua, Chihuahua, Mexico (1913) Anything Anywhere.png](https://commons.wikimedia.org/wiki/File:5_Pesos_-_Banco_del_Estado_de_Chihuahua,_Chihuahua,_Mexico_(1913)_Anything_Anywhere.png) | MEXICO - I had written in a World Coin News article that Mexico has been one of the great coin issuing countries of the world. It has been no slouch in paper money either. Starting |
| mexico1994 | note | 100 pesos, Banco de Chihuahua 1913 | Public domain | [100 Pesos - Banco del Estado de Chihuahua, Chihuahua, Mexico (1913) Anything Anywhere.png](https://commons.wikimedia.org/wiki/File:100_Pesos_-_Banco_del_Estado_de_Chihuahua,_Chihuahua,_Mexico_(1913)_Anything_Anywhere.png) | MEXICO - I had written in a World Coin News article that Mexico has been one of the great coin issuing countries of the world. It has been no slouch in paper money either. Starting |
| mexico1994 | note | 50 pesos, Sonora 1915 | Public domain | [50 Pesos - Sonora, Mexico (01.03.1915) Anything Anywhere.png](https://commons.wikimedia.org/wiki/File:50_Pesos_-_Sonora,_Mexico_(01.03.1915)_Anything_Anywhere.png) | MEXICO - I had written in a World Coin News article that Mexico has been one of the great coin issuing countries of the world. It has been no slouch in paper money either. Starting |
| mexico1994 | coin | 8 reales, Durango 1892 | CC0 | [8 reales Mexico 1892 DoJPMS.jpg](https://commons.wikimedia.org/wiki/File:8_reales_Mexico_1892_DoJPMS.jpg) | Own work |
| mexico1994 | coin | 20 pesos, Mexico 1866 | Public domain | [Mexico 1866 20 Pesos.jpg](https://commons.wikimedia.org/wiki/File:Mexico_1866_20_Pesos.jpg) | National Museum of American History |
| mexico1994 | coin | 8 reales, Philip V | Public domain | [Philip V Coin silver, 8 Reales Mexico.jpg](https://commons.wikimedia.org/wiki/File:Philip_V_Coin_silver,_8_Reales_Mexico.jpg) | Transferred from en.wikipedia to Commons. |
| mexico1994 | coin | 1 peso, Mexico 1924 | Public domain | [1 peso de México de 1924 (anverso y reverso).JPG](https://commons.wikimedia.org/wiki/File:1_peso_de_M%C3%A9xico_de_1924_(anverso_y_reverso).JPG) | Mi colección de monedas |
| moscow1998 | note | 5 rubles note, 1997 | Public domain | [Banknote 5 rubles (1997) front.jpg](https://commons.wikimedia.org/wiki/File:Banknote_5_rubles_(1997)_front.jpg) | scanned by Vizu note from own personal collection |
| moscow1998 | note | 10 rubles 1997 | Public domain | [Banknote 10 rubles (1997) front.jpg](https://commons.wikimedia.org/wiki/File:Banknote_10_rubles_(1997)_front.jpg) | source |
| moscow1998 | note | 50 rubles 1997 | Public domain | [Banknote 50 rubles (1997) front.jpg](https://commons.wikimedia.org/wiki/File:Banknote_50_rubles_(1997)_front.jpg) | source |
| moscow1998 | note | 100 rubles 1997 | Public domain | [Banknote 100 rubles (1997) front.jpg](https://commons.wikimedia.org/wiki/File:Banknote_100_rubles_(1997)_front.jpg) | Source |
| moscow1998 | note | 500 rubles 1997 | Public domain | [Banknote 500 rubles (1997) front.jpg](https://commons.wikimedia.org/wiki/File:Banknote_500_rubles_(1997)_front.jpg) | Self-scanned |
| moscow1998 | note | 1 000 rubles 1997 | Public domain | [Banknote 1000 rubles (1997) front.jpg](https://commons.wikimedia.org/wiki/File:Banknote_1000_rubles_(1997)_front.jpg) | Self-scanned |
| moscow1998 | note | 5 000 rubles 1997 | Public domain | [Banknote 5000 rubles (1997) front.jpg](https://commons.wikimedia.org/wiki/File:Banknote_5000_rubles_(1997)_front.jpg) | Self-scanned |
| moscow1998 | coin | 5 rubles coin, 1997 | Public domain | [5 ruble coin 1997.png](https://commons.wikimedia.org/wiki/File:5_ruble_coin_1997.png) | Transferred from en.wikipedia to Commons by Sreejithk2000 using CommonsHelper . |
| moscow1998 | coin | 1 ruble 1997, obverse | Public domain | [Russian ruble (1 ruble coin) obverse, emblem of the Central Bank (Bank of Russia) 1997.jpg](https://commons.wikimedia.org/wiki/File:Russian_ruble_(1_ruble_coin)_obverse,_emblem_of_the_Central_Bank_(Bank_of_Russia)_1997.jpg) | Scan from the original work by Bogunilia |
| moscow1998 | coin | 5 rubles 1997, specimen | Public domain | [5 рублей РФ 1997 г.jpg](https://commons.wikimedia.org/wiki/File:5_%D1%80%D1%83%D0%B1%D0%BB%D0%B5%D0%B9_%D0%A0%D0%A4_1997_%D0%B3.jpg) | http://www.russian-money.ru/ |
| moscow1998 | coin | 1 ruble 1998 | Public domain | [Russia-1998-Coin-1.jpg](https://commons.wikimedia.org/wiki/File:Russia-1998-Coin-1.jpg) | — |
| moscow1998 | coin | 5 rubles 2008 | Public domain | [5 RUB (2008).png](https://commons.wikimedia.org/wiki/File:5_RUB_(2008).png) | Own Processing |
| moscow1998 | note | 500 rubles 2004 | Public domain | [Banknote 500 rubles 2004 front.jpg](https://commons.wikimedia.org/wiki/File:Banknote_500_rubles_2004_front.jpg) | scanned from personal collection by User:Putnik |
| moscow1998 | note | 1 000 rubles 2004, reverse | Public domain | [Banknote 1000 rubles 2004 back.jpg](https://commons.wikimedia.org/wiki/File:Banknote_1000_rubles_2004_back.jpg) | Self-scanned |
| newyork2008 | note | US $5 Series 2006, obverse | Public domain | [US $5 Series 2006 obverse.jpg](https://commons.wikimedia.org/wiki/File:US_$5_Series_2006_obverse.jpg) | Self-scanned |
| newyork2008 | note | US $5 Series 2006, reverse | Public domain | [US $5 Series 2006 reverse.jpg](https://commons.wikimedia.org/wiki/File:US_$5_Series_2006_reverse.jpg) | Self-scanned |
| newyork2008 | note | US $50 Series 2004, front | Public domain | [50 USD Series 2004 Note Front.jpg](https://commons.wikimedia.org/wiki/File:50_USD_Series_2004_Note_Front.jpg) | Own work |
| newyork2008 | note | US $50 Series 2004, back | Public domain | [50 USD Series 2004 Note Back.jpg](https://commons.wikimedia.org/wiki/File:50_USD_Series_2004_Note_Back.jpg) | — |
| newyork2008 | note | US $100 Series 2006, front | Public domain | [Usdollar100front.jpg](https://commons.wikimedia.org/wiki/File:Usdollar100front.jpg) | — |
| newyork2008 | coin | American Buffalo $10 2008, obverse | Public domain | [2008 American Buffalo $10 quarter ounce proof coin (obverse).jpg](https://commons.wikimedia.org/wiki/File:2008_American_Buffalo_$10_quarter_ounce_proof_coin_(obverse).jpg) | https://www.pcgs.com/coinfacts/category/bullion-coins/gold-buffalos/1651 |
| newyork2008 | coin | American Buffalo $10 2008, reverse | Public domain | [2008 American Buffalo $10 quarter ounce proof coin (reverse).jpg](https://commons.wikimedia.org/wiki/File:2008_American_Buffalo_$10_quarter_ounce_proof_coin_(reverse).jpg) | https://www.pcgs.com/coinfacts/category/bullion-coins/gold-buffalos/1651 |
| newyork2008 | coin | Oklahoma quarter 2008 | Public domain | [2008 OK Proof.png](https://commons.wikimedia.org/wiki/File:2008_OK_Proof.png) | http://www.usmint.gov/pressroom/index.cfm?flash=yes&amp;action=photo United States Mint |
| newyork2008 | coin | New Mexico quarter 2008 | Public domain | [2008 NM Proof.png](https://commons.wikimedia.org/wiki/File:2008_NM_Proof.png) | http://www.usmint.gov/pressroom/index.cfm?flash=yes&amp;action=photo United States Mint |
| newyork2008 | coin | Arizona quarter 2008 | Public domain | [2008 AZ Proof.png](https://commons.wikimedia.org/wiki/File:2008_AZ_Proof.png) | http://www.usmint.gov/pressroom/index.cfm?flash=yes&amp;action=photo United States Mint Removed background, cropped, and converted to PNG with Microsoft Photo Editor. |
| newyork2008 | coin | Alaska quarter 2008 | Public domain | [2008 AK Proof.png](https://commons.wikimedia.org/wiki/File:2008_AK_Proof.png) | http://www.usmint.gov/pressroom/index.cfm?flash=yes&amp;action=photo United States Mint Removed background, cropped, and converted to PNG with Microsoft Photo Editor. |
| newyork2008 | coin | Hawaii quarter 2008 | Public domain | [2008 HI Proof.png](https://commons.wikimedia.org/wiki/File:2008_HI_Proof.png) | http://www.usmint.gov/pressroom/index.cfm?flash=yes&amp;action=photo United States Mint |
| newyork2008 | coin | Sacagawea dollar 2003 | Public domain | [2003 Sacagawea Rev.png](https://commons.wikimedia.org/wiki/File:2003_Sacagawea_Rev.png) | United States Mint Historical Image Library |
| newyork2008 | coin | Native American dollar 2009 | Public domain | [2009NativeAmericanRev.jpg](https://commons.wikimedia.org/wiki/File:2009NativeAmericanRev.jpg) | United States Mint Historical Image Library |
| bitcoin2026 | coin | Bitcoin mark, round | CC0 | [Bitcoin logo.webp](https://commons.wikimedia.org/wiki/File:Bitcoin_logo.webp) | Own work |
| bitcoin2026 | coin | Bitcoin mark, struck | Public domain | [Bitcoin Logo.png](https://commons.wikimedia.org/wiki/File:Bitcoin_Logo.png) | Official Site |
| genoa1622 | coin | Scudo d'oro, Genoa 1541 | Public domain | [1 Scudo D'oro, Genoa Republic, Italy, 1541.jpg](https://commons.wikimedia.org/wiki/File:1_Scudo_D%27oro,_Genoa_Republic,_Italy,_1541.jpg) | https://americanhistory.si.edu/collections/object/nmah_945198 |
| genoa1622 | coin | Scudo di Gianandrea Doria 1600 | Public domain | [Scudo di Gianandrea Doria 1600.jpg](https://commons.wikimedia.org/wiki/File:Scudo_di_Gianandrea_Doria_1600.jpg) | immagine scannerizzata da "Le monete dei principi Doria", di A. Olivieri, Genova 1902 |
| genoa1622 | coin | Genoa, Münzkabinett | Public domain | [Genua- Stadt - Münzkabinett, Berlin - 5506751.jpg](https://commons.wikimedia.org/wiki/File:Genua-_Stadt_-_M%C3%BCnzkabinett,_Berlin_-_5506751.jpg) | Onlinesammlung der Staatlichen Museen zu Berlin: 2365584 |
| genoa1622 | coin | 1 lira, Genoa 1825 | Public domain | [Carlo Felice 1 lira genova.jpg](https://commons.wikimedia.org/wiki/File:Carlo_Felice_1_lira_genova.jpg) | Unknown source Unknown source |
| boston1775 | note | Continental $1, 17 Feb 1776 | Public domain | [Continental Currency $1 banknote obverse (February 17, 1776).jpg](https://commons.wikimedia.org/wiki/File:Continental_Currency_$1_banknote_obverse_(February_17,_1776).jpg) | https://coins.nd.edu/ColCurrency/CurrencyText/CC-02-17-76b.html |
| boston1775 | note | Continental $2, 17 Feb 1776 | Public domain | [Continental Currency $2 banknote obverse (February 17, 1776).jpg](https://commons.wikimedia.org/wiki/File:Continental_Currency_$2_banknote_obverse_(February_17,_1776).jpg) | https://coins.nd.edu/ColCurrency/CurrencyText/CC-02-17-76b.html |
| boston1775 | note | Continental $3, 10 May 1775 | Public domain | [Continental Currency $3 banknote obverse (May 10, 1775).jpg](https://commons.wikimedia.org/wiki/File:Continental_Currency_$3_banknote_obverse_(May_10,_1775).jpg) | https://coins.nd.edu/ColCurrency/CurrencyText/CC-05-10-75a.html |
| boston1775 | note | Continental $4, 26 Feb 1777 | Public domain | [Continental Currency $4 banknote obverse (February 26, 1777).jpg](https://commons.wikimedia.org/wiki/File:Continental_Currency_$4_banknote_obverse_(February_26,_1777).jpg) | https://coins.nd.edu/ColCurrency/CurrencyText/CC-02-26-77.html |
| boston1775 | note | Continental $5, 17 Feb 1776 | Public domain | [Continental Currency $5 banknote obverse (February 17, 1776).jpg](https://commons.wikimedia.org/wiki/File:Continental_Currency_$5_banknote_obverse_(February_17,_1776).jpg) | https://coins.nd.edu/ColCurrency/CurrencyText/CC-02-17-76b.html |
| boston1775 | note | Continental $6, 9 May 1776 | Public domain | [Continental Currency $6 banknote obverse (May 9, 1776).jpg](https://commons.wikimedia.org/wiki/File:Continental_Currency_$6_banknote_obverse_(May_9,_1776).jpg) | https://coins.nd.edu/ColCurrency/CurrencyText/CC-05-09-76.html |
| boston1775 | note | Continental $7, 9 May 1776 | Public domain | [Continental Currency $7 banknote obverse (May 9, 1776).jpg](https://commons.wikimedia.org/wiki/File:Continental_Currency_$7_banknote_obverse_(May_9,_1776).jpg) | https://coins.nd.edu/ColCurrency/CurrencyText/CC-05-09-76.html |
| boston1775 | note | Continental $8, 9 May 1776 | Public domain | [Continental Currency $8 banknote obverse (May 9, 1776).jpg](https://commons.wikimedia.org/wiki/File:Continental_Currency_$8_banknote_obverse_(May_9,_1776).jpg) | https://coins.nd.edu/ColCurrency/CurrencyText/CC-05-09-76.html |
| boston1775 | note | Continental $20, 10 May 1775 | Public domain | [Continental Currency $20 banknote obverse (May 10, 1775).jpg](https://commons.wikimedia.org/wiki/File:Continental_Currency_$20_banknote_obverse_(May_10,_1775).jpg) | https://coins.nd.edu/ColCurrency/CurrencyText/CC-05-10-75b.html |
| boston1775 | note | Continental $30, 22 Jun 1776 | Public domain | [Continental Currency $30 banknote obverse (June 22, 1776).jpg](https://commons.wikimedia.org/wiki/File:Continental_Currency_$30_banknote_obverse_(June_22,_1776).jpg) | https://coins.nd.edu/ColCurrency/CurrencyText/CC-07-22-76.html |
| boston1775 | note | Continental $50, 26 Sep 1778 | Public domain | [Continental Currency $50 banknote reverse (September 26, 1778).jpg](https://commons.wikimedia.org/wiki/File:Continental_Currency_$50_banknote_reverse_(September_26,_1778).jpg) | https://coins.nd.edu/ColCurrency/CurrencyText/CC-09-26-78b.html |
| boston1775 | note | Continental $55, 14 Jan 1779 | Public domain | [Continental Currency $55 banknote obverse (January 14, 1779).jpg](https://commons.wikimedia.org/wiki/File:Continental_Currency_$55_banknote_obverse_(January_14,_1779).jpg) | https://coins.nd.edu/ColCurrency/CurrencyText/CC-01-14-79b.html |
| boston1775 | coin | Continental dollar 1776, obverse | Public domain | [Continental dollar obverse.jpg](https://commons.wikimedia.org/wiki/File:Continental_dollar_obverse.jpg) | http://www.cointalk.com/threads/1796-us-type-set-au-progressing-nicely.127048/ |
| boston1775 | coin | Continental dollar 1776, reverse | Public domain | [Continental dollar reverse.jpg](https://commons.wikimedia.org/wiki/File:Continental_dollar_reverse.jpg) | http://www.cointalk.com/threads/1796-us-type-set-au-progressing-nicely.127048/ |
| chicago1893 | note | US $5 Treasury Note 1891 | Public domain | [US-$5-TN-1891-Fr.365.jpg](https://commons.wikimedia.org/wiki/File:US-$5-TN-1891-Fr.365.jpg) | Image by Godot13 |
| chicago1893 | note | US $1 Treasury Note 1891 | Public domain | [US-$1-TN-1891-Fr-351.jpg](https://commons.wikimedia.org/wiki/File:US-$1-TN-1891-Fr-351.jpg) | Image by Godot13 |
| chicago1893 | note | US $2 Treasury Note 1891 | Public domain | [US-$2-TN-1891-Fr-357.jpg](https://commons.wikimedia.org/wiki/File:US-$2-TN-1891-Fr-357.jpg) | Image by Godot13 |
| chicago1893 | note | US $10 Treasury Note 1891 | Public domain | [US-$10-TN-1891-Fr-371.jpg](https://commons.wikimedia.org/wiki/File:US-$10-TN-1891-Fr-371.jpg) | Image by Godot13 |
| chicago1893 | note | US $20 Treasury Note 1891 | Public domain | [US-$20-TN-1891-Fr-375a.jpg](https://commons.wikimedia.org/wiki/File:US-$20-TN-1891-Fr-375a.jpg) | Image by Godot13 |
| chicago1893 | note | US $50 Treasury Note 1891 | Public domain | [US-$50-TN-1891-Fr-376.jpg](https://commons.wikimedia.org/wiki/File:US-$50-TN-1891-Fr-376.jpg) | Image by Godot13 |
| chicago1893 | note | US $100 Treasury Note 1891 | Public domain | [US-$100-TN-1891-Fr-378.jpg](https://commons.wikimedia.org/wiki/File:US-$100-TN-1891-Fr-378.jpg) | Image by Godot13 |
| chicago1893 | note | US $5 Treasury Note 1890 | Public domain | [US-$5-TN-1890-Fr.361.jpg](https://commons.wikimedia.org/wiki/File:US-$5-TN-1890-Fr.361.jpg) | Image by Godot13 |
| chicago1893 | note | US $20 Treasury Note 1890 | Public domain | [US-$20-TN-1890-Fr-374.jpg](https://commons.wikimedia.org/wiki/File:US-$20-TN-1890-Fr-374.jpg) | Image by Godot13 |
| chicago1893 | coin | Columbian quarter 1893, obverse | Public domain | [1893 Columbian Exposition uncirculated quarter (obverse).jpg](https://commons.wikimedia.org/wiki/File:1893_Columbian_Exposition_uncirculated_quarter_(obverse).jpg) | https://www.pcgs.com/coinfacts/coin/1893-25c-isabella-pl/89220 |
| chicago1893 | coin | Morgan dollar 1893-S, reverse | Public domain | [1893-S Morgan dollar reverse.jpg](https://commons.wikimedia.org/wiki/File:1893-S_Morgan_dollar_reverse.jpg) | Own work |
| chicago1893 | coin | Columbian half dollar 1893, obverse | Public domain | [1893 Columbian Half NGC MS62 Obverse.png](https://commons.wikimedia.org/wiki/File:1893_Columbian_Half_NGC_MS62_Obverse.png) | Actual coin |
| chicago1893 | coin | Columbian half dollar 1893, reverse | Public domain | [1893 Columbian Half NGC MS62 Reverse.png](https://commons.wikimedia.org/wiki/File:1893_Columbian_Half_NGC_MS62_Reverse.png) | Actual coin |
| chicago1893 | coin | Columbian quarter 1893, reverse | Public domain | [1893 Columbian Exposition uncirculated quarter (reverse).jpg](https://commons.wikimedia.org/wiki/File:1893_Columbian_Exposition_uncirculated_quarter_(reverse).jpg) | https://www.pcgs.com/coinfacts/coin/1893-25c-isabella-pl/89220 |

## Engraved period designs

These are original vector engravings, not scans. They use the market's own
denominations and devices: ships for the VOC and Genoa, arms for the chartered
companies and the Habsburg kreuzer, busts for the Bourbons and the American
gold, gears for the Mark and the hash, scales for the Mexican peso, stars for
the rouble and the Moon.

| Market | Medium | Design | Device |
|---|---|---|---|
| amsterdam1602 | coin | Gulden, Holland 1602 | ƒ · 1 GULDEN · ship |
| amsterdam1602 | coin | Schelling, Holland 1602 | S · 6 ST · arms |
| london1720 | coin | Five guineas, George I, reverse | £5 · £5 5S · arms |
| london1720 | coin | Guinea, London 1720 | £1 · 1 GUINEA · bust |
| london1720 | coin | Shilling, London 1720 | 1S · 1 SHILLING · bust |
| london1720 | coin | Sixpence, London 1720 | 6D · 6 PENCE · bust |
| london1720 | coin | Penny, London 1720 | 1D · 1 PENNY · bust |
| london1720 | coin | Halfpenny, London 1720 | ½D · HALFPENNY · arms |
| london1720 | coin | Groat, London 1720 | 4D · 4 PENCE · arms |
| paris1720 | note | Assignat de 50 livres, 1792 | L · 50 LIVRES · arms |
| paris1720 | coin | Liard, Paris 1720 | L · 3 DENIERS · arms |
| vienna1873 | coin | 1 Kreuzer, Kremnitz 1860 | kr · 1 KREUZER · bust |
| vienna1873 | coin | 1 Kreuzer, Vienna 1860 | kr · 1 KREUZER · bust |
| vienna1873 | coin | Dukat, Vienna 1873 | G · 4½ GULDEN · bust |
| vienna1873 | coin | Heller, Vienna 1873 | H · 1 HELLER · arms |
| berlin1923 | coin | Rentenmark 1923 | RM · 1 RENTENMARK · gear |
| newyork1929 | coin | Peace dollar 1922 | $1 · 1 DOLLAR · star |
| tokyo1989 | coin | 50 yen, Tokyo 1989 | ¥50 · 50 YEN · star |
| mexico1994 | coin | 8 reales, Zacatecas 1892 | 8R · 8 REALES · scales |
| mexico1994 | coin | 50 pesos, Mexico 1921 | $50 · 50 PESOS · scales |
| mexico1994 | note | 100 nuevos pesos, Banco de México 1992 | $ · 100 NUEVOS PESOS · scales |
| mexico1994 | note | 50 nuevos pesos, Banco de México 1992 | $ · 50 NUEVOS PESOS · scales |
| mexico1994 | note | 20 nuevos pesos, Banco de México 1992 | $ · 20 NUEVOS PESOS · scales |
| mexico1994 | coin | 10 nuevos pesos, Mexico 1992 | $10 · 10 NUEVOS PESOS · scales |
| moscow1998 | coin | Chervonets, Moscow 1998 | ₽10 · 10 RUBLES · star |
| newyork2008 | note | US $100 Series 2006 | $ · 100 DOLLARS · tower |
| bitcoin2026 | coin | Physical bitcoin, gold | ₿ · 1 BTC · gear |
| bitcoin2026 | coin | Physical bitcoin, China Mint 2014 | ₿ · 1 BTC · gear |
| bitcoin2026 | note | Bitcoin currency stack | ₿ · 1 BTC · gear |
| bitcoin2026 | coin | Genesis block medallion | ₿ · GENESIS · gear |
| bitcoin2026 | coin | 0.1 BTC medallion | ₿ · 0.1 BTC · gear |
| bitcoin2026 | coin | 0.01 BTC medallion | ₿ · 0.01 BTC · gear |
| bitcoin2026 | coin | 100 mBTC medallion | ₿ · 100 mBTC · gear |
| bitcoin2026 | coin | Satoshi medallion | ₿ · 1 SAT · star |
| bitcoin2026 | coin | 21 million supply medallion | ₿ · 21M BTC · star |
| bitcoin2026 | note | Hash rate note | ₿ · 1 BTC · gear |
| genoa1622 | coin | D quattro, Genoa 1772 | L · 4 LIRE · arms |
| genoa1622 | coin | 1 lira, Genoa 1825, specimen | L · 1 LIRA · bust |
| genoa1622 | coin | Doppia, Genoa 1622 | L · 8 LIRE · ship |
| genoa1622 | coin | Mezzo scudo, Genoa 1622 | L · 3 LIRE · arms |
| genoa1622 | coin | Lira, Genoa 1622 | L · 1 LIRA · ship |
| genoa1622 | coin | Soldo, Genoa 1622 | S · 1 SOLDO · arms |
| genoa1622 | coin | Denaro, Genoa 1622 | D · 1 DENARO · star |
| genoa1622 | note | Luogo di San Giorgio 1622 | L · 1 LUOGO · tower |
| chicago1893 | note | US $10 Treasury Note 1890 | $ · 10 DOLLARS · bust |

Regenerate with `node tools/coinplates.mjs`.

## Clean coin faces (v0.68)

`tools/coinfaces.mjs` cuts each photographed face to a 128 px disc, normalises
the obverse and reverse to the same 112 px diameter, and verifies all four
corners are transparent. A coin with both faces swaps its texture at the
edge-on point of the spin, so the obverse and reverse are two sides of one disc
rather than two pictures. The raw square source is never drawn.

| Era | A | B | Flip | Rejected |
|---|---|---|---|---|
| amsterdam1602 | obverse | same face | single-face disc | — |
| london1720 | obverse | same face | single-face disc | — |
| paris1720 | obverse | same face | single-face disc | — |
| newyork1929 | obverse | reverse | two-sided disc | — |
| tokyo1989 | obverse | reverse | two-sided disc | — |
| mexico1994 | obverse | same face | single-face disc | — |
| moscow1998 | obverse | same face | single-face disc | — |
| newyork2008 | obverse | reverse | two-sided disc | — |
| genoa1622 | obverse | same face | single-face disc | — |
| boston1775 | obverse | reverse | two-sided disc | — |
| chicago1893 | obverse | reverse | two-sided disc | — |

The contact sheet is `_out/coins/FACES.png`.
