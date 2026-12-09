
from django.urls import path

from .views import (
    ServiceListAPIView,
    ServiceDetailAPIView,
    carte_geojson,
    service_itineraire,
)

urlpatterns = [
    path('', ServiceListAPIView.as_view(), name='service-list'),

    path(
        'carte/',
        carte_geojson,
        name='carte-geojson',
    ),

    path(
        '<int:fid>/itineraire/',
        service_itineraire,
        name='service-itineraire',
    ),

    path(
        '<int:fid>/',
        ServiceDetailAPIView.as_view(),
        name='service-detail',
    ),
]
