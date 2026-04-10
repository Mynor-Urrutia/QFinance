"""
URL configuration for fixed expenses.
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import FixedExpenseViewSet

router = DefaultRouter()
router.register('', FixedExpenseViewSet, basename='fixed-expense')

urlpatterns = [
    path('', include(router.urls)),
]
