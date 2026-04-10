"""
Views for goals.
"""
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.core.permissions import TenantPermission

from .models import Goal, GoalContribution
from .serializers import GoalContributionCreateSerializer, GoalContributionSerializer, GoalSerializer


class GoalViewSet(viewsets.ModelViewSet):
    """ViewSet for goals."""
    serializer_class = GoalSerializer
    permission_classes = [IsAuthenticated, TenantPermission]

    def get_queryset(self):
        queryset = Goal.objects.filter(
            tenant=self.request.user.tenant,
            user=self.request.user,
        ).prefetch_related('contributions')
        
        # Filter by status
        status_filter = self.request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        return queryset

    def perform_create(self, serializer):
        serializer.save(
            tenant=self.request.user.tenant,
            user=self.request.user,
        )

    @action(detail=True, methods=['get'])
    def contributions(self, request, pk=None):
        """List contributions for a goal."""
        goal = self.get_object()
        serializer = GoalContributionSerializer(goal.contributions.all(), many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def contribute(self, request, pk=None):
        """Add a contribution to a goal."""
        goal = self.get_object()
        serializer = GoalContributionCreateSerializer(data=request.data)
        
        if serializer.is_valid():
            serializer.save(
                goal=goal,
                tenant=request.user.tenant,
                user=request.user,
            )
            # Refresh goal data
            goal.refresh_from_db()
            return Response(GoalSerializer(goal).data)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class GoalContributionViewSet(viewsets.ModelViewSet):
    """ViewSet for goal contributions."""
    serializer_class = GoalContributionSerializer
    permission_classes = [IsAuthenticated, TenantPermission]

    def get_queryset(self):
        return GoalContribution.objects.filter(
            tenant=self.request.user.tenant,
            user=self.request.user,
        ).select_related('goal')

    def perform_create(self, serializer):
        serializer.save(
            tenant=self.request.user.tenant,
            user=self.request.user,
        )
