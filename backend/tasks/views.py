# backend/tasks/views.py - ЗАМЕНИТЕ ВЕСЬ ФАЙЛ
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
    serializer_class = TaskSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        print(f"Getting tasks for user: {self.request.user.username}")
        queryset = Task.objects.filter(user=self.request.user)
        
        # Фильтрация по статусу
        status_param = self.request.query_params.get('status')
        if status_param:
            queryset = queryset.filter(status=status_param)
        
        # Поиск
        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) | Q(description__icontains=search)
            )
        
        # Сортировка
        sort_by = self.request.query_params.get('sort', '-created_at')
        return queryset.order_by(sort_by)
    
    def get_serializer_class(self):
        if self.action == 'create':
            return TaskCreateSerializer
        return TaskSerializer
    
    def create(self, request, *args, **kwargs):
        print("=== CREATE TASK ENDPOINT ===")
        print(f"User: {request.user.username}")
        print(f"Data: {request.data}")
        
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            print("Serializer is valid")
            self.perform_create(serializer)
            headers = self.get_success_headers(serializer.data)
            return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)
        else:
            print(f"Serializer errors: {serializer.errors}")
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def perform_create(self, serializer):
        print(f"Performing create for user: {self.request.user}")
        serializer.save(user=self.request.user)
    
    @action(detail=True, methods=['post'])
    def mark_in_progress(self, request, pk=None):
        task = self.get_object()
        task.status = Task.Status.IN_PROGRESS
        task.save()
        serializer = self.get_serializer(task)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def mark_done(self, request, pk=None):
        task = self.get_object()
        task.status = Task.Status.DONE
        task.save()
        serializer = self.get_serializer(task)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def mark_todo(self, request, pk=None):
        task = self.get_object()
        task.status = Task.Status.TODO
        task.save()
        serializer = self.get_serializer(task)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def stats(self, request):
        queryset = self.get_queryset()
        stats = {
            'total': queryset.count(),
            'todo': queryset.filter(status=Task.Status.TODO).count(),
            'in_progress': queryset.filter(status=Task.Status.IN_PROGRESS).count(),
            'done': queryset.filter(status=Task.Status.DONE).count(),
        }
        return Response(stats)