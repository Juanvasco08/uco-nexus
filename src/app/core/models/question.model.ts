export interface Question {
  id: string;
  category: string;
  text: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  /** Emoji que ilustra la pregunta. Siempre se muestra, no depende de la red. */
  emoji?: string;
  /** Tono visual de la tarjeta (clave de CATEGORY_THEMES). */
  theme?: string;
  /** Imagen opcional (URL). Si falta o no carga, se usa la ilustración con emoji. */
  image?: string;
  imageAlt?: string;
}
