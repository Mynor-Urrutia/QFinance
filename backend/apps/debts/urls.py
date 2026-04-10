"""
URL patterns for debts app.
"""
from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import DebtPaymentViewSet, DebtViewSet

router = DefaultRouter()
router.register(r'', DebtViewSet, basename='debt')

urlpatterns = [
    path('', include(router.urls)),
]
