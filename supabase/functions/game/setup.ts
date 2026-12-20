// Miejsce, w którym plik z zasadami gry (core.js) zostawia serwerowi swoją funkcję serve.
// Musi powstać przed wczytaniem zasad, dlatego jest w osobnym pliku, importowanym jako pierwszy.
(globalThis as any).JEDENASTKA_SERVER = {};
