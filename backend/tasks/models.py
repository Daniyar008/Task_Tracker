# backend/tasks/models.py - УДАЛЯЕМ ВСЕ ССЫЛКИ НА CustomUser
from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone

class Task(models.Model):
    """Модель задачи"""
    
    class Status(models.TextChoices):
        TODO = 'todo', 'To Do'
        IN_PROGRESS = 'in-progress', 'In Progress'
        DONE = 'done', 'Done'
    
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.TODO
    )
    priority = models.IntegerField(default=1)
    due_date = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    user = models.ForeignKey(
        User,  # ИСПОЛЬЗУЕМ СТАНДАРТНУЮ МОДЕЛЬ
        on_delete=models.CASCADE,
        related_name='tasks'
    )
    
    class Meta:
        db_table = 'tasks'
        ordering = ['-priority', '-created_at']
    
    def __str__(self):
        return f"{self.title} ({self.status})"
    
    def save(self, *args, **kwargs):
        if self.status == self.Status.DONE and not self.completed_at:
            self.completed_at = timezone.now()
        elif self.status != self.Status.DONE:
            self.completed_at = None
        super().save(*args, **kwargs)