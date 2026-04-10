"""
Celery tasks for notifications.
"""
from celery import shared_task
from datetime import date, timedelta
from django.db.models import Sum


@shared_task
def check_debt_reminders():
    """
    Check for debts with upcoming due dates and send reminders.
    Runs daily via Celery Beat.
    """
    from apps.debts.models import Debt
    from apps.notifications.services import send_notification_to_user
    
    today = date.today()
    reminder_days = [1, 3, 7]  # Days before due date to send reminder
    
    for days in reminder_days:
        target_day = (today.replace(day=1) if today.day <= days else today.replace(day=1) + timedelta(days=32)).replace(day=days)
        
        # Find debts with due dates matching target day
        debts = Debt.objects.filter(
            status='active',
            due_day=target_day.day,
        ).select_related('user')
        
        for debt in debts:
            send_notification_to_user(
                user=debt.user,
                title="Recordatorio de Deuda",
                body=f"Tenés un pago pendiente de ${debt.remaining_amount:,.0f} para {debt.creditor_name}",
                notification_type='debt_reminder',
                data={'debt_id': debt.id},
            )
    
    return f"Processed {len(debts)} debt reminders"


@shared_task
def check_overdue_debts():
    """
    Check for overdue debts and send notifications.
    Runs daily via Celery Beat.
    """
    from apps.debts.models import Debt
    from apps.notifications.services import send_notification_to_user
    from datetime import timedelta
    
    today = date.today()
    first_of_month = today.replace(day=1)
    
    # Find debts where due date has passed this month
    overdue_debts = Debt.objects.filter(
        status='active',
        due_day__lt=today.day,
    ).filter(
        created_at__gte=first_of_month - timedelta(days=45),  # Only recent debts
    ).select_related('user')
    
    for debt in overdue_debts:
        send_notification_to_user(
            user=debt.user,
            title="⚠️ Deuda Vencida",
            body=f"{debt.creditor_name}: ${debt.remaining_amount:,.0f}",
            notification_type='debt_reminder',
            data={'debt_id': debt.id},
        )
    
    return f"Processed {len(overdue_debts)} overdue debts"


@shared_task
def check_goal_progress():
    """
    Check goals that are close to completion and celebrate!
    """
    from apps.goals.models import Goal
    from apps.notifications.services import send_notification_to_user
    
    # Find goals at 90% or more
    goals = Goal.objects.filter(
        status='active',
    ).select_related('user')
    
    for goal in goals:
        if goal.progress_percentage >= 90:
            remaining = goal.target_amount - goal.current_amount
            send_notification_to_user(
                user=goal.user,
                title="🎉 ¡Casi llegás!",
                body=f"Tu meta '{goal.name}' está al {goal.progress_percentage:.0f}%. Solo faltan ${remaining:,.0f}",
                notification_type='goal_progress',
                data={'goal_id': goal.id},
            )
    
    return f"Processed {len(goals)} goal progress checks"


@shared_task
def weekly_summary():
    """
    Send weekly summary notifications.
    Runs every Sunday via Celery Beat.
    """
    from apps.users.models import User
    from apps.transactions.models import Transaction
    from apps.notifications.services import send_notification_to_user
    from datetime import timedelta
    from apps.notifications.telegram import format_balance_message, format_debts_message, format_goals_message
    from apps.notifications.telegram import send_telegram_message
    
    today = date.today()
    week_ago = today - timedelta(days=7)
    
    users = User.objects.filter(tenant__is_active=True)
    
    for user in users:
        # Weekly balance
        transactions = Transaction.objects.filter(
            tenant=user.tenant,
            user=user,
            date__gte=week_ago,
        )
        
        income = transactions.filter(type='income').aggregate(total=Sum('amount'))['total'] or 0
        expense = transactions.filter(type='expense').aggregate(total=Sum('amount'))['total'] or 0
        
        if income > 0 or expense > 0:
            message = f"""
📊 <b>Resumen Semanal</b>

💰 Ingresos: ${income:,.0f}
💸 Gastos: ${expense:,.0f}
"""
            if user.telegram_chat_id:
                send_telegram_message(user.telegram_chat_id, message)
    
    return f"Sent weekly summaries to {len(users)} users"
