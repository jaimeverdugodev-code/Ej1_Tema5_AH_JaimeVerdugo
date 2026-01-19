import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, tap } from 'rxjs';
import { KpiService } from '../metrics/kpi.service';
import { shareReplay } from 'rxjs/operators';

export type Post = { userId: number; id: number; title: string; body: string; };
export type Comment = { postId: number; id: number; name: string; email: string; body: string; };

@Injectable({
  providedIn: 'root' // Singleton (Apartado 2.2.3)
})
export class SocialGoodService {
  private url = 'https://jsonplaceholder.typicode.com';
  
  // 2.4.2: Caché en memoria para evitar peticiones duplicadas y mejorar el KPI de red
  private postsCache: Post[] | null = null;
  private commentsCache = new Map<number, Comment[]>();

  constructor(private http: HttpClient, private kpi: KpiService) {}

  /**
   * Optimización 2.4.1: Si los posts ya están en memoria, no se dispara la petición.
   * Esto reducirá el KPI "Peticiones HTTP totales" de 2 a 1 en tus capturas.
   */
  getPosts(): Observable<Post[]> {
    if (this.postsCache) {
      return of(this.postsCache);
    }

    this.kpi.incHttp(); // Solo incrementa si hay una petición de red real
    return this.http.get<Post[]>(`${this.url}/posts`).pipe(
      tap(posts => this.postsCache = posts),
      shareReplay(1) // Evita múltiples peticiones si se llama simultáneamente
    );
  }

  /**
   * Optimización 2.4.2: Cacheo individual por ID de post.
   */
  getComments(postId: number): Observable<Comment[]> {
    if (this.commentsCache.has(postId)) {
      return of(this.commentsCache.get(postId)!);
    }

    this.kpi.incHttp();
    return this.http.get<Comment[]>(`${this.url}/posts/${postId}/comments`).pipe(
      tap(comments => this.commentsCache.set(postId, comments)),
      shareReplay(1)
    );
  }

  // Permite limpiar la memoria si fuera necesario (Apartado 2.2.3)
  clearCache() {
    this.postsCache = null;
    this.commentsCache.clear();
  }
}