import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getTest(): string {
    return 'Test CI/CD - API de Ventas funcionando correctamente!';
  }
}
