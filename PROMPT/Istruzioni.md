PROGETTO GALLERY DESIGN SYSTEM
questo è un progetto di demo per visualizzare tutti i tipi di componenti e molecole di shadcn


dentro examples ho caricato nuove cartelle
aggiorni il contex menu in modo da poter caricare nella modale i nuovi esempi




DA FARE PROSSIMO STEP
Cercare di pulire questa cartella DEMO-UI/script

Api che genera la molecola postando JSON componente e che richiama lo script CLI dentro a _script di builder

Bisogna collegare struttura pagina a modale dove si mettono dati aggiuntivi di
    "molecola_title": "Card Login",
    "molecola_code": "Card_login",

Digitando il title l'interfaccia ti deve normalizzare molecola_code
Fare una regex che genera un code senza spazi o caratteri speciali
Il json andrà salvato in cartella sua con il molecola_code come fileName
Se esiste non si sovrascrive
Una volta riuscito a creare il JSON si lancia lo script CLI di generazione del componente dentro
_components/molecole

