import type { Timestamp } from 'firebase/firestore'

export type Horodatage = Timestamp

// Un document lu depuis Firestore : ses données + son id (qui est dans le chemin)
export type AvecId<T> = T & { id: string }