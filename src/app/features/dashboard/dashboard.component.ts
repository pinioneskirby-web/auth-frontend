
import { Component, computed, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService, User } from '../../core/services/auth.service';
import { TaskService, Task } from '../../core/services/task.service';

type DashboardUser = User & {
  age?: number;
};

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  private authService = inject(AuthService);
  private taskService = inject(TaskService);

  currentUser = computed(
    () => this.authService.currentUser() as DashboardUser | null
  );

  isLoggedIn = this.authService.isLoggedIn;

  activeTab: 'overview' | 'tasks' = 'overview';

  checkingSession = false;
  sessionMessage = '';
  sessionError = '';

  tasks: Task[] = [];
  loadingTasks = false;
  taskError = '';
  taskSuccess = '';

  showTaskForm = false;
  editingTaskId: number | null = null;

  taskTitle = '';
  taskDescription = '';
  taskPriority: 'high' | 'medium' | 'low' = 'medium';
  taskDueDate = '';

  statusFilter: 'all' | 'pending' | 'done' = 'all';
  priorityFilter: 'all' | 'high' | 'medium' | 'low' = 'all';

  ngOnInit(): void {
    this.loadTasks();
  }

  get filteredTasks(): Task[] {
    return this.tasks.filter(task => {
      const matchesStatus =
        this.statusFilter === 'all' ||
        task.status === this.statusFilter;

      const matchesPriority =
        this.priorityFilter === 'all' ||
        task.priority === this.priorityFilter;

      return matchesStatus && matchesPriority;
    });
  }

  get totalTasks(): number {
    return this.tasks.length;
  }

  get pendingTasks(): number {
    return this.tasks.filter(task => task.status === 'pending').length;
  }

  get doneTasks(): number {
    return this.tasks.filter(task => task.status === 'done').length;
  }

  loadTasks(): void {
    this.loadingTasks = true;
    this.taskError = '';

    this.taskService.getTasks().subscribe({
      next: response => {
        this.tasks = response.data || [];
        this.loadingTasks = false;
      },
      error: error => {
        this.taskError =
          error.error?.error?.message || 'Failed to load tasks.';
        this.loadingTasks = false;
      }
    });
  }

  openTaskForm(): void {
    this.resetTaskForm();
    this.showTaskForm = true;
  }

  editTask(task: Task): void {
    this.editingTaskId = task.id;
    this.taskTitle = task.title;
    this.taskDescription = task.description || '';
    this.taskPriority = task.priority;
    this.taskDueDate = task.dueDate
      ? task.dueDate.substring(0, 10)
      : '';
    this.showTaskForm = true;
  }

  saveTask(): void {
    if (!this.taskTitle.trim()) {
      this.taskError = 'Task title is required.';
      return;
    }

    const data = {
      title: this.taskTitle.trim(),
      description: this.taskDescription.trim(),
      priority: this.taskPriority,
      dueDate: this.taskDueDate || null
    };

    const request = this.editingTaskId
      ? this.taskService.updateTask(this.editingTaskId, data)
      : this.taskService.createTask(data);

    request.subscribe({
      next: () => {
        this.taskSuccess = this.editingTaskId
          ? 'Task updated successfully!'
          : 'Task created successfully!';

        this.showTaskForm = false;
        this.resetTaskForm();
        this.loadTasks();
      },
      error: error => {
        this.taskError =
          error.error?.error?.message || 'Failed to save task.';
      }
    });
  }

  toggleTaskStatus(task: Task): void {
    const newStatus = task.status === 'pending' ? 'done' : 'pending';

    this.taskService.updateTask(task.id, {
      status: newStatus
    }).subscribe({
      next: () => this.loadTasks(),
      error: () => {
        this.taskError = 'Failed to update task status.';
      }
    });
  }

  toggleTaskDisabled(task: Task): void {
    this.taskService.toggleDisabled(task.id).subscribe({
      next: () => this.loadTasks(),
      error: () => {
        this.taskError = 'Failed to update task.';
      }
    });
  }

  deleteTask(task: Task): void {
    if (!confirm(`Delete "${task.title}"?`)) {
      return;
    }

    this.taskService.deleteTask(task.id).subscribe({
      next: () => {
        this.taskSuccess = 'Task deleted successfully!';
        this.loadTasks();
      },
      error: () => {
        this.taskError = 'Failed to delete task.';
      }
    });
  }

  resetTaskForm(): void {
    this.editingTaskId = null;
    this.taskTitle = '';
    this.taskDescription = '';
    this.taskPriority = 'medium';
    this.taskDueDate = '';
  }

  cancelTaskForm(): void {
    this.showTaskForm = false;
    this.resetTaskForm();
  }

  verifySession(): void {
    this.checkingSession = true;
    this.sessionMessage = '';
    this.sessionError = '';

    this.authService.getCurrentUser().subscribe({
      next: () => {
        this.sessionMessage = 'Your session is valid!';
        this.checkingSession = false;
      },
      error: () => {
        this.sessionError = 'Session verification failed.';
        this.checkingSession = false;
      }
    });
  }

  logout(): void {
    this.authService.logout();
  }
}
