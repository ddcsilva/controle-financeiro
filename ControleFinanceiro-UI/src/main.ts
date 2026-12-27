import { MatPaginatorIntl } from '@angular/material/paginator';
import { paginacao } from './app/components/ui/lista';
import { provideZoneChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient, withInterceptorsFromDi, HTTP_INTERCEPTORS } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { provideNgxMask } from 'ngx-mask';
import { provideCharts } from 'ng2-charts';
import {
  LineController,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Legend,
  Filler,
  Tooltip,
} from 'chart.js';
import { SessaoInterceptor } from './app/services/sessao.interceptor';
import { routes } from './app/app.routes';
import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent, {
  providers: [
    provideZoneChangeDetection(),
    { provide: MatPaginatorIntl, useFactory: paginacao },
    provideRouter(routes),
    provideHttpClient(withInterceptorsFromDi()),
    { provide: HTTP_INTERCEPTORS, useClass: SessaoInterceptor, multi: true },
    provideNgxMask(),
    provideCharts({
      registerables: [
        LineController,
        LineElement,
        PointElement,
        CategoryScale,
        LinearScale,
        Legend,
        Filler,
        Tooltip,
      ],
    }),
  ],
}).catch((err) => console.error(err));
