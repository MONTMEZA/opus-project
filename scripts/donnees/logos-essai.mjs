/**
 * DES LOGOS D’ESSAI, EN LITTÉRAUX (étape « modèles et logo », M2, cahier §7.2,
 * A.7 ; critique PT-14) — les octets sur lesquels `verifier-apercu` fait
 * tourner `src/lib/logo.js`, et les logos des cas A avec logo.
 *
 * DES LITTÉRAUX FIGÉS, jamais refabriqués au passage : le `deflate` de `node`
 * dépend de sa version de zlib, et une empreinte qui en dépendrait changerait
 * d’une machine à l’autre. Ils ont été fabriqués UNE fois (le 05/12/2026, un
 * script hors du dépôt : les PNG écrits octet par octet, leur IDAT par le zlib
 * de Python ; le JPEG et le GIF par ImageMagick, sans métadonnées), puis
 * recopiés ici. `verifier-apercu` (A.7) exige que ce fichier n’importe rien et
 * n’exporte que des chaînes littérales, et compare les PIXELS décodés des PNG
 * (l’IDAT inflaté, qui est déterministe) à leur empreinte écrite en dur.
 *
 * Des dessins INVENTÉS : ni lettre, ni nom, ni marque. Rien de ce fichier
 * n’entre dans l’application.
 */

/** un PNG opaque (RVB), 120 × 48 : une bande d’encre et un carré orange, en bas une bande de chantier. */
export const PNG_OPAQUE = 'iVBORw0KGgoAAAANSUhEUgAAAHgAAAAwCAIAAABVDSmEAAAAnklEQVR42u3YsQmFABBEwW1DDWzM0g0FLcNco4+48GXgwhdNcMFmnAZXuCAADdqB/umOZX7jQIMGDRo0aNCgQYMGDRo0aNCgQYMGDRo0aMM/aAf6r6Dvv3zf1stpnjeh02lCp9OETqcJnU4TOp0mdDpN6HSa0Ok0odNpQqfThE6nsXXYOmwdGluHrcPWQcfWYevQ2DpsHbYOOraOLzUnlsYddQ/fay4AAAAASUVORK5CYII=';

/** un PNG transparent (RVBA), 64 × 64 : un losange orange et un disque d’encre sur fond transparent. */
export const PNG_TRANSPARENT = 'iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAABDElEQVR42u3aSw7CMAxFUW8DGLAx9i92UUZIDKrSjxM/29dS59wzKGkSM4YJnffrubSO/z6t49shrMW3QdiKL4+wJ74swpH4cghn4ssgXIlPj+ARnxbBMz4dwoj4NAgj4+URZsTLIsyMl0OIiJdBiIwPR1CID0Pw+uH3xy0fwtXgf480wshwL4gS8XIIEfEyCJHx4QgK8WEIo9/2swBOIajFT0XwWNwoAuxC8FrdqQJsIngub5UBVhEyxIMw48Op9TuAfwHWAawE+Rbga5D9AHaE2BNkV5hzAU6GOBvkdJj7AdwQ4Y4Qt8S4J8hNUQkEyz6t468gWLVpHX8EwapP6/gtBOs2reN/EYyJmw+ENnYf8e+l1QAAAABJRU5ErkJggg==';

/** un PNG à palette, 96 × 40, l’index 0 transparent (tRNS) : un rectangle, un triangle, un carré. */
export const PNG_PALETTE = 'iVBORw0KGgoAAAANSUhEUgAAAGAAAAAoCAMAAAA2TQ8LAAAADFBMVEXn5NzoXB8aGxkbS2uIJra6AAAAAXRSTlMAQObYZgAAAH5JREFUeNrt1LENQkEQQ8HP0H/PRCQE3HoPpAXdK8CT+bpOp490q/R2wa8D+CrAQtgEWAnDAZbCFsBaeN26PysAFIQNgIowGKAktAFqQhegKDQBqsJQgLLQAqgLHYBAmAiQCPmbEgkxQCakAKEwDSAVMoBYiAByIQHoCKe/7gFhaAoe8KjIFAAAAABJRU5ErkJggg==';

