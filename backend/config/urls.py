"""
URL configuration for Sistema Financiero Personal.
"""
from django.contrib import admin
from django.urls import include, path
from django.conf import settings
from django.conf.urls.static import static
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response


@api_view(['GET'])
@permission_classes([AllowAny])
def api_root(request):
    """API root endpoint with metadata."""
    return Response({
        'name': 'Sistema Financiero Personal API',
        'version': '1.0.0',
        'endpoints': {
            'auth': '/api/auth/',
            'transactions': '/api/transactions/',
            'accounts': '/api/accounts/',
            'assets': '/api/assets/',
            'debts': '/api/debts/',
            'goals': '/api/goals/',
            'fixed_expenses': '/api/fixed-expenses/',
            'evaluations': '/api/evaluations/',
        },
    })


urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', api_root, name='api-root'),
    path('api/auth/', include('apps.users.urls')),
    path('api/transactions/', include('apps.transactions.urls')),
    path('api/accounts/', include('apps.accounts.urls')),
    path('api/assets/', include('apps.assets.urls')),
    path('api/debts/', include('apps.debts.urls')),
    path('api/goals/', include('apps.goals.urls')),
    path('api/fixed-expenses/', include('apps.fixed_expenses.urls')),
    path('api/evaluations/', include('apps.evaluations.urls')),
    path('api/notifications/', include('apps.notifications.urls')),
]

# Servir archivos estáticos en desarrollo
if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
