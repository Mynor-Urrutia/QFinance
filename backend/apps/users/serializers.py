"""
Serializers for authentication and user management.
"""
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.db import transaction
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import Tenant

User = get_user_model()


class TenantSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tenant
        fields = ['id', 'name', 'slug', 'is_active', 'created_at']
        read_only_fields = ['id', 'slug', 'is_active', 'created_at']


class UserSerializer(serializers.ModelSerializer):
    tenant = TenantSerializer(read_only=True)

    class Meta:
        model = User
        fields = [
            'id', 'email', 'username', 'first_name', 'last_name',
            'role', 'tenant', 'telegram_chat_id', 'push_subscription',
            'created_at',
        ]
        read_only_fields = ['id', 'tenant', 'created_at']


class RegisterSerializer(serializers.Serializer):
    """
    Serializer for user registration.
    Creates a new Tenant and User atomically.
    """
    email = serializers.EmailField(required=True)
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    password_confirm = serializers.CharField(write_only=True, required=True)
    first_name = serializers.CharField(max_length=150, required=False, allow_blank=True)
    last_name = serializers.CharField(max_length=150, required=False, allow_blank=True)

    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError('Este email ya está registrado.')
        return value.lower()

    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError({'password_confirm': 'Las contraseñas no coinciden.'})
        return attrs

    @transaction.atomic
    def create(self, validated_data):
        validated_data.pop('password_confirm')
        email = validated_data['email']
        
        # Create tenant
        tenant = Tenant.objects.create(
            name=f'{email.split("@")[0]} - Finanzas',
            slug=email.split('@')[0].lower().replace('.', '_').replace('-', '_'),
        )
        
        # Create default categories for the tenant
        self._create_default_categories(tenant)
        
        # Create user
        user = User.objects.create_user(
            email=email,
            username=email,
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            tenant=tenant,
            role='admin',  # First user is admin of their tenant
        )
        
        return user

    def _create_default_categories(self, tenant):
        """Create default income and expense categories for a new tenant."""
        from apps.transactions.models import Category
        
        categories_data = [
            # Ingresos
            {'name': 'Salario', 'type': 'income', 'icon': 'briefcase', 'color': '#22c55e'},
            {'name': 'Freelance', 'type': 'income', 'icon': 'laptop', 'color': '#16a34a'},
            {'name': 'Inversiones', 'type': 'income', 'icon': 'trending-up', 'color': '#15803d'},
            {'name': 'Regalos', 'type': 'income', 'icon': 'gift', 'color': '#166534'},
            {'name': 'Otros Ingresos', 'type': 'income', 'icon': 'plus-circle', 'color': '#14532d'},
            
            # Gastos
            {'name': 'Alimentación', 'type': 'expense', 'icon': 'utensils', 'color': '#ef4444'},
            {'name': 'Transporte', 'type': 'expense', 'icon': 'car', 'color': '#f97316'},
            {'name': 'Vivienda', 'type': 'expense', 'icon': 'home', 'color': '#eab308'},
            {'name': 'Servicios', 'type': 'expense', 'icon': 'zap', 'color': '#ca8a04'},
            {'name': 'Salud', 'type': 'expense', 'icon': 'heart', 'color': '#ec4899'},
            {'name': 'Entretenimiento', 'type': 'expense', 'icon': 'film', 'color': '#8b5cf6'},
            {'name': 'Educación', 'type': 'expense', 'icon': 'book', 'color': '#3b82f6'},
            {'name': 'Shopping', 'type': 'expense', 'icon': 'shopping-bag', 'color': '#f43f5e'},
            {'name': 'Suscripciones', 'type': 'expense', 'icon': 'repeat', 'color': '#a855f7'},
            {'name': 'Otros Gastos', 'type': 'expense', 'icon': 'more-horizontal', 'color': '#6b7280'},
        ]
        
        for cat_data in categories_data:
            Category.objects.create(
                tenant=tenant,
                name=cat_data['name'],
                type=cat_data['type'],
                icon=cat_data['icon'],
                color=cat_data['color'],
                is_system=True,
            )


class LoginSerializer(serializers.Serializer):
    """
    Custom login serializer that returns user data with tokens using email.
    """
    email = serializers.EmailField(required=True)
    password = serializers.CharField(required=True, write_only=True)
    
    def validate(self, attrs):
        from django.contrib.auth import get_user_model
        from rest_framework_simplejwt.tokens import RefreshToken
        
        User = get_user_model()
        email = attrs.get('email')
        password = attrs.get('password')
        
        try:
            user = User.objects.get(email=email)
            if user.check_password(password):
                if user.is_active:
                    # Generate tokens
                    refresh = RefreshToken.for_user(user)
                    
                    return {
                        'access_token': str(refresh.access_token),
                        'refresh_token': str(refresh),
                        'user': {
                            'id': user.id,
                            'email': user.email,
                            'username': user.username,
                            'first_name': user.first_name,
                            'last_name': user.last_name,
                            'tenant_id': user.tenant_id,
                            'role': user.role,
                        }
                    }
                else:
                    raise serializers.ValidationError('La cuenta está desactivada.')
            else:
                raise serializers.ValidationError('Credenciales inválidas.')
        except User.DoesNotExist:
            raise serializers.ValidationError('Credenciales inválidas.')


class ChangePasswordSerializer(serializers.Serializer):
    """
    Serializer for password change.
    """
    old_password = serializers.CharField(required=True)
    new_password = serializers.CharField(required=True, validators=[validate_password])
    new_password_confirm = serializers.CharField(required=True)

    def validate_old_password(self, value):
        user = self.context['request'].user
        if not user.check_password(value):
            raise serializers.ValidationError('La contraseña actual es incorrecta.')
        return value

    def validate(self, attrs):
        if attrs['new_password'] != attrs['new_password_confirm']:
            raise serializers.ValidationError({'new_password_confirm': 'Las contraseñas no coinciden.'})
        return attrs

    def update(self, instance, validated_data):
        instance.set_password(validated_data['new_password'])
        instance.save()
        return instance


class TelegramLinkSerializer(serializers.Serializer):
    """
    Serializer for linking Telegram account.
    """
    chat_id = serializers.CharField(max_length=100)

    def update(self, instance, validated_data):
        instance.telegram_chat_id = validated_data['chat_id']
        instance.save()
        return instance
