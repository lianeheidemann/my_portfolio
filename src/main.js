import { REVISION } from 'three';
import './styles/main.css';

// Etapa 01: Three.js está instalado e importável; a cena 3D entra na Etapa 02.
const app = document.querySelector('#app');
if (!app) {
  throw new Error('Contêiner #app não encontrado.');
}
app.dataset.threeRevision = REVISION;
