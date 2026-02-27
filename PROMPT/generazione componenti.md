# Generazione Molecole

Questo documento definisce la logica di estrazione e creazione automatizzata dei componenti React nella cartella `app/molecole/` partendo dal dataset JSON fornito.

## DATI COMPONENTI

```json
{
[
  {
    "id": "COMPO+2026-02-25_18-02-17",
    "nome": "card",
    "exampleTitle": "Login",
    "childIndex": "0",
    "mytsx": "src/app/(builder)/_components/examples/card/card-example.tsx"
  }
]
}

```

---

## Istruzioni di Processamento

Per ogni oggetto contenuto nell'array del JSON, eseguire i seguenti passaggi:

### 1. Recupero Sorgente

* **File:** Individuare il file TSX tramite il percorso indicato in `mytsx`.
* **Target:** Estrarre l'esempio del componente specifico utilizzando il `childIndex` e validando la corrispondenza con `exampleTitle`.

### 2. Generazione del Componente

* **Cartella di Destinazione:** `app/molecole/`
* **Nome File:** Il nome del file `.tsx` generato deve corrispondere esattamente al nome dell'**export** che verrà inserito nel file `index.ts`.
* **Controllo Esistenza:** > **⚠️ NOTA BENE:** Se il file esiste già nella cartella di destinazione, **saltare la creazione** per evitare di sovrascrivere personalizzazioni esistenti.

### 3. Mapping Proprietà e Valori

* **Default:** Inserire come valori di default delle Props quelli presenti nel codice sorgente dell'esempio (es. se l'esempio usa `variant="ghost"`, la molecola generata avrà `"ghost"` come valore predefinito).

---

## ESEMPIO Struttura Cartelle e File risultanti

```text
app/
├── components/                <-- COMPONENTI COMUNI 
│   ├── molecole/  

```

