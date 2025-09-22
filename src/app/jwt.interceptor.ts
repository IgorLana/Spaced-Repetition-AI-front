import { HttpInterceptorFn, HttpRequest, HttpHandlerFn } from '@angular/common/http';

export const jwtInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn) => {
  // ✅ ADIÇÃO: Verifica se a requisição contém um cabeçalho para pular a autenticação.
  if (req.headers.has('X-Skip-Auth')) {
    // Remove o cabeçalho e envia a requisição sem o token JWT.
    const newHeaders = req.headers.delete('X-Skip-Auth');
    return next(req.clone({ headers: newHeaders }));
  }

  const token = localStorage.getItem('JWT_TOKEN');
  
  // Cria um objeto para os novos cabeçalhos
  let headers = req.headers;

  // Adiciona o cabeçalho para pular o aviso do ngrok
  headers = headers.set('ngrok-skip-browser-warning', 'true');

  // Se o token existir, adiciona o cabeçalho de autorização
  if (token) {
    headers = headers.set('Authorization', `Bearer ${token}`);
  }

  // Clona a requisição com os novos cabeçalhos
  const clonedReq = req.clone({ headers });

  // Continua com a requisição clonada
  return next(clonedReq);
};