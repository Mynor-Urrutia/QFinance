"""
URL patterns for transactions app.
"""
from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import CategoryViewSet, TransactionViewSet

router = DefaultRouter()
router.register(r'categories', CategoryViewSet, basename='category')
router.register(r'', TransactionViewSet, basename='transaction')

urlpatterns = [
    path('', include(router.urls)),
]
