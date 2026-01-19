import { Component, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonHeader, IonToolbar, IonTitle, IonContent,
  IonItem, IonLabel, IonButton, IonList, IonNote,
  IonAccordionGroup, IonAccordion, IonButtons, IonBackButton
} from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';

import { KpiService } from '../../core/metrics/kpi.service';
import { METRICS_CATALOG, CategoryDef, KpiDef } from '../../core/metrics/metrics.catalog';
import { SocialGoodService } from '../../core/services/social-good.service';

@Component({
  standalone: true,
  selector: 'app-settings',
  imports: [
    CommonModule, IonHeader, IonToolbar, IonTitle, IonContent,
    IonItem, IonLabel, IonButton, IonList, IonNote,
    IonAccordionGroup, IonAccordion, IonButtons, IonBackButton
  ],
  templateUrl: './settings.page.html',
  // Optimización 2.2.1: Estrategia de detección de cambios eficiente
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SettingsPage implements OnDestroy {
  catalog: CategoryDef[] = METRICS_CATALOG;
  private destroy$ = new Subject<void>();

  constructor(
    private router: Router,
    public kpi: KpiService,
    private social: SocialGoodService
  ) {
    this.rellenarKpisManuales();
  }

  private rellenarKpisManuales() {
    // --- 2.2.1 Gestión de componentes ---
    this.kpi.setManual('sharedReusableComponents', 2);
    this.kpi.setManual('homeComponentLoc', 38); 
    this.kpi.setManual('httpOutsideServices', 0);

    // --- 2.2.2 Lazy Loading ---
    this.kpi.setManual('lazyRoutesCount', 3);
    // Nota: initialJsKb es DEVTOOLS, se rellena si haces la medida en Chrome

    // --- 2.3.1 Componentes Ionic ---
    this.kpi.setManual('ionicUiRatio', 100);

    // --- 2.3.2 Gestión de listas ---
    this.kpi.setManual('pageSize', 24);

    // --- 2.3.3 Eventos y Gestos ---
    this.kpi.setManual('debounceMs', 300);
    this.kpi.setManual('devicesTested', 2);

    // --- 2.4.1 Optimización API ---
    this.kpi.setManual('requestsPerActionSelectCity', 1);

    // --- 2.4.2 Cacheo ---
    this.kpi.setManual('cacheTtlSeconds', 60);
    this.kpi.setManual('offlineFallback', false);
    this.kpi.setManual('manualRefresh', true);

    // --- 2.4.3 Observables ---
    this.kpi.setManual('manualSubscribesInPages', 0);
    this.kpi.setManual('storesCount', 1);
  }

  // Helper para el HTML: Formatea el origen de la métrica
  sourceLabel(s: string): string {
    return s || 'MANUAL';
  }

  // Helper para el HTML: Obtiene el valor actual del servicio de KPIs
  displayValue(def: KpiDef): string {
    const v = this.kpi.getValueById(def.id);
    if (v === undefined || v === null || v === '') return 'N/A';
    
    if (typeof v === 'number') {
      if (def.unit === 'ms') return `${v.toFixed(2)} ms`;
      if (def.unit === '%') return `${v} %`;
      if (def.unit) return `${v} ${def.unit}`;
      return `${v}`;
    }
    if (typeof v === 'boolean') return v ? 'Sí' : 'No';
    return String(v);
  }

  // Acción para el botón de refresco optimizado (2.4.1)
  refreshBad() {
    this.social.getPosts()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => console.log('Refresco optimizado completado'),
        error: (err) => console.error(err)
      });
  }

  reset() {
    this.kpi.reset();
    this.rellenarKpisManuales(); // Volvemos a setear tras el reset
  }

  back() {
    this.router.navigate(['/home']);
  }

  ngOnDestroy() {
    // 2.4.3: Evitamos fugas de memoria al salir de la vista
    this.destroy$.next();
    this.destroy$.complete();
  }
}