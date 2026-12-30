# Card da stampare

Le card misurano 64 × 80 mm: base di 2 mm e ritratto in rilievo di 0,6 mm. Sono pensate per essere stampate piatte con ugello da 0,4 mm, senza supporti. Le sagome sono le stesse usate sul sito.

Apri il 3MF del personaggio in Bambu Studio e assegna i filamenti ai componenti: rosso e bianco per Gandhi, nero e bianco per Hitler. Controlla in anteprima che il ritratto sia sopra la base e che i due colori siano assegnati correttamente. Il 3MF contiene geometria e colori indicativi, non profili macchina o impostazioni AMS già configurate.

Per usare gli STL, importa insieme `-base.stl` e `-ritratto.stl` come parti dello stesso oggetto, mantenendo le posizioni originali, e assegna un filamento a ciascuna parte. Imposta un brim esterno di circa 5 mm e pulisci il piatto per aiutare l'adesione. Verifica lo slicing e l'adesione con la tua stampante.

`genera.py` genera i 3MF, gli STL e gli SVG usati nel gioco; richiede Python e Pillow.
