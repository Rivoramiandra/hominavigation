
from .models import Service


def get_all_services():
    return Service.objects.all().order_by('fid')


def get_service_by_id(service_id):
    return Service.objects.filter(fid=service_id).first()
