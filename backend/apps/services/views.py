
import json

from django.http import JsonResponse
from rest_framework import generics
from rest_framework.decorators import api_view

from .models import (
    Service,
    Batiment,
    Jardin,
    Parking,
    Itineraire,
    BordureRoute,
    Enceinte,
    Limite,
    Route,
)

from .serializers import ServiceSerializer
from .routing import calculate_route


# ============================================================
# API LISTE DES SERVICES
# ============================================================

class ServiceListAPIView(generics.ListAPIView):
    queryset = Service.objects.all().order_by('fid')
    serializer_class = ServiceSerializer


# ============================================================
# API DETAIL D'UN SERVICE
# ============================================================

class ServiceDetailAPIView(generics.RetrieveAPIView):
    queryset = Service.objects.all()
    serializer_class = ServiceSerializer
    lookup_field = 'fid'


# ============================================================
# CONVERSION DES DONNEES EN GEOJSON
# ============================================================

def to_feature_collection(queryset, geometry_field):
    features = []

    for obj in queryset:
        geometry_value = getattr(obj, geometry_field, None)

        if geometry_value is None:
            continue

        geometry = geometry_value.clone()
        geometry.transform(4326)

        properties = {
            "fid": obj.fid,
        }

        # Attributs facultatifs selon le modèle
        for field in (
            'nom',
            'numero',
            'categorie',
            'teinte',
            'nb_etages',
            'type',
            'abr',
            'niveau',
        ):
            if hasattr(obj, field):
                properties[field] = getattr(obj, field)

        features.append({
            "type": "Feature",
            "id": obj.fid,
            "geometry": json.loads(geometry.geojson),
            "properties": properties,
        })

    return {
        "type": "FeatureCollection",
        "features": features,
    }


# ============================================================
# API GEOJSON DE LA CARTE HOMI
# ============================================================

@api_view(["GET"])
def carte_geojson(request):

    data = {
        "batiments": to_feature_collection(
            Batiment.objects.all().order_by("fid"),
            "geom",
        ),

        "bordures_routes": to_feature_collection(
            BordureRoute.objects.all().order_by("fid"),
            "geometry",
        ),

        "enceinte": to_feature_collection(
            Enceinte.objects.all().order_by("fid"),
            "geom",
        ),

        "jardins": to_feature_collection(
            Jardin.objects.all().order_by("fid"),
            "geom",
        ),

        "limites": to_feature_collection(
            Limite.objects.all().order_by("fid"),
            "geom",
        ),

        "parkings": to_feature_collection(
            Parking.objects.all().order_by("fid"),
            "geom",
        ),

        "routes": to_feature_collection(
            Route.objects.all().order_by("fid"),
            "geom",
        ),

        "services": to_feature_collection(
            Service.objects.all().order_by("fid"),
            "geometry",
        ),

        "itineraires": to_feature_collection(
            Itineraire.objects.all().order_by("fid"),
            "geometry",
        ),
    }

    return JsonResponse(data)


# ============================================================
# API CALCUL DU PLUS COURT ITINERAIRE
# ============================================================

@api_view(["GET"])
def service_itineraire(request, fid):

    try:
        resultat = calculate_route(fid)

        return JsonResponse({
            "success": True,
            "service_id": resultat["service_id"],
            "service_nom": resultat["service_nom"],
            "distance_metres": resultat["distance_metres"],
            "geometry": json.loads(resultat["geometry"]),
        })

    except ValueError as erreur:

        return JsonResponse({
            "success": False,
            "message": str(erreur),
        }, status=400)

    except Exception as erreur:

        return JsonResponse({
            "success": False,
            "message": (
                "Une erreur est survenue lors du calcul de l'itinéraire."
            ),
            "detail": str(erreur),
        }, status=500)

# ============================================================
# API GEOJSON DES BATIMENTS UNIQUEMENT
# ============================================================

@api_view(["GET"])
def batiments_geojson(request):

    batiments = Batiment.objects.all().order_by("fid")

    data = to_feature_collection(
        batiments,
        "geom",
    )

    return JsonResponse(data)