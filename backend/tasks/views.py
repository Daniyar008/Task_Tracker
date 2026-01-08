# backend/tasks/views.py
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from django.db.models import Q
from django.utils import timezone
from .models import Task
from .serializers import TaskSerializer, TaskCreateSerializer, UserSerializer

User = get_user_model()

class TaskViewSet(viewsets.ModelViewSet):
    """
    ViewSet для операций с задачами
    """
    serializer_class = TaskSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        # Пользователь видит только свои задачи
        queryset = Task.objects.filter(user=self.request.user)
        
        # Фильтрация по статусу
        status_param = self.request.query_params.get('status')
        if status_param:
            queryset = queryset.filter(status=status_param)
        
        # Поиск по названию или описанию
        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) | Q(description__icontains=search)
            )
        
        # Сортировка
        sort_by = self.request.query_params.get('sort', '-created_at')
        return queryset.order_by(sort_by)
    
    def get_serializer_class(self):
        # Используем упрощенный сериализатор для создания
        if self.action == 'create':
            return TaskCreateSerializer
        return TaskSerializer
    
    def perform_create(self, serializer):
        # Автоматически назначаем текущего пользователя
        serializer.save(user=self.request.user)
    
    @action(detail=True, methods=['post'])
    def mark_in_progress(self, request, pk=None):
        """Пометить задачу как в процессе"""
        task = self.get_object()
        task.status = Task.Status.IN_PROGRESS
        task.save()
        serializer = self.get_serializer(task)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def mark_done(self, request, pk=None):
        """Пометить задачу как выполненную"""
        task = self.get_object()
        task.status = Task.Status.DONE
        task.save()
        serializer = self.get_serializer(task)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def mark_todo(self, request, pk=None):
        """Пометить задачу как To Do"""
        task = self.get_object()
        task.status = Task.Status.TODO
        task.save()
        serializer = self.get_serializer(task)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def stats(self, request):
        """Получить статистику по задачам"""
        queryset = self.get_queryset()
        stats = {
            'total': queryset.count(),
            'todo': queryset.filter(status=Task.Status.TODO).count(),
            'in_progress': queryset.filter(status=Task.Status.IN_PROGRESS).count(),
            'done': queryset.filter(status=Task.Status.DONE).count(),
            'overdue': queryset.filter(
                due_date__isnull=False,
                due_date__lt=timezone.now(),
                status__in=[Task.Status.TODO, Task.Status.IN_PROGRESS]
            ).count() if timezone else 0,
        }
        return Response(stats)