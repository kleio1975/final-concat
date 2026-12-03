import type { PackageInfo } from '../types/concat';

export const CATALOGUE_PACKAGES: PackageInfo[] = [
  {
    "id": "concat.adjust",
    "name": "Ajuste manual",
    "kind": "filter",
    "category": "Ajuste",
    "description": "Panel manual de color para exposición, tono, balance, nitidez y viñeta.",
    "intensity": "exposure",
    "params": [
      {
        "key": "temperature",
        "label": "Temperatura",
        "type": "float",
        "min": 2000,
        "max": 11000,
        "default": 6500,
        "step": 50,
        "unit": "K"
      },
      {
        "key": "tint",
        "label": "Matiz",
        "type": "float",
        "min": -100,
        "max": 100,
        "default": 0,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "saturation",
        "label": "Saturación",
        "type": "float",
        "min": -100,
        "max": 100,
        "default": 0,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "exposure",
        "label": "Exposición",
        "type": "float",
        "min": -3,
        "max": 3,
        "default": 0,
        "step": 0.05,
        "unit": "EV"
      },
      {
        "key": "brightness",
        "label": "Brillo",
        "type": "float",
        "min": -100,
        "max": 100,
        "default": 0,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "contrast",
        "label": "Contraste",
        "type": "float",
        "min": -100,
        "max": 100,
        "default": 0,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "highlights",
        "label": "Altas luces",
        "type": "float",
        "min": -100,
        "max": 100,
        "default": 0,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "shadows",
        "label": "Sombras",
        "type": "float",
        "min": -100,
        "max": 100,
        "default": 0,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "whites",
        "label": "Blancos",
        "type": "float",
        "min": -100,
        "max": 100,
        "default": 0,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "blacks",
        "label": "Negros",
        "type": "float",
        "min": -100,
        "max": 100,
        "default": 0,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "sharpen",
        "label": "Nitidez",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 0,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "fade",
        "label": "Desvanecer",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 0,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "vignette",
        "label": "Viñeta",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 0,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "lift",
        "label": "Elevación",
        "type": "wheel",
        "min": -1,
        "max": 1,
        "default": 0,
        "step": 0.01
      },
      {
        "key": "gamma",
        "label": "Gamma",
        "type": "wheel",
        "min": -1,
        "max": 1,
        "default": 0,
        "step": 0.01
      },
      {
        "key": "gain",
        "label": "Ganancia",
        "type": "wheel",
        "min": -1,
        "max": 1,
        "default": 0,
        "step": 0.01
      },
      {
        "key": "luma",
        "label": "Luminancia",
        "type": "curve"
      },
      {
        "key": "red",
        "label": "Rojo",
        "type": "curve"
      },
      {
        "key": "green",
        "label": "Verde",
        "type": "curve"
      },
      {
        "key": "blue",
        "label": "Azul",
        "type": "curve"
      }
    ]
  },
  {
    "id": "concat.after-hours",
    "name": "Madrugada",
    "kind": "filter",
    "category": "Cinematográfico",
    "description": "Negros profundos, tono frío nocturno, color contenido y grano sutil.",
    "intensity": "depth",
    "params": [
      {
        "key": "depth",
        "label": "Profundidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "grain",
        "label": "Grano",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 25,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.aquamarine",
    "name": "Aguamarina",
    "kind": "filter",
    "category": "Cotidiano",
    "description": "Cielos y agua en tono aguamarina luminoso conservando tonos de piel limpios.",
    "intensity": "water",
    "params": [
      {
        "key": "water",
        "label": "Agua",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "brightness",
        "label": "Brillo",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 40,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.autumn",
    "name": "Otoño",
    "kind": "filter",
    "category": "Paisaje",
    "description": "Verdes desplazados hacia ámbar con luz otoñal cálida.",
    "intensity": false,
    "params": []
  },
  {
    "id": "concat.bass",
    "name": "Graves",
    "kind": "audio",
    "category": "Tono",
    "description": "Refuerzo de frecuencias graves con mayor pegada.",
    "intensity": "gain",
    "params": [
      {
        "key": "gain",
        "label": "Ganancia",
        "type": "float",
        "min": 0,
        "max": 12,
        "default": 5,
        "step": 0.5,
        "unit": "dB"
      }
    ]
  },
  {
    "id": "concat.beat-pulse",
    "name": "Pulso al ritmo",
    "kind": "effect",
    "category": "Destello",
    "description": "Destello de brillo sincronizado al tempo de la música.",
    "intensity": "amount",
    "params": [
      {
        "key": "bpm",
        "label": "Tempo",
        "type": "float",
        "min": 40,
        "max": 240,
        "default": 120,
        "step": 1,
        "unit": "BPM"
      },
      {
        "key": "amount",
        "label": "Brillo",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "length",
        "label": "Duración golpe",
        "type": "float",
        "min": 10,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.beat-shake",
    "name": "Sacudida al ritmo",
    "kind": "effect",
    "category": "Sacudida",
    "description": "Impacto de cámara en cada pulso del tempo seleccionado.",
    "intensity": "amount",
    "params": [
      {
        "key": "bpm",
        "label": "Tempo",
        "type": "float",
        "min": 40,
        "max": 240,
        "default": 120,
        "step": 1,
        "unit": "BPM"
      },
      {
        "key": "amount",
        "label": "Cantidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "length",
        "label": "Duración golpe",
        "type": "float",
        "min": 10,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "punch",
        "label": "Golpe de zoom",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 30,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "blur",
        "label": "Desenfoque movimiento",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.bleach-bypass",
    "name": "Retención de plata",
    "kind": "filter",
    "category": "Cinematográfico",
    "description": "Proceso fílmico de alto contraste con color desaturado.",
    "intensity": false,
    "params": []
  },
  {
    "id": "concat.blinds",
    "name": "Persianas",
    "kind": "transition",
    "category": "Barrido",
    "description": "El plano gira en tiras horizontales o verticales revelando el siguiente clip.",
    "intensity": false,
    "params": [
      {
        "key": "direction",
        "label": "Dirección",
        "type": "enum",
        "min": 0,
        "max": 1,
        "default": 0,
        "values": [
          0,
          1
        ],
        "labels": [
          "Horizontal",
          "Vertical"
        ]
      },
      {
        "key": "count",
        "label": "Tiras",
        "type": "int",
        "min": 3,
        "max": 24,
        "default": 8,
        "step": 1
      }
    ]
  },
  {
    "id": "concat.bloom-pulse",
    "name": "Pulso luminoso",
    "kind": "effect",
    "category": "Luz",
    "description": "Resplandor suave en altas luces que respira de forma continua.",
    "intensity": "amount",
    "params": [
      {
        "key": "amount",
        "label": "Cantidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "speed",
        "label": "Velocidad",
        "type": "float",
        "min": 0.5,
        "max": 5,
        "default": 2,
        "step": 0.1
      }
    ]
  },
  {
    "id": "concat.blur-dissolve",
    "name": "Disolución desenfocada",
    "kind": "transition",
    "category": "Disolución",
    "description": "Ambos planos se desenfocan hacia el corte y recuperan nitidez.",
    "intensity": false,
    "params": [
      {
        "key": "strength",
        "label": "Intensidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.blur-frame",
    "name": "Marco desenfocado",
    "kind": "effect",
    "category": "Desenfoque",
    "description": "Imagen principal centrada sobre un fondo ampliado y desenfocado.",
    "intensity": "blur",
    "params": [
      {
        "key": "size",
        "label": "Tamaño imagen",
        "type": "float",
        "min": 40,
        "max": 95,
        "default": 78,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "blur",
        "label": "Desenfoque",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "shade",
        "label": "Oscurecer fondo",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 25,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.blush",
    "name": "Rubor cálido",
    "kind": "filter",
    "category": "Retrato",
    "description": "Piel cálida hacia melocotón con sombras levantadas y contraste suave.",
    "intensity": "glow",
    "params": [
      {
        "key": "glow",
        "label": "Resplandor",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "softness",
        "label": "Suavidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 40,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.bright",
    "name": "Brillante",
    "kind": "audio",
    "category": "Tono",
    "description": "Mayor presencia y aire en las frecuencias agudas de la voz.",
    "intensity": "gain",
    "params": [
      {
        "key": "gain",
        "label": "Ganancia",
        "type": "float",
        "min": 0,
        "max": 12,
        "default": 5,
        "step": 0.5,
        "unit": "dB"
      }
    ]
  },
  {
    "id": "concat.bronze",
    "name": "Bronce",
    "kind": "filter",
    "category": "Retro",
    "description": "Sepia cálido con contraste firme y luces definidas de cine antiguo.",
    "intensity": "tone",
    "params": [
      {
        "key": "tone",
        "label": "Tono",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 80,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "contrast",
        "label": "Contraste",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 30,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.cathedral",
    "name": "Catedral",
    "kind": "audio",
    "category": "Espacio",
    "description": "Reverberación amplia de piedra y gran altura acústica.",
    "intensity": "size",
    "params": [
      {
        "key": "size",
        "label": "Tamaño",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 55,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.chipmunk",
    "name": "Ardilla",
    "kind": "audio",
    "category": "Voz",
    "description": "Voz aguda acelerada con desplazamiento de tono alto.",
    "intensity": "pitch",
    "params": [
      {
        "key": "pitch",
        "label": "Tono (altura)",
        "type": "float",
        "min": 3,
        "max": 12,
        "default": 7,
        "step": 0.5,
        "unit": "st"
      }
    ]
  },
  {
    "id": "concat.chroma-key",
    "name": "Croma (Pantalla verde)",
    "kind": "effect",
    "category": "Recorte",
    "description": "Elimina fondos verdes o azules limpiando bordes y derrame de color.",
    "intensity": "strength",
    "params": [
      {
        "key": "color",
        "label": "Color clave",
        "type": "color",
        "min": 0,
        "max": 4294967295,
        "default": 0
      },
      {
        "key": "strength",
        "label": "Intensidad",
        "type": "float",
        "min": 50,
        "max": 200,
        "default": 100,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "shadows",
        "label": "Sombras",
        "type": "float",
        "min": 0,
        "max": 90,
        "default": 50,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "balance",
        "label": "Equilibrio",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "clip_black",
        "label": "Recorte negros",
        "type": "float",
        "min": 0,
        "max": 50,
        "default": 10,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "clip_white",
        "label": "Recorte blancos",
        "type": "float",
        "min": 50,
        "max": 100,
        "default": 85,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "grow",
        "label": "Contraer / expandir",
        "type": "float",
        "min": -10,
        "max": 10,
        "default": 0,
        "step": 0.5,
        "unit": "px"
      },
      {
        "key": "feather",
        "label": "Suavidad de borde",
        "type": "float",
        "min": 0,
        "max": 8,
        "default": 0,
        "step": 0.5,
        "unit": "px"
      },
      {
        "key": "spill",
        "label": "Derrame de color",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 100,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "restore",
        "label": "Conservar brillo",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 100,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "view",
        "label": "Vista",
        "type": "enum",
        "min": 0,
        "max": 2,
        "default": 0,
        "values": [
          0,
          1,
          2
        ],
        "labels": [
          "Resultado",
          "Mate",
          "Estado"
        ]
      }
    ]
  },
  {
    "id": "concat.chromatic-aberration",
    "name": "Aberración cromática",
    "kind": "effect",
    "category": "Distorsión",
    "description": "Desplaza canales rojo y azul en los bordes como una lente vintage.",
    "intensity": "shift",
    "params": [
      {
        "key": "shift",
        "label": "Desplazamiento",
        "type": "int",
        "min": 1,
        "max": 24,
        "default": 4,
        "step": 1,
        "unit": "px"
      }
    ]
  },
  {
    "id": "concat.city-lights",
    "name": "Luces de ciudad",
    "kind": "filter",
    "category": "Estilizado",
    "description": "Luces y neones vibrantes con negros profundos nocturnos.",
    "intensity": "lights",
    "params": [
      {
        "key": "lights",
        "label": "Luces",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "depth",
        "label": "Profundidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 40,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.classic-chrome",
    "name": "Cromo clásico",
    "kind": "filter",
    "category": "Película",
    "description": "Luces contenidas y sombras abiertas al estilo de negativo clásico.",
    "intensity": false,
    "params": []
  },
  {
    "id": "concat.clean",
    "name": "Limpio",
    "kind": "filter",
    "category": "Cotidiano",
    "description": "Curva neutra con color equilibrado y tonos de piel naturales.",
    "intensity": "amount",
    "params": [
      {
        "key": "amount",
        "label": "Cantidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.clock-wipe",
    "name": "Barrido reloj",
    "kind": "transition",
    "category": "Barrido",
    "description": "Barrido circular horario que descubre el siguiente plano.",
    "intensity": false,
    "params": []
  },
  {
    "id": "concat.cloudless-sky",
    "name": "Cielo despejado",
    "kind": "filter",
    "category": "Cotidiano",
    "description": "Cielos más azules y profundos manteniendo neutros los rostros.",
    "intensity": "sky",
    "params": [
      {
        "key": "sky",
        "label": "Cielo",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "greens",
        "label": "Verdes",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 40,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.color-wheels",
    "name": "Ruedas de color",
    "kind": "effect",
    "category": "Color",
    "description": "Control independiente de sombras, medios tonos y altas luces.",
    "intensity": false,
    "params": [
      {
        "key": "lift",
        "label": "Elevación",
        "type": "wheel",
        "min": -1,
        "max": 1,
        "default": 0,
        "step": 0.01
      },
      {
        "key": "gamma",
        "label": "Gamma",
        "type": "wheel",
        "min": -1,
        "max": 1,
        "default": 0,
        "step": 0.01
      },
      {
        "key": "gain",
        "label": "Ganancia",
        "type": "wheel",
        "min": -1,
        "max": 1,
        "default": 0,
        "step": 0.01
      }
    ]
  },
  {
    "id": "concat.contrast-pop",
    "name": "Contraste intenso",
    "kind": "filter",
    "category": "Color",
    "description": "Sombras más profundas y altas luces más brillantes.",
    "intensity": "contrast",
    "params": [
      {
        "key": "contrast",
        "label": "Contraste",
        "type": "float",
        "min": 1,
        "max": 2,
        "default": 1.25,
        "step": 0.05
      }
    ]
  },
  {
    "id": "concat.contrast",
    "name": "Contraste",
    "kind": "effect",
    "category": "Color",
    "description": "Ajuste fino de contraste manteniendo detalle en blancos y negros.",
    "intensity": "amount",
    "params": [
      {
        "key": "amount",
        "label": "Contraste",
        "type": "float",
        "min": -100,
        "max": 100,
        "default": 0,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.cool-blue",
    "name": "Azul frío",
    "kind": "filter",
    "category": "Cinematográfico",
    "description": "Tono azulado en sombras y medios tonos con piel intacta.",
    "intensity": "chill",
    "params": [
      {
        "key": "chill",
        "label": "Frescura",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "contrast",
        "label": "Contraste",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 30,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.cool",
    "name": "Frío",
    "kind": "filter",
    "category": "Color",
    "description": "Desplaza la temperatura hacia sombra fría de luz diurna.",
    "intensity": "temperature",
    "params": [
      {
        "key": "temperature",
        "label": "Temperatura",
        "type": "float",
        "min": 7000,
        "max": 11000,
        "default": 8500,
        "step": 50,
        "unit": "K"
      }
    ]
  },
  {
    "id": "concat.corona",
    "name": "Corona luminosa",
    "kind": "effect",
    "category": "Película",
    "description": "Halo frío blanco-azulado alrededor de los puntos más brillantes.",
    "intensity": "amount",
    "params": [
      {
        "key": "threshold",
        "label": "Umbral",
        "type": "float",
        "min": 20,
        "max": 95,
        "default": 60,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "radius",
        "label": "Radio",
        "type": "float",
        "min": 4,
        "max": 60,
        "default": 18,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "amount",
        "label": "Cantidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 55,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "cool",
        "label": "Frialdad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 70,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.crt",
    "name": "Televisor CRT",
    "kind": "effect",
    "category": "Retro",
    "description": "Pantalla curva de tubo clásico con líneas de barrido y parpadeo.",
    "intensity": "lines",
    "params": [
      {
        "key": "curve",
        "label": "Curva",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 40,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "lines",
        "label": "Líneas",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 70,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "mask",
        "label": "Máscara",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 45,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "glow",
        "label": "Resplandor",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 40,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "flicker",
        "label": "Parpadeo",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 25,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.cube",
    "name": "Cubo 3D",
    "kind": "transition",
    "category": "Giro",
    "description": "Rotación cúbica tridimensional entre el plano saliente y el entrante.",
    "intensity": false,
    "params": []
  },
  {
    "id": "concat.curves",
    "name": "Curvas RGB",
    "kind": "effect",
    "category": "Color",
    "description": "Ajuste de luminancia y canales rojo, verde y azul mediante curvas.",
    "intensity": false,
    "params": [
      {
        "key": "luma",
        "label": "Luminancia",
        "type": "curve"
      },
      {
        "key": "red",
        "label": "Rojo",
        "type": "curve"
      },
      {
        "key": "green",
        "label": "Verde",
        "type": "curve"
      },
      {
        "key": "blue",
        "label": "Azul",
        "type": "curve"
      }
    ]
  },
  {
    "id": "concat.cyberpunk",
    "name": "Ciberpunk",
    "kind": "filter",
    "category": "Cinematográfico",
    "description": "Sombras magenta y luces cian con saturación neón intensa.",
    "intensity": false,
    "params": []
  },
  {
    "id": "concat.deep",
    "name": "Voz profunda",
    "kind": "audio",
    "category": "Voz",
    "description": "Voz más grave, densa y con mayor cuerpo.",
    "intensity": "pitch",
    "params": [
      {
        "key": "pitch",
        "label": "Tono (altura)",
        "type": "float",
        "min": -8,
        "max": -1,
        "default": -3,
        "step": 0.5,
        "unit": "st"
      },
      {
        "key": "body",
        "label": "Cuerpo",
        "type": "float",
        "min": 0,
        "max": 8,
        "default": 3,
        "step": 0.5,
        "unit": "dB"
      }
    ]
  },
  {
    "id": "concat.delicious",
    "name": "Apetitoso",
    "kind": "filter",
    "category": "Gastronomía",
    "description": "Tono cálido y saturado ideal para gastronomía y producto.",
    "intensity": false,
    "params": []
  },
  {
    "id": "concat.denoise",
    "name": "Reducción de ruido",
    "kind": "audio",
    "category": "Limpieza",
    "description": "Limpia zumbidos y siseo de fondo en grabaciones de voz.",
    "intensity": "strength",
    "params": [
      {
        "key": "strength",
        "label": "Intensidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.displace",
    "name": "Desplazamiento",
    "kind": "effect",
    "category": "Distorsión",
    "description": "Ondulación animada tipo agua, calima o turbulencia sobre la imagen.",
    "intensity": "amount",
    "params": [
      {
        "key": "amount",
        "label": "Cantidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "size",
        "label": "Tamaño",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "speed",
        "label": "Velocidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 40,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "style",
        "label": "Estilo",
        "type": "enum",
        "min": 0,
        "max": 3,
        "default": 1,
        "values": [
          0,
          1,
          2,
          3
        ],
        "labels": [
          "Calima",
          "Agua",
          "Turbulencia",
          "Onda"
        ]
      }
    ]
  },
  {
    "id": "concat.dissolve",
    "name": "Disolución cruzada",
    "kind": "transition",
    "category": "Básico",
    "description": "Un plano se funde suavemente en el siguiente.",
    "intensity": false,
    "params": []
  },
  {
    "id": "concat.distorted",
    "name": "Distorsionado",
    "kind": "audio",
    "category": "Tono",
    "description": "Saturación agresiva con recorte armónico.",
    "intensity": "drive",
    "params": [
      {
        "key": "drive",
        "label": "Saturación",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.doors",
    "name": "Puertas",
    "kind": "transition",
    "category": "Deslizamiento",
    "description": "El plano se divide por el centro revelando la siguiente escena.",
    "intensity": false,
    "params": [
      {
        "key": "direction",
        "label": "Dirección",
        "type": "enum",
        "min": 0,
        "max": 3,
        "default": 0,
        "values": [
          0,
          1,
          2,
          3
        ],
        "labels": [
          "Abrir horizontal",
          "Abrir vertical",
          "Cerrar horizontal",
          "Cerrar vertical"
        ]
      }
    ]
  },
  {
    "id": "concat.dreamy",
    "name": "Ensoñación",
    "kind": "filter",
    "category": "Ambiente",
    "description": "Halo difuso suave sobre negros lavados en tono pastel.",
    "intensity": false,
    "params": []
  },
  {
    "id": "concat.duotone",
    "name": "Duotono",
    "kind": "effect",
    "category": "Estilizar",
    "description": "Imagen impresa en dos tintas para sombras y luces.",
    "intensity": "amount",
    "params": [
      {
        "key": "shadows",
        "label": "Sombras",
        "type": "color",
        "min": 0,
        "max": 4294967295,
        "default": 706436863
      },
      {
        "key": "highlights",
        "label": "Altas luces",
        "type": "color",
        "min": 0,
        "max": 4294967295,
        "default": 4289948671
      },
      {
        "key": "amount",
        "label": "Cantidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 100,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.echo",
    "name": "Eco",
    "kind": "audio",
    "category": "Espacio",
    "description": "Repetición limpia con decaimiento gradual.",
    "intensity": "decay",
    "params": [
      {
        "key": "delay",
        "label": "Retardo",
        "type": "float",
        "min": 0.05,
        "max": 1,
        "default": 0.25,
        "step": 0.05,
        "unit": "s"
      },
      {
        "key": "decay",
        "label": "Decaimiento",
        "type": "float",
        "min": 0.1,
        "max": 0.9,
        "default": 0.4,
        "step": 0.05
      }
    ]
  },
  {
    "id": "concat.enhance-voice",
    "name": "Mejorar voz",
    "kind": "audio",
    "category": "Limpieza",
    "description": "Elimina reverberación de sala, ruido y sibilancia de la voz.",
    "intensity": "amount",
    "params": [
      {
        "key": "amount",
        "label": "Cantidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.exposure",
    "name": "Exposición",
    "kind": "effect",
    "category": "Color",
    "description": "Ajusta pasos de luz reales conservando altas luces.",
    "intensity": "stops",
    "params": [
      {
        "key": "stops",
        "label": "Exposición",
        "type": "float",
        "min": -4,
        "max": 4,
        "default": 0,
        "step": 0.05,
        "unit": "EV"
      }
    ]
  },
  {
    "id": "concat.fade-black",
    "name": "Fundido a negro",
    "kind": "transition",
    "category": "Básico",
    "description": "La escena se oscurece a negro antes de entrar la siguiente.",
    "intensity": false,
    "params": []
  },
  {
    "id": "concat.fade-white",
    "name": "Fundido a blanco",
    "kind": "transition",
    "category": "Básico",
    "description": "La escena se ilumina a blanco hacia el siguiente plano.",
    "intensity": false,
    "params": []
  },
  {
    "id": "concat.falling-dust",
    "name": "Polvo en suspensión",
    "kind": "filter",
    "category": "Retro",
    "description": "Desvanecimiento cálido con motas de polvo y fuga de luz.",
    "intensity": "dust",
    "params": [
      {
        "key": "dust",
        "label": "Polvo",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "leak",
        "label": "Fuga de luz",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.film-burn",
    "name": "Quemado de película",
    "kind": "transition",
    "category": "Disolución",
    "description": "Destello cálido sobreexpuesto que atraviesa el corte.",
    "intensity": false,
    "params": [
      {
        "key": "heat",
        "label": "Calor",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 70,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.film-grain",
    "name": "Grano de película",
    "kind": "effect",
    "category": "Estilizar",
    "description": "Textura orgánica en movimiento de celuloide clásico.",
    "intensity": "amount",
    "params": [
      {
        "key": "amount",
        "label": "Cantidad",
        "type": "int",
        "min": 2,
        "max": 40,
        "default": 12,
        "step": 1
      }
    ]
  },
  {
    "id": "concat.film",
    "name": "Película 35mm",
    "kind": "filter",
    "category": "Cinematográfico",
    "description": "Curva cinematográfica con halación cálida y grano vivo.",
    "intensity": "grain",
    "params": [
      {
        "key": "grain",
        "label": "Grano",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 40,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "warmth",
        "label": "Calidez",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.fisheye",
    "name": "Ojo de pez",
    "kind": "effect",
    "category": "Distorsión",
    "description": "Distorsión esférica de lente ultra gran angular.",
    "intensity": "strength",
    "params": [
      {
        "key": "strength",
        "label": "Intensidad",
        "type": "float",
        "min": 5,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.flash-transition",
    "name": "Transición destello",
    "kind": "transition",
    "category": "Luz",
    "description": "Estallido breve de luz blanca que une dos escenas.",
    "intensity": false,
    "params": [
      {
        "key": "colour",
        "label": "Color",
        "type": "enum",
        "min": 0,
        "max": 2,
        "default": 0,
        "values": [
          0,
          1,
          2
        ],
        "labels": [
          "Blanco",
          "Cálido",
          "Frío"
        ]
      },
      {
        "key": "strength",
        "label": "Brillo",
        "type": "float",
        "min": 20,
        "max": 100,
        "default": 100,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.flash",
    "name": "Destello",
    "kind": "effect",
    "category": "Destello",
    "description": "Aumento rápido de luz en pulso brillante.",
    "intensity": "amount",
    "params": [
      {
        "key": "amount",
        "label": "Brillo",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 85,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "length",
        "label": "Duración",
        "type": "float",
        "min": 0.05,
        "max": 2,
        "default": 0.4,
        "step": 0.05,
        "unit": "s"
      },
      {
        "key": "colour",
        "label": "Color",
        "type": "color",
        "min": 0,
        "max": 4294967295,
        "default": 4294967295
      }
    ]
  },
  {
    "id": "concat.flicker",
    "name": "Parpadeo",
    "kind": "effect",
    "category": "Destello",
    "description": "Variación continua de luminancia estilo proyector antiguo.",
    "intensity": "amount",
    "params": [
      {
        "key": "amount",
        "label": "Cantidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 55,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "speed",
        "label": "Velocidad",
        "type": "float",
        "min": 2,
        "max": 30,
        "default": 12,
        "step": 1,
        "unit": "/s"
      }
    ]
  },
  {
    "id": "concat.fresh",
    "name": "Fresco",
    "kind": "filter",
    "category": "Cotidiano",
    "description": "Imagen luminosa y limpia con tonos vivos equilibrados.",
    "intensity": "pop",
    "params": [
      {
        "key": "pop",
        "label": "Realce",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "brightness",
        "label": "Brillo",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 40,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.gaussian-blur",
    "name": "Desenfoque gaussiano",
    "kind": "effect",
    "category": "Desenfoque",
    "description": "Desenfoque uniforme suave en toda la imagen.",
    "intensity": "radius",
    "params": [
      {
        "key": "radius",
        "label": "Radio",
        "type": "float",
        "min": 1,
        "max": 50,
        "default": 10,
        "step": 1,
        "unit": "px"
      }
    ]
  },
  {
    "id": "concat.glitch-transition",
    "name": "Transición Glitch",
    "kind": "transition",
    "category": "Glitch",
    "description": "Cortes digitales y separación RGB rápida en el cambio de plano.",
    "intensity": false,
    "params": [
      {
        "key": "amount",
        "label": "Cantidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 70,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.glitch-warp",
    "name": "Distorsión Glitch",
    "kind": "transition",
    "category": "Glitch",
    "description": "Desgarro digital con deformación horizontal entre planos.",
    "intensity": false,
    "params": [
      {
        "key": "amount",
        "label": "Cantidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 75,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.glitch",
    "name": "Glitch digital",
    "kind": "effect",
    "category": "Glitch",
    "description": "Interferencia digital, desplazamiento por bloques y aberración RGB.",
    "intensity": "amount",
    "params": [
      {
        "key": "amount",
        "label": "Cantidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "speed",
        "label": "Velocidad",
        "type": "float",
        "min": 1,
        "max": 30,
        "default": 10,
        "step": 1,
        "unit": "/s"
      },
      {
        "key": "split",
        "label": "Separación RGB",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.glow",
    "name": "Resplandor",
    "kind": "effect",
    "category": "Estilizar",
    "description": "Difusión suave que hace brillar las zonas luminosas.",
    "intensity": "amount",
    "params": [
      {
        "key": "amount",
        "label": "Cantidad",
        "type": "float",
        "min": 10,
        "max": 100,
        "default": 45,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.golden-hour",
    "name": "Hora dorada",
    "kind": "filter",
    "category": "Cotidiano",
    "description": "Luz cálida dorada de atardecer sobre todo el encuadre.",
    "intensity": "glow",
    "params": [
      {
        "key": "glow",
        "label": "Resplandor",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "warmth",
        "label": "Calidez",
        "type": "float",
        "min": 3500,
        "max": 6500,
        "default": 4600,
        "step": 50,
        "unit": "K"
      }
    ]
  },
  {
    "id": "concat.halation",
    "name": "Halación",
    "kind": "effect",
    "category": "Película",
    "description": "Halo rojizo cálido alrededor de fuentes de luz intensas.",
    "intensity": "amount",
    "params": [
      {
        "key": "threshold",
        "label": "Umbral",
        "type": "float",
        "min": 20,
        "max": 95,
        "default": 55,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "radius",
        "label": "Radio",
        "type": "float",
        "min": 4,
        "max": 60,
        "default": 22,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "amount",
        "label": "Cantidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 45,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "tint",
        "label": "Matiz",
        "type": "float",
        "min": -100,
        "max": 100,
        "default": 0,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.halftone",
    "name": "Semitono impreso",
    "kind": "effect",
    "category": "Retro",
    "description": "Trama de puntos tipo cómic o periódico impreso.",
    "intensity": "size",
    "params": [
      {
        "key": "size",
        "label": "Tamaño punto",
        "type": "int",
        "min": 4,
        "max": 40,
        "default": 6,
        "step": 1,
        "unit": "px"
      }
    ]
  },
  {
    "id": "concat.hall",
    "name": "Sala de conciertos",
    "kind": "audio",
    "category": "Espacio",
    "description": "Reverberación amplia y equilibrada de auditorio.",
    "intensity": "size",
    "params": [
      {
        "key": "size",
        "label": "Tamaño",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.high-contrast-mono",
    "name": "Monocromo alto contraste",
    "kind": "filter",
    "category": "Blanco y negro",
    "description": "Blanco y negro dramático de negros profundos y blancos puros.",
    "intensity": false,
    "params": []
  },
  {
    "id": "concat.impact",
    "name": "Impacto",
    "kind": "effect",
    "category": "Sacudida",
    "description": "Sacudida brusca inicial con golpe visual.",
    "intensity": "amount",
    "params": [
      {
        "key": "amount",
        "label": "Cantidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "length",
        "label": "Duración",
        "type": "float",
        "min": 0.1,
        "max": 2,
        "default": 0.45,
        "step": 0.05,
        "unit": "s"
      },
      {
        "key": "punch",
        "label": "Golpe de zoom",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 40,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "direction",
        "label": "Dirección",
        "type": "enum",
        "min": 0,
        "max": 2,
        "default": 0,
        "values": [
          0,
          1,
          2
        ],
        "labels": [
          "Cualquiera",
          "Horizontal",
          "Vertical"
        ]
      },
      {
        "key": "blur",
        "label": "Desenfoque movimiento",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.indie",
    "name": "Cine Indie",
    "kind": "filter",
    "category": "Cinematográfico",
    "description": "Color suave desaturado con sombras ligeramente verdosas.",
    "intensity": "amount",
    "params": [
      {
        "key": "amount",
        "label": "Cantidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.instant-print",
    "name": "Foto instantánea",
    "kind": "filter",
    "category": "Retro",
    "description": "Estética Polaroid con negros suaves y matiz vintage.",
    "intensity": "fade",
    "params": [
      {
        "key": "fade",
        "label": "Desvanecer",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "warmth",
        "label": "Calidez",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.iris",
    "name": "Iris circular",
    "kind": "transition",
    "category": "Barrido",
    "description": "Apertura o cierre en círculo centrado entre ambos planos.",
    "intensity": false,
    "params": [
      {
        "key": "softness",
        "label": "Suavidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 15,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.kaleidoscope",
    "name": "Caleidoscopio",
    "kind": "effect",
    "category": "División y espejo",
    "description": "Reflejo simétrico múltiple giratorio sobre el vídeo.",
    "intensity": "zoom",
    "params": [
      {
        "key": "pieces",
        "label": "Cortes",
        "type": "int",
        "min": 3,
        "max": 16,
        "default": 6,
        "step": 1
      },
      {
        "key": "spin",
        "label": "Velocidad giro",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 15,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "zoom",
        "label": "Zoom",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 30,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.landscape-pop",
    "name": "Paisaje vívido",
    "kind": "filter",
    "category": "Paisaje",
    "description": "Realza cielos, vegetación y claridad en exteriores.",
    "intensity": false,
    "params": []
  },
  {
    "id": "concat.lens-flare",
    "name": "Destello de lente",
    "kind": "effect",
    "category": "Luz",
    "description": "Reflejo óptico cálido procedente de una fuente de luz lateral.",
    "intensity": "amount",
    "params": [
      {
        "key": "amount",
        "label": "Brillo",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 70,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "x",
        "label": "Luz X",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 72,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "y",
        "label": "Luz Y",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 26,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "warmth",
        "label": "Calidez",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.light-leak-flash",
    "name": "Fuga de luz rápida",
    "kind": "transition",
    "category": "Luz",
    "description": "Ráfaga cálida de luz cinematográfica sobre el corte.",
    "intensity": false,
    "params": [
      {
        "key": "strength",
        "label": "Intensidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 80,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.light-leak-transition",
    "name": "Transición fuga de luz",
    "kind": "transition",
    "category": "Luz",
    "description": "Velado ámbar y dorado que funde suavemente dos clips.",
    "intensity": false,
    "params": [
      {
        "key": "warmth",
        "label": "Calidez",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 70,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.light-leak",
    "name": "Fuga de luz",
    "kind": "effect",
    "category": "Luz",
    "description": "Destello cálido lateral típico de película analógica.",
    "intensity": "amount",
    "params": [
      {
        "key": "amount",
        "label": "Cantidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "speed",
        "label": "Velocidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 30,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "colour",
        "label": "Color",
        "type": "enum",
        "min": 0,
        "max": 3,
        "default": 0,
        "values": [
          0,
          1,
          2,
          3
        ],
        "labels": [
          "Ámbar",
          "Rosa",
          "Oro",
          "Turquesa"
        ]
      }
    ]
  },
  {
    "id": "concat.linear-wipe",
    "name": "Barrido lineal",
    "kind": "transition",
    "category": "Barrido",
    "description": "Cortinilla direccional limpia que descubre el plano entrante.",
    "intensity": false,
    "params": [
      {
        "key": "direction",
        "label": "Dirección",
        "type": "enum",
        "min": 0,
        "max": 3,
        "default": 0,
        "values": [
          0,
          1,
          2,
          3
        ],
        "labels": [
          "Izquierda a derecha",
          "Derecha a izquierda",
          "Arriba a abajo",
          "Abajo a arriba"
        ]
      },
      {
        "key": "softness",
        "label": "Suavidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 20,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.linen",
    "name": "Lino",
    "kind": "filter",
    "category": "Cotidiano",
    "description": "Tonos neutros suaves con aire minimalista y luminoso.",
    "intensity": "matte",
    "params": [
      {
        "key": "matte",
        "label": "Mate",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "warmth",
        "label": "Calidez",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.lofi",
    "name": "Lo-fi",
    "kind": "audio",
    "category": "Tono",
    "description": "Sonido cálido filtrado con carácter analógico suave.",
    "intensity": "bits",
    "params": [
      {
        "key": "bits",
        "label": "Bits",
        "type": "float",
        "min": 4,
        "max": 12,
        "default": 8,
        "step": 1
      }
    ]
  },
  {
    "id": "concat.loudness",
    "name": "Normalizar volumen",
    "kind": "audio",
    "category": "Limpieza",
    "description": "Equilibra la sonoridad general del audio sin distorsión.",
    "intensity": "target",
    "params": [
      {
        "key": "target",
        "label": "Objetivo",
        "type": "float",
        "min": -30,
        "max": -12,
        "default": -23,
        "step": 1,
        "unit": "dB"
      }
    ]
  },
  {
    "id": "concat.luma-key",
    "name": "Incrustación por luminancia",
    "kind": "effect",
    "category": "Recorte",
    "description": "Elimina zonas oscuras o claras según umbral de brillo.",
    "intensity": "threshold",
    "params": [
      {
        "key": "threshold",
        "label": "Umbral",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 10,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "softness",
        "label": "Suavidad",
        "type": "float",
        "min": 0,
        "max": 50,
        "default": 10,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "invert",
        "label": "Invertir",
        "type": "bool",
        "min": 0,
        "max": 1,
        "default": 0,
        "step": 1
      }
    ]
  },
  {
    "id": "concat.luma-wipe",
    "name": "Barrido por luminancia",
    "kind": "transition",
    "category": "Barrido",
    "description": "Transición guiada por las zonas claras y oscuras de la imagen.",
    "intensity": false,
    "params": [
      {
        "key": "order",
        "label": "Orden",
        "type": "enum",
        "min": 0,
        "max": 1,
        "default": 0,
        "values": [
          0,
          1
        ],
        "labels": [
          "Claros primero",
          "Oscuros primero"
        ]
      },
      {
        "key": "softness",
        "label": "Suavidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 30,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.luminous",
    "name": "Luminoso",
    "kind": "filter",
    "category": "Retrato",
    "description": "Piel radiante y luces suaves con acabado etéreo.",
    "intensity": "brighten",
    "params": [
      {
        "key": "brighten",
        "label": "Aclarar",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "even",
        "label": "Uniforme",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.megaphone",
    "name": "Megáfono",
    "kind": "audio",
    "category": "Voz",
    "description": "Frecuencias medias comprimidas tipo altavoz de mano.",
    "intensity": "drive",
    "params": [
      {
        "key": "drive",
        "label": "Saturación",
        "type": "float",
        "min": 1,
        "max": 10,
        "default": 5,
        "step": 0.5
      }
    ]
  },
  {
    "id": "concat.mint-haze",
    "name": "Bruma menta",
    "kind": "filter",
    "category": "Estilizado",
    "description": "Tono pastel menta en sombras con contraste suavizado.",
    "intensity": "amount",
    "params": [
      {
        "key": "amount",
        "label": "Cantidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.mirror",
    "name": "Espejo",
    "kind": "effect",
    "category": "División y espejo",
    "description": "Simetría horizontal o vertical exacta en tiempo real.",
    "intensity": false,
    "params": [
      {
        "key": "mode",
        "label": "Espejo",
        "type": "enum",
        "min": 0,
        "max": 4,
        "default": 0,
        "values": [
          0,
          1,
          2,
          3,
          4
        ],
        "labels": [
          "Izquierda sobre derecha",
          "Derecha sobre izquierda",
          "Arriba sobre abajo",
          "Abajo sobre arriba",
          "Cuatro direcciones"
        ]
      }
    ]
  },
  {
    "id": "concat.mono",
    "name": "Monocromo",
    "kind": "filter",
    "category": "Retro",
    "description": "Blanco y negro clásico con gradación tonal equilibrada.",
    "intensity": "contrast",
    "params": [
      {
        "key": "colour",
        "label": "Filtro de color",
        "type": "float",
        "min": -100,
        "max": 100,
        "default": 40,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "contrast",
        "label": "Contraste",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 40,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "grain",
        "label": "Grano",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 0,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.moody",
    "name": "Atmósfera oscura",
    "kind": "filter",
    "category": "Cinematográfico",
    "description": "Sombras intensas y tonos apagados de estilo dramático.",
    "intensity": "depth",
    "params": [
      {
        "key": "depth",
        "label": "Profundidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "warmth",
        "label": "Calidez",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.mosaic",
    "name": "Mosaico",
    "kind": "transition",
    "category": "Disolución",
    "description": "Pixelación progresiva durante el cambio de escena.",
    "intensity": false,
    "params": [
      {
        "key": "size",
        "label": "Tamaño mosaico",
        "type": "float",
        "min": 2,
        "max": 20,
        "default": 8,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.motion-blur",
    "name": "Desenfoque de movimiento",
    "kind": "effect",
    "category": "Desenfoque",
    "description": "Estela direccional suave simulando velocidad de obturación.",
    "intensity": "length",
    "params": [
      {
        "key": "length",
        "label": "Duración",
        "type": "float",
        "min": 2,
        "max": 60,
        "default": 18,
        "step": 1,
        "unit": "px"
      },
      {
        "key": "angle",
        "label": "Ángulo",
        "type": "float",
        "min": -90,
        "max": 90,
        "default": 0,
        "step": 1,
        "unit": "°"
      }
    ]
  },
  {
    "id": "concat.natural",
    "name": "Natural",
    "kind": "filter",
    "category": "Retrato",
    "description": "Corrección sutil que respeta el color real de cámara.",
    "intensity": false,
    "params": []
  },
  {
    "id": "concat.neon",
    "name": "Neón",
    "kind": "filter",
    "category": "Estilizado",
    "description": "Colores eléctricos de alto contraste para escenas nocturnas.",
    "intensity": "glow",
    "params": [
      {
        "key": "glow",
        "label": "Resplandor",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "punch",
        "label": "Impacto",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.night",
    "name": "Noche",
    "kind": "filter",
    "category": "Cinematográfico",
    "description": "Subexposición azulada cinematográfica para simular noche.",
    "intensity": "lift",
    "params": [
      {
        "key": "lift",
        "label": "Elevación",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "clarity",
        "label": "Claridad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 40,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.noir",
    "name": "Cine negro",
    "kind": "filter",
    "category": "Cinematográfico",
    "description": "Blanco y negro profundo con alto contraste y sombras marcadas.",
    "intensity": false,
    "params": []
  },
  {
    "id": "concat.old-film",
    "name": "Película antigua",
    "kind": "effect",
    "category": "Película",
    "description": "Proyector vintage con grano, rayas, parpadeo y viñeta.",
    "intensity": "age",
    "params": [
      {
        "key": "age",
        "label": "Antigüedad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "scratches",
        "label": "Rayas y polvo",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "grain",
        "label": "Grano",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 45,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.pink-fuzz",
    "name": "Bruma rosa",
    "kind": "filter",
    "category": "Estilizado",
    "description": "Contraste bajo con halo rosado y lavanda suave.",
    "intensity": "haze",
    "params": [
      {
        "key": "haze",
        "label": "Neblina",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "blush",
        "label": "Rubor",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.pitch",
    "name": "Cambio de tono",
    "kind": "audio",
    "category": "Voz",
    "description": "Sube o baja semitonos musicales manteniendo la duración.",
    "intensity": "semitones",
    "params": [
      {
        "key": "semitones",
        "label": "Semitonos",
        "type": "float",
        "min": -12,
        "max": 12,
        "default": 0,
        "step": 0.5,
        "unit": "st"
      }
    ]
  },
  {
    "id": "concat.pixelate",
    "name": "Pixelar",
    "kind": "effect",
    "category": "Distorsión",
    "description": "Cuadrícula de píxeles grandes ajustables.",
    "intensity": "size",
    "params": [
      {
        "key": "size",
        "label": "Tamaño",
        "type": "int",
        "min": 2,
        "max": 64,
        "default": 16,
        "step": 1,
        "unit": "px"
      }
    ]
  },
  {
    "id": "concat.plate",
    "name": "Reverb de placa",
    "kind": "audio",
    "category": "Espacio",
    "description": "Reverberación metálica de estudio densa y brillante.",
    "intensity": "size",
    "params": [
      {
        "key": "size",
        "label": "Tamaño",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 40,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.point-and-shoot",
    "name": "Compacta 2000",
    "kind": "filter",
    "category": "Retro",
    "description": "Estética de cámara compacta con flash duro y color vivo.",
    "intensity": "flash",
    "params": [
      {
        "key": "flash",
        "label": "Destello",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "noise",
        "label": "Ruido",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 40,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.posterize",
    "name": "Posterizado",
    "kind": "effect",
    "category": "Estilizar",
    "description": "Reduce gradientes a bandas planas de color tipo serigrafía.",
    "intensity": "levels",
    "params": [
      {
        "key": "levels",
        "label": "Niveles",
        "type": "int",
        "min": 2,
        "max": 8,
        "default": 4,
        "step": 1
      }
    ]
  },
  {
    "id": "concat.prism-shake",
    "name": "Sacudida prisma",
    "kind": "effect",
    "category": "Sacudida",
    "description": "Temblor de cámara con separación cromática RGB en bordes.",
    "intensity": "amount",
    "params": [
      {
        "key": "amount",
        "label": "Cantidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "speed",
        "label": "Velocidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "split",
        "label": "División",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.push",
    "name": "Empuje",
    "kind": "transition",
    "category": "Deslizamiento",
    "description": "El plano entrante empuja lateralmente al anterior fuera de pantalla.",
    "intensity": false,
    "params": [
      {
        "key": "direction",
        "label": "Dirección",
        "type": "enum",
        "min": 0,
        "max": 3,
        "default": 0,
        "values": [
          0,
          1,
          2,
          3
        ],
        "labels": [
          "Izquierda",
          "Derecha",
          "Arriba",
          "Vertical"
        ]
      }
    ]
  },
  {
    "id": "concat.radio",
    "name": "Radio AM",
    "kind": "audio",
    "category": "Tono",
    "description": "Banda estrecha de radio antigua con ligera saturación.",
    "intensity": "noise",
    "params": [
      {
        "key": "noise",
        "label": "Ruido",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 30,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.remove-black",
    "name": "Eliminar negro",
    "kind": "effect",
    "category": "Recorte",
    "description": "Convierte fondos negros (fuego, humo, destellos) en transparencia.",
    "intensity": "strength",
    "params": [
      {
        "key": "threshold",
        "label": "Nivel de negro",
        "type": "float",
        "min": 0,
        "max": 50,
        "default": 4,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "strength",
        "label": "Intensidad",
        "type": "float",
        "min": 50,
        "max": 400,
        "default": 100,
        "step": 5,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.retro-70s",
    "name": "Retro años 70",
    "kind": "filter",
    "category": "Película",
    "description": "Desvanecimiento cálido amarillento quemado por el sol.",
    "intensity": false,
    "params": []
  },
  {
    "id": "concat.retro-cartoon",
    "name": "Cómic retro",
    "kind": "filter",
    "category": "Estilizado",
    "description": "Colores planos intensos con contraste de tinta marcada.",
    "intensity": "ink",
    "params": [
      {
        "key": "levels",
        "label": "Niveles",
        "type": "float",
        "min": 2,
        "max": 8,
        "default": 5,
        "step": 1
      },
      {
        "key": "ink",
        "label": "Tinta",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.rgb-flash",
    "name": "Destello RGB",
    "kind": "effect",
    "category": "Destello",
    "description": "Golpe rápido de luz separando canales rojo, verde y azul.",
    "intensity": "amount",
    "params": [
      {
        "key": "amount",
        "label": "Cantidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 70,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "speed",
        "label": "Velocidad",
        "type": "float",
        "min": 0.5,
        "max": 8,
        "default": 2,
        "step": 0.5,
        "unit": "/s"
      },
      {
        "key": "split",
        "label": "División",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.rgb-split-wipe",
    "name": "Corte separación RGB",
    "kind": "transition",
    "category": "Glitch",
    "description": "Los tres canales cambian de plano por separado y encajan.",
    "intensity": false,
    "params": [
      {
        "key": "spread",
        "label": "Dispersión",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.ripple",
    "name": "Onda expansiva",
    "kind": "transition",
    "category": "Distorsión",
    "description": "Anillos concéntricos desde el centro hacia el nuevo plano.",
    "intensity": false,
    "params": [
      {
        "key": "strength",
        "label": "Intensidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.robot",
    "name": "Voz robótica",
    "kind": "audio",
    "category": "Voz",
    "description": "Modulación metálica sintética aplicada sobre la voz.",
    "intensity": "depth",
    "params": [
      {
        "key": "depth",
        "label": "Profundidad",
        "type": "float",
        "min": 1,
        "max": 10,
        "default": 5,
        "step": 0.5
      }
    ]
  },
  {
    "id": "concat.room",
    "name": "Habitación",
    "kind": "audio",
    "category": "Espacio",
    "description": "Reflexiones tempranas naturales de sala pequeña.",
    "intensity": "size",
    "params": [
      {
        "key": "size",
        "label": "Tamaño",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 40,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.rosy",
    "name": "Rosado",
    "kind": "filter",
    "category": "Retrato",
    "description": "Toque cálido rosado en altas luces muy favorecedor.",
    "intensity": false,
    "params": []
  },
  {
    "id": "concat.saturation",
    "name": "Saturación",
    "kind": "effect",
    "category": "Color",
    "description": "Intensifica o atenúa la riqueza de color de la escena.",
    "intensity": "amount",
    "params": [
      {
        "key": "amount",
        "label": "Saturación",
        "type": "float",
        "min": -100,
        "max": 100,
        "default": 0,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.scan-lines",
    "name": "Líneas de barrido",
    "kind": "effect",
    "category": "Retro",
    "description": "Líneas horizontales oscuras estilo monitor clásico.",
    "intensity": "strength",
    "params": [
      {
        "key": "count",
        "label": "Cantidad",
        "type": "float",
        "min": 60,
        "max": 720,
        "default": 180,
        "step": 1
      },
      {
        "key": "thickness",
        "label": "Grosor",
        "type": "float",
        "min": 10,
        "max": 90,
        "default": 45,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "strength",
        "label": "Intensidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "roll",
        "label": "Desplazamiento",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 0,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "interlace",
        "label": "Entrelazado",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 0,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.sci-fi",
    "name": "Ciencia ficción",
    "kind": "filter",
    "category": "Cinematográfico",
    "description": "Gradación fría acero y turquesa con saturación controlada.",
    "intensity": false,
    "params": []
  },
  {
    "id": "concat.shake",
    "name": "Temblor de cámara",
    "kind": "effect",
    "category": "Sacudida",
    "description": "Movimiento orgánico cámara en mano, vibración o terremoto.",
    "intensity": "amount",
    "params": [
      {
        "key": "style",
        "label": "Estilo",
        "type": "enum",
        "min": 0,
        "max": 2,
        "default": 0,
        "values": [
          0,
          1,
          2
        ],
        "labels": [
          "Cámara en mano",
          "Temblor",
          "Terremoto"
        ]
      },
      {
        "key": "amount",
        "label": "Cantidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "speed",
        "label": "Velocidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "rotation",
        "label": "Rotación",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 40,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "blur",
        "label": "Desenfoque movimiento",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 40,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.shape-wipe",
    "name": "Barrido de forma",
    "kind": "transition",
    "category": "Barrido",
    "description": "Transición en forma de círculo, corazón o estrella creciente.",
    "intensity": false,
    "params": [
      {
        "key": "shape",
        "label": "Forma",
        "type": "enum",
        "min": 0,
        "max": 2,
        "default": 0,
        "values": [
          0,
          1,
          2
        ],
        "labels": [
          "Círculo",
          "Corazón",
          "Estrella"
        ]
      },
      {
        "key": "softness",
        "label": "Suavidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 15,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.sharpen",
    "name": "Enfocar / Nitidez",
    "kind": "effect",
    "category": "Básico",
    "description": "Realza los contornos y el microdetalle de la imagen.",
    "intensity": "amount",
    "params": [
      {
        "key": "amount",
        "label": "Cantidad",
        "type": "float",
        "min": 0.2,
        "max": 3,
        "default": 1,
        "step": 0.05
      }
    ]
  },
  {
    "id": "concat.silver",
    "name": "Plata",
    "kind": "filter",
    "category": "Blanco y negro",
    "description": "Blanco y negro suave con sombras levantadas estilo copia argéntica.",
    "intensity": false,
    "params": []
  },
  {
    "id": "concat.slide",
    "name": "Deslizar",
    "kind": "transition",
    "category": "Deslizamiento",
    "description": "El nuevo clip se desliza cubriendo suavemente al anterior.",
    "intensity": false,
    "params": [
      {
        "key": "direction",
        "label": "Dirección",
        "type": "enum",
        "min": 0,
        "max": 3,
        "default": 0,
        "values": [
          0,
          1,
          2,
          3
        ],
        "labels": [
          "Izquierda",
          "Derecha",
          "Arriba",
          "Vertical"
        ]
      }
    ]
  },
  {
    "id": "concat.soft-light",
    "name": "Luz suave",
    "kind": "filter",
    "category": "Cotidiano",
    "description": "Negros levantados, contraste contenido y halo cremoso.",
    "intensity": "lift",
    "params": [
      {
        "key": "lift",
        "label": "Elevación",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "warmth",
        "label": "Calidez",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 40,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.spin",
    "name": "Giro rápido",
    "kind": "transition",
    "category": "Giro",
    "description": "Rotación centrífuga con desenfoque de movimiento en el corte.",
    "intensity": false,
    "params": [
      {
        "key": "turns",
        "label": "Vueltas",
        "type": "float",
        "min": 0.5,
        "max": 2,
        "default": 1,
        "step": 0.25
      }
    ]
  },
  {
    "id": "concat.split-screen",
    "name": "Pantalla dividida",
    "kind": "effect",
    "category": "División y espejo",
    "description": "Multiplica la imagen en cuadrícula de 2, 3, 4 o 9 paneles.",
    "intensity": false,
    "params": [
      {
        "key": "tiles",
        "label": "Mosaicos",
        "type": "enum",
        "min": 0,
        "max": 5,
        "default": 4,
        "values": [
          0,
          1,
          2,
          3,
          4,
          5
        ],
        "labels": [
          "Dos horizontales",
          "Dos verticales",
          "Tres horizontales",
          "Tres verticales",
          "Cuatro",
          "Nueve"
        ]
      },
      {
        "key": "gap",
        "label": "Separación",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 25,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "colour",
        "label": "Color separación",
        "type": "color",
        "min": 0,
        "max": 4294967295,
        "default": 255
      }
    ]
  },
  {
    "id": "concat.spooky",
    "name": "Terror",
    "kind": "filter",
    "category": "Estilizado",
    "description": "Color drenado verde-cian con viñeta oscura intensa.",
    "intensity": "dread",
    "params": [
      {
        "key": "dread",
        "label": "Tensión",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.stadium",
    "name": "Estadio",
    "kind": "audio",
    "category": "Espacio",
    "description": "Eco monumental y reverberación de gran recinto.",
    "intensity": "size",
    "params": [
      {
        "key": "size",
        "label": "Tamaño",
        "type": "float",
        "min": 1,
        "max": 10,
        "default": 6,
        "step": 0.5
      }
    ]
  },
  {
    "id": "concat.strobe",
    "name": "Estroboscópico",
    "kind": "effect",
    "category": "Destello",
    "description": "Parpadeo rítmico de flashes estilo iluminación de club.",
    "intensity": "amount",
    "params": [
      {
        "key": "speed",
        "label": "Velocidad",
        "type": "float",
        "min": 1,
        "max": 20,
        "default": 6,
        "step": 0.5,
        "unit": "/s"
      },
      {
        "key": "amount",
        "label": "Brillo",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 90,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "colour",
        "label": "Color",
        "type": "color",
        "min": 0,
        "max": 4294967295,
        "default": 4294967295
      }
    ]
  },
  {
    "id": "concat.super-8",
    "name": "Super 8",
    "kind": "filter",
    "category": "Película",
    "description": "Película doméstica cálida, granulada y ligeramente lavada.",
    "intensity": false,
    "params": []
  },
  {
    "id": "concat.sweet",
    "name": "Voz dulce",
    "kind": "audio",
    "category": "Voz",
    "description": "Tono más claro, cercano y brillante para locución.",
    "intensity": "amount",
    "params": [
      {
        "key": "amount",
        "label": "Cantidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 65,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "pitch",
        "label": "Tono (altura)",
        "type": "float",
        "min": 0,
        "max": 8,
        "default": 0,
        "step": 0.5,
        "unit": "st"
      }
    ]
  },
  {
    "id": "concat.swirl",
    "name": "Remolino",
    "kind": "transition",
    "category": "Giro",
    "description": "Torsión en espiral en el centro que desemboca en el nuevo plano.",
    "intensity": false,
    "params": [
      {
        "key": "twist",
        "label": "Torsión",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 70,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.teal-orange",
    "name": "Cian y Naranja",
    "kind": "filter",
    "category": "Cinematográfico",
    "description": "Sombras azuladas y pieles cálidas estilo superproducción.",
    "intensity": "amount",
    "params": [
      {
        "key": "amount",
        "label": "Cantidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 70,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "contrast",
        "label": "Contraste",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 25,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "skin",
        "label": "Proteger piel",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 80,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.telephone",
    "name": "Teléfono",
    "kind": "audio",
    "category": "Tono",
    "description": "Filtrado estrecho de línea telefónica clásica.",
    "intensity": "drive",
    "params": [
      {
        "key": "drive",
        "label": "Saturación",
        "type": "float",
        "min": 0,
        "max": 10,
        "default": 3,
        "step": 0.5
      }
    ]
  },
  {
    "id": "concat.treble",
    "name": "Agudos",
    "kind": "audio",
    "category": "Tono",
    "description": "Mayor claridad y brillo en las frecuencias altas.",
    "intensity": "gain",
    "params": [
      {
        "key": "gain",
        "label": "Ganancia",
        "type": "float",
        "min": 0,
        "max": 12,
        "default": 4,
        "step": 0.5,
        "unit": "dB"
      }
    ]
  },
  {
    "id": "concat.tropical",
    "name": "Tropical",
    "kind": "filter",
    "category": "Paisaje",
    "description": "Colores vibrantes con aguas turquesas y luz intensa.",
    "intensity": false,
    "params": []
  },
  {
    "id": "concat.underwater",
    "name": "Bajo el agua",
    "kind": "audio",
    "category": "Espacio",
    "description": "Sonido amortiguado y profundo como sumergido.",
    "intensity": "depth",
    "params": [
      {
        "key": "depth",
        "label": "Profundidad",
        "type": "float",
        "min": 1,
        "max": 10,
        "default": 5,
        "step": 0.5
      }
    ]
  },
  {
    "id": "concat.vaporwave",
    "name": "Vaporwave",
    "kind": "filter",
    "category": "Ambiente",
    "description": "Magenta y cian extremos con estética retro-sintética.",
    "intensity": false,
    "params": []
  },
  {
    "id": "concat.vhs-tracking",
    "name": "Tracking VHS",
    "kind": "effect",
    "category": "Retro",
    "description": "Banda de distorsión móvil y arrastre de cinta desgastada.",
    "intensity": "wear",
    "params": [
      {
        "key": "wear",
        "label": "Desgaste",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "tracking",
        "label": "Banda móvil",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "noise",
        "label": "Ruido",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.vhs",
    "name": "Cinta VHS",
    "kind": "filter",
    "category": "Retro",
    "description": "Sangrado lateral de color, ruido de cinta y líneas analógicas.",
    "intensity": "bleed",
    "params": [
      {
        "key": "bleed",
        "label": "Sangrado",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "lines",
        "label": "Líneas",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.vibrance",
    "name": "Intensidad selectiva",
    "kind": "filter",
    "category": "Color",
    "description": "Potencia colores apagados sin saturar en exceso los ya vivos.",
    "intensity": "amount",
    "params": [
      {
        "key": "amount",
        "label": "Cantidad",
        "type": "float",
        "min": 0.1,
        "max": 2,
        "default": 0.7,
        "step": 0.05
      }
    ]
  },
  {
    "id": "concat.vignette",
    "name": "Viñeta",
    "kind": "effect",
    "category": "Estilizar",
    "description": "Oscurecimiento gradual de las esquinas hacia el centro.",
    "intensity": "strength",
    "params": [
      {
        "key": "strength",
        "label": "Intensidad",
        "type": "float",
        "min": 10,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.vintage",
    "name": "Vintage",
    "kind": "filter",
    "category": "Retro",
    "description": "Copia clásica años 70 con verdes cálidos y viñeta suave.",
    "intensity": "age",
    "params": [
      {
        "key": "age",
        "label": "Antigüedad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "tint",
        "label": "Matiz",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.vinyl",
    "name": "Vinilo",
    "kind": "audio",
    "category": "Tono",
    "description": "Calidez analógica de tocadiscos con respuesta clásica.",
    "intensity": "warmth",
    "params": [
      {
        "key": "warmth",
        "label": "Calidez",
        "type": "float",
        "min": 0,
        "max": 10,
        "default": 5,
        "step": 0.5
      }
    ]
  },
  {
    "id": "concat.vivid",
    "name": "Vívido",
    "kind": "filter",
    "category": "Cotidiano",
    "description": "Colores ricos y contraste vibrante respetando la piel.",
    "intensity": "colour",
    "params": [
      {
        "key": "colour",
        "label": "Color",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "punch",
        "label": "Impacto",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.walnut",
    "name": "Nogal",
    "kind": "filter",
    "category": "Cotidiano",
    "description": "Tonos cálidos amaderados y verdes oliva suaves.",
    "intensity": "warmth",
    "params": [
      {
        "key": "warmth",
        "label": "Calidez",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "soften",
        "label": "Suavizar",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 40,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.warm",
    "name": "Cálido",
    "kind": "filter",
    "category": "Color",
    "description": "Desplaza la iluminación hacia luz cálida de vela.",
    "intensity": "temperature",
    "params": [
      {
        "key": "temperature",
        "label": "Temperatura",
        "type": "float",
        "min": 3000,
        "max": 6000,
        "default": 4600,
        "step": 50,
        "unit": "K"
      }
    ]
  },
  {
    "id": "concat.wet-street",
    "name": "Calle mojada",
    "kind": "filter",
    "category": "Cinematográfico",
    "description": "Reflejos luminosos suaves y tono frío de atardecer urbano.",
    "intensity": "haze",
    "params": [
      {
        "key": "haze",
        "label": "Neblina",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "chill",
        "label": "Frescura",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.whip-pan",
    "name": "Barrido rápido (Whip Pan)",
    "kind": "transition",
    "category": "Barrido",
    "description": "Giro lateral veloz con estela de desenfoque al siguiente clip.",
    "intensity": false,
    "params": [
      {
        "key": "speed",
        "label": "Velocidad",
        "type": "float",
        "min": 20,
        "max": 100,
        "default": 80,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.whisper",
    "name": "Susurro",
    "kind": "audio",
    "category": "Voz",
    "description": "Tono aireado íntimo con graves reducidos y presencia.",
    "intensity": "air",
    "params": [
      {
        "key": "air",
        "label": "Aire",
        "type": "float",
        "min": 1,
        "max": 10,
        "default": 5,
        "step": 0.5
      }
    ]
  },
  {
    "id": "concat.white-balance",
    "name": "Balance de blancos",
    "kind": "effect",
    "category": "Color",
    "description": "Corrige temperatura cálida/fría y matiz verde/magenta.",
    "intensity": "temperature",
    "params": [
      {
        "key": "temperature",
        "label": "Temperatura",
        "type": "float",
        "min": 2000,
        "max": 11000,
        "default": 6500,
        "step": 50,
        "unit": "K"
      },
      {
        "key": "tint",
        "label": "Matiz",
        "type": "float",
        "min": -100,
        "max": 100,
        "default": 0,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.whitewash",
    "name": "Blanco minimal",
    "kind": "filter",
    "category": "Cotidiano",
    "description": "Blancos suaves, negros muy elevados y color contenido.",
    "intensity": "matte",
    "params": [
      {
        "key": "matte",
        "label": "Mate",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "cool",
        "label": "Frío",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 40,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.window-seat",
    "name": "Junto a la ventana",
    "kind": "filter",
    "category": "Cinematográfico",
    "description": "Cine íntimo con luces cálidas suaves y sombras frescas.",
    "intensity": "haze",
    "params": [
      {
        "key": "haze",
        "label": "Neblina",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "warmth",
        "label": "Calidez",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.winter-cool",
    "name": "Frío invernal",
    "kind": "filter",
    "category": "Paisaje",
    "description": "Tono azulado desaturado con bruma invernal suave.",
    "intensity": false,
    "params": []
  },
  {
    "id": "concat.zoom-blur-transition",
    "name": "Transición Zoom Blur",
    "kind": "transition",
    "category": "Zoom",
    "description": "Acercamiento veloz con estelas radiales al siguiente plano.",
    "intensity": false,
    "params": [
      {
        "key": "strength",
        "label": "Intensidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 70,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.zoom-blur",
    "name": "Desenfoque de zoom",
    "kind": "effect",
    "category": "Desenfoque",
    "description": "Estelas radiales desde un punto como un golpe de zoom.",
    "intensity": "amount",
    "params": [
      {
        "key": "amount",
        "label": "Cantidad",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 25,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "x",
        "label": "Centro X",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "y",
        "label": "Centro Y",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 50,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.zoom-pulse",
    "name": "Pulso de zoom",
    "kind": "effect",
    "category": "Sacudida",
    "description": "El encuadre golpea hacia delante al ritmo del tempo.",
    "intensity": "amount",
    "params": [
      {
        "key": "bpm",
        "label": "Tempo",
        "type": "float",
        "min": 40,
        "max": 240,
        "default": 120,
        "step": 1,
        "unit": "BPM"
      },
      {
        "key": "amount",
        "label": "Zoom",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 45,
        "step": 1,
        "unit": "%"
      },
      {
        "key": "blur",
        "label": "Desenfoque movimiento",
        "type": "float",
        "min": 0,
        "max": 100,
        "default": 60,
        "step": 1,
        "unit": "%"
      }
    ]
  },
  {
    "id": "concat.zoom-transition",
    "name": "Transición Zoom",
    "kind": "transition",
    "category": "Zoom",
    "description": "Empuje continuo de cámara que conecta ambas escenas.",
    "intensity": false,
    "params": [
      {
        "key": "direction",
        "label": "Dirección",
        "type": "enum",
        "min": 0,
        "max": 1,
        "default": 0,
        "values": [
          0,
          1
        ],
        "labels": [
          "Entrada",
          "Salida"
        ]
      }
    ]
  }
];
