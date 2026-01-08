# backend/tasks/serializers.py
from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Task

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name')
        read_only_fields = ('id',)


class TaskSerializer(serializers.ModelSerializer):
    # Включаем данные пользователя
    user = UserSerializer(read_only=True)
    user_id = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.all(),
        source='user',
        write_only=True
    )
    
    # Вычисляемое поле для удобства
    status_display = serializers.CharField(
        source='get_status_display',
        read_only=True
    )
    
    # Валидация даты
    due_date = serializers.DateTimeField(required=False, allow_null=True)
    
    class Meta:
        model = Task
        fields = (
            'id', 'title', 'description', 'status', 
            'status_display', 'priority', 'due_date',
            'created_at', 'updated_at', 'completed_at',
            'user', 'user_id'
        )
        read_only_fields = ('id', 'created_at', 'updated_at', 'completed_at')
    
    def validate_priority(self, value):
        if value < 1 or value > 5:
            raise serializers.ValidationError("Priority must be between 1 and 5")
        return value
    
    def validate(self, data):
        # Проверяем что задача не помечается выполненной без содержания
        if data.get('status') == Task.Status.DONE and not self.instance:
            if not data.get('title') or len(data.get('title', '').strip()) < 3:
                raise serializers.ValidationError(
                    "Task must have a meaningful title before being marked as done"
                )
        return data


class TaskCreateSerializer(serializers.ModelSerializer):
    """Упрощенный сериализатор для создания задач"""
    class Meta:
        model = Task
        fields = ('title', 'description', 'priority', 'due_date')
    
    def create(self, validated_data):
        # Автоматически назначаем текущего пользователя
        user = self.context['request'].user
        validated_data['user'] = user
        return super().create(validated_data)