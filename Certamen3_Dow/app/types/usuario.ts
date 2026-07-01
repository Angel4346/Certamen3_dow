export interface Usuario {
    apellido: string;
    nombre: string;
    email: string;
    password: string;
    rol: 'staff' | 'usuario';
}