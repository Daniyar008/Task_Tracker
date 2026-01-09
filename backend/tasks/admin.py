# backend/tasks/admin.py - УДАЛЯЕМ ВСЕ ССЫЛКИ НА CustomUser
from django.contrib import admin
from .models import Task

@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = ('title', 'status', 'priority', 'user', 'created_at')
    list_filter = ('status', 'priority')
    search_fields = ('title', 'description')
    readonly_fields = ('created_at', 'updated_at', 'completed_at')
    
    # Если хотите фильтровать по пользователю
    list_select_related = ('user',)