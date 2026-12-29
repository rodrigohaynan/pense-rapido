import {getStore} from '@netlify/blobs';
import {cleanup} from '../../cloud.mjs';
// Apaga todo dia as salas vencidas, com apelidos e mensagens.
export const config={schedule:'23 8 * * *'};
export default async()=>{console.log('Salas apagadas:',await cleanup(getStore({name:'pense-salas-v1',consistency:'strong'})))};
