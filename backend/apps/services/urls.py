
from django.urls import path

from .views import (
    ServiceListAPIView,
    ServiceDetailAPIView,
    carte_geojson,
    service_itineraire,
)

urlpatterns = [
    # Liste des services
    path(
        "",
        ServiceListAPIView.as_view(),
        name="service-list",
    ),

    # Toutes les couches cartographiques
    path(
        "carte/",
        carte_geojson,
        name="carte-geojson",
    ),

    # Calcul d'itinéraire vers un service
    path(
        "<int:fid>/itineraire/",
        service_itineraire,
        name="service-itineraire",
    ),

    # Détail d'un service
    path(
        "<int:fid>/",
        ServiceDetailAPIView.as_view(),
        name="service-detail",
    ),
]
