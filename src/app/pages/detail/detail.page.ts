import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonHeader, IonToolbar, IonTitle, IonContent,
  IonList, IonItem, IonLabel, IonButton, IonNote, IonSpinner, IonButtons, IonBackButton
} from '@ionic/angular/standalone';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil, finalize } from 'rxjs';

import { SocialGoodService, Comment } from '../../core/services/social-good.service';
import { KpiService } from '../../core/metrics/kpi.service';

@Component({
  standalone: true,
  selector: 'app-detail',
  imports: [
    CommonModule, IonHeader, IonToolbar, IonTitle, IonContent,
    IonList, IonItem, IonLabel, IonButton, IonNote, IonSpinner, IonButtons, IonBackButton
  ],
  templateUrl: './detail.page.html',
  // 2.2.1: Estrategia OnPush para evitar re-renderizados innecesarios y mejorar KPIs de CPU
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DetailPage implements OnInit, OnDestroy {
  postId = 0;
  title = ''; // Arregla el error TS2339 de tu terminal
  loading = false;
  error = ''; // Arregla el error TS2339 de tu terminal
  comments: Comment[] = [];
  
  // 2.4.3: Mecanismo para cancelar suscripciones y evitar fugas de memoria (KPI: Active Subs)
  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: SocialGoodService,
    public kpi: KpiService
  ) {}

  ngOnInit() {
    // 2.2.2: Obtención eficiente de parámetros de ruta
    this.postId = Number(this.route.snapshot.paramMap.get('id') ?? '0');
    this.title = 'Detalle del Post #' + this.postId;
    
    this.loadComments();
  }

  private loadComments() {
    const t0 = performance.now();
    this.loading = true;

    /**
     * MEJORAS APLICADAS:
     * 1. 2.4.1: Eliminada la petición HTTP duplicada que tenía la App A.
     * 2. 2.4.3: Uso de takeUntil para asegurar que la suscripción se limpie al salir.
     * 3. 2.3.2: Eliminado el bucle for que inflaba artificialmente la lista a 500 items.
     */
    this.kpi.incSub();
    this.api.getComments(this.postId)
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => this.loading = false)
      )
      .subscribe({
        next: (data) => {
          this.comments = data;
          this.kpi.setRenderItems(this.comments.length);
          this.kpi.setForecastDataMs(Math.round(performance.now() - t0));
        },
        error: () => this.error = 'Error al cargar comentarios'
      });
  }

  // 2.3.2: Función TrackBy obligatoria para optimizar el rendimiento del scroll
  trackByComments(index: number, item: Comment): number {
    return item.id;
  }

  // Arregla el error (click)="back()" de tu terminal
  back() {
    this.router.navigate(['/home']);
  }

  // Arregla el error (click)="goSettings()" de tu terminal
  goSettings() {
    this.router.navigate(['/settings']);
  }

  // 2.4.3: Limpieza total de observables al destruir el componente
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}