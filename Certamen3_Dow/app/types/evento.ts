export interface Evento {
    id: number;
    titulo: string;
    fecha: string | Date;
    lugar: string;
    valor: string;
    imagen?: string | null;
    inscritos?: any[];
}