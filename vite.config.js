import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
const rawBase=(process.env.BASE_PATH || '').trim().replace(/\/+$/,'');
const base=rawBase?(rawBase.startsWith('/')?rawBase:`/${rawBase}`)+'/':'/';
export default defineConfig({base,plugins:[react()],build:{manifest:true},server:{host:'0.0.0.0'}});
