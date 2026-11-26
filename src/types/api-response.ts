/** Enveloppe commune pour les server actions retournant succès ou erreur HTTP/API. */
export type ApiResponse<T> = {
  error: boolean;
  /** `errorCode` Hono ou statut HTTP / code réseau. */
  code: string | null;
  /** Message lisible lorsque `error === true`. */
  detail: string | null;
  data: T | null;
  /** Payload structuré renvoyé par l'API sous `details`. */
  details?: unknown;
};
