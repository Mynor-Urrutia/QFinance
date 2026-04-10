"""
URL configuration for accounts.
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import AccountViewSet, AccountTransactionViewSet

router = DefaultRouter()
router.register(r'', AccountViewSet, basename='account')
# Nested router for account transactions
nested_router = DefaultRouter()
nested_router.register(r'transactions', AccountTransactionViewSet, basename='account-transactions')

urlpatterns = [
    path('', include(router.urls)),
]
