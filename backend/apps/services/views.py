
import json

from django.http import JsonResponse
from rest_framework import generics
from rest_framework.decorators import api_view

from .models import (
    Service,
    Batiment,
    EspaceVert,
    Parking,
    Itineraire,
)

from .serializers import ServiceSerializer
from .routing import calculate_route


class ServiceListAPIView(generics.ListAPIView):
    queryset = Service.objects.all().order_by('fid')
    serializer_class = ServiceSerializer


class ServiceDetailAPIView(generics.RetrieveAPIView):
    queryset = Service.objects.all()
    serializer_class = ServiceSerializer
    lookup_field = 'fid'


# ============================================================
# CONVERSION DES DONNEES EN GEOJSON
# ============================================================

def to_feature_collection(queryset):
    features = []

    for obj in queryset:
        if not obj.geometry:
            continue

        geometry = obj.geometry.clone()
        geometry.transform(4326)

        properties = {
            "fid": obj.fid,
        }

        if hasattr(obj, 'nom'):
            properties["nom"] = obj.nom

        if hasattr(obj, 'code_batiment'):
            properties["code_batiment"] = obj.code_batiment

        if hasattr(obj, 'niveau'):
            properties["niveau"] = obj.niveau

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
            Batiment.objects.all().order_by("fid")
        ),

        "espaces_verts": to_feature_collection(
            EspaceVert.objects.all().order_by("fid")
        ),

        "parkings": to_feature_collection(
            Parking.objects.all().order_by("fid")
        ),

        "services": to_feature_collection(
            Service.objects.all().order_by("fid")
        ),

        "itineraires": to_feature_collection(
            Itineraire.objects.all().order_by("fid")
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
            "message": "Une erreur est survenue lors du calcul de l'itinéraire.",
            "detail": str(erreur),
        }, status=500)
