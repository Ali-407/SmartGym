import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../Environments/environments.develompent';

@Injectable({
  providedIn: 'root'
})
export class PlanService {

  constructor(private http: HttpClient) {}

generatePlan(data: any) {
  const token = localStorage.getItem('token');

  return this.http.post(
    environment.apiUrl + '/ai/generate-plan', // ✅ مهم جدًا
    data,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );
}
}