/** un JPEG de base (SOF0), 80 × 40 : une bande d’encre et un disque orange. */
export const JPEG = '/9j/4AAQSkZJRgABAQAAAAAAAAD/2wBDAAUDBAQEAwUEBAQFBQUGBwwIBwcHBw8LCwkMEQ8SEhEPERETFhwXExQaFRERGCEYGh0dHx8fExciJCIeJBweHx7/2wBDAQUFBQcGBw4ICA4eFBEUHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh7/wAARCAAoAFADASIAAhEBAxEB/8QAGgABAQADAQEAAAAAAAAAAAAAAAcEBggFA//EACsQAAEDAgQGAQQDAAAAAAAAAAEAAhEDBAUHEiEGGDFWpdMTFCJBURUWkf/EABsBAAEEAwAAAAAAAAAAAAAAAAACBAYHAQMF/8QAJxEAAQQBAgQHAQAAAAAAAAAAAQACAxEEITEFElGhBhMiQWFxkbH/2gAMAwEAAhEDEQA/AOXEVR5fc3e0vI2vtTl9zd7S8ja+1JsIpS5FUeX3N3tLyNr7U5fc3e0vI2vtRYRSlyKo8vubvaXkbX2py+5u9peRtfaiwilLkVR5fc3e0vI2vtTl9zd7S8ja+1FhFKXIqjy+5u9peRtfanL7m72l5G19qLCKXeSIi0paLFxe/t8Lwy4xC7dpo29MvduATHQCSBJOwH5JCylqmbQqHgK/0OY1odS1gtkuHyN2G+xmDO+wIjeRpyZDFC943AJTrChbPkxxO2cQP0qXcQcccQYreurU7+4saAcfio21QsDAY2LhBcdup/MwBMLFwXi3iDCa1J1tidw+nTaGChWealPQI+3Seg2jaCB0IXhoq/OXOX85eb+1b7eH4rY/KEY5elBdHcK43b8QYJRxK3b8euW1KRcHGm8dWmP9HSQQYEr1FoGRgqf1i8Jcw0/rTpbp+4HQySTO46bRtB3M7b+p5gzOmx2SO3IVS8UxmY2ZJEzYHRERE6TBEREIRfK8t6N3aVrS4Zro1qbqdRskamkQRI36FEWCARRWQS02FHOIMs8btb138Sxl/aucfjJqtZUYNoDtUCd4kdYmB0WLguXPEl/WpfU27MPt3tDzUrPBcAY20AzqgzBjpBIRFxHcCxTJetdL0/l91KG+LM8Q8vpsaXWvv812VlwPDLXB8KoYbZB4oUGw3W6XEkkkk/skk/rfaFmoi7TWhoDW7BRh73SOLnGydSiIiUkr/9k=';

/** le même JPEG, avec un bloc EXIF (APP1) qui porte une VIGNETTE JPEG complète de 16 × 16, AVANT le vrai SOF. */
export const JPEG_VIGNETTE = '/9j/4QE1RXhpZgAASUkqAAgAAAAAAAAAAAD/2P/gABBKRklGAAEBAAAAAAAAAP/bAEMABgQFBgUEBgYFBgcHBggKEAoKCQkKFA4PDBAXFBgYFxQWFhodJR8aGyMcFhYgLCAjJicpKikZHy0wLSgwJSgpKP/bAEMBBwcHCggKEwoKEygaFhooKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKP/AABEIABAAEAMBIgACEQEDEQH/xAAVAAEBAAAAAAAAAAAAAAAAAAAAAf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/xAAVAQEBAAAAAAAAAAAAAAAAAAAGB//EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhEDEQA/AIAAqs//2f/gABBKRklGAAEBAAAAAAAAAP/bAEMABQMEBAQDBQQEBAUFBQYHDAgHBwcHDwsLCQwRDxISEQ8RERMWHBcTFBoVEREYIRgaHR0fHx8TFyIkIh4kHB4fHv/bAEMBBQUFBwYHDggIDh4UERQeHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHv/AABEIACgAUAMBIgACEQEDEQH/xAAaAAEBAAMBAQAAAAAAAAAAAAAABwQGCAUD/8QAKxAAAQMCBAYBBAMAAAAAAAAAAQACEQMEBQcSIQYYMVal0xMUIkFRFRaR/8QAGwEAAQQDAAAAAAAAAAAAAAAAAAIEBgcBAwX/xAAnEQABBAECBAcBAAAAAAAAAAABAAIDEQQhMQUSUaEGEyJBYXGRsf/aAAwDAQACEQMRAD8A5cRVHl9zd7S8ja+1OX3N3tLyNr7UmwilLkVR5fc3e0vI2vtTl9zd7S8ja+1FhFKXIqjy+5u9peRtfanL7m72l5G19qLCKUuRVHl9zd7S8ja+1OX3N3tLyNr7UWEUpciqPL7m72l5G19qcvubvaXkbX2osIpd5IiLSlosXF7+3wvDLjELt2mjb0y924BMdAJIEk7AfkkLKWqZtCoeAr/Q5jWh1LWC2S4fI3Yb7GYM77AiN5GnJkMUL3jcAlOsKFs+THE7ZxA/SpdxBxxxBit66tTv7ixoBx+KjbVCwMBjYuEFx26n8zAEwsXBeLeIMJrUnW2J3D6dNoYKFZ5qU9Aj7dJ6DaNoIHQheGir85c5fzl5v7Vvt4fitj8oRjl6UF0dwrjdvxBglHErdvx65bUpFwcabx1aY/0dJBBgSvUWgZGCp/WLwlzDT+tOlun7gdDJJM7jptG0Hcztv6nmDM6bHZI7chVLxTGZjZkkTNgdERETpMEREQhF8ry3o3dpWtLhmujWpup1GyRqaRBEjfoURYIBFFZBLTYUc4gyzxu1vXfxLGX9q5x+Mmq1lRg2gO1QJ3iR1iYHRYuC5c8SX9al9Tbsw+3e0PNSs8FwBjbQDOqDMGOkEhEXEdwLFMl610vT+X3Uob4szxDy+mxpda+/zXZWXA8MtcHwqhhtkHihQbDdbpcSSSST+yST+t9oWaiLtNaGgNbsFGHvdI4ucbJ1KIiJSSv/2Q==';

