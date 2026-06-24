import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { catchError, throwError, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class CvService {
  private readonly apiUrl = `${environment.apiUrl}/cv`;

  constructor(private readonly http: HttpClient) {}

  previewProfile(profileId: string): Observable<Blob> {
    return this.http
      .get(`${this.apiUrl}/preview/${profileId}`, {
        responseType: 'blob',
      })
      .pipe(
        catchError((error) => {
          console.error('Preview CV failed', error);
          return throwError(() => error);
        })
      );
  }


  downloadProfile(options: {
    profileId: string;
    format: 'pdf' | 'docx';
    fileNameFormatId: number;
  }): Observable<HttpResponse<Blob>> {

    const { profileId, format, fileNameFormatId } = options;

    return this.http.get(
      `${this.apiUrl}/download/${profileId}`,
      {
        params: {
          format,
          fileNameFormatId: String(fileNameFormatId),
        },
        responseType: 'blob',
        observe: 'response',
      }
    );
  }


}


