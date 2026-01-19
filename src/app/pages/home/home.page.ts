import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonHeader, IonToolbar, IonTitle, IonContent,
  IonItem, IonInput, IonList, IonLabel, IonButton, IonNote, IonSpinner, IonText
} from '@ionic/angular/standalone';
import { Router } from '@angular/router';

import { SocialGoodService, Post } from '../../core/services/social-good.service';
import { KpiService } from '../../core/metrics/kpi.service';
import { Observable, map } from 'rxjs';

@Component({
  standalone: true,
  selector: 'app-home',
  imports: [
    CommonModule, IonHeader, IonToolbar, IonTitle, IonContent,
    IonItem, IonInput, IonList, IonLabel, IonButton, IonNote, IonSpinner, IonText
  ],
  templateUrl: './home.page.html',
  // 2.2.1: Estrategia OnPush para maximizar el rendimiento de la UI
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HomePage implements OnInit {
  // 2.4.3: Usamos un Observable directo para el Pipe Async (Memoria limpia)
  posts$!: Observable<Post[]>;
  query = '';
  loading = false;
  error = '';

  constructor(
    private api: SocialGoodService,
    private router: Router,
    public kpi: KpiService
  ) {}

  ngOnInit() {
    // Registro de tiempo de arranque (KPI Startup)
    const navStart = (performance.getEntriesByType('navigation')[0] as any)?.startTime ?? 0;
    this.kpi.setStartupMs(Math.round(performance.now() - navStart));

    /**
     * MEJORAS APLICADAS (Apartados 2.4.1 y 2.4.2):
     * 1. Eliminadas las peticiones duplicadas innecesarias.
     * 2. Eliminado el bucle for que inflaba la lista a 1000 elementos.
     * 3. Se delega la gestión de la suscripción al Pipe Async del HTML.
     */
    this.posts$ = this.api.getPosts().pipe(
      map(data => {
        this.kpi.setRenderItems(data.length);
        return data;
      })
    );
  }

  onInput(ev: any) {
    const t0 = performance.now();
    this.query = (ev?.target?.value ?? '').toString().toLowerCase();

    /**
     * MEJORAS APLICADAS (Apartado 2.3.3):
     * 1. Eliminado el cálculo pesado (dummy loop) del handler de input.
     * 2. Eliminada la recarga remota por cada pulsación de tecla.
     * 3. El filtrado es instantáneo sobre el flujo de datos existente.
     */
    this.kpi.addInputSample(performance.now() - t0);
  }

  // 2.3.2: Función trackBy para evitar parpadeos y re-renderizados costosos
  trackByFn(index: number, item: Post): number {
    return item.id;
  }

  openPost(p: Post) {
    // 2.2.2: Navegación limpia usando parámetros de ruta (no QueryParams pesados)
    this.router.navigate(['/detail', p.id]);
  }

  goSettings() {
    this.router.navigate(['/settings']);
  }
}