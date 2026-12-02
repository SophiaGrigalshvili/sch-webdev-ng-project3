import { HttpInterceptorFn } from '@angular/common/http';

export const apikeyInterceptor: HttpInterceptorFn = (req, next) => {
  const X_STEP_KEY: string = '784a2f64-1b53-41f1-a279-6249f899de27';
  let newReq = req.clone({
    setHeaders: {
      'X-STEP-KEY': X_STEP_KEY,
    },
  });

  return next(newReq);
};
