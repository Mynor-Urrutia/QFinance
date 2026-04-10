"""
URL patterns for evaluations app.
"""
from django.urls import path

from .views import PurchaseEvaluateView, PurchaseEvaluationDetailView, PurchaseEvaluationHistoryView

app_name = 'evaluations'

urlpatterns = [
    path('evaluate/', PurchaseEvaluateView.as_view(), name='evaluate'),
    path('history/', PurchaseEvaluationHistoryView.as_view(), name='history'),
    path('<int:pk>/', PurchaseEvaluationDetailView.as_view(), name='detail'),
]
