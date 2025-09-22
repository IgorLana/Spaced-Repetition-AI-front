import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    // Isso é crucial para que o ngrok consiga se conectar
    host: '0.0.0.0', 
    
    // Adicione o seu host do ngrok à lista de hosts permitidos
    allowedHosts: [
      'localhost',
      '127.0.0.1',
      'd1ef95cc2819.ngrok-free.app'
    ]
  }
  asdasdas
});