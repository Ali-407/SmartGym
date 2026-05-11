import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../Environments/environments.develompent';

@Injectable({
  providedIn: 'root'
})
export class InBodyService {

  constructor(private http: HttpClient) {}

  getInBody() {
    const token = localStorage.getItem('token');

    return this.http.get(environment.apiUrl + '/ai/scans/latest', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
  }
}