export interface OptionSelecteur<T extends string = string> {
  valeur: T;
  libelle: string;
  detail?: string;
}