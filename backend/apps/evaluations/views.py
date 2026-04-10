"""
Views for purchase evaluations.
"""
from decimal import Decimal

from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.permissions import TenantPermission

from .models import PurchaseEvaluation
from .serializers import (
    PurchaseEvaluateRequestSerializer,
    PurchaseEvaluationSerializer,
)


class PurchaseEvaluateView(APIView):
    """API endpoint to evaluate a purchase viability."""
    permission_classes = [IsAuthenticated, TenantPermission]

    def post(self, request):
        serializer = PurchaseEvaluateRequestSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        data = serializer.validated_data
        price = data['price']
        is_necessary = data['is_necessary']
        is_planned = data['is_planned']
        urgency = data['urgency']
        
        # Analysis logic
        score = 0
        reasons = []
        
        # Necessary items get bonus
        if is_necessary:
            score += 30
            reasons.append("Es un producto necesario")
        else:
            reasons.append("No es un producto necesario")
        
        # Planned purchases get bonus
        if is_planned:
            score += 25
            reasons.append("Ya estaba en tus planes")
        else:
            reasons.append("No estaba en tus planes (posible冲动compra)")
        
        # Urgency affects score
        if urgency == 'high':
            score += 20
            reasons.append("Alta urgencia")
        elif urgency == 'medium':
            score += 10
            reasons.append("Urgencia media")
        else:
            reasons.append("Baja urgencia")
        
        # Price relative to income (simplified - would need user's income)
        # For now, we use fixed thresholds
        if price < Decimal('5000'):
            score += 15
            reasons.append("Precio accesible")
        elif price < Decimal('20000'):
            score += 5
            reasons.append("Precio moderado")
        elif price < Decimal('50000'):
            score -= 10
            reasons.append("Precio alto - considera esperar")
        else:
            score -= 20
            reasons.append("Precio muy alto - requiere planificación")
        
        # Determine recommendation
        if score >= 70:
            recommendation = 'yes'
            main_recommendation = "✅ ¡ adelante! Parece una buena decisión."
        elif score >= 40:
            recommendation = 'maybe'
            main_recommendation = "🤔 Pensalo bien. No es urgente y podrías esperar."
        else:
            recommendation = 'no'
            main_recommendation = "❌ No lo compres. No es necesario o el precio no lo justifica."
        
        # Impact analysis
        impact_analysis = "\n".join([f"- {r}" for r in reasons])
        impact_analysis += f"\n\n📊 Puntuación: {score}/90"
        
        # Suggestions
        if not is_planned and not is_necessary:
            suggestion = "Agregalo a tu lista de deseos y esperá 30 días. Si después de ese tiempo seguís queriéndolo, evalualo de nuevo."
        elif price > Decimal('20000'):
            suggestion = "Considerá ahorrar para esto. Podrías dividirlo en pagos o esperar a una oportunidad."
        elif urgency == 'low':
            suggestion = "Esperá a que haya ofertas o descuentos. No es urgente."
        else:
            suggestion = ""
        
        # Save evaluation
        evaluation = PurchaseEvaluation.objects.create(
            tenant=request.user.tenant,
            user=request.user,
            item_name=data['item_name'],
            price=data['price'],
            is_necessary=data['is_necessary'],
            is_planned=data['is_planned'],
            urgency=data['urgency'],
            recommendation=recommendation,
            impact_analysis=impact_analysis,
            suggestion=suggestion,
        )
        
        # Add main recommendation to impact analysis
        evaluation.impact_analysis = f"{main_recommendation}\n\n{impact_analysis}"
        evaluation.save()
        
        return Response(
            PurchaseEvaluationSerializer(evaluation).data,
            status=status.HTTP_201_CREATED
        )


class PurchaseEvaluationHistoryView(APIView):
    """View evaluation history."""
    permission_classes = [IsAuthenticated, TenantPermission]

    def get(self, request):
        evaluations = PurchaseEvaluation.objects.filter(
            tenant=request.user.tenant,
            user=request.user,
        )[:50]  # Last 50 evaluations

        serializer = PurchaseEvaluationSerializer(evaluations, many=True)
        return Response(serializer.data)


class PurchaseEvaluationDetailView(APIView):
    """Retrieve a single evaluation by ID."""
    permission_classes = [IsAuthenticated, TenantPermission]

    def get(self, request, pk):
        try:
            evaluation = PurchaseEvaluation.objects.get(
                pk=pk,
                tenant=request.user.tenant,
                user=request.user,
            )
        except PurchaseEvaluation.DoesNotExist:
            return Response({'detail': 'No encontrado.'}, status=status.HTTP_404_NOT_FOUND)

        serializer = PurchaseEvaluationSerializer(evaluation)
        return Response(serializer.data)
