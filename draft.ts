import type { Identification } from './identify';

// Estado temporal entre pantallas (las fotos son muy grandes para pasarlas como parámetros de ruta).
export type Draft = {
  barcode?: string | null;
  photo?: string | null;
  info?: Identification | null;
};

let draft: Draft = {};

export const getDraft = () => draft;
export const setDraft = (d: Draft) => {
  draft = d;
};
export const clearDraft = () => {
  draft = {};
};
