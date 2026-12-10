
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Task {
  id: number;
  title: string;
  description: string | null;
  dueDate: string | null;
  status: 'pending' | 'done';
  priority: 'high' | 'medium' | 'low';
  isDisabled: boolean;
  userId: number;
  user?: {
    id: number;
    name: string;
    email: string;
    isActive: boolean;
  };
  createdAt: string;
  updatedAt: string;
}

export interface TaskResponse {
  success: boolean;
  message?: string;
  data: Task;
}

export interface TasksResponse {
  success: boolean;
  data: Task[];
}

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/tasks`;

  getTasks(): Observable<TasksResponse> {
    return this.http.get<TasksResponse>(this.apiUrl);
  }

  createTask(data: {
    title: string;
    description?: string;
    priority: 'high' | 'medium' | 'low';
    dueDate?: string | null;
    userId?: number;
  }): Observable<TaskResponse> {
    return this.http.post<TaskResponse>(this.apiUrl, data);
  }

  updateTask(
    id: number,
    data: {
      title?: string;
      description?: string | null;
      priority?: 'high' | 'medium' | 'low';
      status?: 'pending' | 'done';
      dueDate?: string | null;
      userId?: number;
    }
  ): Observable<TaskResponse> {
    return this.http.put<TaskResponse>(
      `${this.apiUrl}/${id}`,
      data
    );
  }

  toggleDisabled(id: number): Observable<TaskResponse> {
    return this.http.patch<TaskResponse>(
      `${this.apiUrl}/${id}/disable`,
      {}
    );
  }

  deleteTask(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
