
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private apiUrl = `${environment.apiUrl}/api/v1/payments/create-preference`;

  constructor(private http: HttpClient) { }

  createPreference(packageId: string): Observable<{ redirectUrl: string }> {
    return this.http.post<{ redirectUrl: string }>(this.apiUrl, { packageId });
  }
}
