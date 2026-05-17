# Melody Mnemonics Prototype

En statisk browserprototyp för att testa iden: fakta som separata mentala bildprompter ovanpå en befintlig låt.

## Vad som finns

- Manuell låtstruktur med block som intro, vers, refräng och brygga.
- Demo med 10 grundämnen.
- Offline "AI-coach" som heuristiskt placerar viktigare fakta i refränger/hooks.
- Redigerbara bildprompter per minneskort.
- Karaoke-liknande lyssningsläge med progress genom promptarna.
- Enkelt quiz efter låten.
- Tre coachstilar: balanserad, vildare och städad.

## Kör lokalt

Öppna `index.html` direkt i browsern, eller kör den lilla servern i den här mappen:

```powershell
node server.mjs
```

Om du använder Codex bundlade Node i den här miljön:

```powershell
C:\Users\wackn\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe server.mjs
```

Besök sedan:

```text
http://127.0.0.1:4173/index.html
```

## Nästa experiment

- Göra blocken dragbara och mer taktila.
- Låta användaren markera vilka fakta som är viktigast.
- Export/import av mnemonic-paket som JSON.
- Lägg till låtlänk och en synlig "spela i annan flik"-yta.
- Koppla riktig AI för strukturering, chunking och bildpromptförslag.
