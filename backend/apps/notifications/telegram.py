"""
Telegram bot service.
"""
import os
import requests
from typing import Optional

from django.conf import settings


TELEGRAM_API_URL = "https://api.telegram.org/bot{}/{}"


def send_telegram_message(chat_id: str, text: str, parse_mode: str = "HTML") -> bool:
    """
    Send a message via Telegram Bot API.
    
    Args:
        chat_id: The Telegram chat ID
        text: Message text (HTML supported)
        parse_mode: Message parse mode (HTML or Markdown)
    
    Returns:
        True if message was sent successfully, False otherwise
    """
    bot_token = os.getenv('TELEGRAM_BOT_TOKEN')
    if not bot_token:
        print("Telegram bot token not configured")
        return False
    
    url = TELEGRAM_API_URL.format(bot_token, "sendMessage")
    
    try:
        response = requests.post(url, json={
            "chat_id": chat_id,
            "text": text,
            "parse_mode": parse_mode,
        })
        return response.status_code == 200
    except requests.RequestException as e:
        print(f"Telegram API error: {e}")
        return False


def set_telegram_webhook(webhook_url: str) -> bool:
    """
    Set the Telegram bot webhook URL.
    
    Args:
        webhook_url: The webhook URL to set
    
    Returns:
        True if webhook was set successfully, False otherwise
    """
    bot_token = os.getenv('TELEGRAM_BOT_TOKEN')
    if not bot_token:
        return False
    
    url = TELEGRAM_API_URL.format(bot_token, "setWebhook")
    
    try:
        response = requests.post(url, json={"url": webhook_url})
        return response.status_code == 200
    except requests.RequestException:
        return False


def delete_telegram_webhook() -> bool:
    """Delete the Telegram bot webhook."""
    bot_token = os.getenv('TELEGRAM_BOT_TOKEN')
    if not bot_token:
        return False
    
    url = TELEGRAM_API_URL.format(bot_token, "deleteWebhook")
    
    try:
        response = requests.post(url)
        return response.status_code == 200
    except requests.RequestException:
        return False


def get_telegram_updates() -> dict:
    """Get pending Telegram updates."""
    bot_token = os.getenv('TELEGRAM_BOT_TOKEN')
    if not bot_token:
        return {}
    
    url = TELEGRAM_API_URL.format(bot_token, "getUpdates")
    
    try:
        response = requests.get(url)
        if response.status_code == 200:
            return response.json()
    except requests.RequestException:
        pass
    
    return {}


def format_balance_message(user) -> str:
    """Format a balance message for Telegram."""
    from apps.transactions.models import Transaction
    from django.db.models import Sum
    from datetime import date
    
    today = date.today()
    first_of_month = today.replace(day=1)
    
    transactions = Transaction.objects.filter(
        tenant=user.tenant,
        user=user,
        date__gte=first_of_month,
        date__lte=today,
    )
    
    income = transactions.filter(type='income').aggregate(total=Sum('amount'))['total'] or 0
    expense = transactions.filter(type='expense').aggregate(total=Sum('amount'))['total'] or 0
    balance = income - expense
    
    return f"""
📊 <b>Resumen de {today.strftime('%B')}</b>

💰 Ingresos: ${income:,.0f}
💸 Gastos: ${expense:,.0f}
📈 Balance: ${balance:,.0f}
"""


def format_debts_message(user) -> str:
    """Format a debts message for Telegram."""
    from apps.debts.models import Debt
    
    active_debts = Debt.objects.filter(
        tenant=user.tenant,
        user=user,
        status='active',
    )
    
    if not active_debts.exists():
        return "✅ <b>No tenés deudas activas</b>"
    
    total = sum(d.remaining_amount for d in active_debts)
    
    lines = ["📋 <b>Deudas Activas</b>\n"]
    for debt in active_debts[:5]:  # Limit to 5
        lines.append(f"• {debt.creditor_name}: ${debt.remaining_amount:,.0f}")
    
    if active_debts.count() > 5:
        lines.append(f"\n...y {active_debts.count() - 5} más")
    
    lines.append(f"\n💳 <b>Total pendiente: ${total:,.0f}</b>")
    
    return "\n".join(lines)


def format_goals_message(user) -> str:
    """Format a goals message for Telegram."""
    from apps.goals.models import Goal
    
    active_goals = Goal.objects.filter(
        tenant=user.tenant,
        user=user,
        status='active',
    )
    
    if not active_goals.exists():
        return "🎯 <b>No tenés metas activas</b>"
    
    lines = ["🎯 <b>Metas de Ahorro</b>\n"]
    for goal in active_goals[:5]:  # Limit to 5
        lines.append(f"• {goal.name}: ${goal.current_amount:,.0f}/${goal.target_amount:,.0f} ({goal.progress_percentage:.0f}%)")
    
    if active_goals.count() > 5:
        lines.append(f"\n...y {active_goals.count() - 5} más")
    
    return "\n".join(lines)