/** l’en-tête d’un JPEG arithmétique (SOF9), 80 × 40 : refusé. */
export const JPEG_ARITHMETIQUE = '/9j/4AAQSkZJRgABAQAAAQABAAD/yQARCAAoAFADAREAAhEBAxEB/9k=';

/** un JPEG sans SOF (SOI, APP0, EOI) : refusé. */
export const JPEG_SANS_SOF = '/9j/4AAQSkZJRgABAQAAAQABAAD/2Q==';

/** les 20 premiers octets du PNG opaque : refusé. */
export const PNG_TRONQUE = 'iVBORw0KGgoAAAANSUhEUgAAAHg=';

/** un PNG qui déclare 0 × 0 : refusé. */
export const PNG_ZERO = 'iVBORw0KGgoAAAANSUhEUgAAAAAAAAAACAIAAAC06etFAAAAAElFTkSuQmCC';

/** un PNG qui déclare 20 000 × 20 000 (l’en-tête seul) : refusé. */
export const PNG_GEANT = 'iVBORw0KGgoAAAANSUhEUgAATiAAAE4gCAIAAABsEtFuAAAAAElFTkSuQmCC';

/** un PNG qui déclare 5 000 × 100 (l’en-tête seul) : au-delà de 4 000 pixels de côté. */
export const PNG_TROP_LARGE = 'iVBORw0KGgoAAAANSUhEUgAAE4gAAABkCAIAAADlSk02AAAAAElFTkSuQmCC';

/** un SVG précédé d’un BOM, de « <?xml » et d’un commentaire. */
export const SVG = '77u/PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiPz4KPCEtLSB1biBkZXNzaW4gLS0+CjxzdmcgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB3aWR0aD0iMTAiIGhlaWdodD0iMTAiPjxyZWN0IHdpZHRoPSIxMCIgaGVpZ2h0PSIxMCIvPjwvc3ZnPgo=';

/** un SVG précédé de blancs, en capitales. */
export const SVG_ESPACE = 'ICAKPFNWRyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMCIgaGVpZ2h0PSIxMCI+PC9TVkc+Cg==';

/** le début d’un PDF. */
export const PDF = 'JVBERi0xLjQKJeLjz9MKMSAwIG9iaiA8PCA+PiBlbmRvYmoKdHJhaWxlciA8PCA+PgolJUVPRgo=';

/** le début d’un PSD. */
export const PSD = 'OEJQUwABAAAAAAAAAAAAAAAAAAAAAAAAAAA=';

/** le début d’un EPS. */
export const EPS = 'JSFQUy1BZG9iZS0zLjAgRVBTRi0zLjAKJSVCb3VuZGluZ0JveDogMCAwIDEwIDEwCg==';

/** un GIF de 8 × 8. */
export const GIF = 'R0lGODlhCAAIAPAAAOhcHwAAACH5BAAAAAAAIf8LSW1hZ2VNYWdpY2sOZ2FtbWE9MC40NTQ1NDUALAAAAAAIAAgAAAIHhI+py+1dAAA7';

/** un BMP de 4 × 4. */
export const BMP = 'Qk1mAAAAAAAAADYAAAAoAAAABAAAAAQAAAABABgAAAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAH1zoH1zoH1zoH1zoH1zoH1zoH1zoH1zoH1zoH1zoH1zoH1zoH1zoH1zoH1zoH1zo';

/** le début d’un TIFF. */
export const TIFF = 'SUkqAAgAAAAAAAAAAAAAAA==';

/** le début d’un WebP. */
export const WEBP = 'UklGRiQAAABXRUJQVlA4IAAAAAAAAAAAAAAAAAAAAAA=';

/** une boîte « ftyp » de HEIC. */
export const HEIC = 'AAAAGGZ0eXBoZWljAAAAAG1pZjFoZWljAAAAAAAAAAA=';

/** une boîte « ftyp » de HEIF (mif1, compatible heic). */
export const HEIF = 'AAAAGGZ0eXBtaWYxAAAAAG1pZjFoZWljAAAAAAAAAAA=';

/** une boîte « ftyp » d’AVIF. */
export const AVIF = 'AAAAGGZ0eXBhdmlmAAAAAG1pZjFhdmlmAAAAAAAAAAA=';

/** une boîte « ftyp » mif1 compatible avif : un AVIF. */
export const AVIF_COMPAT = 'AAAAGGZ0eXBtaWYxAAAAAG1pZjFhdmlmAAAAAAAAAAA=';

/** un texte qui n’est pas une image. */
export const TEXTE = 'Q2VjaSBlc3QgdW4gdGV4dGUsIHBhcyB1bmUgaW1hZ2UuCg==';
