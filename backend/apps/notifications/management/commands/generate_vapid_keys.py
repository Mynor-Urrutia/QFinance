"""
Management command to generate VAPID keys for Web Push.
"""
from django.core.management.base import BaseCommand
from pywebpush import webpush_generate_vapid_key_pair


class Command(BaseCommand):
    help = 'Generate VAPID keys for Web Push notifications'

    def handle(self, *args, **options):
        self.stdout.write('Generando claves VAPID...\n')
        
        key_pair = webpush_generate_vapid_key_pair()
        
        self.stdout.write(self.style.SUCCESS('\n✅ Claves generadas exitosamente!\n'))
        self.stdout.write(self.style.WARNING('Agregá estas variables a tu .env:\n'))
        self.stdout.write(f'VAPID_PUBLIC_KEY={key_pair.public_key_pem.decode()}\n')
        self.stdout.write(f'VAPID_PRIVATE_KEY={key_pair.private_key_pem.decode()}\n')
        self.stdout.write(f'VAPID_SUBJECT=mailto:admin@tudominio.com\n')
