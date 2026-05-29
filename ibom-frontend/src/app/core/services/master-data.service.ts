import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
  MasterData,
  CreateMasterDataRequest,
  UpdateMasterDataRequest,
  MasterDataListResponse,
  MasterDataResponse,
} from '../../models/master-data.model';

@Injectable({
  providedIn: 'root',
})
export class MasterDataService {
  private readonly apiUrl = `${environment.apiUrl}/master-data`;

  constructor(private readonly http: HttpClient) {}

  getMasterDataList(): Observable<MasterDataListResponse> {
    return this.http.get<MasterDataListResponse>(`${this.apiUrl}`).pipe(
      catchError((error) => {
        console.error('Get master data failed', error);
        return throwError(() => error);
      })
    );
  }

  getMasterDataById(id: string): Observable<MasterDataResponse> {
    return this.http.get<MasterDataResponse>(`${this.apiUrl}/${id}`).pipe(
      catchError((error) => {
        console.error('Get master data failed', error);
        return throwError(() => error);
      })
    );
  }

  createMasterData(request: CreateMasterDataRequest): Observable<MasterDataResponse> {
    return this.http.post<MasterDataResponse>(`${this.apiUrl}`, request).pipe(
      catchError((error) => {
        console.error('Create master data failed', error);
        return throwError(() => error);
      })
    );
  }

  updateMasterData(id: string, request: UpdateMasterDataRequest): Observable<MasterDataResponse> {
    return this.http.put<MasterDataResponse>(`${this.apiUrl}/${id}`, request).pipe(
      catchError((error) => {
        console.error('Update master data failed', error);
        return throwError(() => error);
      })
    );
  }

  deleteMasterData(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`).pipe(
      catchError((error) => {
        console.error('Delete master data failed', error);
        return throwError(() => error);
      })
    );
  }
}
