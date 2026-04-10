"""
URL patterns for goals app.
"""
from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import GoalContributionViewSet, GoalViewSet

router = DefaultRouter()
router.register(r'', GoalViewSet, basename='goal')

urlpatterns = [
    path('', include(router.urls)),
]
