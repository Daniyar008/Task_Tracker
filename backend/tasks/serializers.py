# backend/tasks/serializers.py - ЗАМЕНИТЕ ВЕСЬ ФАЙЛ
from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Task

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name')
        read_only_fields = ('id',)


class TaskSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    
    status_display = serializers.CharField(
        source='get_status_display',
        read_only=True
    )
    
    due_date = serializers.DateTimeField(required=False, allow_null=True)
    
    class Meta:
        model = Task
        fields = (
            'id', 'title', 'description', 'status', 
            'status_display', 'priority', 'due_date',
            'created_at', 'updated_at', 'completed_at',
            'user'
        )
        read_only_fields = ('id', 'created_at', 'updated_at', 'completed_at', 'user')
    
    def validate_priority(self, value):
        if value < 1 or value > 5:
            raise serializers.ValidationError("Priority must be between 1 and 5")
        return value


class TaskCreateSerializer(serializers.ModelSerializer):
    """Упрощенный сериализатор для создания задач"""
    class Meta:
        model = Task
        fields = ('title', 'description', 'priority', 'due_date')
        extra_kwargs = {
            'description': {'required': False, 'allow_blank': True},
            'priority': {'required': False, 'default': 1},
            'due_date': {'required': False, 'allow_null': True}
        }
    
    def create(self, validated_data):
        print("=== DEBUG: Creating task ===")
        print(f"Validated data: {validated_data}")
        
        user = self.context['request'].user
        print(f"User: {user.id} - {user.username}")
        
        if not user or user.is_anonymous:
            raise serializers.ValidationError("User not authenticated")
        
        validated_data['user'] = user
        task = super().create(validated_data)
        
        print(f"Task created successfully: {task.id}")
        return task