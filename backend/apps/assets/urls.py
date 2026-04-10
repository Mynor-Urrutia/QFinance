"""
URL configuration for assets.
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import AssetViewSet, AssetValuationViewSet

router = DefaultRouter()
router.register(r'', AssetViewSet, basename='assets')

urlpatterns = [
    path('', include(router.urls)),
]
