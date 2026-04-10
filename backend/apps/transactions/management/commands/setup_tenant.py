"""
Management command to setup a new tenant with default categories.
"""
from django.core.management.base import BaseCommand
from apps.transactions.models import Category


class Command(BaseCommand):
    help = 'Setup a new tenant with default categories'

    def add_arguments(self, parser):
        parser.add_argument('tenant_id', type=int, help='Tenant ID')

    def handle(self, *args, **options):
        tenant_id = options['tenant_id']
        
        categories_data = [
            # Ingresos
            {'name': 'Salario', 'type': 'income', 'icon': 'briefcase', 'color': '#22c55e'},
            {'name': 'Freelance', 'type': 'income', 'icon': 'laptop', 'color': '#16a34a'},
            {'name': 'Inversiones', 'type': 'income', 'icon': 'trending-up', 'color': '#15803d'},
            {'name': 'Regalos', 'type': 'income', 'icon': 'gift', 'color': '#166534'},
            {'name': 'Otros Ingresos', 'type': 'income', 'icon': 'plus-circle', 'color': '#14532d'},
            
            # Gastos
            {'name': 'Alimentación', 'type': 'expense', 'icon': 'utensils', 'color': '#ef4444'},
            {'name': 'Transporte', 'type': 'expense', 'icon': 'car', 'color': '#f97316'},
            {'name': 'Vivienda', 'type': 'expense', 'icon': 'home', 'color': '#eab308'},
            {'name': 'Servicios', 'type': 'expense', 'icon': 'zap', 'color': '#ca8a04'},
            {'name': 'Salud', 'type': 'expense', 'icon': 'heart', 'color': '#ec4899'},
            {'name': 'Entretenimiento', 'type': 'expense', 'icon': 'film', 'color': '#8b5cf6'},
            {'name': 'Educación', 'type': 'expense', 'icon': 'book', 'color': '#3b82f6'},
            {'name': 'Shopping', 'type': 'expense', 'icon': 'shopping-bag', 'color': '#f43f5e'},
            {'name': 'Suscripciones', 'type': 'expense', 'icon': 'repeat', 'color': '#a855f7'},
            {'name': 'Otros Gastos', 'type': 'expense', 'icon': 'more-horizontal', 'color': '#6b7280'},
        ]

        from apps.users.models import Tenant
        try:
            tenant = Tenant.objects.get(id=tenant_id)
        except Tenant.DoesNotExist:
            self.stdout.write(self.style.ERROR(f'Tenant {tenant_id} not found'))
            return

        created_count = 0
        for cat_data in categories_data:
            category, created = Category.objects.get_or_create(
                tenant=tenant,
                name=cat_data['name'],
                type=cat_data['type'],
                defaults={
                    'icon': cat_data['icon'],
                    'color': cat_data['color'],
                    'is_system': True,
                }
            )
            if created:
                created_count += 1
                self.stdout.write(f"Created: {category.name}")

        self.stdout.write(self.style.SUCCESS(f'Setup complete! Created {created_count} categories'))
